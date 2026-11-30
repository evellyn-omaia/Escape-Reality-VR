import * as THREE from 'three';
import {bancada, compactarCenario} from './terreo/cenografia.js';
import {criarMateriais} from './terreo/materiais.js';
import {construirSala, ligacoesTerreo, salas} from './terreo/planta.js';
import {decorarComodo} from './terreo/comodos.js';
import {construirGaleria} from './terreo/estrutura-superior.js';

// Luzes compartilhadas para manter o mesmo conjunto de shaders ao circular.
const iluminacao = {
 hall: [[0,4.56,11.41,132],[.14,2.72,6.3,48],[-3.66,4.91,13.22,97],[.2,4.44,11.48,112,[-1.23,.3,12.1]]],
 estar: [[-7.5,2.71,6.54,66],[-7.5,.59,9.32,24],[-8.94,2.26,3.28,43],[-7.38,2.81,6.85,70,[-7.77,0,7.45]]],
 jantar: [[7.5,2.74,6.49,80],[7.43,1.3,6.5,13],[8.95,2.22,9.67,65],[7.58,2.81,6.47,84,[7.5,.73,6.54]]],
 cozinha: [[14.5,2.86,7.17,56],[14.51,1.59,3.95,32],[16.62,2.12,3.33,54],[14.5,2.95,7.34,62,[14.5,.69,7.77]]],
 despensa: [[21.6,2.62,6.56,39],[21.58,1.26,6.63,12],[23.9,2.63,9.5,0],[21.58,2.75,6.23,56,[21.3,.61,6.63]]],
 biblioteca: [[-7.53,2.78,13.29,64],[-8.12,1.26,12.36,17],[-8.37,2.24,16.69,54],[-7.74,2.81,13.27,56,[-7.54,.69,12.62]]],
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

function criarIluminacao(cena, comodos) {
 const poeira=criarPoeira(cena);
 const ambiente=new THREE.HemisphereLight(0x93a2c6,0x614630,.26);
 const luzes=[0xffbd82,0xff9b52,0x729fff].map((cor,i)=>new THREE.PointLight(cor,0,i===0?9:6,2));
 const apoio=new THREE.PointLight(0xffb77b,0,6,2);
 const foco=new THREE.SpotLight(0xffc892,0,12,.76,.63,2);
 foco.castShadow=true;
 foco.shadow.mapSize.set(1024,1024);
 foco.shadow.camera.near=.19;
 foco.shadow.bias=-.00025;
 foco.shadow.normalBias=.022;
 foco.shadow.autoUpdate=false;
 cena.add(ambiente,...luzes,apoio,foco,foco.target);
 let anterior, ultimaSombra=-Infinity;
 return (posicao, tempo, animacao=false) => {
  const {x,z}=posicao;
  const atual=z>17?'hall':salas.find(s=>Math.abs(x-s.x)<=(s.l??7)/2 && Math.abs(z-s.z)<=(s.p??7)/2)?.id ?? 'escritorio';
  const mudou=atual!==anterior;
  anterior=atual;
  const dados=iluminacao[atual];
  poeira.material.uniforms.tempo.value=tempo*.001;
  luzes[1].intensity=dados[1][3]*(.46 + .026*Math.sin(tempo*.008) + .017*Math.sin(tempo*.021));
  const proximo=vizinhos[atual].filter(id=>id!=='jardim').reduce((melhor,id)=>{
   const [lx,,lz]=iluminacao[id][0];
   const distancia=(lx-x)**2+(lz-z)**2;
   return distancia<melhor.distancia?{id,distancia}:melhor;
  },{distancia:Infinity});
  if(proximo.id){
   const [lx,ly,lz,potencia]=iluminacao[proximo.id][0];
   apoio.position.set(lx,ly,lz);
   apoio.intensity=potencia*.26;
  }
  if(mudou || (animacao && tempo-ultimaSombra>80) || tempo-ultimaSombra>850) {
   ultimaSombra=tempo;
   foco.shadow.needsUpdate=true;
  }
  if(!mudou)return;
  poeira.position.set(dados[0][0],atual==='hall'?.88:0,dados[0][2]);
  const visiveis = new Set([atual,...vizinhos[atual]]);
  for(const id of vizinhos[atual]) for(const vizinho of vizinhos[id]) visiveis.add(vizinho);
  for(const [id,comodo] of comodos) comodo.visible=visiveis.has(id);
  luzes.forEach((luz,i)=>{
   const [x,y,z,potencia]=dados[i];
   luz.position.set(x,y,z); luz.intensity=potencia*[.37,.46,.48][i];
  });
  const [fx,fy,fz,potencia,alvo]=dados[3];
  foco.position.set(fx,fy,fz);
  foco.target.position.set(...alvo);
  foco.intensity=potencia*.40;
  foco.color.setHex(atual==='jardim'?0x98c7fd:0xffd0a0);
 };
}

export function construirMansao(cena,fisica,grupo,mecanismos) {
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
  const h=bancada(comodo,fisica,material,mecanismos);
  construirSala(h,sala);
  const deslocamento = sala.id==='jardim' ? -7 : sala.id==='musica' ? 7 : 0;
  const decoracao = deslocamento ? h.sub('decoração',deslocamento,0,0).grupo : comodo;
  decorarComodo[sala.id](deslocamento ? bancada(decoracao,fisica,material,mecanismos,deslocamento) : h);
  if(sala.id==='hall') construirGaleria(h,fisica);
  compactarCenario(comodo);
 }
 return criarIluminacao(cena,comodos);
}
