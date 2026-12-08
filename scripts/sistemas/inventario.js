import * as THREE from 'three';
import {prepararPainel} from './painel.js';
import {configurarDocumento} from './documentos.js';
import {LeitorLivro,LeitorFolha} from './livros.js';
import {desenharPagina} from './paginas.js';
export class Inventario {
 constructor(grupo,controles,aoModal){
  Object.assign(this,{grupo,controles,aoModal});this.itens=new Map();this.coletados=new Set();this.selecionado=null;this.aberto=false;
  this.painel=document.createElement('div');this.painel.id='painel-inventario';this.painel.hidden=true;
  this.painel.innerHTML='<section><header><h2>INVENTÁRIO</h2><button data-fechar>Voltar à investigação</button></header><div class="inventario-corpo"><div><p>Selecione um objeto para inspecionar ou utilizar.</p><div data-lista></div></div><div><h3 data-nome></h3><div data-vista></div><p class="contador-paginas" data-contador aria-live="polite"></p><div class="controles-leitura" data-leitura hidden></div><p data-descricao></p><small data-instrucao>Arraste para girar · Role para aproximar</small><button data-usar>Selecionar para uso</button></div></div><p data-aviso aria-live="polite"></p></section>';
  document.body.append(this.painel);this.painel.querySelector('[data-fechar]').onclick=()=>this.fechar();this.painel.querySelector('[data-usar]').onclick=()=>{if(this.emInspecao&&this.coletados.has(this.emInspecao)&&!this.itens.get(this.emInspecao)?.documento){this.selecionado=this.emInspecao;this.fechar();}};
  this.status=document.createElement('span');this.status.id='item-selecionado';document.querySelector('#hud').append(this.status);
  prepararPainel(this.painel,()=>{if(this.ampliacao&&!this.ampliacao.hidden){this.fecharAmpliacao();return;}this.fechar();});
  this.vista=this.painel.querySelector('[data-vista]');this.cena=new THREE.Scene();this.cena.background=new THREE.Color(0x181716);this.camera=new THREE.PerspectiveCamera(40,1,.01,100);this.cena.add(new THREE.HemisphereLight(0xffffff,0x75634d,2.2));const luz=new THREE.DirectionalLight(0xffe0b4,2.4);luz.position.set(1,3,6);this.cena.add(luz);
  this.painel.addEventListener('keydown',e=>{
   if(e.code==='Escape'){e.preventDefault();this.fechar();return;}
   if(!this.leitor||['INPUT','SELECT'].includes(e.target.tagName))return;
   if(e.code==='ArrowRight'){e.preventDefault();this.comando('proxima');}
   if(e.code==='ArrowLeft'){e.preventDefault();this.comando('anterior');}
   if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();this.comando(this.leitor.aberto?'fechar':'abrir');}
  });
 }
 registrar(id,nome,descricao,objeto){const documento=configurarDocumento(id,objeto);objeto.userData.itemInventario=id;this.itens.set(id,{id,nome,descricao:documento?'':descricao,objeto,documento});}
 coletar(id){const item=this.itens.get(id);if(!item||this.coletados.has(id)||!item.objeto.visible)return false;this.coletados.add(id);item.objeto.visible=false;if(!item.documento)this.selecionado=id;this.atualizarStatus();return true;}
 possui(id){return this.coletados.has(id);}
 usar(id){if(this.itens.get(id)?.documento)return false;if(this.selecionado!==id||!this.possui(id))return false;this.selecionado=null;this.atualizarStatus();return true;}
 atualizarStatus(){const item=this.itens.get(this.selecionado);if(item?.documento)this.selecionado=null;this.status.textContent=this.selecionado?'Item selecionado: '+this.itens.get(this.selecionado).nome:'';}
 abrir(id=null){if(this.aberto)return;this.aberto=true;this.aoModal(true);this.painel.hidden=false;this.controles.pausar();this.renderizarLista();this.inspecionar(id||this.selecionado||[...this.coletados].at(-1)||null);this.painel.querySelector('[data-fechar]').focus();}
 renderizarLista(){const lista=this.painel.querySelector('[data-lista]');lista.replaceChildren();if(!this.coletados.size)lista.textContent='Nenhum objeto coletado.';for(const id of this.coletados){const b=document.createElement('button');b.type='button';b.textContent=this.itens.get(id).nome;b.onclick=()=>this.inspecionar(id);lista.append(b);}}
 prepararVista(){if(this.renderer)return;this.renderer=new THREE.WebGLRenderer({antialias:true});this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.vista.append(this.renderer.domElement);const c=this.renderer.domElement;let arrastando=false,x=0,y=0;c.onpointerdown=e=>{arrastando=true;x=e.clientX;y=e.clientY;c.setPointerCapture(e.pointerId);};c.onpointerup=c.onpointercancel=c.onlostpointercapture=()=>arrastando=false;c.onpointermove=e=>{if(!arrastando||!this.modelo)return;this.modelo.rotation.y+=(e.clientX-x)*.012;this.modelo.rotation.x+=(e.clientY-y)*.012;x=e.clientX;y=e.clientY;this.desenhar();};c.addEventListener('wheel',e=>{e.preventDefault();this.camera.position.z=THREE.MathUtils.clamp(this.camera.position.z+e.deltaY*.003,.9,7);this.desenhar();},{passive:false});}
 descartarLeitor(){if(this.leitor){this.leitor.dispose();this.leitor=null;}}
 inspecionar(id){
  this.emInspecao=id||null;this.painel.querySelector('[data-aviso]').textContent='';this.aoInspecionar?.(id);const item=this.itens.get(id);
  if(this.modelo){this.cena.remove(this.modelo);this.modelo=null;}this.descartarLeitor();
  const doc=item?.documento;
  this.painel.querySelector('[data-nome]').textContent=item?.nome||'Inventário vazio';this.painel.classList.toggle('inspecao-documento',!!doc);
  const desc=this.painel.querySelector('[data-descricao]'),usar=this.painel.querySelector('[data-usar]');
  desc.hidden=!!doc;usar.hidden=!!doc;desc.textContent=doc?'':item?.descricao||'Explore a mansão para encontrar objetos.';usar.disabled=!!doc||!this.coletados.has(id);
  this.montarControles(doc);
  if(!item){this.vista.hidden=true;return;}this.vista.hidden=false;
  try{
   this.prepararVista();
   if(doc){
    this.leitor=doc.tipo==='livro'?new LeitorLivro(doc):new LeitorFolha(doc);
    this.modelo=new THREE.Group();this.modelo.add(this.leitor.grupo);this.modelo.scale.setScalar(doc.tipo==='livro'?.95:1.3);this.cena.add(this.modelo);
    this.camera.position.set(0,0,doc.tipo==='livro'?2.4:2.1);this.atualizarContador();
   }else{
    const copia=item.objeto.clone(true);copia.visible=true;copia.position.set(0,0,0);copia.rotation.set(...(item.objeto.userData.rotacaoInspecao??[0,0,0]));copia.scale.set(1,1,1);copia.updateMatrixWorld(true);
    const caixa=new THREE.Box3().setFromObject(copia);const centro=caixa.getCenter(new THREE.Vector3()),tam=caixa.getSize(new THREE.Vector3());copia.position.sub(centro);
    this.modelo=new THREE.Group();this.modelo.add(copia);this.modelo.scale.setScalar(1.5/Math.max(tam.x,tam.y,tam.z,.001));this.cena.add(this.modelo);this.camera.position.set(0,0,3.6);
   }
   this.desenhar();
  }catch(e){this.painel.querySelector('[data-aviso]').textContent='Visualização 3D indisponível neste dispositivo.';console.warn(e);}
 }
 montarControles(doc){
  const area=this.painel.querySelector('[data-leitura]');area.replaceChildren();area.hidden=!doc;this.painel.querySelector('[data-contador]').textContent='';
  this.painel.querySelector('[data-instrucao]').textContent=doc?'Arraste para girar · Role para aproximar'+(doc.tipo==='livro'?' · ← → viram as páginas':''):'Arraste para girar · Role para aproximar';
  if(!doc)return;
  const botoes=doc.tipo==='livro'
   ?[['abrir','Abrir livro'],['fechar','Fechar livro'],['anterior','← Página anterior'],['proxima','Próxima página →'],['contracapa','Capa / contracapa'],['ampliar','Ampliar texto']]
   :[['virar','Virar folha'],['ampliar','Ampliar texto']];
  for(const [cmd,rotulo] of botoes){const b=document.createElement('button');b.type='button';b.dataset.comando=cmd;b.textContent=rotulo;b.onclick=()=>this.comando(cmd);area.append(b);}
 }
 comando(cmd){
  const l=this.leitor;if(!l)return;let som=null;
  if(cmd==='ampliar'){this.ampliar();return;}
  if(l.tipo==='folha'&&cmd==='virar')som=l.virar();
  if(l.tipo==='livro'){
   if(cmd==='abrir')som=l.abrir();if(cmd==='fechar')som=l.fechar();if(cmd==='contracapa')som=l.mostrarContracapa();
   if(cmd==='proxima'){if(!l.aberto)som=l.abrir();else som=l.virar(1);}if(cmd==='anterior')som=l.virar(-1);
   if(this.modelo)this.modelo.rotation.set(0,0,0);
  }
  if(som)this.audio?.som(som);
  this.animar();
 }
 atualizarContador(){
  const l=this.leitor;if(!l)return;this.painel.querySelector('[data-contador]').textContent=l.estado();
  for(const b of this.painel.querySelectorAll('[data-leitura] button')){
   const c=b.dataset.comando;
   if(l.tipo==='livro')b.disabled=c==='abrir'&&l.aberto||c==='fechar'&&!l.aberto||c==='anterior'&&(!l.aberto||l.dupla===0)||c==='proxima'&&l.aberto&&l.dupla>=l.duplas-1||c==='ampliar'&&!l.aberto;
  }
 }
 animar(){
  if(this.animacao)return;let anterior=performance.now();
  const passo=agora=>{
   const dt=Math.min(.05,(agora-anterior)/1000);anterior=agora;
   this.leitor?.atualizar(dt);this.atualizarContador();this.desenhar();
   if(this.leitor?.animando&&this.aberto)this.animacao=requestAnimationFrame(passo);else this.animacao=null;
  };
  this.animacao=requestAnimationFrame(passo);
 }
 // Acessibilidade: amplia somente o conteúdo da própria página, sem texto adicional.
 ampliar(){
  const paginas=this.leitor?.paginaAtual()??[];if(!paginas.length)return;
  if(!this.ampliacao){this.ampliacao=document.createElement('div');this.ampliacao.className='ampliacao-pagina';this.ampliacao.hidden=true;this.ampliacao.innerHTML='<div><div class="linha-botoes" data-paginas></div><div class="linha-botoes"><button type="button" data-voltar>← Voltar ao documento</button></div></div>';this.ampliacao.querySelector('[data-voltar]').onclick=()=>this.fecharAmpliacao();this.painel.append(this.ampliacao);}
  const area=this.ampliacao.querySelector('[data-paginas]');area.replaceChildren(...paginas.map(p=>desenharPagina(p,undefined,{escala:1})));
  this.ampliacao.hidden=false;this.ampliacao.querySelector('[data-voltar]').focus();
 }
 fecharAmpliacao(){if(this.ampliacao){this.ampliacao.hidden=true;this.ampliacao.querySelector('[data-paginas]').replaceChildren();}}
 desenhar(){if(!this.renderer||!this.aberto)return;const w=Math.max(1,this.vista.clientWidth),h=Math.max(1,this.vista.clientHeight);if(this.largura!==w||this.altura!==h){this.largura=w;this.altura=h;this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();}this.renderer.render(this.cena,this.camera);}
 fechar(){if(!this.aberto)return;this.fecharAmpliacao();this.aberto=false;this.painel.hidden=true;if(this.animacao){globalThis.cancelAnimationFrame?.(this.animacao);this.animacao=null;}if(this.modelo){this.cena.remove(this.modelo);this.modelo=null;}this.descartarLeitor();this.aoModal(false);Promise.resolve(this.controles.iniciar()).catch(console.warn);}
 reiniciar(){this.aberto=false;this.painel.hidden=true;this.coletados.clear();this.selecionado=null;this.inspecionar(null);this.atualizarStatus();for(const item of this.itens.values())item.objeto.visible=true;}
}
