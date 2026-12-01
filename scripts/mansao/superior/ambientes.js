import * as THREE from 'three';
import {mesa,cadeira,armario,estante,assento,globo,luminaria,candelabro,jarra,volumeDeitado,pe,arandela} from '../terreo/mobiliario.js';
import {tapete,escrivaninha,manequim,preparar,tecido} from './mobiliario.js';
import {espelho} from './espelhos.js';

export function banheiroAntigo(h){
 const m=h.m,porcelana=new THREE.MeshStandardMaterial({color:0xc3c5b8,roughness:.26});
 const banheira=h.sub('banheira vitoriana com interior',-1.8,0,.9);
 // Perfil fechado com paredes internas e borda espessa, em vez de um sólido cheio.
 const perfil=[[0,.24],[.64,.24],[.79,.3],[.94,.6],[1,.85],[.96,.9],[.89,.85],[.83,.59],[.67,.33],[0,.33]];
 const cuba=banheira.torno(0,0,0,perfil,porcelana,48);cuba.scale.set(.64,1,1.2);
 for(const x of [-.42,.42])for(const z of [-.75,.75]){banheira.bola(x,.18,z,.13,m.ouro,.6,1,.8);banheira.tubo([[x,.29,z],[x*1.1,.12,z*1.1],[x*1.15,.05,z*1.1]],.04,m.ouro);}
 h.colisor(-1.8,.9,1.35,2.5,.94);
 banheira.tubo([[0,.37,-1],[0,1.05,-1],[0,1.13,-.8],[0,1.04,-.72]],.025,m.ouro);
 for(const lado of [-1,1]){banheira.cil(lado*.16,.95,-1,.028,.028,.15,m.ouro);banheira.linha([lado*.16-.055,1.03,-1],[lado*.16+.055,1.03,-1],.013,m.ouro);}
 const pia=h.sub('lavatório de porcelana',1.6,0,2.55);
 pia.torno(0,0,0,[[.2,0],[.16,.12],[.095,.55],[.14,.73]],porcelana);
 const bacia=pia.torno(0,.68,0,[[0,0],[.34,.03],[.47,.15],[.48,.22],[.43,.24],[.36,.13],[0,.05]],porcelana);bacia.scale.z=.74;
 pia.tubo([[0,.8,.22],[0,1.08,.22],[0,1.1,.07],[0,1.03,.02]],.022,m.ouro);
 h.colisor(1.6,2.55,.95,.7,1.1);espelho(h,1.6,1.83,3.32,Math.PI,true);
 const vaso=h.sub('vaso sanitário com caixa alta',2.6,0,-1.5);
 vaso.torno(0,0,0,[[.19,0],[.15,.12],[.13,.3],[.27,.41],[.3,.45],[.25,.47],[.17,.37],[0,.34]],porcelana);vaso.torus(0,.47,0,.255,.035,m.nogueira).rotation.x=Math.PI/2;
 vaso.caixa('caixa de descarga',0,1.9,-.27,.55,.55,.3,porcelana,.04);vaso.linha([0,.4,-.25],[0,1.65,-.25],.026,m.ouro);vaso.linha([.22,1.8,-.1],[.22,1,-.1],.006,m.ouro);
 h.colisor(2.6,-1.5,.65,.8,2.2);
 armario(h,-2.3,-2.95,1.6,.5,1.65);for(let i=0;i<5;i++){h.cil(-2.8+i*.22,1.75,-2.95,.04,.055,.18,m.vidro);h.cil(-2.8+i*.22,1.86,-2.95,.025,.025,.04,m.ouro);}
 const toalha=h.sub('toalheiro',3.26,0,.55,-Math.PI/2);toalha.linha([-.45,1.15,0],[.45,1.15,0],.024,m.ouro);tecido(toalha,0,1.16,0,.65,.5,m.pano,.45);
 h.caixa('saboneteira',2,.88,2.5,.16,.025,.11,m.ouro,.015);h.caixa('sabonete',2,.91,2.5,.11,.04,.07,m.marfim,.02);
 tapete(h,.65,.9,1.1,1.6,0xb2c0b8);arandela(h,.75,2.25,3.27,Math.PI);arandela(h,2.45,2.25,3.27,Math.PI);
}

