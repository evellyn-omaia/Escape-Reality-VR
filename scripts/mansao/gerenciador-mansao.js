import * as THREE from 'three';
import {marcarArquitetura,separarDecoracao,definirVisibilidade} from './visibilidade.js';
import {bancada, compactarCenario} from './terreo/cenografia.js';
import {criarMateriais} from './terreo/materiais.js';
import {construirSala, ligacoesTerreo, salas} from './terreo/planta.js';
import {decorarComodo} from './terreo/comodos.js';
import {construirGaleria} from './terreo/estrutura-superior.js';
import {envelhecerSala} from './terreo/desgaste.js';

// Luzes compartilhadas para manter o mesmo conjunto de shaders ao circular.
const iluminacao = {
 hall: [[0,4.56,11.41,132],[.14,2.72,6.3,48],[-3.66,4.91,13.22,97],[.2,4.44,11.48,112,[-1.23,.3,12.1]]],
 estar: [[-7.5,2.71,6.54,66],[-7.5,.59,9.32,24],[-8.94,2.26,3.28,43],[-7.38,2.81,6.85,70,[-7.77,0,7.45]]],
 jantar: [[7.5,2.74,6.49,80],[7.43,1.3,6.5,13],[8.95,2.22,9.67,65],[7.58,2.81,6.47,84,[7.5,.73,6.54]]],
 cozinha: [[14.5,2.86,7.17,56],[14.51,1.59,3.95,32],[16.62,2.12,3.33,54],[14.5,2.95,7.34,62,[14.5,.69,7.77]]],
 despensa: [[21.6,2.62,6.56,39],[21.58,1.26,6.63,12],[23.9,2.63,9.5,0],[21.58,2.75,6.23,56,[21.3,.61,6.63]]],
 biblioteca: [[-7.53,2.78,13.29,48],[-8.39,1.27,13.99,23],[-8.37,2.24,10.31,42],[-7.74,2.81,13.7,52,[-7.8,.81,14.05]]],
 musica: [[14.8,2.78,14.06,55],[12.25,2.08,14.68,23],[14.72,2.23,16.68,62],[15.25,2.9,13.76,56,[15.02,.67,13.65]]],
 jogos: [[-14.19,2.39,6.5,58],[-16.5,1.79,8.64,17],[-14.03,2.32,9.64,61],[-14.22,2.44,6.51,59,[-14.22,.82,6.51]]],
 lavabo: [[-21.53,2.64,7.89,37],[-22.51,2.32,9.45,17],[-24.59,2.18,6.06,36],[-21.58,2.57,8.24,34,[-21.55,.76,9.25]]],
 jardim: [[9.14,1.39,11.2,26],[5.4,1.37,15.36,26],[9.38,3.82,15.12,126],[9.35,3.75,15.25,104,[7.5,.24,13.6]]],
 escritorio: [[.72,1.27,-1.35,14],[-1.68,2.78,1.57,36],[1.91,2.34,-2.63,49],[.69,2.93,.14,63,[0,.82,-1.13]]]
};

const vizinhos = Object.fromEntries([...salas.map(s=>s.id),'escritorio'].map(id=>[id,[]]));
for(const [a,b] of ligacoesTerreo) { vizinhos[a].push(b); vizinhos[b].push(a); }

function criarPoeira(cena) {
 const posicoes=new Float32Array(52*3);
 for(let i=0;i<52;i++) {
  posicoes[i*3]=Math.sin(i*93.7)*2.2;
  posicoes[i*3+1]=.46+(i*17%53)*.052;
  posicoes[i*3+2]=Math.cos(i*37.3)*2.2;
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(posicoes,3));
 const material=new THREE.ShaderMaterial({
  uniforms:{tempo:{value:0}},
  vertexShader:`
   uniform float tempo;
   varying float brilho;
   void main() {
    vec3 p = position;
    p.x += sin(tempo * .23 + p.y * 3.) * .21;
    p.y += cos(tempo * .19 + p.z * 2.) * .18;
    vec4 vista = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * vista;
    gl_PointSize = clamp(4. / -vista.z, 1., 3.);
    brilho = .015 + .11 * smoothstep(.1, 1., sin(p.x * 2. + tempo * .33));
   }
  `,
  fragmentShader:`
   varying float brilho;
   void main() {
    float borda = 1. - smoothstep(.08, .5, length(gl_PointCoord - .5));
    gl_FragColor = vec4(.91,.79,.62,brilho * borda);
   }
  `,
  transparent:true, depthWrite:false, blending:THREE.AdditiveBlending
 });
 const pontos=new THREE.Points(geo,material);
 pontos.name='poeira em suspensão';
 cena.add(pontos);
 return pontos;
}

