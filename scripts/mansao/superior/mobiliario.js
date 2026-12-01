import * as THREE from 'three';
import {Mecanismo} from '../../objetos/mecanismo.js';
import {pe} from '../terreo/mobiliario.js';
import {armario,mesa,volumeDeitado} from '../terreo/mobiliario.js';
export {pe} from '../terreo/mobiliario.js';

export function preparar(h,id,tipo,grupo=h.grupo){
 grupo.userData.preparacaoEnigma={id,tipo,condicao:null,pista:null,estado:'aguardando-planejamento'};
 return grupo;
}

export function tapete(h,x,z,l,p,cor=0xffffff){
 const m=h.m.tapete.clone();m.color.setHex(cor);
 if(p>8){m.map=m.map.clone();m.map.repeat.set(1,p/4);m.map.needsUpdate=true;}
 h.caixa('tapete persa',x,.018,z,l,.027,p,m,.012);
 for(const lado of [-1,1])for(let i=0;i<Math.floor(l/.05);i++)h.linha([x-l/2+i*.05,.023,z+lado*p/2],[x-l/2+i*.05,.023,z+lado*(p/2+.07)],.004,h.m.pano);
}

export function tecido(h,x,y,z,l,p,material,queda=.4){
 const pos=[],uv=[],indices=[],n=24;
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/n,xx=(u-.5)*l,zz=(v-.5)*p;
  const borda=Math.max(0,(Math.abs(u-.5)-.32)/.18);
  pos.push(x+xx,y-Math.pow(borda,1.5)*queda+Math.sin(u*38+v*8)*.021,z+zz);uv.push(u,v);
  if(i&&j){const k=j*(n+1)+i;indices.push(k-n-2,k,k-n-1,k-n-2,k-1,k);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
 const m=material.clone();m.side=THREE.DoubleSide;return h.malha('tecido drapeado',g,m,0,0,0);
}

export function cama(h,x,z,{infantil=false,dossel=false,material=h.m.veludo}={}){
 const l=infantil?1.15:1.85,p=infantil?1.95:2.3,b=h.sub('cama antiga trabalhada',x,0,z),m=h.m;
 h.colisor(x,z,l+.13,p+.12,1.15);
 b.caixa('estrado',0,.39,0,l,.2,p,m.nogueira,.05);
 b.caixa('colchão',0,.57,0,l-.04,.25,p-.05,m.pano,.11);
 for(const dz of [-1,1]){
  for(const dx of [-1,1]){pe(b,dx*l/2,.04,dz*p/2,dz<0?1.25:.85,.065,m.nogueira);b.bola(dx*l/2,dz<0?1.4:1,dz*p/2,.085,m.ouro);}
  b.tubo([[-l/2,1.05,dz*p/2],[-l*.3,1.18,dz*p/2],[0,dz<0?1.38:1.15,dz*p/2],[l*.3,1.18,dz*p/2],[l/2,1.05,dz*p/2]],.038,m.ferro);
  for(let i=-3;i<=3;i++){b.linha([i*l/8,.43,dz*p/2],[i*l/8,1.05,dz*p/2],.014,m.ferro);b.torus(i*l/8,.87,dz*p/2,.065,.012,m.ouro);}
 }
 tecido(b,0,.726,.3,l+.35,p*.77,material,.44);
 for(const dx of infantil?[0]:[-.44,.44]){const o=b.caixa('travesseiro',dx,.78,-p*.32,infantil?.7:.76,.18,.46,m.pano,.087);o.rotation.y=dx*.15;}
 if(dossel){
  for(const dx of [-1,1])for(const dz of [-1,1]){pe(b,dx*(l/2+.08),0,dz*(p/2+.05),2.6,.07);b.bola(dx*(l/2+.08),2.7,dz*(p/2+.05),.10,m.ouro);}
  for(const dz of [-1,1])b.caixa('coroamento do dossel',0,2.55,dz*(p/2+.05),l+.36,.16,.14,m.moldura,.025);
  for(const dx of [-1,1]){
   b.caixa('travessa do dossel',dx*(l/2+.08),2.55,0,.14,.16,p+.22,m.nogueira,.02);
   for(const dz of [-1,1]){
    const pano=b.sub('cortina do dossel',dx*(l/2+.08),1.45,dz*(p/2-.22));
    const geo=new THREE.PlaneGeometry(.55,2.1,18,20),v=geo.attributes.position;
    for(let i=0;i<v.count;i++){const yy=v.getY(i);v.setX(i,v.getX(i)*(.5+.5*Math.abs(yy)));v.setZ(i,Math.cos(v.getX(i)*65)*.05);}
    geo.computeVertexNormals();const mat=material.clone();mat.side=THREE.DoubleSide;pano.malha('veludo pregueado',geo,mat,0,0,0);
   }
  }
 }
 return b;
}

export function bau(h,x,z,id,l=1.1){
 h.colisor(x,z,l,.58,.65);const b=h.sub('baú com ferragens',x,0,z),m=h.m;
 b.caixa('fundo',0,.12,0,l,.15,.58,m.nogueira,.03);
 for(const lado of [-1,1]){
  b.caixa('lateral',lado*l/2,.32,0,.06,.42,.58,m.madeira);
  b.caixa('face',0,.32,lado*.27,l,.42,.05,m.madeira);
 }
 const tampa=b.sub('tampa articulada',0,.54,0);
 tampa.caixa('tampa abaulada',0,.02,0,l+.04,.16,.63,m.nogueira,.075);
 for(const dx of [-l*.33,l*.33]){tampa.caixa('cinta de latão',dx,.11,0,.045,.022,.59,m.ouro);b.caixa('ferragem',dx,.31,.302,.05,.4,.018,m.ouro);}
 tampa.caixa('fechadura',0,-.015,.336,.12,.15,.035,m.ouro,.02);
 const mecanismo=new Mecanismo(b.grupo,[tampa.grupo.name],[0,.54,-.29],h.fisica,(p,t)=>p.rotation.x=-t*1.3,'baú antigo');
 h.mecanismos.push(mecanismo);preparar(h,id,'bau',b.grupo);return b;
}

export function escrivaninha(h,x,z,id){
 const t=mesa(h,x,z,1.65,.8,0,.8);
 const gaveta=t.sub('gaveta preparada',0,.59,.29);
 gaveta.caixa('frente entalhada',0,0,0,.85,.2,.1,h.m.nogueira,.02);
 for(const dx of [-.25,.25])gaveta.torus(dx,0,.07,.027,.008,h.m.ouro);
 const mecanismo=new Mecanismo(t.grupo,[gaveta.grupo.name],[0,0,0],h.fisica,(p,t)=>p.position.z=t*.32,'gaveta');
 h.mecanismos.push(mecanismo);preparar(h,id,'gaveta',gaveta.grupo);
 for(let i=0;i<3;i++)t.caixa('documentos reservados',-.3+i*.08,.806+i*.003,0,.36,.004,.26,h.m.papel);
 volumeDeitado(t,.48,.8,-.05,1);return t;
}

export function guardaRoupa(h,x,z,id,rot=0){const a=armario(h,x,z,1.65,.62,2.35,rot);preparar(h,id,'guarda-roupa',a.grupo);return a;}

export function urso(h,x,y,z,tamanho=.32){
 const b=h.sub('urso de pelúcia antigo',x,y,z),m=h.m.couro,s=tamanho;
 b.bola(0,s*.55,0,s,m,.78,1,.65);b.bola(0,s*1.58,0,s*.69,m);
 for(const lado of [-1,1]){b.bola(lado*s*.5,s*2.06,0,s*.25,m);b.bola(lado*s*.63,s*.03,s*.25,s*.37,m,1,.6,1.4);b.bola(lado*s*.76,s*.8,0,s*.32,m,.7,1.4,.7);b.bola(lado*s*.23,s*1.7,s*.61,s*.055,h.m.escuro);}
 b.bola(0,s*1.4,s*.53,s*.29,h.m.pano,1,.8,.6);b.bola(0,s*1.51,s*.7,s*.07,h.m.escuro);
 return b;
}

export function manequim(h,x,z,vestido=true){
 h.colisor(x,z,.62,.62,1.8);const b=h.sub('manequim de costura',x,0,z),m=h.m;
 pe(b,0,.05,0,.56,.055,m.ferro);
 for(let i=0;i<3;i++)b.linha([0,.13,0],[Math.cos(i*2.094)*.35,.04,Math.sin(i*2.094)*.35],.025,m.ferro);
 b.torno(0,.62,0,[[0,0],[.28,0],[.23,.19],[.14,.4],[.19,.63],[.28,.73],[.16,.82],[.065,.91],[.065,1.03]],m.pano);
 b.bola(0,1.71,0,.077,m.madeira);
 if(vestido){const geo=new THREE.CylinderGeometry(.14,.45,.84,32,12,true),v=geo.attributes.position;for(let i=0;i<v.count;i++){const a=Math.atan2(v.getZ(i),v.getX(i));const f=1+.05*Math.cos(a*12);v.setX(i,v.getX(i)*f);v.setZ(i,v.getZ(i)*f);}geo.computeVertexNormals();b.malha('saia de vestido envelhecido',geo,m.veludo,0,.67,0);}
 return b;
}