export function escritorioParticular(h){
 const m=h.m;tapete(h,0,.5,4.5,4.7,0x9fa994);
 escrivaninha(h,-.3,.8,'particular-gaveta');cadeira(h,-.3,1.65,0,1.2);luminaria(h,-.8,.8,.6);
 for(const x of [-2.1,2.1])estante(h,x,-3.12,0,1.8,2.7);
 globo(h,2.4,.05,1.8,.38);assento(h,-2.45,1.7,.92,.6);
 const arquivo=armario(h,2.85,-.65,1.1,.65,1.4,-Math.PI/2,3);preparar(h,'particular-arquivo','arquivo',arquivo.grupo);
 const cofre=h.sub('cofre de documentos confidenciais',2.4,0,-1.7);
 cofre.caixa('corpo de ferro',0,.55,0,.9,1.1,.7,m.ferro,.035);cofre.caixa('folha blindada',0,.56,.37,.79,.94,.08,m.ferro,.025);
 for(let i=0;i<8;i++)cofre.bola(Math.sin(i*Math.PI/4)*.31,.56+Math.cos(i*Math.PI/4)*.35,.43,.018,m.ouro);
 cofre.torus(0,.65,.44,.12,.018,m.ouro);cofre.cil(0,.65,.46,.045,.045,.06,m.ouro).rotation.x=Math.PI/2;
 preparar(h,'particular-cofre','cofre',cofre.grupo);h.colisor(2.4,-1.7,.95,.8,1.15);
 // Mapa desenhado em papel: objeto diegético, sem atribuir uma solução ao futuro enigma.
 h.caixa('mapa da propriedade',.1,.813,.65,.65,.006,.45,m.papel);
 for(let i=0;i<5;i++)h.linha([-.15+i*.09,.82,.48],[-.15+i*.09,.82,.78],.002,m.couro);
 h.quadro(-3.32,2,0,.8,1.1,Math.PI/2,1);h.quadro(2,2.3,3.32,.65,.86,Math.PI,4);
 const relogio=h.sub('relógio de mesa',.25,.83,.8);relogio.bola(0,.17,0,.16,m.ouro,1,1,.4);relogio.bola(0,.17,.065,.13,m.papel,1,1,.07);relogio.linha([0,.17,.08],[0,.26,.08],.006,m.escuro);relogio.linha([0,.17,.08],[.08,.17,.08],.006,m.escuro);
}

