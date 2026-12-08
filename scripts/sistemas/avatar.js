import * as THREE from 'three';
// Investigador(a) de baixa contagem de polígonos, desenhado somente durante a renderização dos espelhos.
// Na câmera principal fica invisível: não obstrui a primeira pessoa nem participa do raycast.
export class AvatarReflexo{
 constructor(cena){
  const c=(color,roughness=.8)=>new THREE.MeshStandardMaterial({color,roughness});
  const casaco=c(0x3b2f25),calca=c(0x24252a),pele=c(0xc99b7a,.6),cabelo=c(0x2a1c14),couro=c(0x1d1611,.5),metal=new THREE.MeshStandardMaterial({color:0x8a8f94,metalness:.8,roughness:.3});
  this.grupo=new THREE.Group();this.grupo.name='personagem no reflexo';this.grupo.visible=false;cena.add(this.grupo);
  const parte=(geo,mat,x,y,z,pai=this.grupo)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=false;o.raycast=()=>{};pai.add(o);return o;};
  parte(new THREE.CapsuleGeometry(.19,.5,4,10),casaco,0,1.18,0);
  parte(new THREE.CylinderGeometry(.2,.24,.28,10),casaco,0,.86,0);
  this.cabeca=parte(new THREE.SphereGeometry(.115,14,10),pele,0,1.6,.02);
  parte(new THREE.SphereGeometry(.12,12,8,0,Math.PI*2,0,Math.PI*.55),cabelo,0,1.63,.0);
  parte(new THREE.CylinderGeometry(.05,.05,.08,8),pele,0,1.47,0);
  const membro=(x,y,r,comp,mat)=>{const pivo=new THREE.Group();pivo.position.set(x,y,0);this.grupo.add(pivo);parte(new THREE.CapsuleGeometry(r,comp,3,8),mat,0,-comp/2-r,0,pivo);return pivo;};
  this.pernas=[membro(-.1,.78,.075,.62,calca),membro(.1,.78,.075,.62,calca)];
  for(const p of this.pernas)parte(new THREE.BoxGeometry(.11,.07,.24),couro,0,-.8,-.05,p);
  this.bracos=[membro(-.25,1.38,.06,.5,casaco),membro(.25,1.38,.06,.5,casaco)];
  this.lanterna=parte(new THREE.CylinderGeometry(.025,.032,.2,10),metal,0,-.66,-.06,this.bracos[1]);this.lanterna.rotation.x=Math.PI/2;
  this.fase=0;this.ultima=new THREE.Vector3();
 }
 // Liga a visibilidade somente enquanto cada refletor renderiza.
 vincularEspelhos(espelhos){
  for(const e of espelhos){const original=e.onBeforeRender;const avatar=this.grupo;
   e.onBeforeRender=function(...args){avatar.visible=true;try{return original.apply(this,args);}finally{avatar.visible=false;}};}
 }
 atualizar(dt,camera,nivelPiso,agachado,lanternaLigada){
  const p=camera.position,g=this.grupo;
  const passo=Math.hypot(p.x-this.ultima.x,p.z-this.ultima.z);this.ultima.copy(p);
  // Corpo atrás do ponto de vista, para a cabeça não ocupar o olho da câmera nos reflexos.
  const y=camera.rotation.y;g.position.set(p.x+Math.sin(y)*.12,nivelPiso,p.z+Math.cos(y)*.12);g.rotation.y=y;
  g.scale.y=agachado?.7:1;
  const v=dt>0?passo/dt:0;this.fase+=dt*Math.min(9,v*3.2);const amp=Math.min(.55,v*.18);
  this.pernas[0].rotation.x=Math.sin(this.fase)*amp;this.pernas[1].rotation.x=-Math.sin(this.fase)*amp;
  this.bracos[0].rotation.x=-Math.sin(this.fase)*amp*.8;
  this.bracos[1].rotation.x=lanternaLigada?-1.25-camera.rotation.x*.6:Math.sin(this.fase)*amp*.8;
  this.lanterna.visible=lanternaLigada;this.cabeca.rotation.x=-camera.rotation.x*.5;
 }
}
