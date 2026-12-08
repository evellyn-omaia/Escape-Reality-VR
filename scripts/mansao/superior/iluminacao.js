import * as THREE from 'three';
import {lustre} from '../terreo/mobiliario.js';
import {alturaSuperior} from './planta.js';

export function iluminarSuperior(cena,ambientes,energia){
 const registros=[];
 for(const {sala,h} of ambientes){
  energia.registrar(sala.id);
  const z=sala.id==='corredor'?-1.32:sala.entradaSul?3.3:-3.3;
  const interruptor=h.sub('interruptor-'+sala.id,sala.id==='corredor'?.85:1.05,1.35,z,sala.entradaSul?Math.PI:0);
  interruptor.caixa('placa de latão',0,0,0,.14,.22,.035,h.m.ouro,.012);
  const tecla=interruptor.caixa('tecla',0,0,.035,.055,.09,.035,h.m.marfim,.005);
  interruptor.grupo.userData.interruptor={id:sala.id,get ligado(){return energia.acesa(sala.id);},alternar(){const resultado=energia.alternar(sala.id);tecla.rotation.x=energia.ambientes.get(sala.id)?-.25:.25;return resultado;}};
  const posicoes=sala.id==='corredor'?[-21,-14,-7,0,7,14,21]:[0];
  for(const x of posicoes){
   lustre(h,x,3.12,0,sala.id==='corredor'?.28:.42,.42);
   // Duas fontes locais com sombra são reutilizadas conforme a posição do jogador.
   registros.push({id:sala.id,x:sala.x+x+.55,z:sala.z+.3,altura:2.8});
  }
  h.grupo.traverse(o=>{if(o.material?.emissive?.getHex())energia.registrarMaterial(sala.id,o.material);});
 }
 const luzes=[0,1].map(()=>{
  const luz=new THREE.PointLight(0xffc28c,0,8,2);luz.castShadow=true;luz.shadow.autoUpdate=false;luz.shadow.mapSize.set(512,512);luz.shadow.bias=-.001;luz.shadow.normalBias=.035;cena.add(luz);return luz;
 });
 const luar=new THREE.SpotLight(0x749de2,3,7,1.05,.8,2);luar.castShadow=true;Object.assign(luar.userData,{prioridadeSombra:2,vagaSombra:'luz principal do andar',andar:'superior'});luar.shadow.autoUpdate=false;luar.shadow.mapSize.set(256,256);cena.add(luar,luar.target);
 let ultimaSombra=-Infinity,assinaturaAnterior='';
 return (posicao,animacao=false)=>{
  const superior=posicao.y>alturaSuperior+.8&&posicao.y<alturaSuperior+4.2;
  const atual=ambientes.find(({sala:s})=>Math.abs(posicao.x-s.x)<=s.l/2&&Math.abs(posicao.z-s.z)<=s.p/2)?.sala;
  const proximos=registros.filter(r=>energia.acesa(r.id)).sort((a,b)=>Math.hypot(a.x-posicao.x,a.z-posicao.z)-Math.hypot(b.x-posicao.x,b.z-posicao.z));
  if(atual&&atual.id!=='corredor'&&energia.acesa(atual.id)){
   proximos.splice(0,proximos.length,
    {x:atual.x+.8,z:atual.z+.55,altura:2.8},
    {x:atual.x-1.95,z:atual.z-.65,altura:1.35});
  }
  luzes.forEach((luz,i)=>{const r=proximos[i];luz.intensity=superior&&r?(i===0?34:12):0;if(r)luz.position.set(r.x,alturaSuperior+r.altura,r.z);});
  luar.intensity=superior&&atual?2.6:0;
  if(atual){luar.position.set(atual.x,alturaSuperior+2.1,atual.z+(atual.entradaSul?-3.2:3.2));luar.target.position.set(atual.x,alturaSuperior,atual.z);}
  const tempo=performance.now(),assinatura=superior+':'+atual?.id+':'+luzes.map(l=>l.intensity+','+l.position.x+','+l.position.z).join(';');
  if(assinatura!==assinaturaAnterior||(animacao&&tempo-ultimaSombra>100)){
   for(const luz of [...luzes,luar])luz.shadow.needsUpdate=luz.intensity>0;
   assinaturaAnterior=assinatura;ultimaSombra=tempo;
  }
 };
}