export function salaCostura(h){
 const m=h.m;tapete(h,0,.3,3.6,4.3,0xb9a2a8);
 mesa(h,-.9,.4,1.7,.8,0,.78);cadeira(h,-.9,1.22,0);
 const maquina=h.sub('máquina de costura de ferro',-.9,.8,.4);
 maquina.caixa('base de ferro',0,.025,0,.65,.05,.32,m.ferro,.035);
 maquina.torno(.22,.05,0,[[.11,0],[.08,.08],[.07,.26],[.1,.31]],m.ferro);
 maquina.caixa('braço em arco',0,.35,0,.49,.12,.18,m.ferro,.055);
 maquina.cil(-.23,.22,0,.055,.075,.24,m.ferro);maquina.linha([-.23,.07,0],[-.23,.2,0],.007,m.ouro);
 const roda=maquina.torus(.36,.29,0,.14,.022,m.ferro);roda.rotation.y=Math.PI/2;
 for(let i=0;i<5;i++){const a=i*Math.PI*.4;maquina.linha([.36,.29,0],[.36,.29+Math.sin(a)*.12,Math.cos(a)*.12],.011,m.ouro);}
 maquina.cil(.13,.47,0,.035,.035,.13,m.pano);preparar(h,'costura-maquina','padroes',maquina.grupo);
 h.caixa('pedal de ferro',-.9,.15,.4,.45,.035,.25,m.ferro,.02);h.linha([-.5,.15,.4],[-.5,.78,.4],.012,m.ferro);
 for(const [x,z] of [[-2.5,2.5],[2.5,1.8],[2.5,-.3]])manequim(h,x,z,x!==2.5||z>0);
 armario(h,-2.1,-2.95,2,.62,2.2);espelho(h,3.32,1.65,-1.7,-Math.PI/2);
 mesa(h,2.25,-2.6,1.35,.7,0,.75);luminaria(h,2.65,.75,-2.6);
 for(let i=0;i<8;i++){h.cil(1.8+(i%4)*.19,.82+Math.floor(i/4)*.16,-2.6,.055,.055,.13,i%2?m.veludo:m.pano);for(const y of [.76,.9])h.cil(1.8+(i%4)*.19,y+Math.floor(i/4)*.16,-2.6,.065,.065,.018,m.madeira);}
 for(let i=0;i<4;i++){const r=h.cil(-2.7+i*.28,1.25,-2.95,.1,.1,.85,i%2?m.pano:m.veludo);r.rotation.x=Math.PI/2;}
 tecido(h,-1.35,.815,.4,.6,.7,m.pano,.3);h.caixa('molde de vestido',2,.758,-2.6,.4,.006,.3,m.papel);
 for(const lado of [-1,1]){h.torus(-.3+lado*.035,.84,.5,.035,.007,m.ouro).rotation.x=Math.PI/2;h.linha([-.3,.84,.47],[-.3+lado*.075,.84,.31],.007,m.ferro);}
 const cesto=h.sub('cesto de tecidos',.8,0,2.6);cesto.cil(0,.25,0,.34,.26,.5,m.madeira);for(let i=0;i<20;i++){const a=i*Math.PI/10;cesto.linha([Math.cos(a)*.26,.04,Math.sin(a)*.26],[Math.cos(a)*.34,.5,Math.sin(a)*.34],.009,m.ouro);}tecido(cesto,0,.53,0,.7,.65,m.pano,.3);h.colisor(.8,2.6,.7,.7,.7);
}

export function corredorQuartos(h){
 tapete(h.sub('passadeira longitudinal',0,0,0,Math.PI/2),0,0,1.1,48);
 for(const x of [-23,-17.7,-10.7,-3,4.5,11.3,18.2,23.5]){
  const lado=x<0?-1:1;
  h.quadro(x,1.95,-1.35,.56,.77,0,1+Math.floor(Math.abs(x))%4);
  arandela(h,x+.8,2.23,-1.32,0);
  if(Math.abs(x)>3.5&&Math.abs(x)<23){mesa(h,x,-1.02,.85,.38,0,.75);jarra(h,x,.75,-1.02,.1,.24);volumeDeitado(h,x-.22,.75,-1.02);}
 }
 const relogio=h.sub('relógio de pêndulo da galeria',2.15,0,-1.05);
 relogio.caixa('caixa de nogueira',0,1.05,0,.49,2.1,.36,h.m.nogueira,.035);
 relogio.bola(0,1.7,.2,.21,h.m.papel,1,1,.08);relogio.torus(0,1.7,.22,.23,.025,h.m.ouro);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;relogio.bola(Math.sin(a)*.17,1.7+Math.cos(a)*.17,.23,.012,h.m.escuro);}
 relogio.linha([0,1.7,.24],[0,1.84,.24],.008,h.m.escuro);relogio.linha([0,1.7,.24],[.11,1.68,.24],.01,h.m.escuro);relogio.linha([0,1.3,.2],[0,.5,.2],.014,h.m.ouro);relogio.bola(0,.5,.2,.12,h.m.ouro,1,1,.16);
 h.colisor(2.15,-1.05,.54,.43,2.2);
}
