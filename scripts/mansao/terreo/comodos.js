import * as THREE from 'three';
import {Reflector} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/objects/Reflector.js';
import {janela, painel} from './planta.js';
import {armario, arandela, assento, cadeira, candelabro, estante, globo, jarra, livro, luminaria, lustre, mesa, pe, planta, vela, volumeDeitado} from './mobiliario.js';

const PI = Math.PI;

function tapete(h,x,z,l,p,cor=0xffffff) {
 const material=h.m.tapete.clone();
 material.color.setHex(cor);
 const borda=h.sub('tapete oriental',x,0,z);
 borda.caixa('trama do tapete',0,.004,0,l,.008,p,material);
 for(const lado of [-1,1]) {
  borda.caixa('filete longitudinal',lado*(l/2-.09),.008,0,.022,.006,p-.18,h.m.ouro);
  borda.caixa('filete transversal',0,.008,lado*(p/2-.09),l-.18,.006,.022,h.m.ouro);
 }
 for(const lado of [-1,1]){
  for(let i=0;i<Math.floor(l/.064);i++) {
   const xx=-l/2+.035+i*.064;
   borda.linha([xx,.006,lado*p/2],[xx+.008,.004,lado*(p/2+.065)],.004,h.m.papel);
  }
 }
}

function console(h,x,z,rot) {
 const c=mesa(h,x,z,1.34,.46,rot,.86);
 painel(c,0,.688,.209,1.12,.14,c.m.nogueira);
 for(const dx of [-.45,.45]) {
  c.tubo([[dx-.12,.57,.23],[dx,.625,.235],[dx+.12,.57,.23]],.012,c.m.ouro);
  c.bola(dx,.687,.247,.027,c.m.ouro,1,.8,.45);
 }
}

function lareira(h,x,z) {
 const {m}=h;
 h.colisor(x,z-.23,2.61,.98,1.55);
 h.caixa('soleira',x,.067,z-.23,2.61,.134,.98,m.pedra,.03);
 h.caixa('fundo da câmara',x,.63,z+.14,1.46,1.02,.09,m.escuro);
 for(const dx of [-.93,.93]){
  h.caixa('ombreira de mármore',x+dx,.64,z,.45,1.22,.53,m.marmore,.044);
  for(const d of [-.09,0,.09]) h.caixa('canal de pedra',x+dx+d,.69,z-.275,.025,.77,.032,m.pedra,.008);
  for(const y of [.2,1.02,1.17])h.caixa('moldura da lareira',x+dx,y,z-.01,.51,.092,.63,m.marmore,.021);
 }
 h.caixa('lintel',x,1.19,z,2.33,.27,.54,m.marmore,.037);
 h.caixa('cornija de mármore',x,1.43,z-.03,2.55,.17,.67,m.marmoreEscuro,.041);
 for(let i=0;i<7;i++) {
  const xx=x+(i-3)*.16;
  const lenha=h.cil(xx,.22+(i%3)*.06,z-.04,.055,.079,.58,m.nogueira);
  lenha.rotation.z=.9-i*.25;lenha.rotation.x=.9+i*.3;
  const chama=h.bola(xx,.32+(i%4)*.058,z-.15,.075,m.chama,.73,1.8+(i%3)*.42,.67);
  chama.rotation.z=(i%3-1)*.22;
 }
 for(const dx of [-.62,.62]) vela(h,x+dx,1.52,z-.13,.28);
}

function hall(h) {
 const {m}=h;
 tapete(h,.18,12.93,2.58,6.5);
 tapete(h,0,6.4,2.65,3.35);
 for(const [x,z,r] of [[3.43,4.15,-PI/2],[3.43,10.47,-PI/2],[3.43,15.51,-PI/2],[-3.43,4.15,PI/2]]){
  console(h,x,z,r);
  h.modelo('antique_ceramic_vase_01',x,.87,z-.27,.31);
  if(z!==15.51)vela(h,x,.86,z+.29,.28);
  h.quadro(Math.sign(x)*3.89,1.98,z,.88,1.12,r,1+Math.floor(z)%4);
  arandela(h,Math.sign(x)*3.87,2.28,z+.8,r);
 }
 for(const x of [-2.51,2.59]){
  h.colisor(x,16.12,.6,.61,1.45);
  h.caixa('pedestal de mármore',x,.41,16.12,.47,.78,.47,m.marmore,.03);
  for(const y of [.08,.8])h.caixa('moldura do pedestal',x,y,16.12,.6,.11,.61,m.marmore,.028);
  h.modelo('marble_bust_01',x,.86,16.12,.54,PI);
 }
 janela(h,-3.88,3.69,13.2,1.62,2.28,PI/2,false,true);
 janela(h,3.88,3.7,13.2,1.43,2.22,-PI/2,false);
 const t=h.sub('mesa redonda do globo',1.52,0,11.24);
 h.colisor(1.52,11.24,1.12,1.12,.85);
 t.cil(0,.798,0,.56,.56,.09,m.carvalho);
 t.torno(0,0,0,[[.32,0],[.36,.04],[.21,.13],[.11,.2],[.09,.48],[.16,.59],[.29,.66],[.36,.75]],m.nogueira);
 for(let i=0;i<3;i++){const a=i*PI*2/3;t.tubo([[0,.24,0],[Math.cos(a)*.26,.1,Math.sin(a)*.26],[Math.cos(a)*.42,.045,Math.sin(a)*.42]],.055,m.nogueira);}
 globo(t,-.08,.843,0,.26);
 vela(t,.29,.843,.15,.17);
 assento(h,3.1,8.92,1.08,-PI/2,m.couro);
 const apoio=mesa(h,3.25,7.52,.72,.62,0,.75);
 luminaria(apoio,0,.75,0);
 volumeDeitado(apoio,-.1,.75,.17);
 candelabro(h.sub('casti?al do aparador',3.43,0,15.53,-PI/2),0,.86,0);
 lustre(h,0,6.25,11.41,.79,1.75);
 lustre(h,.25,3.26,6.4,.43,.45);
 const c=h.sub('relógio de caixa alta',3.48,0,12.04,-PI/2);
 c.caixa('caixa do relógio',0,1.13,0,.61,2.23,.31,m.nogueira,.04);
 h.colisor(3.48,12.04,.64,.39,2.4,-PI/2);
 painel(c,0,.69,.174,.48,1.18);
 c.caixa('coroamento',0,2.28,0,.78,.12,.43,m.moldura,.031);
 c.cil(0,1.89,.191,.22,.22,.045,m.marfim).rotation.x=PI/2;
 c.torus(0,1.89,.22,.225,.023,m.ouro);
 for(let i=0;i<12;i++){
  const a=i*PI/6;c.bola(Math.sin(a)*.18,1.89+Math.cos(a)*.18,.227,.013,m.escuro,1,1,.4);
 }
 c.linha([0,1.89,.234],[-.09,1.95,.234],.014,m.escuro);
 c.linha([0,1.89,.234],[0,2.035,.234],.01,m.escuro);
 for(const lado of [-1,1]){
  const molduras=h.sub('guarnições altas do hall',lado*3.884,0,10,-lado*PI/2);
  for(const x of [-5.82,-1.68,.2,5.66]){
   painel(molduras,x,4.7,.02,1.23,2.39,m.nogueira);
   molduras.quadro(x,4.65,.08,.66,.92,0,1+Math.round(Math.abs(x))%4);
  }
  for(const x of [-6.86,-4.44,-1.54,1.54,4.44,6.86]){
   molduras.caixa('pilastra estriada',x,3,.061,.23,5.99,.18,m.nogueira,.024);
   for(const y of [.18,3.31,5.85])molduras.caixa('capitel de madeira',x,y,.105,.35,.16,.28,m.moldura,.019);
  }
 }
 for(const x of [-3.4,-1.12,1.12,3.4]){
  h.caixa('travessa do teto em caixotões',x,6.165,10,.17,.16,13.83,m.moldura,.014);
 }
}

