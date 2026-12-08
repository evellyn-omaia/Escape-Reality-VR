import {materialParede} from '../terreo/materiais.js';
import {janela,painel,portal} from '../terreo/planta.js';
import {alturaComodos as altura} from './planta.js';

export function trechoParede(h,a,b,z,rot=0,cor=0x766756){
 const parede=h.sub('parede revestida',0,0,z,rot),l=b-a,x=(a+b)/2;
 parede.caixa('alvenaria',x,altura/2,0,l,altura,.18,materialParede(cor,l/2,altura/2,true));
 for(const [y,a,p] of [[.1,.2,.16],[1.04,.1,.14],[altura-.12,.16,.22]])parede.caixa('rodapé e cornija',x,y,.12,l,a,p,h.m.nogueira,.018);
 for(let xx=a+.43;xx<b-.2;xx+=.86)painel(parede,xx,.57,.11,.72,.74);
 // Colisão no referencial do cômodo, incluindo a rotação da parede.
 h.colisor(Math.cos(rot)*x,z-Math.sin(rot)*x,l,.18,altura,rot);
}

export function arquiteturaComodo(h,sala){
 const {l,p,cor}=sala;
 h.caixa('piso estrutural',0,-.05,0,l,.1,p,sala.id==='banheiro'?h.m.pedra:h.m.piso);
 h.caixa('teto',0,altura+.06,0,l,.12,p,h.m.teto);
 for(let z=-p/2+.6;z<p/2;z+=1.5)h.caixa('viga de madeira',0,altura-.06,z,l,.12,.16,h.m.nogueira,.015);
 const entrada=sala.entradaSul?p/2:-p/2,oposta=-entrada;
 for(const [a,b] of [[-l/2,-.75],[.75,l/2]])trechoParede(h,a,b,entrada,0,cor);
 h.caixa('verga sobre a porta',0,(altura+2.43)/2,entrada,1.5,altura-2.43,.18,materialParede(cor,1,1));
 portal(h,0,entrada, sala.entradaSul?Math.PI:0,'',1.5,2.43,'porta de '+sala.nome.toLowerCase(),sala.id);
 trechoParede(h,-l/2,l/2,oposta,0,cor);
 for(const lado of [-1,1]){
  const lateral=h.sub('parede lateral',lado*l/2,0,0,-lado*Math.PI/2);
  trechoParede(lateral,-p/2,p/2,0,0,cor);
 }
 janela(h,0,.7,oposta+(oposta>0?-.12:.12),1.75,2.2,oposta>0?Math.PI:0,true,true);
 return entrada;
}

export function arquiteturaCorredor(h,salas){
 const piso=h.m.piso.clone();
 for(const chave of ['map','normalMap','roughnessMap','aoMap'])if(piso[chave]){piso[chave]=piso[chave].clone();piso[chave].repeat.set(25,1.5);piso[chave].needsUpdate=true;}
 h.caixa('piso estrutural do corredor',0,-.05,0,50,.1,3,piso);
 // Vão do alçapão do sótão sobre a escada da extremidade leste (coordenadas locais do corredor).
 const vaoSotao={x0:21.9,x1:24.7,z0:-1.2,z1:0};
 h.caixaComVao('teto do corredor',0,altura+.06,0,50,.12,3,h.m.teto,vaoSotao);
 for(const lado of [-1,1]){
  const aberturas=salas.filter(s=>s.id!=='corredor'&&(lado===1?!s.entradaSul:s.entradaSul)).map(s=>[s.x-.75,s.x+.75]);
  if(lado===1)aberturas.push([-1.3,1.3]);
  aberturas.sort((a,b)=>a[0]-b[0]);let inicio=-25;
  for(const [a,b] of aberturas){trechoParede(h,inicio,a,lado*1.5,0,0x625047);h.caixa('verga do corredor',(a+b)/2,(altura+2.43)/2,lado*1.5,b-a,altura-2.43,.18,h.m.nogueira);inicio=b;}
  trechoParede(h,inicio,25,lado*1.5,0,0x625047);
 }
 for(const lado of [-1,1]){
  const fim=h.sub('extremidade da galeria',lado*25,0,0,-lado*Math.PI/2);
  trechoParede(fim,-1.5,1.5,0);
  janela(fim,0,.7,.13,1.2,2.1,0,true,true);
 }
 for(let x=-24;x<25;x+=2){
  if(x>vaoSotao.x0&&x<vaoSotao.x1){h.caixa('travessa do teto',x,altura-.07,.75,.16,.14,1.5,h.m.nogueira,.014);continue;}
  h.caixa('travessa do teto',x,altura-.07,0,.16,.14,3,h.m.nogueira,.014);
 }
 // Alçapão articulado; o nível do sótão controla a tranca e a abertura.
 const acesso=h.sub('alçapão do sótão',vaoSotao.x0,altura+.02,(vaoSotao.z0+vaoSotao.z1)/2);
 const tampa=acesso.sub('tampa do alçapão',0,0,0);
 tampa.caixa('tampa trancada',(vaoSotao.x1-vaoSotao.x0)/2,0,0,vaoSotao.x1-vaoSotao.x0-.04,.07,1.16,h.m.madeira);
 for(const dx of [.4,1.4,2.4])tampa.caixa('ferragem do alçapão',dx,-.045,0,.06,.02,1.1,h.m.ferro);
 tampa.torus(1.4,-.07,0,.06,.012,h.m.ferro).rotation.x=Math.PI/2;
 acesso.grupo.userData.avisoMansao='O acesso ao sótão permanece selado.';
 h.grupo.userData.alcapaoSotao={grupo:acesso.grupo,tampa:tampa.grupo};
}