function criarIluminacao(cena, comodos, grupo, energia) {
 const estados = energia.ambientes;
 for(const id of Object.keys(iluminacao))energia.registrar(id);
 const interruptores = [];
 // Coordenadas na face interna das paredes, junto aos acessos de cada sala.
 const entradas = {
  hall: [-3.81, 7.65, Math.PI/2], estar: [-4.19, 5.35, -Math.PI/2],
  jantar: [4.19, 7.65, Math.PI/2], cozinha: [11.19, 7.65, Math.PI/2],
  despensa: [18.19, 7.65, Math.PI/2], biblioteca: [-4.19, 12.35, -Math.PI/2],
  jardim: [4.19, 12.35, Math.PI/2], musica: [13.35, 10.19, 0], jogos: [-11.19, 7.65, -Math.PI/2],
  lavabo: [-18.19, 7.65, -Math.PI/2], escritorio: [.88, 2.83, Math.PI]
 };
 for(const [id, [x,z,rotacao]] of Object.entries(entradas)) {
  const interruptor = new THREE.Group();
  interruptor.name = 'interruptor-' + id;
  interruptor.position.set(x,1.35,z);
  interruptor.rotation.y = rotacao;
  const placa = new THREE.Mesh(new THREE.BoxGeometry(.14,.22,.035),
   new THREE.MeshStandardMaterial({color:0x786449,metalness:.65,roughness:.75}));
  const tecla = new THREE.Mesh(new THREE.BoxGeometry(.055,.09,.035),
   new THREE.MeshStandardMaterial({color:0xc5b99b,roughness:.8}));
  tecla.position.z=.025;
  interruptor.add(placa,tecla);
  const comando = {
   id, get ligado(){return energia.acesa(id);},
   alternar(){const resultado=energia.alternar(id);tecla.rotation.x=estados.get(id)?-.25:.25;return resultado;}
  };
  interruptor.userData.interruptor=comando;
  tecla.rotation.x=.25;
  interruptores.push({comando,tecla});
  grupo.add(interruptor);
 }
 const poeira=criarPoeira(cena);
 const ambiente=new THREE.HemisphereLight(0x93a2c6,0x614630,.07);
 const luzes=[0xffbd82,0xff9b52,0x729fff].map(cor=>{
  const luz=new THREE.SpotLight(cor,0,8,1.25,.75,2);
  luz.castShadow=true;
  luz.shadow.mapSize.set(256,256);
  luz.shadow.autoUpdate=false;
  luz.shadow.camera.near=.08;
  luz.shadow.bias=-.00015;
  luz.shadow.normalBias=.015;
  return luz;
 });
 const criarFoco=()=>{
  const luz=new THREE.SpotLight(0xffc892,0,12,.76,.63,2);
  luz.castShadow=true;
  luz.shadow.mapSize.set(1024,1024);
  luz.shadow.autoUpdate=false;
  luz.shadow.camera.near=.19;
  luz.shadow.bias=-.00025;
  luz.shadow.normalBias=.022;
  return luz;
 };
 const foco=criarFoco(), apoio=criarFoco();foco.userData.prioridadeSombra=3;
 // A luz do lustre divide a vaga de sombra com o luar do andar superior.
 Object.assign(luzes[0].userData,{prioridadeSombra:2,vagaSombra:'luz principal do andar',andar:'terreo'});
 cena.add(ambiente,...luzes,...luzes.map(luz=>luz.target),apoio,apoio.target,foco,foco.target);
 let anterior, assinaturaAnterior, ultimaSombra=-Infinity;
 const atualizar=(posicao, tempo, animacao=false) => {
  const {x,z}=posicao;
  if(posicao.y>4.44){for(const luz of [...luzes,foco,apoio])luz.intensity=0;for(const [id,comodo] of comodos)definirVisibilidade(comodo,id==='hall');anterior=null;return;}
  // Porão e subterrâneo: o térreo fica apagado e só a cozinha (topo da escada) mantém a decoração.
  if(posicao.y<-1.2){for(const luz of [...luzes,foco,apoio])luz.intensity=0;for(const [id,comodo] of comodos)definirVisibilidade(comodo,id==='cozinha'&&posicao.y>-3.2);anterior=null;return;}
  const atual=z>17?'hall':salas.find(s=>Math.abs(x-s.x)<=(s.l??7)/2 && Math.abs(z-s.z)<=(s.p??7)/2)?.id ?? 'escritorio';
  const ligado=energia.acesa(atual), dados=iluminacao[atual];
  poeira.material.uniforms.tempo.value=tempo*.001;
  luzes.forEach((luz,i)=>{
   const [lx,ly,lz,potencia]=dados[i];
   luz.position.set(lx,ly,lz);
   luz.target.position.set(dados[0][0],.35,dados[0][2]);
   const fator=ligado?[.37,.46,.48][i]:[0,.06,.09][i];
   luz.intensity=potencia*fator*(i===1?1+.04*Math.sin(tempo*.008):1);
   luz.distance=ligado?(i===0?8:5.5):(i===1?3:5.5);
  });
  const colocarFoco=(luz,id,fator)=>{
   const [fx,fy,fz,potencia,alvo]=iluminacao[id][3];
   luz.position.set(fx,fy,fz);
   luz.target.position.set(...alvo);
   luz.intensity=potencia*fator;
   luz.color.setHex(id==='jardim'?0x98c7fd:0xffd0a0);
  };
  colocarFoco(foco,atual,ligado?.40:0);
  const proximo=vizinhos[atual].filter(id=>energia.acesa(id)).reduce((melhor,id)=>{
   const [lx,,lz]=iluminacao[id][0];
   const distancia=(lx-x)**2+(lz-z)**2;
   return distancia<melhor.distancia?{id,distancia}:melhor;
  },{distancia:Infinity});
  colocarFoco(apoio,proximo.id??atual,proximo.id ? .26 : 0);
  const assinatura=atual+':'+energia.disponivel+':'+energia.iluminacaoTotal+':'+[...estados.values()].join(',');
  if(assinatura!==assinaturaAnterior || (animacao && tempo-ultimaSombra>80)){
   for(const luz of [...luzes,foco,apoio])luz.shadow.needsUpdate=luz.intensity>0;
   ultimaSombra=tempo;
   assinaturaAnterior=assinatura;
  }
  if(atual===anterior)return;
  anterior=atual;
  poeira.position.set(dados[0][0],atual==='hall'?.88:0,dados[0][2]);
  const visiveis=new Set([atual,...vizinhos[atual]]);
  for(const id of vizinhos[atual]) for(const vizinho of vizinhos[id]) visiveis.add(vizinho);
  for(const [id,comodo] of comodos) definirVisibilidade(comodo,visiveis.has(id));
 };
 atualizar.estados=estados;
 grupo.traverse(o=>{if(o.material?.emissive?.getHex()){let id='escritorio';for(const [chave,comodo] of comodos){for(let pai=o;pai;pai=pai.parent)if(pai===comodo)id=chave;}energia.registrarMaterial(id,o.material);}});
 atualizar.reiniciar=()=>{
  energia.reiniciar();
  for(const {tecla} of interruptores)tecla.rotation.x=.25;
 };
 return atualizar;
}

