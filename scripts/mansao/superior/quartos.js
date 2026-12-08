import * as THREE from 'three';
import {cama,bau,guardaRoupa,escrivaninha,tapete,urso,preparar,tecido} from './mobiliario.js';
import {mesa,assento,cadeira,luminaria,candelabro,volumeDeitado,vela} from '../terreo/mobiliario.js';
import {espelho} from './espelhos.js';

export function quartoPrincipal(h){
 cama(h,-.55,.55,{dossel:true});tapete(h,0,.6,4.3,4.8);
 for(const x of [-1.95,.85]){mesa(h,x,-.55,.65,.6,0,.64);candelabro(h,x,.64,-.55);}
 guardaRoupa(h,-2.95,-.45,'principal-armario',Math.PI/2);
 escrivaninha(h,2.5,2.55,'principal-penteadeira');espelho(h,2.5,1.5,2.8,Math.PI);
 assento(h,2.45,-1.25,.85,-.5);bau(h,-.55,2.35,'principal-bau',1.35,'cartas');
 h.quadro(-2.2,2.2,3.32,.8,1.02,Math.PI,1);h.quadro(1.7,2.15,-3.35,.7,.95,0,2);
 volumeDeitado(h,1,.65,-.55);h.bola(2.7,.86,2.55,.05,h.m.ouro);
}

function boneca(h,x,y,z){
 const b=h.sub('boneca de porcelana',x,y,z);
 b.cil(0,.19,0,.07,.18,.3,h.m.veludo);b.bola(0,.43,0,.095,h.m.marfim);
 b.bola(0,.47,-.02,.1,h.m.couro,1,.7,.8);
 for(const lado of [-1,1]){b.linha([lado*.07,.3,0],[lado*.17,.18,.03],.025,h.m.marfim);b.linha([lado*.07,.07,0],[lado*.07,0,.06],.027,h.m.marfim);b.bola(lado*.033,.44,.087,.009,h.m.escuro);}
}

export function quartoInfantil(h){
 cama(h,-1.55,.45,{infantil:true,material:h.m.infantil});tapete(h,0,.5,3.5,4,0xc4acbb);
 guardaRoupa(h,2.35,-2.95,'infantil-armario');bau(h,2.35,2.7,'infantil-brinquedos',1.1,'brinquedos');
 const t=mesa(h,.7,.45,.85,.7,0,.52);vela(h,.85,.52,.35,.16);
 for(const x of [.05,1.35]){const c=h.sub('cadeira infantil',x,0,.8);for(const dx of [-.14,.14])for(const dz of [-.14,.14])c.cil(dx,.17,dz,.018,.023,.34,h.m.madeira);c.caixa('assento',0,.35,0,.36,.06,.36,h.m.madeira,.025);c.caixa('encosto',0,.55,.15,.36,.34,.055,h.m.nogueira,.025);h.colisor(x,.8,.36,.36,.73);}
 urso(h,-1.55,.74,-.1,.19);urso(h,2.75,0,1.75,.18);boneca(h,1.02,.52,.62);
 const caixa=h.sub('caixa de música',-2.7,.68,-1.05);caixa.caixa('caixa entalhada',0,0,0,.28,.15,.22,h.m.nogueira,.025);caixa.torus(0,.11,0,.085,.01,h.m.ouro).rotation.x=Math.PI/2;preparar(h,'infantil-caixa-musica','memoria',caixa.grupo);
 mesa(h,-2.7,-1.05,.65,.55,0,.6);
 for(let i=0;i<6;i++){
  const x=-.3+(i%3)*.25,z=2+(i%2)*.35;h.caixa('bloco de madeira',x,.12,z,.2,.22,.2,i%2?h.m.madeira:h.m.infantil,.02);
  preparar(h,'infantil-bloco-'+i,'associacao',h.grupo.children.at(-1));
 }
 const cavalo=h.sub('cavalinho de balanço',1.95,0,-.9);
 cavalo.bola(0,.48,0,.25,h.m.madeira,.7,.8,1.6);cavalo.bola(0,.72,-.28,.18,h.m.madeira,.6,1.2,.8);cavalo.bola(0,.86,-.35,.14,h.m.madeira,.65,1,1.4);
 for(const lado of [-1,1]){cavalo.bola(lado*.06,1.02,-.36,.055,h.m.madeira,.4,1.8,.6);cavalo.tubo([[lado*.15,.1,-.5],[lado*.15,.04,0],[lado*.15,.1,.5]],.03,h.m.vinho);for(const dz of [-.2,.2])cavalo.linha([lado*.12,.4,dz],[lado*.15,.09,dz],.025,h.m.nogueira);}
 h.colisor(1.95,-.9,.5,1.1,1.1);
 for(let i=0;i<5;i++)volumeDeitado(h,1.8+i*.16,.03,2.3,i);
 // Desenhos sobre papel e estrelas em relevo no revestimento envelhecido.
 for(let i=0;i<3;i++){
  const desenho=h.sub('desenho infantil',-2+i*1.4,1.8,3.32,Math.PI);desenho.caixa('papel amarelado',0,0,0,.42,.5,.012,h.m.papel);
  desenho.linha([-.13,-.1,.012],[0,.13,.012],.009,h.m.vinho);desenho.linha([0,.13,.012],[.13,-.1,.012],.009,h.m.vinho);desenho.bola(0,.15,.016,.04,h.m.ouro,1,1,.12);
 }
 const estrela=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.025:.06;estrela.lineTo(Math.sin(a)*r,Math.cos(a)*r);}estrela.closePath();
 for(let i=0;i<30;i++)h.malha('estrela envelhecida',new THREE.ShapeGeometry(estrela),h.m.ouro,-3.32,1.4+(i%5)*.3,-2.8+Math.floor(i/5)*1.02).rotation.y=Math.PI/2;
}

