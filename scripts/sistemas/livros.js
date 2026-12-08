import * as THREE from 'three';
import {desenharPagina,desenharCapa} from './paginas.js';

// Modelos de leitura usados na inspeção do inventário (computador e VR).
// Apenas a dupla de páginas atual recebe texturas em alta resolução; as demais são descartadas.
const textura=canvas=>{const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
const papel=new THREE.MeshStandardMaterial({color:0xe9dcbc,roughness:1});
const suavizar=t=>t<0?0:t>1?1:t*t*(3-2*t);

class CacheTexturas{
 constructor(gerar,limite=4){this.gerar=gerar;this.limite=limite;this.mapa=new Map();}
 obter(chave){
  if(this.mapa.has(chave)){const t=this.mapa.get(chave);this.mapa.delete(chave);this.mapa.set(chave,t);return t;}
  const t=this.gerar(chave);this.mapa.set(chave,t);
  while(this.mapa.size>this.limite){const [k,v]=this.mapa.entries().next().value;this.mapa.delete(k);v?.dispose?.();}
  return t;
 }
 descartar(){for(const t of this.mapa.values())t?.dispose?.();this.mapa.clear();}
}

/** Folha com frente e verso. */
export class LeitorFolha{
 constructor(doc){
  this.doc=doc;this.tipo='folha';const [w,h]=doc.dimensoes??[.2,.28],escala=1/Math.max(w,h);
  this.proporcao=w/h;this.texturas=doc.paginas.map(p=>textura(desenharPagina({...p,numero:undefined,proporcao:this.proporcao})));
  const borda=new THREE.MeshStandardMaterial({color:0xd8c8a4,roughness:1});
  this.materiais=[borda,borda,borda,borda,new THREE.MeshStandardMaterial({map:this.texturas[0],roughness:1}),new THREE.MeshStandardMaterial({map:this.texturas[1]??this.texturas[0],roughness:1})];
  this.malha=new THREE.Mesh(new THREE.BoxGeometry(w*escala,h*escala,.006),this.materiais);
  this.grupo=new THREE.Group();this.grupo.add(this.malha);this.face=0;this.alvoRotacao=0;
 }
 get animando(){return Math.abs(this.malha.rotation.y-this.alvoRotacao)>.001;}
 virar(){this.face=1-this.face;this.alvoRotacao=this.face*Math.PI;return 'pagina';}
 atualizar(dt){const d=this.alvoRotacao-this.malha.rotation.y;this.malha.rotation.y+=Math.sign(d)*Math.min(Math.abs(d),dt*5);}
 estado(){return this.face?'Verso':'Frente';}
 modoVR(){for(const m of this.materiais.slice(4)){m.emissive=new THREE.Color(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=.85;m.needsUpdate=true;}}
 paginaAtual(){return [{...this.doc.paginas[this.face],proporcao:this.proporcao}];}
 dispose(){this.texturas.forEach(t=>t.dispose());this.materiais.forEach(m=>m.dispose());this.malha.geometry.dispose();}
}

/** Livro com capa articulada e páginas que viram sobre a lombada. */
export class LeitorLivro{
 constructor(doc){
  this.doc=doc;this.tipo='livro';const [w0,h0]=doc.dimensoes??[.2,.27],k=1/Math.max(w0,h0);const w=w0*k,h=h0*k,t=.06;this.w=w;this.h=h;
  this.paginas=doc.paginas.map(p=>({...p,proporcao:w0/h0}));this.total=this.paginas.length;this.duplas=Math.ceil((this.total+1)/2);this.dupla=0;
  this.cache=new CacheTexturas(i=>i===null||i<0||i>=this.total?null:textura(desenharPagina(this.paginas[i])));
  this.capaTex=textura(desenharCapa(doc.capa));this.versoTex=textura(desenharCapa({...doc.capa,verso:true}));
  const cor=new THREE.Color(doc.capa?.cor??'#5a2a22');
  const couro=new THREE.MeshStandardMaterial({color:cor,roughness:.75});
  this.grupo=new THREE.Group();const corpo=new THREE.Group();this.corpo=corpo;this.grupo.add(corpo);
  // Contracapa (fundo) e bloco de páginas.
  const contracapa=new THREE.Mesh(new THREE.BoxGeometry(w,h,.012),[couro,couro,couro,couro,couro,new THREE.MeshStandardMaterial({map:this.versoTex,roughness:.8})]);
  contracapa.position.set(w/2,0,-t/2);corpo.add(contracapa);
  const bloco=new THREE.Mesh(new THREE.BoxGeometry(w*.97,h*.97,t-.016),papel);bloco.position.set(w*.97/2,0,0);corpo.add(bloco);
  const lombada=new THREE.Mesh(new THREE.BoxGeometry(.03,h,t+.01),couro);lombada.position.set(-.01,0,0);corpo.add(lombada);
  // Página direita da dupla aberta (sobre o bloco).
  this.matDireita=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1});
  this.direita=new THREE.Mesh(new THREE.PlaneGeometry(w*.95,h*.95),this.matDireita);this.direita.position.set(w*.95/2+.01,0,t/2-.007);corpo.add(this.direita);
  // Capa articulada na lombada; o verso interno recebe a página esquerda quando aberta.
  this.pivoCapa=new THREE.Group();this.pivoCapa.position.set(0,0,t/2);corpo.add(this.pivoCapa);
  this.matEsquerda=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1});
  const capa=new THREE.Mesh(new THREE.BoxGeometry(w,h,.012),[couro,couro,couro,couro,new THREE.MeshStandardMaterial({map:this.capaTex,roughness:.8}),this.matEsquerda]);
  capa.position.set(w/2,0,.002);this.pivoCapa.add(capa);
  // Folha que vira durante a troca de páginas.
  this.pivoFolha=new THREE.Group();this.pivoFolha.position.set(0,0,t/2-.004);corpo.add(this.pivoFolha);
  this.matFolhaFrente=new THREE.MeshStandardMaterial({roughness:1});this.matFolhaVerso=new THREE.MeshStandardMaterial({roughness:1});
  const folha=new THREE.Mesh(new THREE.BoxGeometry(w*.95,h*.95,.002),[papel,papel,papel,papel,this.matFolhaFrente,this.matFolhaVerso]);folha.position.set(w*.95/2+.01,0,0);this.pivoFolha.add(folha);this.pivoFolha.visible=false;
  this.abertura=0;this.alvoAbertura=0;this.giro=0;this.alvoGiro=0;this.virando=null;
  corpo.position.x=-w/2;this.aplicarDupla();
 }
 get aberto(){return this.alvoAbertura===1;}
 get animando(){return this.abertura!==this.alvoAbertura||this.giro!==this.alvoGiro||!!this.virando;}
 definirMapa(material,indice){const mapa=this.cache.obter(indice);material.map=mapa;material.color.set(mapa?0xffffff:0xe9dcbc);if(this.vr){material.emissiveMap=mapa;material.emissive.set(mapa?0xffffff:0x9a907a);material.emissiveIntensity=.85;}material.needsUpdate=true;}
 modoVR(){this.vr=true;this.grupo.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material])if(m.isMeshStandardMaterial&&m!==papel){if(m.map){m.emissiveMap=m.map;m.emissive.set(0xffffff);m.emissiveIntensity=.85;}else{m.emissive.copy(m.color).multiplyScalar(.6);}m.needsUpdate=true;}});this.aplicarDupla();}
 indices(dupla=this.dupla){return [dupla===0?null:2*dupla-1,2*dupla<this.total?2*dupla:null];}
 aplicarDupla(){const [e,d]=this.indices();this.definirMapa(this.matEsquerda,e);this.definirMapa(this.matDireita,d);}
 abrir(){if(this.aberto)return null;this.alvoAbertura=1;this.alvoGiro=0;return 'livro-abrir';}
 fechar(){if(!this.aberto)return null;this.alvoAbertura=0;return 'livro-fechar';}
 mostrarContracapa(){this.fechar();this.alvoGiro=this.alvoGiro?0:1;return 'papel';}
 virar(direcao){
  if(!this.aberto||this.virando)return null;const nova=this.dupla+direcao;if(nova<0||nova>=this.duplas)return null;
  const [eAntiga,dAntiga]=this.indices(),[eNova,dNova]=this.indices(nova);
  // Avançar: a folha leva a página direita antiga e revela a nova esquerda no verso.
  if(direcao>0){this.definirMapa(this.matFolhaFrente,dAntiga);this.definirMapa(this.matFolhaVerso,eNova);this.definirMapa(this.matDireita,dNova);}
  else{this.definirMapa(this.matFolhaFrente,dNova);this.definirMapa(this.matFolhaVerso,eAntiga);this.definirMapa(this.matEsquerda,eNova);}
  this.virando={direcao,t:0,nova};this.pivoFolha.visible=true;this.pivoFolha.rotation.y=direcao>0?0:-Math.PI;return 'pagina';
 }
 atualizar(dt){
  const passo=(v,alvo,vel)=>{const d=alvo-v;return Math.abs(d)<.002?alvo:v+Math.sign(d)*Math.min(Math.abs(d),dt*vel);};
  this.abertura=passo(this.abertura,this.alvoAbertura,1.8);this.giro=passo(this.giro,this.alvoGiro,2.2);
  this.pivoCapa.rotation.y=-Math.PI*suavizar(this.abertura);
  this.corpo.position.x=-this.w/2+this.w/2*suavizar(this.abertura);
  this.grupo.rotation.y=Math.PI*suavizar(this.giro);
  if(this.virando){
   const v=this.virando;v.t=Math.min(1,v.t+dt*2.4);const s=suavizar(v.t);
   this.pivoFolha.rotation.y=v.direcao>0?-Math.PI*s:-Math.PI*(1-s);
   if(v.t>=1){this.dupla=v.nova;this.aplicarDupla();this.pivoFolha.visible=false;this.virando=null;}
  }
 }
 estado(){
  if(!this.aberto)return this.alvoGiro?'Contracapa':'Capa · livro fechado';
  const [e,d]=this.indices(),nums=[e,d].filter(v=>v!==null).map(v=>v+1);
  return nums.length?`Página${nums.length>1?'s':''} ${nums.join('–')} de ${this.total}`:`Guarda · ${this.total} páginas`;
 }
 paginaAtual(){if(!this.aberto)return [];return this.indices().filter(v=>v!==null).map(i=>this.paginas[i]);}
 dispose(){this.cache.descartar();this.capaTex.dispose();this.versoTex.dispose();this.grupo.traverse(o=>{if(o.isMesh){o.geometry.dispose();}});}
}