function estar(h) {
 const {m}=h;
 tapete(h,-7.5,6.76,4.88,4.48);
 lareira(h,-7.5,9.68);
 h.quadro(-7.5,2.31,9.88,1.4,1.12,PI,2);
 for(const [x,i,lado] of [[-9.15,3,-1],[-5.86,4,1]]) {
  h.quadro(x,1.94,9.88,.49,.63,PI,i);
  arandela(h,x+lado*.56,2.08,9.78,PI);
 }
 janela(h,-8.94,.91,3.12,1.42,2.05);
 assento(h,-9.96,4.87,2.3,PI/2);
 assento(h,-9.18,7.95,1.03,PI*.7);
 assento(h,-5.63,8.23,1.1,-PI*.7);
 h.modelo('gothic_coffee_table',-7.52,0,6.75,.53);
 h.colisor(-7.52,6.75,1.37,1.37,.53);
 const album=h.sub('álbum aberto na mesa de centro',-7.74,.53,6.7,-.16);
 album.caixa('capa',0,.014,0,.36,.028,.25,m.couro,.01);
 for(const lado of [-1,1]) album.caixa('folhas do álbum',lado*.084,.032,0,.163,.017,.224,m.papel,.006);
 vela(h,-7.12,.53,6.98,.16);
 const lateral=mesa(h,-8.86,3.71,.68,.61,.12,.68);
 lateral.modelo('tea_set_01',0,.68,0,.49,0,'x');
 h.quadro(-5.18,2.12,3.12,.62,.84,0,1);
 console(h,-5.39,3.55,0);
 h.modelo('antique_ceramic_vase_01',-5.63,.86,3.55,.4);
 candelabro(h,-4.99,.86,3.55);
 lustre(h,-7.5,3.32,6.58,.54);
}

function jantar(h) {
 tapete(h,7.5,6.53,4.82,5.16,0xdae1cf);
 const t=mesa(h,7.5,6.5,1.55,3.52,0,.87),{m}=t;
 t.caixa('caminho de mesa',0,.876,0,.48,.012,3.48,m.tapete,.004);
 for(const lado of [-1,1])t.caixa('queda do caminho de mesa',0,.705,lado*1.77,.48,.34,.016,m.tapete);
 for(const dz of [-1.19,0,1.19]){
  for(const dx of [-1,1]){
   cadeira(h,7.5+dx*1.18,6.5+dz,dx===1?-PI/2:PI/2,1.08);
   const x=dx*.49;
   t.torno(x,.877,dz,[[0,0],[.109,0],[.149,.02],[.15,.035],[.092,.019],[0,.018]],m.marfim);
   t.linha([x+dx*.174,.89,dz+.108],[x+dx*.174,.89,dz-.104],.008,m.ouro);
   t.cil(x-dx*.143,.943,dz-.159,.029,.022,.13,m.marfim);
  }
  if(dz) candelabro(t,0,.88,dz);
 }
 cadeira(h,7.5,4.28,0,1.14);
 cadeira(h,7.5,8.72,PI,1.14);
 t.torno(0,.88,0,[[0,0],[.12,0],[.13,.025],[.075,.057],[.09,.085],[.23,.115],[.24,.148],[.218,.145],[.11,.11],[0,.105]],m.ouro);
 for(const [x,z,r] of [[-.09,.017,.074],[.04,.08,.081],[.08,-.06,.073],[-.03,-.05,.085]])
  t.bola(x,1.035,z,r,z>0?m.barro:m.verde,1,.83,1);
 janela(h,8.92,1.06,9.88,1.37,1.95,PI);
 for(const [x,i] of [[5.32,4],[6.48,1],[8.4,3],[9.67,2]])h.quadro(x,1.94,3.13,.65,.83,0,i);
 const a=armario(h,8.46,3.63,2,.58,.96,0,3);
 a.modelo('antique_ceramic_vase_01',-.62,.96,0,.37);
 a.modelo('tea_set_01',.4,.96,0,.61,0,'x');
 const cristaleira=h.sub('cristaleira vitoriana',10.49,0,8.52,-PI/2);
 h.colisor(10.49,8.52,1.62,.57,2.53,-PI/2);
 cristaleira.caixa('base fechada',0,.42,0,1.62,.84,.57,m.nogueira,.025);
 cristaleira.caixa('fundo da cristaleira',0,1.69,-.25,1.62,1.7,.07,m.nogueira,.016);
 for(const dx of [-.79,.79])cristaleira.caixa('coluna da cristaleira',dx,1.71,0,.09,1.76,.59,m.nogueira,.018);
 for(const y of [.87,1.38,1.91,2.5]){
  cristaleira.caixa('prateleira da lou?a',0,y,0,1.69,.07,.61,m.madeira,.014);
  if(y<2.5)for(const x of [-.51,0,.51]){
   const prato=cristaleira.cil(x,y+.227,-.09,.18,.18,.027,m.marfim);prato.rotation.x=PI/2;
   cristaleira.torus(x,y+.227,-.068,.15,.007,m.ouro);
  }
 }
 for(const dx of [-.4,.4])cristaleira.caixa('vidro da porta',dx,1.72,.295,.73,1.49,.018,m.vidro);
 arandela(h,7.46,2.28,3.09,0);
 console(h,5.32,9.53,PI);
 vela(h,5.04,.86,9.53,.2);
 h.modelo('antique_ceramic_vase_01',5.53,.86,9.52,.28);
 lustre(h,7.5,3.38,6.48,.63,.75);
}

