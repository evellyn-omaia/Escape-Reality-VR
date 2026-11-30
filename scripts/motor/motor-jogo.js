import {construirMansao} from '../mansao/gerenciador-mansao.js';
import {Lanterna} from '../sistemas/lanterna.js';
import {AudioJogo} from '../sistemas/audio.js';
import {Cronometro,formatarTempo} from '../sistemas/cronometro.js';
import {Interacao} from '../sistemas/interacao.js';
import * as THREE from 'three';
import {Renderizador} from './renderizador.js';
import {Fisica} from './fisica.js';
import {Jogador} from '../jogador/jogador.js';
import {ControlesComputador} from '../jogador/controles-computador.js';
import {construirEscritorio} from '../fases/escritorio.js';
export class MotorJogo {
 constructor(elemento,aoAlterar){this.cena=new THREE.Scene();this.cena.background=new THREE.Color(0x101113);this.camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.05,50);this.renderizador=new Renderizador(elemento);this.fisica=new Fisica();const grupo=construirEscritorio(this.cena,this.fisica);construirMansao(this.cena,this.fisica,grupo);this.jogador=new Jogador(this.camera,this.fisica);this.controles=new ControlesComputador(this.renderizador.webgl.domElement,this.camera,aoAlterar);this.interacao=new Interacao(grupo,this.fisica,this.camera,this.controles);this.lanterna=new Lanterna(this.cena,this.camera);this.audio=new AudioJogo();this.cronometro=new Cronometro();this.interacao.cronometro=this.cronometro;this.interacao.audio=this.audio;this.tempoHud=document.getElementById('tempo-investigacao');this.estadoLanterna=document.getElementById('estado-lanterna');document.addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat&&this.controles.ativo&&!this.interacao.modal&&!this.interacao.finalizada){this.lanterna.alternar();this.audio.som();}});document.getElementById('volume-musica').oninput=e=>{this.audio.volumeMusica=Number(e.target.value);};document.getElementById('volume-efeitos').oninput=e=>{this.audio.volumeEfeitos=Number(e.target.value);};this.renderizador.redimensionar(this.camera);window.addEventListener('resize',()=>this.renderizador.redimensionar(this.camera));let anterior=null;this.renderizador.webgl.setAnimationLoop(tempo=>{const dt=anterior===null?0:Math.min(.05,Math.max(0,(tempo-anterior)/1000));anterior=tempo;const ativo=this.controles.ativo&&!this.interacao.modal&&!this.interacao.finalizada&&!document.hidden;const agora=performance.now();this.cronometro.atualizar(ativo,agora);this.audio.ajustar(ativo);if(ativo){const x=this.camera.position.x,z=this.camera.position.z;this.jogador.atualizar(dt,this.controles);this.audio.passo(Math.hypot(this.camera.position.x-x,this.camera.position.z-z),agora);}this.tempoHud.textContent=formatarTempo(this.cronometro.segundos(agora))+' · +'+this.interacao.enigmas.penalidade+' s';this.estadoLanterna.textContent='F: lanterna '+(this.lanterna.luz.visible?'ligada':'desligada');this.interacao.atualizar(this.interacao.modal||this.controles.ativo?dt:0);this.renderizador.webgl.render(this.cena,this.camera);});}
 iniciar(){this.audio.iniciar();return this.controles.iniciar();}
 reiniciar(){this.cronometro.reiniciar();this.lanterna.reiniciar();this.jogador.reiniciar();this.interacao.reiniciar();this.controles.teclas.clear();}
}
