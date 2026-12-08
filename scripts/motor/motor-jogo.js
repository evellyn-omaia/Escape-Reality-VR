import * as THREE from 'three';
import {Renderizador} from './renderizador.js';
import {Fisica} from './fisica.js';
import {prepararRecursos} from './recursos.js';
import {prepararCena} from './preparacao-cena.js';
import {MonitorDesempenho} from './monitor.js';
import {Jogador} from '../jogador/jogador.js';
import {ControlesComputador} from '../jogador/controles-computador.js';
import {construirEscritorio} from '../fases/escritorio.js';
import {construirMansao} from '../mansao/gerenciador-mansao.js';
import {construirAndarSuperior} from '../mansao/superior/andar-superior.js';
import {Energia} from '../sistemas/energia.js';
import {Acessos} from '../sistemas/acessos.js';
import {Lanterna} from '../sistemas/lanterna.js';
import {AudioJogo} from '../sistemas/audio.js';
import {Cronometro,formatarTempo} from '../sistemas/cronometro.js';
import {Interacao} from '../sistemas/interacao.js';
import {Progressao} from '../sistemas/progressao.js';
import {construirNiveis} from '../mansao/niveis/niveis.js';
import {construirEnigmasMansao} from '../mansao/enigmas-mansao.js';
import {Persistencia} from '../sistemas/persistencia.js';
import {criarDemonstracao} from './demonstracao.js';
import {Atmosfera} from '../sistemas/atmosfera.js';
import {AvatarReflexo} from '../sistemas/avatar.js';

const nomeAndar=y=>y>8.2?'sótão':y>4.44?'andar superior':y<-3.6?'subterrâneo':y<-.6?'porão':'térreo';