function cozinha(h) {
 const {m}=h;
 armario(h,12.35,3.54,2.11,.76,.92,0,3);
 armario(h,16.66,3.54,2.12,.76,.92,0,3);
 const pia=h.sub('pia de cerâmica e torneira alta',16.51,.918,3.54);
 pia.caixa('fundo da cuba',0,.019,0,.66,.044,.39,m.marfim,.015);
 for(const dx of [-.337,.337])pia.caixa('borda lateral',dx,.057,0,.051,.107,.42,m.marfim,.021);
 for(const dz of [-.201,.201])pia.caixa('borda frontal e traseira',0,.057,dz,.72,.107,.054,m.marfim,.022);
 pia.cil(0,.045,.011,.041,.041,.008,m.ferro);
 pia.tubo([[.18,.035,-.249],[.18,.278,-.245],[.15,.311,-.186],[.08,.29,-.098],[.08,.234,-.078]],.023,m.cobre);
 h.caixa('revestimento junto ao fogão',14.47,1.48,3.121,2.27,1.07,.026,m.pedra);
 const fogao=h.sub('fogão de ferro fundido',14.5,0,3.69);
 h.colisor(14.5,3.69,1.52,1.14,1);
 fogao.caixa('fornalha',0,.54,0,1.52,.81,1.09,m.ferro,.051);
 fogao.caixa('chapa de cocção',0,.971,0,1.58,.09,1.13,m.ferro,.025);
 for(const dx of [-.42,.42]){
  fogao.caixa('porta do fogão',dx,.54,.58,.62,.44,.09,m.ferro,.021);
  fogao.linha([dx-.13,.64,.66],[dx+.13,.64,.66],.027,m.ouro);
  for(const dz of [-.25,.25]){
   const aro=fogao.torus(dx,1.024,dz,.18,.014,m.ouro);aro.rotation.x=PI/2;
  }
 }
 fogao.cil(0,1.99,-.35,.13,.13,1.95,m.ferro);
 fogao.caixa('coifa metálica',0,2.5,-.14,1.76,.31,.84,m.ferro,.085);
 jarra(fogao,.41,1.025,.1,.15,.33,m.cobre);
 fogao.torno(-.41,1.017,.22,[[0,0],[.145,0],[.15,.035],[.16,.143],[.145,.153],[.134,.125],[.13,.034],[0,.032]],m.ferro);
 fogao.linha([-.55,1.12,.22],[-.77,1.15,.28],.027,m.moldura);
 janela(h,16.62,1.24,3.11,1.53,1.82,0,false);
 jarra(h,17.31,.92,3.55,.093,.25,m.ceramica);
 const prateleira=h.sub('prateleira de utensílios',12.42,0,3.34);
 prateleira.caixa('tábua de carvalho',0,2.54,0,1.95,.11,.42,m.madeira,.018);
 prateleira.linha([-.86,2.32,.11],[.86,2.32,.11],.023,m.ferro);
 for(let i=0;i<5;i++){
  const x=(i-2)*.334, r=.11+(i%3)*.022;
  prateleira.linha([x,2.33,.13],[x,2.03-(i%2)*.11,.16],.02,m.ouro);
  prateleira.bola(x,1.98-(i%2)*.11,.17,r,i%2?m.ferro:m.cobre,1,1,.28);
  jarra(prateleira,x,2.595,.03,.073,.17+(i%2)*.09,i%2?m.ceramica:m.cobre);
 }
 const t=mesa(h,14.48,7.77,2.42,1.05,0,.83);
 t.caixa('tábua de cozinha',-.225,.856,0,.99,.053,.53,m.carvalho,.022);
 jarra(t,-.89,.83,-.21,.13,.32,m.cobre);
 t.torno(.02,.883,.04,[[0,0],[.14,0],[.16,.035],[.19,.087],[.175,.09],[.131,.036],[0,.022]],m.ceramica);
 for(const [x,z] of [[-.055,0],[.065,.02],[.025,.12]]) t.bola(x,.947,z,.061,m.papel,1,.8,1);
 t.modelo('tea_set_01',.82,.83,-.1,.46,0,'x');
 t.caixa('gaveta de utensílios',.64,.658,.497,.7,.131,.045,m.nogueira,.018);
 t.tubo([[.49,.67,.526],[.64,.64,.558],[.79,.67,.526]],.015,m.ouro);
 lustre(h,14.48,3.36,7.23,.39,.52);
 const provisoes=h.sub('potes sobre a bancada',12.31,.92,3.51);
 for(const [x,r,a] of [[-.52,.11,.25],[-.18,.13,.31],[.27,.09,.19]]){
  jarra(provisoes,x,0,.03,r,a,m.ceramica);
  provisoes.cil(x,a+.008,.03,r*.64,r*.64,.023,m.madeira);
 }
 const prateleiraBaixa=h.sub('prateleira lateral de cozinha',17.74,0,8.59,-PI/2);
 for(const y of [1.24,1.94]){
  prateleiraBaixa.caixa('t?bua',0,y,0,1.67,.08,.35,m.nogueira,.015);
  for(let i=0;i<4;i++)jarra(prateleiraBaixa,-.58+i*.39,y+.04,0,.09,.19+(i%2)*.07,m.barro);
 }
 arandela(h,12.23,1.89,9.86,PI);
 arandela(h,16.8,1.89,9.86,PI);
}