export function quartoHospedes(h){
 cama(h,-.7,.45,{material:h.m.verde});tapete(h,0,.5,4.3,4.7,0xaab5a4);
 for(const x of [-2.1,.7]){mesa(h,x,-.7,.6,.55,0,.62);luminaria(h,x,.62,-.7);}
 guardaRoupa(h,2.2,-2.95,'hospedes-armario');escrivaninha(h,2.55,2.6,'hospedes-documentos');cadeira(h,2.55,1.9,Math.PI);
 // Baú de enxoval ao pé da cama (roupas de cama). A mala de couro do visitante é um mecanismo próprio (enigmas-mansao.js).
 bau(h,-.7,2.25,'hospedes-bau');
 espelho(h,-3.32,1.65,1.2,Math.PI/2);h.quadro(-1.9,2.15,3.32,.7,.9,Math.PI,3);
 const casaco=h.sub('casaco esquecido',2.7,1.25,-2.48);tecido(casaco,0,0,0,.5,.7,h.m.couro,.45);
}

export function quartoInterditado(h){
 cama(h,-1,.4,{material:h.m.pano});tapete(h,.2,.5,3.7,4.5,0x778176);
 guardaRoupa(h,2.4,-2.85,'interditado-armario');assento(h,2.5,.2,.9,.4);
 tecido(h,2.5,1.5,.2,1.6,1.6,h.m.pano,1.1);tecido(h,-1,.86,.5,2.3,2.6,h.m.pano,.7);
 bau(h,-1,2.3,'interditado-compartimento');escrivaninha(h,-2.45,-2.7,'interditado-documentos');
 h.quadro(1.3,2.05,-3.32,.85,1.1,0,2);h.grupo.children.at(-1).rotation.z=.17;
 for(let i=0;i<10;i++){const o=h.caixa('fragmento de porcelana',1+Math.sin(i*3)*.55,.045,1.8+Math.cos(i*7)*.45,.08,.025,.12,h.m.marfim);o.rotation.y=i;}
 const barreira=h.sub('interdição fixada à folha',0,0,0);
 for(const [y,angulo] of [[.75,.38],[1.4,-.38]]){const tabua=barreira.caixa('tábua pregada',0,y,0,1.5,.16,.065,h.m.madeira,.015);tabua.rotation.z=angulo;}
 for(let i=0;i<13;i++){const elo=barreira.torus(-.65+i*.1,1.1+Math.sin(i*.5)*.07,.06,.055,.012,h.m.ferro);elo.rotation.y=i%2*Math.PI/2;}
 // A interdição acompanha a porta: não cria um segundo colisor no modo de inspeção.
 const porta=h.mecanismos.find(m=>m.ambiente==='interditado');porta.grupo.add(barreira.grupo);barreira.grupo.position.set(.705,0,-.13);
}
