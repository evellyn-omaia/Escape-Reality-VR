import {pe} from './mobiliario.js';
import {painel, portal} from './planta.js';

export function construirGaleria(h, fisica) {
 const {m, caixa, linha} = h;
 const altura = 3.28, inicio = 15.46, fim = 9.15, passos = 20;
 const x = -1.96, largura = 1.58, degrau = (inicio - fim) / passos;
 const lados = [x - largura / 2, x + largura / 2];
 const balaustre = (x,y,z) => {
  pe(h,x,y+.115,z,.79,.049,m.moldura);
  caixa('pé do balaústre',x,y+.09,z,.11,.14,.105,m.nogueira,.015);
 };
 const pilar = (x,y,z) => {
  caixa('base da coluna',x,y+.16,z,.24,.32,.24,m.nogueira,.022);
  pe(h,x,y+.22,z,.65,.105,m.moldura);
  h.bola(x,y+.95,z,.106,m.moldura,1,1.14,1);
  h.torus(x,y+.88,z,.089,.015,m.ouro).rotation.x=Math.PI/2;
 };
 for (let i = 0; i < passos; i++) {
  const y = altura * (i + 1) / passos, z = inicio - (i + .5) * degrau;
  caixa('espelho da escada',x,y/2,z,largura,y,degrau,m.nogueira);
  caixa('piso do degrau',x,y-.026,z,largura+.075,.052,degrau+.04,m.madeira,.021);
  caixa('passadeira da escada',x,y+.01,z,.99,.02,degrau,m.veludo,.008);
  for (const lado of [-1,1]) {
   caixa('filete da passadeira',x+lado*.442,y+.021,z,.013,.009,degrau,m.ouro);
   balaustre(x+lado*largura/2,y,z);
  }
 }
 fisica.registrarRampa(x,largura,inicio,fim,altura);
 for (const xx of lados) {
  linha([xx,.935,inicio],[xx,altura+.935,fim],.068,m.moldura);
  linha([xx,.12,inicio],[xx,altura+.115,fim],.078,m.nogueira);
  h.colisor(xx,(inicio+fim)/2,.115,inicio-fim,altura+1.08);
  pilar(xx,0,inicio); pilar(xx,altura,fim);
 }
 const tras=3.17, prof=fim-tras, centro=(tras+fim)/2;
 caixa('tablado do mezanino',0,altura-.13,centro,7.85,.26,prof,m.piso);
 caixa('forro apainelado do mezanino',0,altura-.23,centro,7.85,.082,prof,m.madeira);
 for(const z of [4.17,5.55,6.96,8.34])
  caixa('travessa sob o mezanino',0,altura-.27,z,7.86,.17,.18,m.nogueira,.014);
 for(const [dy,a,p] of [[-.18,.32,.28],[-.32,.11,.31],[-.045,.08,.34]])
  caixa('frontão do mezanino',0,altura+dy,fim,7.95,a,p,m.moldura,.023);
 fisica.registrarPiso(0,centro,7.85,prof,altura);
 for(const [a,b] of [[-3.88,lados[0]],[lados[1],3.88]]){
  linha([a,altura+.94,fim],[b,altura+.94,fim],.068,m.moldura);
  caixa('peitoril', (a+b)/2,altura+.06,fim,b-a,.12,.13,m.nogueira);
  for(let xx=a+.16;xx<b-.08;xx+=.174)balaustre(xx,altura,fim);
  h.colisor((a+b)/2,fim,b-a,.13,altura+1.03,0,altura);
 }
 for(const xx of [-3.89,3.89])h.colisor(xx,centro,.15,prof,6.35,0,altura);
 h.colisor(0,tras,7.85,.18,6.35,0,altura);
 for(const xx of [-2.35,2.35]){
  const fundo=h.sub('acesso superior fechado',xx,altura,3.28);
  portal(fundo,0,0,0,'Acesso aos andares superiores fechado.',1.17,2.28);
 }
 const suporte=h.sub('arcada sob o mezanino',0,0,8.96);
 for(const xx of [-3.8,3.8]){
  suporte.caixa('coluna de madeira',xx,1.46,0,.24,2.92,.46,m.nogueira,.027);
  painel(suporte,xx,1.54,.244,.18,2.4);
  for(const yy of [.16,2.83])suporte.caixa('capitel',xx,yy,0,.32,.21,.56,m.moldura,.025);
  h.colisor(xx,8.96,.32,.56,3.05);
 }
}