function despensa(h){
 const {m}=h;
 for(const [x,z,r,l] of [[20.88,3.46,0,4.55],[24.44,6.5,-PI/2,5.7],[21.45,9.56,PI,5.43]]){
  h.colisor(x,z,l,.65,2.67,r);
  const a=h.sub('prateleiras da despensa',x,0,z,r);
  a.caixa('fundo de madeira',0,1.35,-.3,l,2.67,.1,m.nogueira);
  for(let i=0;i<=Math.ceil(l/.9);i++){
   const dx=-l/2+l*i/Math.ceil(l/.9);
   a.caixa('montante',dx,1.34,0,.09,2.64,.62,m.moldura,.012);
  }
  for(let prateleira=0;prateleira<5;prateleira++){
   const y=.38+prateleira*.53;
   a.caixa('prateleira',0,y,0,l,.092,.64,m.madeira,.016);
   const vaos=Math.ceil(l/.9), largura=l/vaos;
   for(let i=0;i<vaos;i++){
    const dx=-l/2+(i+.5)*largura;
    if(prateleira===0 || (i+prateleira)%5===1){
     a.caixa('caixote de mantimentos',dx,y+.171,0,.49,.25,.46,m.nogueira,.02);
     for(const dz of [-.169,0,.169]) a.caixa('travessa da tampa',dx,y+.306,dz,.51,.02,.07,m.moldura);
     a.caixa('etiqueta de papel',dx,y+.196,.234,.15,.075,.012,m.papel);
    } else if((i+prateleira)%5!==3){
     for(const lado of [-1,1]){
      const variante=(i+prateleira+(lado+1)/2)%3;
      jarra(a,dx+lado*.17,y+.046,lado*.045,.081+variante*.014,.19+variante*.062,[m.ceramica,m.barro,m.marfim][variante]);
     }
    }
   }
  }
 }
 const t=mesa(h,21.67,6.62,1.76,.81,.08,.82);
 t.modelo('antique_ceramic_vase_01',-.49,.82,0,.38);

 t.caixa('caderno de inventário',-.03,.84,.23,.28,.04,.21,m.couro,.009);
 lustre(h,21.6,3.36,6.56,.34,.69);
 candelabro(t,.29,.82,-.07);
 for(const [xx,zz] of [[19.14,8.77],[23.01,4.23]]){
  h.colisor(xx,zz,.62,.52,.6);
  h.bola(xx,.28,zz,.32,m.pano,.9,.85,.8);
  h.torno(xx,.48,zz,[[.11,0],[.12,.04],[.07,.075],[.05,.13]],m.pano);
 }
 for(const [x,z] of [[19.02,4.32],[23.4,8.62]]) {
  h.colisor(x,z,.63,.62,.83);
  h.torno(x,0,z,[[.232,0],[.29,.1],[.32,.38],[.31,.55],[.258,.78],[.25,.82],[0,.82]],m.madeira);
  for(const y of [.17,.62]){
   const a=h.torus(x,y,z,y<.4?.31:.297,.026,m.ferro);a.rotation.x=PI/2;
  }
 }
}

function biblioteca(h){
 tapete(h,-7.74,13.48,4.76,4.62,0xbfcdae);
 for(const z of [11.28,13.46,15.65])estante(h,-10.57,z,PI/2,1.9,2.75);
 for(const x of [-9.39,-7.15])estante(h,x,16.55,PI,1.97,2.76);
 estante(h,-4.57,11.42,-PI/2,1.65,2.9);
 h.colisor(-4.57,11.42,1.52,.65,2.27,-PI/2);
 estante(h,-5.2,16.55,PI,1.69,2.66);
 janela(h,-8.37,.67,10.12,1.77,2.41,0);
 const esc=h.sub('escada de mão da biblioteca',-9.91,0,13.13,PI/2);
 for(const x of [-.22,.22])esc.linha([x,.03,.44],[x,2.77,-.13],.036,h.m.moldura);
 for(let i=1;i<10;i++){const y=.264*i,z=.44-y*.206;esc.linha([-.22,y,z],[.22,y,z],.027,h.m.madeira);}
 h.colisor(-9.73,13.13,.39,.57,2.73);
 const t=mesa(h,-7.8,14.05,1.92,.94,-PI/14,.81);
 globo(t,.6,.81,-.1,.21); luminaria(t,-.63,.81,-.13);
 volumeDeitado(t,-.24,.81,.06,1);
 volumeDeitado(t,-.23,.878,.06,2);
 for(const [x,z,rot] of [[-10.57,11.28,PI/2],[-10.57,13.46,PI/2],[-10.57,15.65,PI/2]]){
  const remate=h.sub('coroamento da biblioteca',x,0,z,rot);
  remate.caixa('entablamento',0,3.05,0,2.05,.21,.57,h.m.nogueira,.028);
  remate.caixa('friso',0,3.15,.05,2.09,.055,.63,h.m.moldura,.016);
 }
 for(const z of [11.75,14.84]){
  const hera=h.sub('hera sobre os livros',-10.22,2.96,z,PI/2);
  hera.tubo([[0,0,0],[.03,-.26,.04],[-.08,-.49,.09],[.04,-.79,.07],[-.07,-1.03,.08]],.009,h.m.folhas[0]);
  for(let i=0;i<9;i++)for(const lado of [-1,1]){
   const folha=hera.bola(lado*.073+.03*Math.sin(i),-i*.115,.081,.073,h.m.folhas[i%3],.65,1,.13);
   folha.rotation.z=lado*.48;
  }
 }
 cadeira(h,-7.62,15.02,PI-PI/14,1.08);
 assento(h,-7.03,11.39,1.02,0,h.m.couro);
 const apoio=mesa(h,-5.83,11.39,.61,.6,0,.72);
 apoio.modelo('marble_bust_01',-.07,.72,0,.36,PI);
 vela(apoio,.19,.72,.13,.13);
 h.quadro(-4.13,2.18,15.88,.69,.93,-PI/2,2);
 arandela(h,-6.31,2.19,10.14,0);
 lustre(h,-7.5,3.36,13.24,.49,.68);
}

