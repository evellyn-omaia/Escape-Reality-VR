// Áudio procedural (Web Audio): nenhum arquivo externo, nenhum recurso licenciado.
// Sons posicionais usam PannerNode com atenuação por distância; o ouvinte acompanha a câmera.
const AMBIENTES={
 terreo:{filtro:520,ganho:.55,vento:.35,zumbido:0},
 superior:{filtro:700,ganho:.6,vento:.6,zumbido:0},
 porao:{filtro:260,ganho:.5,vento:.05,zumbido:.22},
 sotao:{filtro:950,ganho:.75,vento:1,zumbido:0},
 subterraneo:{filtro:340,ganho:.45,vento:.12,zumbido:.4}
};
export class AudioJogo {
 constructor(){this.contexto=null;this.volumeGeral=.8;this.volumeAmbiente=.4;this.volumeEfeitos=.45;this.volumeMusica=.25;this.ultimoPasso=0;this.andar='terreo';}
 iniciar(){
  try{
   if(!this.contexto){
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    const c=this.contexto=new C();
    this.efeitos=c.createGain();this.musica=c.createGain();this.ambiente=c.createGain();
    this.efeitos.connect(c.destination);this.musica.connect(c.destination);this.ambiente.connect(c.destination);
    const b=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.ruido=b;
    // Leito ambiente: chuva/vento filtrados e um zumbido grave (gerador, ventilação) por andar.
    const chuva=c.createBufferSource();chuva.buffer=b;chuva.loop=true;
    this.filtroAmbiente=c.createBiquadFilter();this.filtroAmbiente.type='lowpass';this.filtroAmbiente.frequency.value=600;
    this.ganhoLeito=c.createGain();chuva.connect(this.filtroAmbiente).connect(this.ganhoLeito).connect(this.ambiente);chuva.start();
    const vento=c.createBufferSource();vento.buffer=b;vento.loop=true;vento.playbackRate.value=.5;
    const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=420;bp.Q.value=2.2;
    const lfo=c.createOscillator(),lfoG=c.createGain();lfo.frequency.value=.09;lfoG.gain.value=260;lfo.connect(lfoG).connect(bp.frequency);lfo.start();
    this.ganhoVento=c.createGain();this.ganhoVento.gain.value=0;vento.connect(bp).connect(this.ganhoVento).connect(this.ambiente);vento.start();
    this.ganhoZumbido=c.createGain();this.ganhoZumbido.gain.value=0;
    for(const hz of [50,100.4]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=hz;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=180;o.connect(f).connect(this.ganhoZumbido);o.start();}
    this.ganhoZumbido.connect(this.ambiente);
    for(const hz of [55,82.41,110.7]){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=hz;g.gain.value=.035;o.connect(g).connect(this.musica);o.start();}
    this.definirAndar(this.andar,true);this.ajustar(false);
   }
   this.contexto.resume().catch(console.warn);
  }catch(e){console.warn('Áudio indisponível',e);}
 }
 ajustar(ativo){if(!this.contexto)return;const t=this.contexto.currentTime;this.efeitos.gain.setTargetAtTime(this.volumeGeral*this.volumeEfeitos,t,.05);this.musica.gain.setTargetAtTime(ativo?this.volumeGeral*this.volumeMusica:0,t,.1);this.ambiente.gain.setTargetAtTime(ativo?this.volumeGeral*this.volumeAmbiente*.12:0,t,.1);}
 definirAndar(andar,forcar=false){
  if(!AMBIENTES[andar]||andar===this.andar&&!forcar)return;this.andar=andar;
  const c=this.contexto;if(!c)return;const a=AMBIENTES[andar],t=c.currentTime;
  this.filtroAmbiente.frequency.setTargetAtTime(a.filtro,t,1.2);this.ganhoLeito.gain.setTargetAtTime(a.ganho,t,1.2);
  this.ganhoVento.gain.setTargetAtTime(a.vento*.9,t,1.5);this.ganhoZumbido.gain.setTargetAtTime(a.zumbido*(andar==='porao'&&!this.geradorLigado?.2:1),t,1.5);
 }
 // O ouvinte acompanha a câmera; chamada a cada quadro apenas com contexto ativo.
 ouvinte(camera){
  const c=this.contexto;if(!c||c.state!=='running')return;const l=c.listener,p=camera.position;
  const e=camera.matrixWorld.elements,fx=-e[8],fy=-e[9],fz=-e[10];
  if(l.positionX){const t=c.currentTime;l.positionX.setTargetAtTime(p.x,t,.03);l.positionY.setTargetAtTime(p.y,t,.03);l.positionZ.setTargetAtTime(p.z,t,.03);l.forwardX.setTargetAtTime(fx,t,.03);l.forwardY.setTargetAtTime(fy,t,.03);l.forwardZ.setTargetAtTime(fz,t,.03);l.upX.value=0;l.upY.value=1;l.upZ.value=0;}
  else{l.setPosition(p.x,p.y,p.z);l.setOrientation(fx,fy,fz,0,1,0);}
 }
 saida(posicao,ganho=1){
  const c=this.contexto,g=c.createGain();g.gain.value=ganho;
  if(posicao){const p=c.createPanner();p.panningModel='equalpower';p.distanceModel='inverse';p.refDistance=1.6;p.maxDistance=30;p.rolloffFactor=1.25;
   if(p.positionX){p.positionX.value=posicao.x;p.positionY.value=posicao.y;p.positionZ.value=posicao.z;}else p.setPosition(posicao.x,posicao.y,posicao.z);
   g.connect(p).connect(this.efeitos);}else g.connect(this.efeitos);
  return g;
 }
 ruidoFiltrado(destino,t,dur,tipo,freq,q=1,freqFinal=null,inicio=Math.random()*2){
  const c=this.contexto,s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=this.ruido;f.type=tipo;f.frequency.setValueAtTime(freq,t);if(freqFinal)f.frequency.exponentialRampToValueAtTime(freqFinal,t+dur);f.Q.value=q;
  s.connect(f).connect(destino);s.start(t,inicio,dur+.05);s.stop(t+dur+.05);return f;
 }
 tom(destino,t,dur,freq,tipo='sine',freqFinal=null,volume=1){
  const c=this.contexto,o=c.createOscillator(),g=c.createGain();o.type=tipo;o.frequency.setValueAtTime(freq,t);if(freqFinal)o.frequency.exponentialRampToValueAtTime(freqFinal,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(destino);o.start(t);o.stop(t+dur+.02);
 }
 envelope(destino,t,ataque,dur,pico){const g=this.contexto.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pico,t+ataque);g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(destino);return g;}
 // Rangido: ruído em banda estreita com frequência oscilante (madeira).
 rangido(destino,t,dur,base=380,variacao=1){
  const c=this.contexto,s=c.createBufferSource(),f=c.createBiquadFilter(),g=this.envelope(destino,t,.08,dur,.5*variacao);
  s.buffer=this.ruido;s.playbackRate.value=.6;f.type='bandpass';f.Q.value=18;f.frequency.setValueAtTime(base,t);
  for(let k=1;k<6;k++)f.frequency.linearRampToValueAtTime(base*(.8+Math.random()*.6),t+dur*k/6);
  const o=c.createOscillator(),og=c.createGain();o.type='sawtooth';o.frequency.value=base/6;og.gain.value=.05;o.connect(og).connect(f);o.start(t);o.stop(t+dur);
  s.connect(f).connect(g);s.start(t,Math.random(),dur);s.stop(t+dur);
 }
 /** Sons nomeados. `posicao` (Vector3) torna o som posicional. */
 som(tipo='interacao',posicao=null,intensidade=1){
  const c=this.contexto;if(!c||c.state!=='running')return;
  const t=c.currentTime,saida=this.saida(posicao,intensidade);
  const ruido=(dur,ft,f,q,ff,pico=.5,ataque=.005)=>this.ruidoFiltrado(this.envelope(saida,t,ataque,dur,pico),t,dur,ft,f,q,ff);
  switch(tipo){
   case 'passo':{const f=this.superficie==='pedra'?950:this.superficie==='metal'?1600:450;ruido(.13,'lowpass',f,1,null,.12);if(this.superficie==='metal')this.tom(saida,t,.09,310+Math.random()*40,'triangle',null,.03);break;}
   case 'porta-abrir':this.rangido(saida,t+.05,.9+Math.random()*.5,300+Math.random()*180);ruido(.05,'highpass',2500,1,null,.25);break;
   case 'porta-fechar':ruido(.25,'lowpass',260,1,90,.7);ruido(.04,'highpass',3000,1,null,.3);break;
   case 'porta-metal-abrir':ruido(1.1,'bandpass',900,6,500,.25,.15);this.tom(saida,t,1.2,140,'sawtooth',120,.04);break;
   case 'porta-metal-fechar':ruido(.35,'lowpass',400,1,120,.8);for(const hz of [213,377,598])this.tom(saida,t,1.4,hz,'sine',null,.07);break;
   case 'trinco':ruido(.03,'highpass',3400,1,null,.45);this.tom(saida,t+.04,.05,1900,'square',null,.03);break;
   case 'trancada':for(let k=0;k<3;k++){this.ruidoFiltrado(this.envelope(saida,t+k*.09,.003,.06,.5),t+k*.09,.06,'bandpass',1500+k*200,4);}break;
   case 'gaveta':ruido(.45,'bandpass',700,3,500,.3,.05);ruido(.06,'lowpass',300,1,null,.4);break;
   case 'bau':this.rangido(saida,t,.7,220);ruido(.3,'lowpass',200,1,80,.6);break;
   case 'livro-abrir':ruido(.25,'bandpass',1200,1.2,500,.35,.04);ruido(.12,'lowpass',180,1,null,.4);break;
   case 'livro-fechar':ruido(.18,'lowpass',240,1,80,.8);break;
   case 'pagina':ruido(.32,'highpass',2200,.8,5000,.22,.06);break;
   case 'papel':ruido(.2,'highpass',3000,.7,null,.18,.02);break;
   case 'coleta':this.tom(saida,t,.25,880,'sine',null,.12);this.tom(saida,t+.07,.3,1320,'sine',null,.08);break;
   case 'mecanismo':ruido(.22,'lowpass',950,1,null,.18);this.tom(saida,t+.02,.06,620,'square',null,.025);break;
   case 'engrenagem':for(let k=0;k<6;k++)this.ruidoFiltrado(this.envelope(saida,t+k*.07,.002,.05,.35),t+k*.07,.05,'bandpass',2200,6);break;
   case 'vitoria':case 'resolvido':for(const [k,hz] of [523.25,659.25,783.99,1046.5].entries())this.tom(saida,t+k*.09,.7,hz,'sine',null,.09);break;
   case 'erro':this.tom(saida,t,.25,180,'triangle',140,.12);break;
   case 'energia':this.tom(saida,t,2.4,40,'sawtooth',100,.12);ruido(2.4,'lowpass',120,1,700,.3,.6);break;
   case 'rangido':this.rangido(saida,t,1.2+Math.random(),200+Math.random()*250,.8);break;
   case 'estalo':ruido(.05,'bandpass',1800+Math.random()*900,3,null,.6);break;
   case 'passos-distantes':for(let k=0;k<4+Math.floor(Math.random()*3);k++)this.ruidoFiltrado(this.envelope(saida,t+k*.55,.01,.18,.35),t+k*.55,.18,'lowpass',260,1);break;
   case 'batidas':for(let k=0;k<3;k++)this.ruidoFiltrado(this.envelope(saida,t+k*.38,.004,.15,.7),t+k*.38,.15,'lowpass',320,2,120);break;
   case 'vento':ruido(3.2,'bandpass',500,3,900,.45,1.2);break;
   case 'goteira':this.tom(saida,t,.12,1400+Math.random()*500,'sine',650,.18);break;
   case 'metalico':for(const hz of [287,469,733])this.tom(saida,t,1.8,hz*(0.95+Math.random()*.1),'sine',null,.05);ruido(.06,'highpass',2000,1,null,.35);break;
   case 'tubulacao':ruido(1.6,'bandpass',180,8,140,.4,.3);this.tom(saida,t,1.6,62,'sine',58,.1);break;
   case 'interferencia':for(let k=0;k<8;k++)this.tom(saida,t+k*.05,.04,200+Math.random()*1800,'square',null,.025);break;
   case 'telhas':for(let k=0;k<5;k++)this.ruidoFiltrado(this.envelope(saida,t+k*.11,.003,.08,.3),t+k*.11,.08,'bandpass',900+Math.random()*700,3);break;
   case 'relogio':ruido(.03,'highpass',4000,1,null,.25);break;
   case 'lareira':for(let k=0;k<5;k++)this.ruidoFiltrado(this.envelope(saida,t+Math.random()*.8,.002,.04,.25),t,.04,'highpass',1500,1);break;
   default:this.tom(saida,t,.22,440,'sine',220,.18);
  }
 }
 // Notas dos símbolos da partitura: timbres distintos e altos o bastante para diferenciar.
 nota(indice,duracao=.55){
  const c=this.contexto;if(!c||c.state!=='running')return;const t=c.currentTime;
  const base=[261.63,392,329.63,440][indice%4];
  for(const [mult,vol] of [[1,.16],[2,.05],[3,.025]])this.tom(this.efeitos,t,duracao,base*mult,'sine',null,vol);
 }
 passo(distancia,agora){if(distancia>.002&&agora-this.ultimoPasso>330){this.ultimoPasso=agora;this.som('passo');}}
}