// ---------- Objetos do mundo (baixa resolução, sempre legíveis de perto) ----------
const texturasMundo=new Map();
function texturaMundo(chave,gerar){if(!texturasMundo.has(chave))texturasMundo.set(chave,textura(gerar()));return texturasMundo.get(chave);}
/** Folha deitada sobre uma superfície (face +Y = frente). */
export function criarFolhaMundo(id,doc){
 const [w,h]=doc.dimensoes??[.2,.28];
 const frente=texturaMundo(id+':0',()=>desenharPagina({...doc.paginas[0],numero:undefined,proporcao:w/h},undefined,{escala:.5}));
 const verso=texturaMundo(id+':1',()=>desenharPagina({...(doc.paginas[1]??doc.paginas[0]),numero:undefined,proporcao:w/h},undefined,{escala:.5}));
 verso.center.set(.5,.5);verso.rotation=Math.PI;
 const borda=new THREE.MeshStandardMaterial({color:0xd3c19c,roughness:1});
 // BoxGeometry ao longo de X (largura) e Z (altura do papel): +Y frente, −Y verso.
 const folha=new THREE.Mesh(new THREE.BoxGeometry(w,.004,h),[borda,borda,new THREE.MeshStandardMaterial({map:frente,roughness:1}),new THREE.MeshStandardMaterial({map:verso,roughness:1}),borda,borda]);
 folha.name=doc.nome;folha.castShadow=folha.receiveShadow=true;folha.userData.documento=id;
 // A textura do canvas tem o topo em v=1; na face +Y, v cresce para −Z: o topo fica afastado do jogador ao ler de frente.
 return folha;
}
/** Livro fechado (capa na face +Y). */
export function criarLivroMundo(id,doc){
 const [w,h]=doc.dimensoes??[.2,.27],t=.035;
 const capa=texturaMundo(id+':capa',()=>desenharCapa(doc.capa,undefined,{escala:.4}));
 const cor=new THREE.Color(doc.capa?.cor??'#5a2a22'),couro=new THREE.MeshStandardMaterial({color:cor,roughness:.75});
 const grupo=new THREE.Group();grupo.name=doc.nome;grupo.userData.documento=id;
 const corpo=new THREE.Mesh(new THREE.BoxGeometry(w,t,h),[couro,papel,new THREE.MeshStandardMaterial({map:capa,roughness:.8}),couro,papel,papel]);
 corpo.castShadow=corpo.receiveShadow=true;grupo.add(corpo);
 const lomb=new THREE.Mesh(new THREE.BoxGeometry(.012,t+.004,h+.004),couro);lomb.position.x=-w/2;grupo.add(lomb);
 return grupo;
}