function musica(h){
 const {m}=h;
 tapete(h,7.62,13.86,5.22,4.85,0xc7ceda);
 janela(h,7.72,.82,16.88,1.85,2.3,PI);
 for(const [x,i] of [[5.36,1],[9.78,4]])h.quadro(x,2.02,16.86,.61,.78,PI,i);
 const rot=PI/6, p=h.sub('piano de cauda',8.08,0,13.86,rot);
 h.colisor(8.08+Math.sin(rot)*.3,13.86+Math.cos(rot)*.3,1.63,2.28,1.7,rot);
 const shape=new THREE.Shape();
 shape.moveTo(-.76,.63);shape.lineTo(.76,.63);shape.lineTo(.76,-.18);
 shape.bezierCurveTo(.76,-.62,.38,-.8,.21,-1.31);
 shape.bezierCurveTo(.04,-1.67,-.67,-1.53,-.73,-1.13);shape.closePath();
 const vertical=(nome,mat,esp,y)=> {
  const g=new THREE.ExtrudeGeometry(shape,{depth:esp,bevelEnabled:true,bevelThickness:.018,bevelSize:.025,bevelSegments:2,curveSegments:20,steps:1});
  g.rotateX(-PI/2);
  g.translate(0,-esp,0);
  return p.malha(nome,g,mat,0,y,0);
 };
 vertical('caixa acústica curva',m.nogueira,.29,1.04);
 vertical('tábua harmônica',m.carvalho,.03,1.034);
 const dobradica=p.sub('dobradiça da tampa',-.754,1.064,0);
 dobradica.grupo.rotation.z=.39;
 const tampa=vertical('tampa aberta',m.nogueira,.048,0);
 dobradica.grupo.add(tampa);
 tampa.position.x=.754;
 p.linha([.52,1.041,-.12],[.35,1.507,-.12],.018,m.ouro);
 for(let i=0;i<13;i++)p.linha([-.46+i*.07,1.047,-.32],[-.39+i*.045,1.048,.43],.0035,m.ouro);
 for(const [x,z] of [[-.64,-.49],[.64,-.49],[-.47,1.09]])pe(p,x,0,z,.81,.105,m.nogueira);
 p.caixa('frente da mesa do teclado',0,.821,-.67,1.58,.16,.34,m.nogueira,.026);
 p.caixa('guia das teclas',0,.9,-.61,1.55,.105,.08,m.ouro,.017);
 for(let i=0;i<39;i++) {
  const x=-.721+i*.038;
  p.caixa('tecla marfim',x,.916,-.748,.036,.035,.237,m.marfim,.003);
  if([0,1,3,4,5].includes(i%7))p.caixa('tecla ébano',x+.018,.948,-.695,.021,.046,.129,m.escuro,.003);
 }
 const b=p.sub('banqueta do piano',0,0,-1.37);
 b.caixa('assento de veludo',0,.52,0,.92,.16,.44,m.veludo,.065);
 for(const x of [-.38,.38])for(const z of [-.15,.15])pe(b,x,0,z,.48,.057);
 h.colisor(8.08-Math.sin(rot)*1.37,13.86-Math.cos(rot)*1.37,.98,.47,.56,rot);
 const s=h.sub('estante de partitura',5.56,0,14.66,PI+PI/8);
 s.cil(0,.68,0,.029,.036,1.26,m.ferro);
 for(let i=0;i<3;i++){const a=i*PI*2/3;s.linha([0,.22,0],[Math.cos(a)*.33,.035,Math.sin(a)*.33],.025,m.ferro);}
 const part=s.sub('partitura aberta',0,1.35,0);
 part.grupo.rotation.x=-.36;
 part.caixa('atril de madeira',0,0,0,.56,.27,.029,m.madeira,.015);
 for(const x of [-.124,.124]){
  part.caixa('folha de partitura',x,.014,.024,.24,.24,.009,m.papel);
  for(let i=0;i<12;i++)part.caixa('pauta',x,.104-i*.016,.031,.18,.002,.003,m.escuro);
  for(const [dx,y] of [[-.057,.048],[-.014,.067],[.028,.026],[.059,-.074]]){
   part.bola(x+dx,y,.034,.009,m.escuro,1,.63,.22);
   part.caixa('haste da nota',x+dx+.007,y+.018,.034,.002,.034,.003,m.escuro);
  }
 }
 h.colisor(5.56,14.66,.52,.55,1.5);
 const a=armario(h,9.86,11.13,1.37,.44,.88,0,2);
 candelabro(a,-.45,.88,-.05);
 a.caixa('capa do álbum de partituras',-.21,.897,.038,.33,.033,.28,m.vinho,.009);
 a.modelo('antique_ceramic_vase_01',.42,.88,0,.33);
 h.quadro(9.86,1.87,10.13,.64,.86,0,3);
 arandela(h,5.25,2.18,14.68,PI/2);
 lustre(h,7.8,3.39,14.06,.54,.74);
}