export function construirMansao(cena,fisica,grupo,mecanismos,acessos,energia) {
 const material=criarMateriais();
 material.cortina=material.veludo.clone();
 const mansao = new THREE.Group();
 const comodos = new Map();
 mansao.name = 'mansão · térreo';
 grupo.add(mansao);
 for(const sala of salas){
  const comodo = new THREE.Group();
  comodo.name = sala.nome;
  comodos.set(sala.id,comodo);
  mansao.add(comodo);
  const h=bancada(comodo,fisica,material,mecanismos,0,acessos);
  fisica.areas.push({x:sala.x,z:sala.z,l:sala.l??7,p:sala.p??7,permite:()=>acessos.permite(sala.id)});
  construirSala(h,sala);
  marcarArquitetura(comodo);
  const deslocamento = sala.id==='jardim' ? -7 : sala.id==='musica' ? 7 : 0;
  const decoracao = deslocamento ? h.sub('decoração',deslocamento,0,0).grupo : comodo;
  decorarComodo[sala.id](deslocamento ? bancada(decoracao,fisica,material,mecanismos,deslocamento,acessos) : h);
  if(sala.id==='hall'){const existentes=new Set(comodo.children);construirGaleria(h,fisica);for(const filho of comodo.children)if(!existentes.has(filho))marcarArquitetura(filho);}
  envelhecerSala(h,sala);
  compactarCenario(comodo);
  separarDecoracao(comodo);
 }
 return criarIluminacao(cena,comodos,grupo,energia);
}
