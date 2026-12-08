// Ambiente CPU de testes: DOM sem layout, texturas sem decodificação, GLB com geometria real.
// Não executa navegador, WebGL, shaders ou WebXR e não produz capturas visuais.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {pathToFileURL,fileURLToPath} from 'node:url';
import * as THREE from 'three';
const deps=process.env.ESCAPE_QA_DEPS??path.join(os.tmpdir(),'escape-reality-vr-validacao-node');
const {parseHTML}=await import(pathToFileURL(path.join(deps,'node_modules/linkedom/esm/index.js')));
export async function construirAmbiente(){
 const {window}=parseHTML(await fs.readFile('index.html','utf8')),document=window.document;
 Object.assign(globalThis,{window,document,self:globalThis,location:{hostname:'127.0.0.1',search:''},innerWidth:1280,innerHeight:720,devicePixelRatio:1,Event:window.Event});
 globalThis.addEventListener=window.addEventListener.bind(window);
 globalThis.KeyboardEvent=class extends window.Event{constructor(tipo,opcoes={}){super(tipo,opcoes);Object.assign(this,opcoes);}};
 globalThis.ProgressEvent=class extends window.Event{constructor(tipo,opcoes={}){super(tipo);Object.assign(this,opcoes);}};
 const memoria=new Map();globalThis.localStorage={getItem:k=>memoria.get(k)??null,setItem:(k,v)=>memoria.set(k,v),removeItem:k=>memoria.delete(k)};
 globalThis.requestAnimationFrame=fn=>setTimeout(()=>fn(performance.now()),0);
 globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
 globalThis.Image=class{constructor(){this.width=this.height=1;}set src(url){this.url=url;queueMicrotask(()=>this.onload?.());}};
 const fetchOriginal=globalThis.fetch;
 globalThis.fetch=async(url,opcoes)=>{
  const u=typeof url==='string'?url:url.url??url.href;
  if(u?.startsWith('file:')){const dados=await fs.readFile(fileURLToPath(u));return new Response(dados,{headers:{'content-length':String(dados.length)}});}
  return fetchOriginal(url,opcoes);
 };
 Object.defineProperty(document,'activeElement',{value:document.body,writable:true,configurable:true});
 window.HTMLElement.prototype.focus=function(){document.activeElement=this;};
 window.HTMLElement.prototype.getClientRects=function(){return this.closest('[hidden]')?[]:[{}];};
 window.HTMLElement.prototype.requestSubmit=function(){this.dispatchEvent(new window.Event('submit',{cancelable:true,bubbles:true}));};
 const cliqueOriginal=window.HTMLElement.prototype.click;
 window.HTMLButtonElement.prototype.click=function(){if(this.disabled)return;cliqueOriginal.call(this);if((this.getAttribute('type')??'submit')==='submit')this.closest('form')?.requestSubmit();};
 const selecoes=new WeakMap();
 Object.defineProperty(window.HTMLSelectElement.prototype,'value',{configurable:true,get(){return selecoes.has(this)?selecoes.get(this):this.querySelector('option')?.value??'';},set(v){selecoes.set(this,[...this.querySelectorAll('option')].some(o=>o.value===v)?v:'');}});
 Object.defineProperty(window.HTMLSelectElement.prototype,'selectedIndex',{configurable:true,get(){return [...this.querySelectorAll('option')].findIndex(o=>o.value===this.value);},set(n){this.value=this.querySelectorAll('option')[n]?.value??'';}});
 window.HTMLCanvasElement.prototype.getContext=function(tipo){
  if(tipo!=='2d')throw new Error('WebGL indisponível no teste CPU');if(this._qaContexto)return this._qaContexto;
  const canvas=this;this._qaTextos=[];
  const contexto={measureText(s){return {width:String(s).length*(Number(this.font?.match(/(\d+)px/)?.[1])||14)*.5};},
   fillText(texto,x,y){canvas._qaTextos.push({texto,x,y,fonte:this.font,cor:this.fillStyle});},
   createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),
   getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})};
  this._qaContexto=new Proxy(contexto,{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)});return this._qaContexto;
 };
 const texturas=[];
 THREE.TextureLoader.prototype.load=function(url,aoCarregar,progresso,erro){
  const textura=new THREE.Texture({width:1,height:1});texturas.push(url);
  queueMicrotask(async()=>{try{await fs.access(fileURLToPath(url));aoCarregar?.(textura);}catch(e){erro?.(e);}});return textura;
 };
 const mod=async nome=>import('../scripts/'+nome+'.js');
 const [{Fisica},{Acessos},{Energia},{construirEscritorio},{Jogador},{Interacao},{Cronometro},{AudioJogo},{Progressao},{construirMansao},{construirAndarSuperior},{construirNiveis},{construirEnigmasMansao},{Lanterna},{Persistencia},{MotorJogo}]=await Promise.all([
  mod('motor/fisica'),mod('sistemas/acessos'),mod('sistemas/energia'),mod('fases/escritorio'),mod('jogador/jogador'),mod('sistemas/interacao'),mod('sistemas/cronometro'),mod('sistemas/audio'),mod('sistemas/progressao'),mod('mansao/gerenciador-mansao'),mod('mansao/superior/andar-superior'),mod('mansao/niveis/niveis'),mod('mansao/enigmas-mansao'),mod('sistemas/lanterna'),mod('sistemas/persistencia'),mod('motor/motor-jogo')]);
 const a=Object.create(MotorJogo.prototype);a.cena=new THREE.Scene();a.camera=new THREE.PerspectiveCamera(70,1280/720,.05,50);
 a.fisica=new Fisica();a.acessos=new Acessos();a.energia=new Energia();
 const grupo=construirEscritorio(a.cena,a.fisica);a.jogador=new Jogador(a.camera,a.fisica);
 a.controles={ativo:false,teclas:new Set(),iniciar(){this.ativo=true;return Promise.resolve();},pausar(){if(!this.imersivo)this.ativo=false;this.teclas.clear();},aoAlterar(){}};
 a.interacao=new Interacao(grupo,a.fisica,a.camera,a.controles,a.acessos);
 a.iluminar=construirMansao(a.cena,a.fisica,grupo,a.interacao.mecanismos,a.acessos,a.energia);
 a.superior=construirAndarSuperior(a.cena,a.fisica,grupo,a.interacao.mecanismos,a.acessos,a.energia);
 a.audio=new AudioJogo();a.cronometro=new Cronometro();a.interacao.cronometro=a.cronometro;a.interacao.audio=a.audio;
 a.progressao=new Progressao({interacao:a.interacao,acessos:a.acessos,energia:a.energia,audio:a.audio,cronometro:a.cronometro,controles:a.controles});
 a.niveis=construirNiveis({cena:a.cena,fisica:a.fisica,grupo,mecanismos:a.interacao.mecanismos,acessos:a.acessos,energia:a.energia,audio:a.audio,progressao:a.progressao});
 a.enigmasMansao=construirEnigmasMansao(grupo,a.progressao);a.lanterna=new Lanterna(a.cena,a.camera);
 a.renderizador={nivel:'baixa',webgl:{setAnimationLoop(){},compileAsync:async()=>{},initTexture(){},toneMappingExposure:1.05},adaptacao:true};
 a.alterarQualidade=async nivel=>{a.renderizador.nivel=nivel;};a.interacao.inventario.renderer={setSize(){},render(){}};
 a.persistencia=new Persistencia(a);a.carregado=true;a.posicionarInicio();
 const {prepararRecursos}=await mod('motor/recursos');await prepararRecursos(a.cena,a.renderizador.webgl,a.camera);a.pronto=Promise.resolve();
 globalThis.__qa=a;globalThis.__motor=a;window.__qa=a;window.__motor=a;
 return {a,grupo,THREE,texturas,window,document,fechar(){clearInterval(a.persistencia.intervalo);clearTimeout(a.persistencia.timer);clearTimeout(a.progressao.timerPainel);clearTimeout(a.progressao.timerAviso);}};
}