function jogos(h){
 const {m}=h;
 tapete(h,-14.18,6.53,4.82,4.62,0xc9c3a6);
 janela(h,-15.24,1.06,9.86,1.29,1.94,PI);
 janela(h,-13.31,1.06,9.86,1.29,1.94,PI);
 h.quadro(-16.76,1.93,9.88,.49,.74,PI,3);
 const p=mesa(h,-14.22,6.51,2.71,1.51,0,.85);
 const feltro=m.verde.clone();
 feltro.color.setHex(0x347e45);
 p.caixa('campo de bilhar',0,.858,0,2.53,.04,1.33,feltro,.021);
 for(const dz of [-.714,.714]){
  for(const sx of [-1,1])p.caixa('tabela e almofada',sx*.673,.914,dz,1.232,.115,.13,m.moldura,.021);
  for(const x of [-1.267,0,1.267])p.cil(x,.861,dz-.05*Math.sign(dz),.081,.05,.028,m.escuro);
 }
 for(const dx of [-1.302,1.302])p.caixa('tabela lateral',dx,.914,0,.115,.115,1.28,m.moldura,.022);
 const bolaBranca=p.bola(-.76,.918,.13,.04,m.marfim);
 bolaBranca.name='bola branca de bilhar';
 const cores=[m.ouro,m.barro,m.couro,m.jade,m.escuro];
 for(let fila=0;fila<4;fila++) for(let i=0;i<=fila;i++)
  p.bola(.32+fila*.076,.918,(i-fila/2)*.086,.04,cores[(fila*2+i)%cores.length]);
 p.linha([-.91,.891,-.46],[.84,.891,-.32],.013,m.carvalho);
 h.linha([-14.22,3.37,6.51],[-14.22,2.67,6.51],.025,m.ouro);
 for(const x of [-14.79,-13.67]){
  h.linha([-14.22,2.75,6.51],[x,2.65,6.51],.024,m.ouro);
  h.cil(x,2.53,6.51,.13,.32,.24,m.jade);
  h.bola(x,2.414,6.51,.11,m.chama,1,.23,1);
 }
 const t=mesa(h,-16.33,8.61,1.02,.9,-.18,.77);
 t.caixa('tabuleiro',0,.792,0,.46,.039,.46,m.madeira,.013);
 for(let i=0;i<64;i++)if((i+Math.floor(i/8))%2===0){
  const x=(i%8-3.5)*.052,z=(Math.floor(i/8)-3.5)*.052;
  t.caixa('casa clara',x,.814,z,.052,.007,.052,m.papel);
 }
 for(const sx of [-1,1])for(let i=0;i<8;i++)pe(t,(i-3.5)*.052,.818,sx*.137,.06+i%3*.012,.022,sx===1?m.marfim:m.escuro);
 cadeira(h,-16.43,7.73,0,.89);
 candelabro(t,-.3,.77,.25);
 assento(h,-16.38,4.17,1.09,.33,m.couro);
 const suporte=h.sub('porta-tacos de bilhar',-13.64,1.14,3.15);
 for(const y of [-.67,.48]) suporte.caixa('apoio entalhado dos tacos',0,y,.06,.79,.1,.16,m.nogueira,.022);
 for(const x of [-.28,-.09,.1,.29]) suporte.linha([x,-.62,.114],[x+.05,.69,.115],.017,m.carvalho);
 h.quadro(-12.32,1.98,3.13,.62,.78,0,4);
 arandela(h,-16.75,2.17,3.14,0);
}

function lavabo(h){
 const {m}=h;
 const p=h.sub('lavatório de mármore',-21.55,0,9.26,PI);
 h.colisor(-21.55,9.26,1.47,.72,1.11,PI);
 p.caixa('frente curva do lavatório',0,.81,0,1.48,.17,.68,m.marmore,.078);
 p.caixa('espaldar de mármore',0,1.014,-.304,1.46,.28,.075,m.marmore,.028);
 p.caixa('acabamento do espaldar',0,1.16,-.304,1.52,.045,.1,m.marmoreEscuro,.014);
 p.torno(0,.903,.02,[[0,0],[.2,0],[.33,.027],[.36,.06],[.362,.095],[.334,.105],[.31,.048],[.22,.018],[0,.015]],m.marfim);
 pe(p,0,0,0,.78,.18,m.marmore);
 p.tubo([[0,.923,-.26],[0,1.17,-.26],[0,1.19,-.14],[0,1.07,-.07]],.026,m.ouro);
 for(const x of [-.27,.27]) {
  p.cil(x,.96,-.194,.043,.073,.09,m.ouro);
  p.caixa('cruzeta',x,1.026,-.194,.129,.025,.037,m.ouro,.008);
  p.caixa('cruzeta',x,1.026,-.194,.037,.025,.128,m.ouro,.008);
 }
 const moldura=h.sub('espelho oval com moldura dourada',-21.55,1.93,9.76,PI);
 const raioX=.465, raioY=.656;
 const vidro=new THREE.CircleGeometry(1,64);
 vidro.scale(raioX,raioY,1);
 const espelho=new Reflector(vidro,{color:0xaeb8bf,textureWidth:384,textureHeight:512,multisample:0,clipBias:.002});
 espelho.name='reflexo do lavatório';
 espelho.position.z=.035;
 moldura.grupo.add(espelho);
 for(const [largura,altura,z,grossura,material] of [[.542,.723,0,.053,m.nogueira],[.494,.683,.04,.028,m.ouro]]){
  const oval=new THREE.EllipseCurve(0,0,largura,altura,0,PI*2);
  const caminho=new THREE.CatmullRomCurve3(oval.getPoints(64).slice(0,-1).map(p=>new THREE.Vector3(p.x,p.y,z)),true);
  moldura.malha('aro do espelho',new THREE.TubeGeometry(caminho,80,grossura,10,true),material,0,0,0);
 }
 for(let i=0;i<24;i++){
  const a=i*PI/12;
  const ornamento=moldura.bola(.551*Math.sin(a),.738*Math.cos(a),.032,.044,m.ouro,.7,1.14,.66);
  ornamento.rotation.z=-a;
 }
 arandela(h,-22.63,1.99,9.78,PI);
 arandela(h,-20.48,1.99,9.78,PI);
 planta(h,-22.09,.895,9.23,.37,true);
 p.caixa('saboneteira',-.52,.908,.04,.19,.026,.13,m.ouro,.012);
 p.caixa('sabão',-.52,.941,.04,.115,.045,.076,m.marfim,.014);
 const t=h.sub('toalheiro com linho',-24.82,1.48,8.42,PI/2);
 t.linha([-.34,0,0],[.34,0,0],.021,m.ouro);
 for(let i=0;i<6;i++)t.caixa('queda do linho',(i-2.5)*.067,-.34,(i%2)*.018,.083,.68,.062,m.pano,.027);
 const a=armario(h,-23.47,3.61,1.57,.59,.92,0);
 a.modelo('antique_ceramic_vase_01',-.41,.92,.03,.37);
 for(let i=0;i<3;i++) a.caixa('linho dobrado',.29,.945+i*.046,.04,.32-i*.018,.05,.2,m.pano,.024);
 h.quadro(-23.47,1.94,3.12,.68,.83,0,1);
 tapete(h,-21.55,7.72,1.88,1.62,0xb1bab4);
 const banco=mesa(h,-24.15,8.62,1.15,.47,PI/2,.49);
 banco.caixa('almofada do banco',0,.545,0,1.1,.11,.43,m.verde,.046);
 candelabro(a,.61,.92,-.12);
 const azulejos=h.sub('painel de azulejos do lavatório',-21.55,0,9.67,PI);
 for(let i=-6;i<=6;i++)for(let j=0;j<4;j++)
  azulejos.caixa('azulejo esmaltado',i*.26,.331+j*.205,.012,.25,.195,.028,(i+j)%2===0?m.jade:m.ceramica,.014);
 azulejos.caixa('moldura dos azulejos',0,1.09,.017,3.44,.052,.051,m.marmoreEscuro,.013);
 janela(h,-24.86,1.25,6.07,1.29,1.78,PI/2,false);
}

