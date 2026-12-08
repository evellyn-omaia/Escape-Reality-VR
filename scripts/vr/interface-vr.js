import * as THREE from 'three';
import {formatarTempo} from '../sistemas/cronometro.js';

// Projeta os controles da mesma interface de jogo em uma superfície apontável.
// Nenhum HTML precisa aparecer no headset; gatilho e teclado virtual acionam a lógica comum.
export class InterfaceVR {
 constructor(vr){
  this.vr=vr;this.motor=vr.motor;this.pagina=0;this.paginaBotoes=0;this.alvos=[];
  this.canvas=document.createElement('canvas');this.canvas.width=1024;this.canvas.height=1024;this.ctx=this.canvas.getContext('2d');
  this.textura=new THREE.CanvasTexture(this.canvas);this.textura.colorSpace=THREE.SRGBColorSpace;
  this.malha=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.8),new THREE.MeshBasicMaterial({map:this.textura,side:THREE.DoubleSide,depthTest:false}));
  this.malha.renderOrder=1000;this.malha.visible=false;this.malha.name='Interface imersiva';this.motor.cena.add(this.malha);
  this.preview=new THREE.Group();this.motor.cena.add(this.preview);this.preview.visible=false;
 }
 reposicionar(){
  const a=this.motor,direcao=new THREE.Vector3(0,0,-1).applyQuaternion(a.camera.quaternion);direcao.y=0;direcao.normalize();
  this.malha.position.copy(a.camera.position).addScaledVector(direcao,2);this.malha.position.y=a.camera.position.y-.05;
  this.malha.lookAt(a.camera.position);
 }
 botao(texto,x,y,w,h,acao){
  const c=this.ctx;c.fillStyle='#30291f';c.fillRect(x,y,w,h);c.strokeStyle='#b9975b';c.strokeRect(x,y,w,h);c.fillStyle='#f3dfbc';c.font='22px sans-serif';
  let legenda=texto;while(c.measureText(legenda).width>w-18&&legenda.length>1)legenda=legenda.slice(0,-1);c.fillText(legenda,x+9,y+h/2+8);
  this.alvos.push({x,y,w,h,acao});
 }
 selecionar(uv){const x=uv.x*1024,y=(1-uv.y)*1024;const alvo=this.alvos.find(v=>x>=v.x&&x<=v.x+v.w&&y>=v.y&&y<=v.y+v.h);if(alvo){alvo.acao();this.ultimaAtualizacao=0;}}
 linhas(texto,largura=950){
  const c=this.ctx,linhas=[];let linha='';
  for(const palavra of texto.split(/\s+/)){if(c.measureText(linha+palavra).width>largura){linhas.push(linha);linha='';}linha+=palavra+' ';}if(linha)linhas.push(linha);return linhas;
 }
 atualizar(agora){
  if(agora-(this.ultimaAtualizacao??0)<100)return;this.ultimaAtualizacao=agora;
  const a=this.motor,i=a.interacao,inv=i.inventario;
  const painel=[a.progressao.painel,i.painel,i.pistas,inv.painel,i.vitoria].find(p=>!p.hidden)??null;
  if(painel!==this.painel){this.painel=painel;this.pagina=0;this.paginaBotoes=0;this.entrada=null;this.reposicionar();}
  const assinatura=[painel?.textContent??i.objetivos.textContent,painel?[...painel.querySelectorAll('input,select,button')].map(v=>v.value+':'+v.disabled).join('|'):i.indicador.textContent,
   a.cronometro.segundos(),this.pagina,this.paginaBotoes,this.entrada?'teclado:'+this.entrada.value:'normal',this.vr.continuo,a.lanterna.luz.visible,this.zoomObjeto].join('\n');
  if(assinatura===this.assinatura)return;this.assinatura=assinatura;
  this.malha.visible=this.vr.ativo;this.alvos=[];const c=this.ctx;
  c.fillStyle='#161513';c.fillRect(0,0,1024,1024);c.strokeStyle='#b9975b';c.lineWidth=3;c.strokeRect(6,6,1012,1012);
  c.fillStyle='#e7c78c';c.font='bold 28px Georgia';c.fillText((painel===inv.painel&&inv.emInspecao?inv.itens.get(inv.emInspecao).nome:painel?.querySelector('h2')?.textContent??'A MANSÃO DOS ESQUECIDOS').slice(0,52),28,48);
  const botoes=[];
  if(this.entrada&&!this.entrada.isConnected)this.entrada=null;
  if(this.entrada){
   c.font='28px monospace';c.fillText(this.entrada.value||'Digite a resposta',28,120);
   const chars=this.entrada.inputMode==='numeric'?'1234567890':'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
   [...chars].forEach((letra,n)=>this.botao(letra,28+n%6*162,170+Math.floor(n/6)*82,150,68,()=>{
    const max=this.entrada.maxLength>0?this.entrada.maxLength:24;if(this.entrada.value.length<max)this.entrada.value+=letra;
   }));
   this.botao('Apagar',28,720,300,64,()=>{this.entrada.value=this.entrada.value.slice(0,-1);});
   this.botao('Pronto',350,720,300,64,()=>{this.entrada.dispatchEvent(new Event('input',{bubbles:true}));this.entrada=null;});
  }else{
   const texto=painel===inv.painel&&inv.itens.get(inv.emInspecao)?.documento?'Arraste para girar · Role para aproximar':painel?[...painel.querySelectorAll('p,[data-descricao],.ordem-enigma')].filter(p=>!p.hidden).map(p=>p.textContent).filter(Boolean).join('  '):
    `${i.objetivos.textContent}. Tempo: ${formatarTempo(a.cronometro.segundos())}. ${i.indicador.textContent}. Aponte para um objeto e aperte o gatilho. Segure o botão de pegar e solte para teleportar ao destino válido. Direcional direito: girar 30 graus. Movimento contínuo é opcional.`;
   c.font='26px sans-serif';const linhas=this.linhas(texto),porPagina=12,total=Math.max(1,Math.ceil(linhas.length/porPagina));this.pagina=Math.min(this.pagina,total-1);
   c.fillStyle='#eee4d2';linhas.slice(this.pagina*porPagina,(this.pagina+1)*porPagina).forEach((linha,n)=>c.fillText(linha,28,106+n*34));
   if(total>1){this.botao('Texto anterior',28,525,300,52,()=>{this.pagina=(this.pagina+total-1)%total;});this.botao(`Texto ${this.pagina+1}/${total} →`,350,525,300,52,()=>{this.pagina=(this.pagina+1)%total;});}
   if(painel){
    for(const campo of painel.querySelectorAll('input:not([type=hidden]),select')){
     if(campo.disabled)continue;const nome=campo.closest('label')?.firstChild?.textContent??campo.getAttribute('aria-label')??'Resposta';
     botoes.push([nome+': '+(campo.value||'…'),()=>{
      if(campo.tagName==='SELECT'){campo.selectedIndex=(campo.selectedIndex+1)%campo.options.length;campo.dispatchEvent(new Event('change',{bubbles:true}));}
      else this.entrada=campo;
     }]);
    }
    for(const b of painel.querySelectorAll('button:not(:disabled)')){
     if(!b.getClientRects().length)continue;
     if(b.hasAttribute('data-repetir')){botoes.push(['Nova investigação',()=>{a.persistencia.excluir();a.reiniciar();a.investigacaoIniciada=true;i.modal=false;a.controles.ativo=true;this.vr.sincronizarOrigem();}]);continue;}
     if(b.hasAttribute('data-menu')){botoes.push(['Sair de VR',()=>this.vr.sair()]);continue;}
     botoes.push([b.getAttribute('aria-label')??b.textContent,()=>b.click()]);
    }
    if(inv.aberto&&inv.emInspecao){
     botoes.push(['Girar objeto',()=>this.girarObjeto()],['Aproximar',()=>{this.zoomObjeto=THREE.MathUtils.clamp((this.zoomObjeto??1)*1.2,.6,1.4);}],['Afastar',()=>{this.zoomObjeto=THREE.MathUtils.clamp((this.zoomObjeto??1)/1.2,.6,1.4);}]);
    }
   }else botoes.push(['Inventário',()=>inv.abrir()],['Pistas',()=>i.abrirPistas()],['Lanterna',()=>a.lanterna.alternar()],
    ['Movimento: '+(this.vr.continuo?'contínuo':'teleporte'),()=>this.vr.continuo=!this.vr.continuo],['Sair de VR',()=>this.vr.sair()]);
   const paginas=Math.max(1,Math.ceil(botoes.length/9));this.paginaBotoes=Math.min(this.paginaBotoes,paginas-1);
   botoes.slice(this.paginaBotoes*9,this.paginaBotoes*9+9).forEach(([texto,acao],n)=>this.botao(texto,28+n%3*326,600+Math.floor(n/3)*92,310,76,acao));
   if(paginas>1)this.botao(`Mais ações ${this.paginaBotoes+1}/${paginas}`,28,889,620,56,()=>{this.paginaBotoes=(this.paginaBotoes+1)%paginas;});
  }
  this.botao('Reposicionar painel',674,951,320,48,()=>this.reposicionar());
  this.textura.needsUpdate=true;
  this.atualizarObjeto(inv);
 }
 atualizarObjeto(inv){
  const id=inv.aberto?inv.emInspecao:null;
  const leitor=inv.aberto?inv.leitor:null;
  if(id!==this.idObjeto||leitor!==this.leitorObjeto){this.leitorObjeto=leitor;this.preview.traverse(o=>{if(o.userData.materialInspecao)for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();});this.preview.clear();this.idObjeto=id;this.zoomObjeto=1;this.preview.quaternion.copy(this.malha.quaternion);
   const item=inv.itens.get(id);
   // Documentos e livros usam o mesmo leitor do computador (páginas, abrir/fechar), autoiluminado em VR.
   if(item?.documento&&leitor){leitor.modoVR?.();this.preview.add(leitor.grupo);this.escalaObjeto=item.documento.tipo==='livro'?.42:.5;}
   else if(item){const copia=item.objeto.clone(true);copia.visible=true;copia.position.set(0,0,0);copia.rotation.set(...(item.objeto.userData.rotacaoInspecao??[0,0,0]));copia.scale.setScalar(1);copia.updateMatrixWorld(true);
    if(item.documento)copia.traverse(o=>{if(o.isMesh){const converter=m=>new THREE.MeshBasicMaterial({map:m.map,color:m.color,side:m.side,depthTest:false,toneMapped:false});o.material=Array.isArray(o.material)?o.material.map(converter):converter(o.material);o.renderOrder=1001;o.userData.materialInspecao=true;}});
    const caixa=new THREE.Box3().setFromObject(copia),centro=caixa.getCenter(new THREE.Vector3()),tam=caixa.getSize(new THREE.Vector3());copia.position.sub(centro);this.preview.add(copia);this.escalaObjeto=(item.documento?.52:.35)/Math.max(tam.x,tam.y,tam.z,.001);
   }
  }
  this.preview.visible=!!id;
  if(id){const documento=inv.itens.get(id)?.documento;this.preview.scale.setScalar(this.escalaObjeto*(this.zoomObjeto??1));this.preview.position.copy(this.malha.position).add(new THREE.Vector3(documento?0:1.15,documento ? .25 : 0,documento ? .4 : 0).applyQuaternion(this.malha.quaternion));}
 }
 girarObjeto(){this.preview.rotation.y+=Math.PI/4;this.preview.rotation.x+=Math.PI/12;}
 fechar(){this.malha.visible=false;this.preview.visible=false;this.assinatura=null;}
}
