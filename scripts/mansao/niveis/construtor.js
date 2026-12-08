import * as THREE from 'three';
import {bancada,compactarCenario} from '../terreo/cenografia.js';
import {marcarArquitetura,separarDecoracao,definirVisibilidade} from '../visibilidade.js';
import {materialPBR} from '../terreo/materiais.js';

// Materiais dos níveis novos: reutilizam as texturas PBR já carregadas pela mansão.
let cache=null;
export function materiaisNiveis(base){
 if(cache)return cache;
 const cor=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 cache={
  ...base,
  concreto:materialPBR('Plaster001',0x8a877f,2,2),
  concretoEscuro:materialPBR('Plaster001',0x5d5b57,2,2),
  tijolo:materialPBR('Tiles001',0x7a4a36,3,2),
  pisoPedra:materialPBR('Tiles001',0x6c665c,3,3),
  metal:materialPBR('Metal032',0x8c9094,1,1,1),
  metalPintado:cor(0x41504a,.55,.45),
  ferrugem:cor(0x6b3d24,.9,.3),
  tabua:materialPBR('WoodFloor055',0x8a6a4c,2,2),
  madeiraVelha:materialPBR('Wood051',0x6d5039,1,1),
  lampadaAcesa:new THREE.MeshStandardMaterial({color:0xfff1c8,emissive:0xffd890,emissiveIntensity:2.2}),
  lampadaApagada:cor(0x3a3833,.4),
  emergencia:new THREE.MeshStandardMaterial({color:0x7a1010,emissive:0xff2a1a,emissiveIntensity:1.6}),
  tela:new THREE.MeshStandardMaterial({color:0x0b1a14,emissive:0x2fbf7a,emissiveIntensity:.9,roughness:.3}),
  telaApagada:cor(0x0c0f0e,.3),
  indicadorVerde:new THREE.MeshStandardMaterial({color:0x103a18,emissive:0x2bff5a,emissiveIntensity:0}),
  indicadorVermelho:new THREE.MeshStandardMaterial({color:0x3a1010,emissive:0xff3020,emissiveIntensity:1.4}),
  lencol:cor(0xcfc8b8,.95),
  papelVelho:cor(0xd8c9a3,.9),
  vidroLab:new THREE.MeshStandardMaterial({color:0x9fd8d0,roughness:.1,transparent:true,opacity:.35,depthWrite:false}),
  liquido:new THREE.MeshStandardMaterial({color:0x2a8f7a,emissive:0x1e7a66,emissiveIntensity:.8,roughness:.2})
 };
 return cache;
}

// Constrói salas retangulares com piso, teto e paredes com vãos nas portas compartilhadas.
// portas: [{x,z,largura,altura}] em coordenadas do mundo, sobre a divisa entre duas salas.
export function construirSalas(grupoNivel,fisica,m,mecanismos,acessos,{y,altura,salas,portas,parede,piso,teto}){
 const resultado=[];
 for(const sala of salas){
  const comodo=new THREE.Group();comodo.name=sala.nome;comodo.position.set(sala.x,y,sala.z);grupoNivel.add(comodo);
  const h=bancada(comodo,fisica,m,mecanismos,0,acessos,true);
  const {l,p}=sala,alt=sala.altura??altura;
  if(!sala.semPiso)h.caixa('piso',0,-.06,0,l,.12,p,sala.piso??piso);
  if(!sala.semTeto)h.caixa('teto',0,alt+.06,0,l,.12,p,sala.teto??teto);
  const lados=[
   {eixo:'x',fixo:p/2,sinal:1},{eixo:'x',fixo:-p/2,sinal:-1},
   {eixo:'z',fixo:l/2,sinal:1},{eixo:'z',fixo:-l/2,sinal:-1}
  ];
  for(const lado of lados){
   const extensao=lado.eixo==='x'?l:p,metade=extensao/2;
   const vaos=portas.map(d=>({...d,dx:d.x-sala.x,dz:d.z-sala.z})).filter(d=>lado.eixo==='x'
    ?Math.abs(d.dz-lado.fixo)<.05&&Math.abs(d.dx)<metade
    :Math.abs(d.dx-lado.fixo)<.05&&Math.abs(d.dz)<metade)
    .map(d=>{const c=lado.eixo==='x'?d.dx:d.dz,w=d.largura??1.4;return [c-w/2,c+w/2,d.altura??2.3];}).sort((a,b)=>a[0]-b[0]);
   let inicio=-metade;
   const trecho=(a,b,base=0,topo=alt)=>{
    if(b-a<.02||topo-base<.02)return;
    const c=(a+b)/2,fixo=lado.fixo-lado.sinal*.06;
    const [x,z,lx,lz]=lado.eixo==='x'?[c,fixo,b-a,.12]:[fixo,c,.12,b-a];
    h.caixa('parede',x,(base+topo)/2,z,lx,topo-base,lz,sala.parede??parede);
    if(base<.1)fisica.registrar(sala.x+x,sala.z+z,Math.max(lx,.12),Math.max(lz,.12),y,y+topo);
   };
   for(const [a,b,altVao] of vaos){trecho(inicio,a);trecho(a,b,altVao);inicio=b;}
   trecho(inicio,metade);
  }
  marcarArquitetura(comodo);
  if(!sala.semPiso)fisica.registrarPiso(sala.x,sala.z,l,p,y);
  resultado.push({sala,h,grupo:comodo});
 }
 return resultado;
}

export function finalizarSalas(salas){for(const {grupo} of salas){compactarCenario(grupo);separarDecoracao(grupo);}}

// Mostra a decoração apenas das salas próximas, como no andar superior.
export function atualizarVisibilidade(salas,posicao,ativo){
 for(const {grupo,sala} of salas){
  if(!grupo.decoracaoCenario)continue;
  const anterior=grupo.decoracaoCenario.visible,limite=anterior?13:11;
  definirVisibilidade(grupo,ativo&&Math.hypot(posicao.x-sala.x,posicao.z-sala.z)<limite);
 }
}

// Duas luzes pontuais sem sombra, reposicionadas nas âncoras mais próximas do nível atual.
// Âncoras com "faixa" [min,max] só valem com a câmera nessa altura (evita luz atravessando pisos).
// Intensidade zero em vez de "visible=false": a quantidade de luzes nos shaders não muda.
export class LuzesNiveis{
 constructor(cena){
  this.luzes=[0,1].map(()=>{const l=new THREE.PointLight(0xffd2a0,0,9,2);l.castShadow=false;cena.add(l);return l;});
 }
 atualizar(posicao,ancoras){
  const ordenadas=ancoras.filter(a=>(!a.faixa||posicao.y>=a.faixa[0]&&posicao.y<a.faixa[1])&&a.ativa()).sort((a,b)=>a.posicao.distanceToSquared(posicao)-b.posicao.distanceToSquared(posicao));
  this.luzes.forEach((luz,i)=>{
   const a=ordenadas[i];
   if(!a){luz.intensity=0;return;}
   luz.position.copy(a.posicao);luz.color.setHex(a.cor);luz.intensity=a.intensidade;luz.distance=a.distancia??9;
  });
 }
}
export const ancora=(x,y,z,cor,intensidade,ativa=()=>true,distancia=9)=>({posicao:new THREE.Vector3(x,y,z),cor,intensidade,ativa,distancia});

// Objeto interativo genérico (lido por Interacao via userData.acaoJogo).
export function tornarInterativo(objeto,rotulo,acionar){
 objeto.userData.preparacaoEnigma=true;
 objeto.userData.acaoJogo={rotulo:typeof rotulo==='function'?rotulo:()=>rotulo,acionar};
 return objeto;
}
