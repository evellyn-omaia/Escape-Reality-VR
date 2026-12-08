import * as THREE from 'three';
// Acontecimentos ambientais ocasionais. Apenas som, luz e movimentos breves de portas já destrancadas.
// Nunca alteram trancas, itens, enigmas ou progressão; não ocorrem com painéis abertos.
const EVENTOS={
 terreo:['rangido','relogio-distante','passos-distantes','vento','lareira','porta','luz','estalo'],
 superior:['estalo','rangido','passos-distantes','vento','porta','batidas','luz'],
 porao:['goteira','tubulacao','metalico','goteira','estalo','luz'],
 sotao:['vento','telhas','rangido','estalo','passos-distantes'],
 subterraneo:['interferencia','metalico','tubulacao','goteira','luz']
};
const INTERVALO={1:[70,140],2:[32,75],3:[16,38]};
export function andarDe(y){return y>8.2?'sotao':y>4.44?'superior':y<-3.6?'subterraneo':y<-.6?'porao':'terreo';}
export class Atmosfera{
 constructor(motor){this.motor=motor;this.intensidade=2;this.ultimo=null;this.proximo=null;this.portasTemporarias=new Map();this.v=new THREE.Vector3();}
 agendar(agora){const [a,b]=INTERVALO[this.intensidade]??INTERVALO[2];this.proximo=agora+(a+Math.random()*(b-a))*1000;}
 // Chamado a cada quadro com o jogo ativo; o sorteio só ocorre no horário agendado.
 atualizar(agora,ativo){
  const a=this.motor,andar=andarDe(a.camera.position.y);a.audio.definirAndar(andar);
  for(const [m,fim] of this.portasTemporarias)if(agora>fim){if(Math.abs(m.alvo-.1)<.001)m.alvo=0;this.portasTemporarias.delete(m);}
  if(!ativo||this.intensidade<=0)return;
  if(this.proximo===null){this.agendar(agora);return;}
  if(agora<this.proximo)return;this.agendar(agora);
  const opcoes=EVENTOS[andar].filter(e=>e!==this.ultimo);
  for(let t=0;t<4;t++){const e=opcoes[Math.floor(Math.random()*opcoes.length)];if(this.executar(e,andar)){this.ultimo=e;return e;}}
  return null;
 }
 pontoDistante(min=5,max=12){
  const c=this.motor.camera.position,ang=Math.random()*Math.PI*2,d=min+Math.random()*(max-min);
  return this.v.set(c.x+Math.cos(ang)*d,c.y+(Math.random()-.5),c.z+Math.sin(ang)*d).clone();
 }
 executar(evento,andar){
  const a=this.motor,audio=a.audio;
  if(evento==='porta')return this.portaEntreaberta(andar);
  if(evento==='luz'){if(!a.energia.disponivel&&andar!=='subterraneo')return false;this.oscilarLuz();audio.som('interferencia',this.pontoDistante(2,4),.35);return true;}
  const som={'relogio-distante':'relogio'}[evento]??evento;
  audio.som(som,this.pontoDistante(),evento==='vento'?.8:1);
  if(evento==='relogio-distante')for(let k=1;k<6;k++)setTimeout(()=>audio.som('relogio',null,.6),k*1000);
  return true;
 }
 // Uma porta destrancada e fechada, longe do jogador, abre alguns centímetros e volta a fechar.
 portaEntreaberta(andar){
  const a=this.motor,c=a.camera.position;
  const candidatas=a.interacao.mecanismos.filter(m=>m.ambiente!==undefined&&m!==a.interacao.porta&&m.valor===0&&m.alvo===0&&(!m.acessos||m.acessos.permite(m.ambiente))).filter(m=>{
   const p=m.grupo.getWorldPosition(this.v);return andarDe(p.y+1)===andar&&Math.hypot(p.x-c.x,p.z-c.z)>3.5&&Math.hypot(p.x-c.x,p.z-c.z)<11;
  });
  if(!candidatas.length)return false;
  const m=candidatas[Math.floor(Math.random()*candidatas.length)];
  m.alvo=.1;this.portasTemporarias.set(m,performance.now()+3500);
  a.audio.som('rangido',m.grupo.getWorldPosition(new THREE.Vector3()),.7);return true;
 }
 oscilarLuz(){
  const r=this.motor.renderizador.webgl,base=r.toneMappingExposure;let n=0;
  const passo=()=>{r.toneMappingExposure=n%2?base:base*.72;if(++n<5)setTimeout(passo,70+Math.random()*90);else r.toneMappingExposure=base;};passo();
 }
 reiniciar(){for(const m of this.portasTemporarias.keys())if(Math.abs(m.alvo-.1)<.001)m.alvo=0;this.portasTemporarias.clear();this.proximo=null;this.ultimo=null;}
}
