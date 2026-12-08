export class ResolucaoDinamica {
 constructor(alterar) {this.alterar=alterar;this.reiniciar();}
 reiniciar() {this.media=0;this.janela=0;this.espera=0;}
 observar(ms,agora,ativo,ratio,minimo,maximo,alvo=30) {
  if(!ativo||ms<=0||ms>250){this.janela=0;return;}
  this.media=this.media?this.media+(ms-this.media)*.025:ms;
  if(agora<this.espera)return;
  this.janela+=ms;if(this.janela<3500)return;
  this.janela=0;
  const orcamento=1000/alvo;
  let proximo=ratio;
  if(this.media>orcamento*1.15)proximo=Math.max(minimo,ratio-.05);
  // Em telas de 60 Hz, o intervalo não fica abaixo de 16,7 ms mesmo com folga.
  else if(this.media<orcamento*(alvo>=60?1.03:.78))proximo=Math.min(maximo,ratio+.025);
  proximo=Math.round(proximo*1000)/1000;
  if(Math.abs(proximo-ratio)>.001){this.alterar(proximo);this.espera=agora+5000;}
 }
}

// Escolha do perfil efetivo no modo Automático. Prioriza estabilidade:
// o Médio só permanece se sustentar cerca de 45 FPS; o retorno exige folga
// longa e é bloqueado após dois rebaixamentos, evitando oscilações.
export class SeletorAutomatico {
 constructor(limiteLento=22,limiteRapido=17,esperaLento=8000,esperaRapido=30000,carencia=60000) {
  Object.assign(this,{limiteLento,limiteRapido,esperaLento,esperaRapido,carencia});this.reiniciar();
 }
 reiniciar() {this.lentoDesde=null;this.rapidoDesde=null;this.rebaixamentos=0;this.ultimoRebaixamento=-Infinity;}
 pausar() {this.lentoDesde=null;this.rapidoDesde=null;}
 avaliar(efetivo,media,agora,ratio,maximo) {
  if(efetivo==='media'){
   this.rapidoDesde=null;
   if(!(media>this.limiteLento)){this.lentoDesde=null;return null;}
   this.lentoDesde??=agora;
   if(agora-this.lentoDesde<this.esperaLento)return null;
   this.lentoDesde=null;this.rebaixamentos++;this.ultimoRebaixamento=agora;return 'baixa';
  }
  if(efetivo==='baixa'){
   this.lentoDesde=null;
   const permitido=this.rebaixamentos<2&&agora-this.ultimoRebaixamento>=this.carencia;
   if(!permitido||ratio<maximo-.001||!(media>0&&media<this.limiteRapido)){this.rapidoDesde=null;return null;}
   this.rapidoDesde??=agora;
   if(agora-this.rapidoDesde<this.esperaRapido)return null;
   this.rapidoDesde=null;return 'media';
  }
  return null;
 }
}
