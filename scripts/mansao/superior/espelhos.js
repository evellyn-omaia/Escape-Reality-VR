import * as THREE from 'three';
import {Reflector} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/objects/Reflector.js';
export function espelho(h,x,y,z,rot=0,real=false){
 const b=h.sub('espelho antigo',x,y,z,rot);
 const geo=new THREE.CircleGeometry(1,48);geo.scale(.42,.62,1);
 let vidro;
 if(real){
  vidro=new Reflector(geo,{color:0xaeb8bf,textureWidth:384,textureHeight:512,multisample:0,clipBias:.002});
  const renderizar=vidro.onBeforeRender;
  vidro.onBeforeRender=function(...args){
   const cena=args[1],ocultos=[];
   cena.traverse(o=>{if(o!==vidro&&o.isReflector&&o.visible){ocultos.push(o);o.visible=false;}});
   try{renderizar.apply(this,args);}finally{ocultos.forEach(o=>o.visible=true);}
  };
  b.grupo.add(vidro);
 }else vidro=b.malha('prata envelhecida',geo,new THREE.MeshStandardMaterial({color:0x7b868b,metalness:1,roughness:.18}),0,0,0);
 const curva=new THREE.EllipseCurve(0,0,.46,.67,0,Math.PI*2);
 const caminho=new THREE.CatmullRomCurve3(curva.getPoints(48).slice(0,-1).map(p=>new THREE.Vector3(p.x,p.y,.02)),true);
 b.malha('moldura oval entalhada',new THREE.TubeGeometry(caminho,64,.045,8,true),h.m.ouro,0,0,0);
 for(let i=0;i<16;i++){const a=i*Math.PI/8;b.bola(.47*Math.sin(a),.69*Math.cos(a),.025,.033,h.m.moldura,.8,1.4,.7);}
 return vidro;
}
