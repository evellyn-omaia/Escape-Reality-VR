import * as THREE from 'three';
import {RoomEnvironment} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js';
import {perfis,configurarReflexos} from './qualidade.js';
import {ResolucaoDinamica,SeletorAutomatico} from './resolucao-dinamica.js';
export class Renderizador {
 constructor(elemento){
  this.webgl=new THREE.WebGLRenderer({antialias:true});
  this.webgl.outputColorSpace=THREE.SRGBColorSpace;
  this.webgl.toneMapping=THREE.ACESFilmicToneMapping;this.webgl.toneMappingExposure=1.05;
  this.webgl.shadowMap.type=THREE.PCFSoftShadowMap;
  elemento.append(this.webgl.domElement);
  this.posicaoEspelho=new THREE.Vector3();this.originais=new WeakMap();
  this.adaptacao=true;this.resolucaoDinamica=true;this.reflexosAtivos=true;this.dinamica=new ResolucaoDinamica(ratio=>this.definirRatio(ratio));this.seletor=new SeletorAutomatico();
  this.metalEspelho=new THREE.MeshStandardMaterial({color:0x7b868b,metalness:1,roughness:.22});
  this.qualidade('automatica');
 }
 definirRatio(ratio){if(Math.abs(this.webgl.getPixelRatio()-ratio)<.001)return;this.webgl.setPixelRatio(ratio);}
 redimensionar(camera){this.webgl.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.updateProjectionMatrix();this.dinamica.reiniciar();}
 iluminarMateriais(cena){
  const ambiente=new RoomEnvironment(),gerador=new THREE.PMREMGenerator(this.webgl);
  this.reflexos=gerador.fromScene(ambiente,.028);cena.environment=this.reflexos.texture;cena.environmentIntensity=.045;
  ambiente.dispose();gerador.dispose();
 }
 configurarCena(cena,camera){
  this.cena=cena;this.cameraPrincipal=camera;this.espelhos=configurarReflexos(cena,this);
  for(const espelho of this.espelhos)this.originais.set(espelho,{material:espelho.material});
  // Executa antes do passe de sombras em qualquer chamada de render da câmera principal.
  const anterior=cena.onBeforeRender;
  cena.onBeforeRender=(renderer,scene,cam,...resto)=>{if(cam===this.cameraPrincipal)this.ajustarVagas(cam);return anterior.call(cena,renderer,scene,cam,...resto);};
  this.aplicarPerfil();
 }
 qualidade(nivel){
  this.nivel=nivel==='automatica'||perfis[nivel]?nivel:'media';
  this.efetivo=this.nivel==='automatica'?'media':this.nivel;
  this.perfil=perfis[this.efetivo];this.dinamica.reiniciar();this.seletor.reiniciar();
  this.definirRatio(Math.min(devicePixelRatio,this.perfil.pixelRatio));
  this.webgl.shadowMap.enabled=this.perfil.sombras>0;
  if(this.cena)this.aplicarPerfil();
 }
 aplicarPerfil(){
  const luzes=[];const anisotropia=Math.min(this.perfil.anisotropia,this.webgl.capabilities.getMaxAnisotropy());
  this.cena.traverse(o=>{
   if(o.isLight&&o.shadow){if(!this.originais.has(o))this.originais.set(o,{sombra:o.castShadow,tamanho:o.shadow.mapSize.x});if(this.originais.get(o).sombra)luzes.push(o);}
   for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)for(const t of Object.values(m))if(t?.isTexture&&t.anisotropy!==anisotropia){t.anisotropy=anisotropia;t.needsUpdate=true;}
  });
  // Slots estáveis evitam mudanças nos shaders ao circular entre ambientes.
  luzes.sort((a,b)=>(b.userData.prioridadeSombra??0)-(a.userData.prioridadeSombra??0)||this.originais.get(b).tamanho-this.originais.get(a).tamanho);
  // Luzes com a mesma "vagaSombra" (uma por andar, todas SpotLight) ocupam uma única vaga.
  const grupos=new Map();this.vagasCompartilhadas=[];
  let usadas=0;
  for(const luz of luzes){
   const chave=luz.userData.vagaSombra;
   if(chave&&grupos.has(chave)){grupos.get(chave).push(luz);continue;}
   const permitir=!(this.efetivo==='media'&&luz.isPointLight)&&usadas<this.perfil.sombras;
   luz.castShadow=permitir;if(permitir)usadas++;
   if(chave){const membros=[luz];grupos.set(chave,membros);if(permitir)this.vagasCompartilhadas.push(membros);}
  }
  for(const luz of luzes){
   const tamanho=Math.min(this.originais.get(luz).tamanho,this.perfil.mapaSombra);
   if(luz.shadow.mapSize.x!==tamanho){luz.shadow.map?.dispose();luz.shadow.map=null;luz.shadow.mapSize.set(tamanho,tamanho);}
   luz.shadow.needsUpdate=true;
  }
  for(const membros of grupos.values())for(const luz of membros)if(!this.vagasCompartilhadas.includes(membros))luz.castShadow=false;
  this.andarVagas=null;if(this.cameraPrincipal)this.ajustarVagas(this.cameraPrincipal);
  for(const espelho of this.espelhos){
   espelho.material=this.perfil.reflexo&&this.reflexosAtivos?this.originais.get(espelho).material:this.metalEspelho;
   const alvo=espelho.getRenderTarget(),largura=this.perfil.reflexo||128,altura=Math.round(largura*4/3);
   if(alvo.width!==largura||alvo.height!==altura)alvo.setSize(largura,altura);
   espelho.userData.invalidarReflexo=true;
  }
  this.webgl.shadowMap.enabled=this.perfil.sombras>0;this.webgl.shadowMap.needsUpdate=true;
 }
 // Exatamente um membro de cada vaga compartilhada projeta sombra: o do andar da câmera.
 // A quantidade de sombras por tipo de luz não muda, portanto os shaders não são recompilados.
 ajustarVagas(camera){
  const andar=camera.position.y>4.44?'superior':'terreo';
  if(andar===this.andarVagas)return;
  this.andarVagas=andar;
  for(const membros of this.vagasCompartilhadas){
   const escolhida=membros.find(l=>l.userData.andar===andar)??membros[0];
   for(const luz of membros){
    const projetar=luz===escolhida;
    if(luz.castShadow!==projetar){luz.castShadow=projetar;if(projetar)luz.shadow.needsUpdate=true;}
   }
  }
 }
 definirResolucaoDinamica(ativa){this.resolucaoDinamica=ativa;this.dinamica.reiniciar();if(!ativa)this.definirRatio(Math.min(devicePixelRatio,this.perfil.pixelRatio));}
 definirReflexos(ativos){this.reflexosAtivos=ativos;if(this.cena)this.aplicarPerfil();}
 atualizar(ms,tempo,ativo){
  const maximo=Math.min(devicePixelRatio,this.perfil.pixelRatio),minimo=Math.min(maximo,.55);
  if(this.resolucaoDinamica)this.dinamica.observar(ms,tempo,ativo,this.webgl.getPixelRatio(),minimo,maximo,this.efetivo==='baixa'?60:30);
  if(!this.adaptacao)return;
  if(this.nivel!=='automatica'||!ativo||ms>250){this.seletor.pausar();return;}
  const proximo=this.seletor.avaliar(this.efetivo,this.dinamica.media,tempo,this.webgl.getPixelRatio(),maximo);
  if(proximo){
   this.efetivo=proximo;this.perfil=perfis[proximo];
   this.definirRatio(Math.min(devicePixelRatio,this.perfil.pixelRatio));
   this.aplicarPerfil();this.dinamica.reiniciar();
  }
 }
}