function jardim(h){
 const {m}=h, x=14.5,z=13.6;
 for(const dz of [-3.46,-2.33,-1.16,0,1.16,2.33,3.46]){
  const pos=[],uv=[],idx=[], arco=[];
  for(let i=0;i<=16;i++){
   const t=i/16,xx=-3.53+7.06*t,y=3.45+.85*Math.sin(PI*t);
   arco.push([x+xx,y,13.5+dz]);
   pos.push(x+xx,y,13.5+dz,x+xx,y,13.5+Math.min(3.5,dz+1.18));
   uv.push(t,0,t,1);
   if(i>0){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k);}
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);geo.computeVertexNormals();
  const vidro=h.malha('vidraças da cobertura',geo,m.vidro,0,0,0);
  vidro.castShadow=false;
  h.tubo(arco,.034,m.ferro);
 }
 for(let i=0;i<=8;i++){
  const t=i/8,xx=x-3.53+7.06*t,y=3.45+.85*Math.sin(PI*t);
  h.linha([xx,y,10],[xx,y,17],.025,m.ferro);
 }
 tapeteDePedra(h,x,z);
 h.colisor(x,z,2.05,2.05,1.65);
 h.torno(x,0,z,[[0,0],[.92,0],[1.01,.075],[.98,.17],[.93,.24],[.98,.32],[1.03,.39],
  [1.01,.45],[.92,.458],[.87,.415],[.84,.29],[0,.28]],m.marmore,48);
 h.torno(x,.335,z,[[.23,0],[.31,.04],[.3,.1],[.17,.21],[.13,.51],[.18,.57],[.32,.62],
  [.47,.7],[.45,.755],[.39,.764],[.34,.72],[.14,.705],[.081,.99],[.14,1.07],[.1,1.17],[0,1.22]],m.marmore,48);
 const agua=new THREE.MeshPhysicalMaterial({color:0x376e71,roughness:.17,metalness:.51,clearcoat:1});
 h.cil(x,.394,z,.883,.883,.022,agua);
 h.cil(x,1.075,z,.372,.372,.012,agua);
 const ondulacao=new THREE.ShaderMaterial({
  uniforms:{tempo:{value:0}},transparent:true,depthWrite:false,
  vertexShader:`varying vec2 vUv;
    void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 vUv; uniform float tempo;
    void main(){
     vec2 p=vUv-.5;
     float r=length(p)*2.;
     float a=atan(p.y,p.x);
     float onda=pow(.5+.5*cos(43.*r-3.6*tempo+.7*sin(a*6.+r*9.+tempo)),10.);
     float brilho=.14+.08*sin(a*3.+r*19.);
     gl_FragColor=vec4(.37,.63,.73,onda*brilho*smoothstep(.12,.32,r)*(1.-smoothstep(.84,1.,r)));
     #include <colorspace_fragment>
    }`
 });
 const superficie=h.malha('ondas no chafariz',new THREE.CircleGeometry(.88,48),ondulacao,x,.409,z);
 superficie.rotation.x=-PI/2;
 superficie.castShadow=superficie.receiveShadow=false;
 superficie.onBeforeRender=()=>{ondulacao.uniforms.tempo.value=performance.now()*.001;};
 const aguaDosJatos=new THREE.MeshPhysicalMaterial({color:0x8ec3c7,emissive:0x1b454d,emissiveIntensity:.22,
  roughness:.15,metalness:.13,clearcoat:1,transparent:true,opacity:.57,depthWrite:false});
 h.torno(x,1.51,z,[[.08,0],[.16,.025],[.22,.08],[.215,.125],[.18,.13],[.13,.092],[.065,.1],
  [.05,.21],[.075,.26],[.04,.31],[0,.34]],m.marmore,40);
 h.cil(x,1.622,z,.178,.178,.008,agua);
 for(let i=0;i<6;i++){
  const a=i*PI/3,dx=Math.cos(a),dz=Math.sin(a);
  const jato=h.tubo([[x+dx*.205,1.624,z+dz*.205],[x+dx*.25,1.55,z+dz*.25],
   [x+dx*.29,1.32,z+dz*.29],[x+dx*.31,1.084,z+dz*.31]],.006,aguaDosJatos);
  jato.castShadow=false;
 }
 for(let i=0;i<9;i++){
  const a=i*PI*2/9,dx=Math.cos(a),dz=Math.sin(a);
  const jato=h.tubo([[x+dx*.424,1.086,z+dz*.424],[x+dx*.51,1.04,z+dz*.51],
   [x+dx*.606,.786,z+dz*.606],[x+dx*.722,.406,z+dz*.722]],.009,aguaDosJatos);
  jato.castShadow=false;
 }
 for(const [xx,zz,r] of [[11.73,15.15,PI/2],[15.9,16.35,PI]]){
  const b=h.sub('banco do jardim',xx,0,zz,r);
  h.colisor(xx,zz,1.51,.63,.98,r);
  for(let i=0;i<5;i++){
   b.caixa('ripa do banco',0,.49,.276-i*.103,1.49,.062,.085,m.madeira,.014);
   b.caixa('ripa do encosto',0,.61+i*.075,-.238-i*.012,1.5,.053,.073,m.moldura,.013);
  }
  for(const dx of [-.62,.62]) {
   b.tubo([[dx,.03,.29],[dx,.39,.29],[dx,.52,.25],[dx,.67,.079],[dx,.7,-.29],[dx,.03,-.31]],.031,m.ferro);
  }
 }
 for(const [xx,zz,a,flor] of [[11.69,10.76,1.24,true],[12.62,16.45,1.5,false],[14.24,16.45,1.36,true],
  [17.13,11.12,1.7,false],[17.34,12.97,1.4,true],[17.22,14.71,1.83,false],[15.86,15.75,.74,true],[12.36,11.55,.84,false]]){
  planta(h,xx,0,zz,a,flor);
  h.colisor(xx,zz,a*.45,a*.45,a*.39);
 }
 for(const [xx,zz] of [[11.63,16.45],[17.26,16.43]]){
  planta(h,xx,0,zz,2.3);
  h.colisor(xx,zz,.8,.8,.75);
 }
 for(const [xx,zz] of [[12.13,11.04],[16.84,15.58]]){
  h.torno(xx,2.49,zz,[[0,0],[.17,0],[.25,.14],[.27,.25],[.23,.28]],m.nogueira);
  for(let i=0;i<3;i++){
   const a=i*PI*2/3;
   h.linha([xx+Math.cos(a)*.24,2.75,zz+Math.sin(a)*.24],[xx,3.3,zz],.009,m.ferro);
  }
  h.linha([xx,3.3,zz],[xx,3.91,zz],.014,m.ferro);
  for(let i=0;i<9;i++){
   const a=i*2.4,dx=Math.cos(a)*.21,dz=Math.sin(a)*.21;
   h.tubo([[xx,2.75,zz],[xx+dx*1.2,2.66,zz+dz*1.2],[xx+dx,2.15+(i%3)*.12,zz+dz]],.009,m.folhas[0]);
   for(let j=0;j<4;j++)h.bola(xx+dx,2.64-j*.117,zz+dz,.085,m.folhas[(i+j)%3],.52,.9,.35);
  }
 }
 for(const [xx,zz] of [[12.57,15.48],[16.19,14.52],[15.51,10.72]]) {
  const suporte=mesa(h,xx,zz,.61,.54,0,.68);
  planta(suporte,-.119,.68,-.025,.48);
  vela(suporte,.19,.68,.05,.13);
 }
 const samambaia=h.sub('samambaia em urna de pedra',16.59,0,12.26);
 h.colisor(16.59,12.26,.68,.68,.57);
 samambaia.torno(0,0,0,[[0,0],[.21,0],[.23,.07],[.16,.17],[.24,.21],[.33,.36],[.33,.43],[.29,.46],[.27,.41]],m.marmoreEscuro);
 samambaia.cil(0,.41,0,.28,.28,.036,m.escuro);
 for(let i=0;i<11;i++){
  const a=2.39996*i, comprimento=.58+.035*(i%6), altura=.56+(i*7%10)*.046;
  const ramo=samambaia.sub('fronde arqueada',0,.427,0,a);
  const ponto=t=>[t*comprimento, altura*Math.sin(t*2.44),0];
  ramo.tubo([0,.23,.49,.75,1].map(ponto),.012,m.folhas[0]);
  for(let j=1;j<9;j++)for(const lado of [-1,1]){
   const t=j/9,[x,y]=ponto(t), tamanho=.13*Math.sin(t*PI*.85)+.036;
   const folha=ramo.bola(x-.032,y+.007,lado*tamanho*.68,tamanho,m.folhas[(i+j)%3],.29,.082,1);
   folha.rotation.y=-lado*.32;
  }
 }
 for(const [xx,zz,rot] of [[12.6,16.75,PI],[15.45,16.76,PI],[17.78,14.9,-PI/2],[17.78,11.9,-PI/2]]){
  const v=h.sub('trepadeira do jardim',xx,.39,zz,rot);
  const guia=[];
  for(let i=0;i<=12;i++) {
   const y=.235*i, x=Math.sin(i*.66)*.16;
   guia.push([x,y,.044]);
   for(const lado of [-1,1]){
    const folha=v.bola(x+lado*(.075+.048*(i%3)),y+.03,.097,.12,m.folhas[(i+lado+3)%3],.54,1,.2);
    folha.rotation.z=lado*(.37+i%4*.12);
   }
  }
  v.tubo(guia,.013,m.folhas[0]);
 }
}

function tapeteDePedra(h,x,z){
 const {m}=h;
 for(const [raio,espessura,material] of [[1.23,.019,m.marmoreEscuro],[1.55,.014,m.ouro]])
  h.torus(x,.013,z,raio,espessura,material).rotation.x=PI/2;
 for(let i=0;i<16;i++){
  const a=i*PI/8;
  h.caixa('incrustação no piso da estufa',x+1.4*Math.cos(a),.008,z+1.4*Math.sin(a),.105,.012,.105,m.marmore).rotation.y=-a+PI/4;
 }
}

export const decorarComodo = {hall,estar,jantar,cozinha,despensa,biblioteca,musica,jogos,lavabo,jardim};