export class MotorJogo {
 constructor(elemento,aoAlterar){
  this.inicioPreparacao=performance.now();
  this.cena=new THREE.Scene();this.cena.background=new THREE.Color(0x101113);
  this.camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.05,50);
  this.renderizador=new Renderizador(elemento);this.renderizador.iluminarMateriais(this.cena);
  this.fisica=new Fisica();this.acessos=new Acessos();this.energia=new Energia();
  const grupo=construirEscritorio(this.cena,this.fisica);
  this.jogador=new Jogador(this.camera,this.fisica);
  this.controles=new ControlesComputador(this.renderizador.webgl.domElement,this.camera,aoAlterar);
  this.interacao=new Interacao(grupo,this.fisica,this.camera,this.controles,this.acessos);
  this.iluminar=construirMansao(this.cena,this.fisica,grupo,this.interacao.mecanismos,this.acessos,this.energia);
  this.superior=construirAndarSuperior(this.cena,this.fisica,grupo,this.interacao.mecanismos,this.acessos,this.energia);
  this.audio=new AudioJogo();this.cronometro=new Cronometro();
  this.interacao.cronometro=this.cronometro;this.interacao.audio=this.audio;
  this.progressao=new Progressao({interacao:this.interacao,acessos:this.acessos,energia:this.energia,audio:this.audio,cronometro:this.cronometro,controles:this.controles});
  this.niveis=construirNiveis({cena:this.cena,fisica:this.fisica,grupo,mecanismos:this.interacao.mecanismos,acessos:this.acessos,energia:this.energia,audio:this.audio,progressao:this.progressao});
  this.progressao.renderizador=this.renderizador;this.progressao.vrAtivo=()=>!!this.vr?.ativo;this.interacao.inventario.audio=this.audio;
  this.enigmasMansao=construirEnigmasMansao(grupo,this.progressao);
  this.atmosfera=new Atmosfera(this);this.avatar=new AvatarReflexo(this.cena);
  // Os níveis ficam visíveis até o primeiro quadro: assim a pré-compilação (compileAsync) inclui seus materiais.
  this.lanterna=new Lanterna(this.cena,this.camera);this.lanterna.luz.userData.prioridadeSombra=4;
  this.persistencia=new Persistencia(this);
  this.renderizador.configurarCena(this.cena,this.camera);this.avatar.vincularEspelhos(this.renderizador.espelhos);
  this.tempoHud=document.getElementById('tempo-investigacao');this.estadoLanterna=document.getElementById('estado-lanterna');
  this.monitor=new MonitorDesempenho(this.renderizador.webgl,()=>this.renderizador.efetivo+' · '+nomeAndar(this.camera.position.y));
  document.addEventListener('keydown',e=>{
   if(e.code==='KeyF'&&!e.repeat&&this.controles.ativo&&!this.interacao.modal&&!this.interacao.finalizada){this.lanterna.alternar();this.audio.som();}
  });
  document.getElementById('volume-musica').oninput=e=>{this.audio.volumeMusica=Number(e.target.value);};
  document.getElementById('volume-efeitos').oninput=e=>{this.audio.volumeEfeitos=Number(e.target.value);};
  this.acessos.criarConfiguracao(()=>this.reiniciar(),this.energia);
  criarDemonstracao(this);
  const observarRelogio={rotulo:()=> 'Observar ponteiros do relógio',acionar:()=>this.progressao.abrirPainel({titulo:'RELÓGIO DO ESCRITÓRIO',texto:'O ponteiro curto aponta para a esquerda. O ponteiro longo aponta para cima. O mecanismo parou, mas a posição dos ponteiros ainda guarda a hora mencionada na carta.',bloqueado:true})};
  for(const nome of ['relogio','face-relogio','ponteiro-hora','ponteiro-minuto']){const objeto=grupo.getObjectByName(nome);if(objeto)objeto.userData.acaoJogo=observarRelogio;}
  this.posicionarInicio();this.renderizador.redimensionar(this.camera);
  window.addEventListener('resize',()=>{if(!this.vr?.ativo)this.renderizador.redimensionar(this.camera);});
  this.carregado=false;this.renderizador.webgl.domElement.style.visibility='hidden';
  this.pronto=this.preparar();
  this.pronto.catch(erro=>{document.getElementById('mensagem').textContent='Falha ao preparar recursos: '+erro.message;console.error(erro);});
  this.anterior=null;this.ultimoMenu=-Infinity;
  this.renderizador.webgl.setAnimationLoop(tempo=>this.quadro(tempo));
 }
 async preparar(){
  const r=this.renderizador;
  const resultado=await prepararRecursos(this.cena,r.webgl,this.camera,()=>r.aplicarPerfil());
  const visivel=this.lanterna.luz.visible,nivel=r.nivel;
  try{
   // Prepara também a redução de qualidade do modo automático.
   if(nivel==='automatica'){
    r.qualidade('baixa');await r.webgl.compileAsync(this.cena,this.camera);
    this.lanterna.luz.visible=true;await r.webgl.compileAsync(this.cena,this.camera);
    r.qualidade(nivel);
   }
   this.lanterna.luz.visible=true;await r.webgl.compileAsync(this.cena,this.camera);
  }finally{this.lanterna.luz.visible=visivel;}
  await prepararCena(this,(atual,total)=>{document.getElementById('mensagem').textContent='Preparando ambiente '+atual+' de '+total+'…';});
  this.tempoPreparacao=performance.now()-this.inicioPreparacao;
  this.carregado=true;r.webgl.domElement.style.visibility='';
  return resultado;
 }
 quadro(tempo){
  if(!this.carregado){this.anterior=null;return;}
  const intervalo=this.anterior===null?0:Math.max(0,tempo-this.anterior);
  const dt=Math.min(.05,intervalo/1000);this.anterior=tempo;
  this.vr?.atualizar(dt,tempo);
  if(this.vr?.ativo&&this.interacao.inventario.aberto)this.interacao.inventario.leitor?.atualizar(dt);
  const ativo=this.controles.ativo&&!this.interacao.modal&&!this.interacao.finalizada&&!document.hidden;
  const mecanismos=this.interacao.mecanismos;
  // Menu aberto: o fundo é renderizado no máximo 1 vez por segundo (evita travar a interface).
  // Painéis de mecanismos mantêm ~10 quadros/s para as lâmpadas e animações do cenário.
  const intervaloMenu=this.interacao.modal?100:1000;
  if(!this.vr?.ativo&&!ativo&&!mecanismos.some(m=>m.valor!==m.alvo)&&!this.quadroMenuSolicitado&&tempo-this.ultimoMenu<intervaloMenu)return;
  this.quadroMenuSolicitado=false;
  this.ultimoMenu=tempo;
  const agora=performance.now();this.cronometro.atualizar(ativo,agora);this.audio.ajustar(ativo);
  if(ativo&&!this.vr?.ativo){
   const x=this.camera.position.x,z=this.camera.position.z;
   this.jogador.atualizar(dt,this.controles);
   this.audio.superficie=this.fisica.nivel<-5?'metal':this.fisica.nivel<0?'pedra':'madeira';
   this.audio.passo(Math.hypot(this.camera.position.x-x,this.camera.position.z-z),agora);
  }
  const tempoTexto=formatarTempo(this.cronometro.segundos(agora))+' · +'+this.interacao.enigmas.penalidade+' s';
  if(this.tempoHud.textContent!==tempoTexto)this.tempoHud.textContent=tempoTexto;
  const lanternaTexto='F: lanterna '+(this.lanterna.luz.visible?'ligada':'desligada');
  if(this.estadoLanterna.textContent!==lanternaTexto)this.estadoLanterna.textContent=lanternaTexto;
  this.interacao.atualizar(this.interacao.modal||this.controles.ativo?dt:0);
  this.atmosfera.atualizar(agora,ativo);this.audio.ouvinte(this.vr?.ativo?this.vr.camera:this.camera);
  this.avatar.atualizar(ativo?dt:0,this.camera,this.fisica.nivel,this.controles.agachado?.(),this.lanterna.luz.visible);
  const animacao=mecanismos.some(m=>m.valor!==m.alvo);
  this.iluminar(this.camera.position,tempo,animacao);this.superior.atualizar(this.camera.position,animacao);this.niveis.atualizar(this.camera.position,dt);
  if(!this.vr?.ativo)this.renderizador.atualizar(intervalo,tempo,ativo);
  const webgl=this.renderizador.webgl;webgl.info.autoReset=false;webgl.info.reset();webgl.render(this.cena,this.vr?.ativo?this.vr.camera:this.camera);
  this.monitor.atualizar(tempo,tempo-(this.ultimoRender??tempo));this.ultimoRender=tempo;
 }
 alterarQualidade(nivel){
  const anterior=this.preparacaoQualidade??this.pronto;
  const tarefa=anterior.then(async()=>{
   const r=this.renderizador,original=r.nivel,lanterna=this.lanterna.luz.visible,ativo=this.controles.ativo;
   const inicio=performance.now();this.carregado=false;this.controles.ativo=false;
   try{
    r.qualidade(nivel);
    this.lanterna.luz.visible=false;await r.webgl.compileAsync(this.cena,this.camera);
    this.lanterna.luz.visible=true;await r.webgl.compileAsync(this.cena,this.camera);
    this.lanterna.luz.visible=lanterna;
    await prepararCena(this,(atual,total)=>{document.getElementById('mensagem').textContent='Preparando qualidade: '+atual+' de '+total+'…';});
    this.tempoPreparacaoQualidade=performance.now()-inicio;
   }catch(erro){r.qualidade(original);throw erro;}
   finally{this.lanterna.luz.visible=lanterna;this.controles.ativo=ativo;this.carregado=true;this.anterior=null;}
  });
  this.preparacaoQualidade=tarefa.catch(()=>{});
  return tarefa;
 }
 async iniciar(){await this.pronto;await this.preparacaoQualidade;this.audio.iniciar();return this.controles.iniciar();}
 solicitarQuadroMenu(){this.quadroMenuSolicitado=true;}
 posicionarInicio(){if(!this.acessos.desenvolvimento||this.acessos.trancasOriginais){this.camera.position.set(0,1.7,1.5);this.camera.rotation.set(0,0,0);}}
 reiniciar(){this.acessos.reiniciar();this.cronometro.reiniciar();this.lanterna.reiniciar();this.jogador.reiniciar();this.interacao.reiniciar();this.iluminar.reiniciar();this.controles.teclas.clear();this.atmosfera?.reiniciar();this.posicionarInicio();}
}
