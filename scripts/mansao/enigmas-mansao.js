import * as THREE from 'three';
import {desafiosMansao} from '../sistemas/desafios-mansao.js';
import {tornarInterativo} from './niveis/construtor.js';
import {desenharPagina,desenharSimbolo} from '../sistemas/paginas.js';
import {documentos} from '../sistemas/conteudo-documentos.js';

// Mecanismos físicos da investigação (capítulos 2 e 4), pistas distribuídas e recipientes com conteúdo.
// Cada mecanismo é um objeto próprio, com colisão, apoiado no piso ou na parede, sem sobrepor a decoração.
let M=null;
function materiais(){
 if(M)return M;
 const c=(color,roughness=.7,metalness=0,extra={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
 M={madeira:c(0x5b3a22,.65),madeiraClara:c(0x8a6440,.6),escura:c(0x2d1d12,.7),latao:c(0xc5a35e,.35,.75),ferro:c(0x3b3d3f,.45,.7),
  couro:c(0x6a3a22,.6),couroEscuro:c(0x3e2416,.7),tecido:c(0x6d6a8a,.95),tecido2:c(0x8a5a4a,.95),tecido3:c(0x5c6e58,.95),papel:c(0xe6d7b5,.95),
  cortica:c(0x9c7a4e,.95),fio:c(0xa01818,.6),barro:c(0x9a5a3a,.85),terra:c(0x3a2a1c,1),folhas:c(0x2f5a2a,.8),rosa:c(0x9b1e2c,.6),feltro:c(0x2f5e3a,.95),
  marfim:c(0xe8e0cc,.4),preto:c(0x1b1a19,.5),lampada:c(0x2b2416,.5,0,{emissive:0xffcf70,emissiveIntensity:0})};
 return M;
}
function caixa(pai,nome,x,y,z,l,a,p,mat){const o=new THREE.Mesh(new THREE.BoxGeometry(l,a,p),mat);o.name=nome;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;pai.add(o);return o;}
function cil(pai,nome,x,y,z,r1,r2,h,mat,seg=16){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),mat);o.name=nome;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;pai.add(o);return o;}
function bola(pai,nome,x,y,z,r,mat){const o=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),mat);o.name=nome;o.position.set(x,y,z);o.castShadow=true;pai.add(o);return o;}
function placaTexto(pai,nome,x,y,z,l,a,desenhar,largura=256,altura=128){
 const c=document.createElement('canvas');c.width=largura;c.height=altura;const g=c.getContext('2d');desenhar(g,largura,altura);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 const o=new THREE.Mesh(new THREE.PlaneGeometry(l,a),new THREE.MeshStandardMaterial({map:t,roughness:.85}));o.name=nome;o.position.set(x,y,z);pai.add(o);return o;
}
function chaveModelo(nome,mat){const g=new THREE.Group();g.name=nome;const aro=new THREE.Mesh(new THREE.TorusGeometry(.03,.008,8,20),mat);aro.rotation.x=Math.PI/2;g.add(aro);const h=new THREE.Mesh(new THREE.BoxGeometry(.11,.012,.014),mat);h.position.x=.08;g.add(h);for(const d of [0,1]){const e=new THREE.Mesh(new THREE.BoxGeometry(.016,.012,.03),mat);e.position.set(.105+d*.022,0,.015);g.add(e);}return g;}

/** Mecanismo físico: grupo posicionado + colisor + interação. */
function montar(grupo,fisica,d,largura,profundidade,altura){
 const g=new THREE.Group();g.name=d.mecanismo;const L=d.local;g.position.set(L.x,L.y,L.z);g.rotation.y=L.rot;grupo.add(g);
 if(!L.parede){const c=Math.abs(Math.cos(L.rot)),s=Math.abs(Math.sin(L.rot));fisica.registrar(L.x,L.z,c*largura+s*profundidade,s*largura+c*profundidade,L.y,L.y+altura);}
 return g;
}

export function construirEnigmasMansao(grupo,prog){
 const m=materiais(),fisica=prog.interacao.fisica,audio=()=>prog.audio,mec={},desafio=id=>desafiosMansao.find(d=>d.id===id);
 const recompensas=[];// [itemId, condição de visibilidade]
 const objeto=nome=>{let r=null;grupo.traverse(o=>{if(!r&&o.name===nome)r=o;});return r;};
 // Documento coletável com conteúdo nas faces. pos: [x,y,z], rot: giro em Y.
 const documento=(id,[x,y,z],rot=0,pai=grupo)=>{
  const g=new THREE.Group();g.name='documento: '+documentos[id].nome;g.position.set(x,y,z);g.rotation.y=rot;pai.add(g);
  prog.item(id,documentos[id].nome,'',g);
  // Livros/folhas ficam apoiados: a base do modelo encosta na superfície informada.
  g.updateWorldMatrix(true,true);const caixaModelo=new THREE.Box3().setFromObject(g.children[0]),base=g.getWorldPosition(new THREE.Vector3()).y;g.children[0].position.y-=caixaModelo.min.y-base;
  return g;
 };

 // --- abertura genérica de painel de mecanismo ---
 const bloqueios=new Map();
 function abrir(d,{aoResolver,campoExtra={},bloqueado=false,aoAcender}={}){
  const faltam=(d.requisitos??[]).filter(id=>!prog.resolvido(id));
  if(faltam.length&&!prog.resolvido(d.id)){prog.avisar('Ainda não: '+faltam.map(id=>desafio(id)?.titulo??id).join(' · '));audio()?.som('trancada');return;}
  for(const [item,mensagem] of d.itens??[])if(!prog.possui(item)&&!prog.resolvido(d.id)){prog.mostrarAviso(d.mecanismo,mensagem,6000);return;}
  const resolvido=prog.resolvido(d.id),espera=bloqueios.get(d.id)??0,agora=performance.now();
  const travado=!resolvido&&espera>agora;
  prog.abrirPainel({titulo:d.mecanismo.toUpperCase(),texto:d.texto,estilo:d.estilo,
   campos:resolvido?[]:[{...d.campo,...campoExtra,quantidade:d.resposta.length,sequencia:d.campo.tipo==='memoria'?d.resposta:undefined}],
   bloqueado:resolvido||travado||bloqueado,aviso:resolvido?d.consequencia:travado?`O mecanismo travou. Aguarde ${Math.ceil((espera-agora)/1000)} s.`:'',
   botao:{memoria:'Confirmar sequência',estante:'Conferir estante',discos:'Girar o fecho',escolha:'Erguer'}[d.campo.tipo]??'Verificar mecanismo',
   aoAcender,
   validar:valores=>{
    if(valores.join('|')!==d.resposta.join('|')){
     if(d.espera){bloqueios.set(d.id,performance.now()+d.espera*1000);prog.painel.querySelector('[data-confirmar]').disabled=true;for(const b of prog.painel.querySelectorAll('[data-campos] button'))b.disabled=true;return {ok:false,mensagem:`Um trinco estala e trava o mecanismo por ${d.espera} s. Compare novamente as pistas.`};}
     return {ok:false,mensagem:d.campo.tipo==='memoria'?'A pianola emite uma nota dissonante. Reproduza a lembrança e tente de novo.':'O mecanismo não encaixa. Compare novamente as pistas.'};
    }
    if(d.libera)prog.acessos.liberar(d.libera);
    audio()?.som('engrenagem');prog.concluir(d.id,d.consequencia);aoResolver?.();atualizarRecompensas();prog.aoSalvar?.();
    return {ok:true,mensagem:d.consequencia,atraso:1600};
   }});
 }

 // ============ Sala de jantar: mesa em miniatura sobre um aparador ============
 {
  const d=desafio('mesa'),g=montar(grupo,fisica,d,.62,.42,.95);
  caixa(g,'aparador',0,.4,0,.62,.8,.42,m.madeira);caixa(g,'tampo do aparador',0,.815,0,.66,.03,.46,m.madeiraClara);
  const gaveta=new THREE.Group();gaveta.name='gaveta da miniatura';gaveta.position.set(0,.62,.05);g.add(gaveta);
  caixa(gaveta,'frente da gaveta',0,0,.17,.5,.14,.02,m.madeiraClara);caixa(gaveta,'fundo da gaveta',0,-.06,0,.46,.01,.32,m.escura);bola(gaveta,'puxador',0,0,.19,.018,m.latao);
  caixa(g,'mesa em miniatura',0,.86,-.02,.36,.02,.14,m.escura);
  for(let k=0;k<4;k++){const x=-.135+k*.09;caixa(g,'cadeira em miniatura',x,.88,.09,.04,.04,.04,m.madeira);caixa(g,'encosto em miniatura',x,.91,.11,.04,.06,.008,m.madeira);}
  const placas=placaTexto(g,'placas de nome',0,.835,.232,.4,.04,(ctx,w,h)=>{ctx.fillStyle='#2d1d12';ctx.fillRect(0,0,w,h);ctx.fillStyle='#c5a35e';for(let k=0;k<4;k++)ctx.fillRect(8+k*62,18,52,90);},256,128);
  const nomes=()=>{const ctx=placas.material.map.image.getContext('2d');ctx.fillStyle='#2d1d12';ctx.fillRect(0,0,256,128);ctx.font='bold 15px Georgia';ctx.textAlign='center';d.resposta.forEach((n,k)=>{ctx.fillStyle='#c5a35e';ctx.fillRect(4+k*63,30,58,66);ctx.fillStyle='#2d1d12';ctx.fillText(n[0]+n.slice(1).toLowerCase(),33+k*63,70);});placas.material.map.needsUpdate=true;};
  const foto=documento('fotografia-jantar',[0,-.054,0],.1,gaveta);recompensas.push(['fotografia-jantar',()=>prog.resolvido('mesa')]);
  mec.mesa={aplicar(){const r=prog.resolvido('mesa');gaveta.position.z=r?.3:.05;if(r)nomes();}};
  tornarInterativo(g,()=>prog.resolvido('mesa')?'Examinar a mesa em miniatura':'Examinar a mesa em miniatura',()=>abrir(d,{aoResolver:()=>{mec.mesa.aplicar();audio()?.som('gaveta',g.getWorldPosition(new THREE.Vector3()));}}));
  void foto;
 }

 // ============ Biblioteca: estante do arquivo com quatro volumes 3D ============
 {
  const d=desafio('biblioteca'),g=montar(grupo,fisica,d,.72,.3,1.15);
  caixa(g,'costas da estante',0,.57,-.13,.72,1.14,.03,m.escura);for(const s of [-1,1])caixa(g,'lateral da estante',s*.345,.57,0,.03,1.14,.3,m.madeira);
  for(const y of [.03,.45,.86,1.13])caixa(g,'prateleira',0,y,0,.72,.03,.3,m.madeiraClara);
  const livros=new Map();const cores={SEMENTE:0x6b5a2a,TRONCO:0x4a3220,FLOR:0x7a2e3a,RAIZ:0x2f4a2e};const alturas={SEMENTE:.27,TRONCO:.32,FLOR:.29,RAIZ:.3};
  for(const l of d.campo.livros){
   const lg=new THREE.Group();lg.name='volume '+l.nome;g.add(lg);
   caixa(lg,'capa do volume',0,alturas[l.id]/2,0,.07,alturas[l.id],.22,new THREE.MeshStandardMaterial({color:cores[l.id],roughness:.7}));
   placaTexto(lg,'lombada '+l.nome,0,alturas[l.id]/2,.111,.065,alturas[l.id]-.02,(ctx,w,h)=>{ctx.fillStyle='#'+cores[l.id].toString(16).padStart(6,'0');ctx.fillRect(0,0,w,h);ctx.strokeStyle='#d8c08a';ctx.lineWidth=3;ctx.strokeRect(4,8,w-8,h-16);ctx.save();ctx.translate(w/2+8,h/2);ctx.rotate(-Math.PI/2);ctx.fillStyle='#ecd9a6';ctx.font='bold 26px Georgia';ctx.textAlign='center';ctx.fillText(l.nome.toUpperCase(),0,0);ctx.restore();},64,256);
   livros.set(l.id,lg);
  }
  const lingueta=caixa(g,'lingueta de bronze',.27,.5,.12,.08,.03,.03,m.latao);
  const posicionar=(ordem,suave=false)=>ordem.forEach((id,k)=>{const lg=livros.get(id);lg.userData.alvo=-.15+k*.1;if(!suave)lg.position.set(lg.userData.alvo,.465,0);});
  posicionar(d.campo.inicial);
  mec.biblioteca={aplicar(){const r=prog.resolvido('biblioteca');posicionar(r?d.resposta:d.campo.inicial);lingueta.position.x=r?.4:.27;}};
  prog.aoAtualizar(dt=>{for(const lg of livros.values())if(lg.userData.alvo!==undefined&&Math.abs(lg.position.x-lg.userData.alvo)>.001)lg.position.x=THREE.MathUtils.damp(lg.position.x,lg.userData.alvo,6,dt||.016);});
  tornarInterativo(g,'Examinar a estante do arquivo',()=>abrir(d,{aoResolver:()=>{posicionar(d.resposta,true);lingueta.position.x=.4;}}));
 }

 // ============ Sala de música: pianola com teclas e lâmpadas de símbolos ============
 {
  const d=desafio('musica'),g=montar(grupo,fisica,d,.92,.46,1.2);
  caixa(g,'corpo da pianola',0,.6,-.05,.92,1.2,.36,m.escura);caixa(g,'tampo da pianola',0,1.21,-.05,.96,.03,.4,m.madeira);
  caixa(g,'apoio do teclado',0,.74,.17,.9,.05,.16,m.madeira);
  const lampadas=[];
  d.campo.simbolos.forEach((s,k)=>{
   const x=-.24+k*.24;
   caixa(g,'tecla de latão '+s.nome,x,.78,.2,.16,.03,.1,m.latao);
   const mat=m.lampada.clone();const l=cil(g,'lâmpada '+s.nome,x,1.0,.135,.075,.075,.02,mat,20);l.rotation.x=Math.PI/2;lampadas.push(mat);
   placaTexto(g,'emblema '+s.nome,x,1.0,.147,.1,.1,(ctx,w,h)=>{ctx.clearRect?.(0,0,w,h);ctx.fillStyle='#2b2416';ctx.fillRect(0,0,w,h);desenharSimbolo(ctx,s.id.toLowerCase(),w/2,h/2,w*.32,'#e7c78c');},96,96).material.transparent=false;
  });
  const partitura=documento('partitura',[0,1.226,-.08],0,g);void partitura;
  const acender=(n,ms)=>{const mat=lampadas[n];if(!mat)return;mat.emissiveIntensity=2.4;setTimeout(()=>{mat.emissiveIntensity=prog.resolvido('musica')?.35:0;},ms);};
  mec.musica={aplicar(){for(const mat of lampadas)mat.emissiveIntensity=prog.resolvido('musica')?.35:0;}};
  tornarInterativo(g,'Tocar a pianola',()=>abrir(d,{aoAcender:acender,aoResolver:()=>{mec.musica.aplicar();setTimeout(()=>{[0,2,1,0].forEach((n,k)=>setTimeout(()=>prog.audio?.nota(n,.7),k*420));},400);}}));
  prog.musicaAcender=acender;
 }

 // ============ Sala de jogos: tabuleiro de testemunhos ============
 {
  const d=desafio('jogos'),g=montar(grupo,fisica,d,.62,.44,.8);
  caixa(g,'mesa do tabuleiro',0,.37,0,.62,.74,.44,m.madeira);caixa(g,'tabuleiro',0,.755,0,.56,.03,.2,m.escura);
  for(let k=0;k<4;k++){const x=-.21+k*.14;caixa(g,'casa '+(k+1),x,.772,0,.12,.006,.16,k%2?m.marfim:m.feltro);placaTexto(g,'número '+(k+1),x,.776,.09,.04,.03,(ctx,w,h)=>{ctx.fillStyle='#e8e0cc';ctx.fillRect(0,0,w,h);ctx.fillStyle='#2d1d12';ctx.font='bold 40px Georgia';ctx.textAlign='center';ctx.fillText(String(k+1),w/2,h*.8);},64,48).rotation.x=-Math.PI/2;}
  const pecas=new Map();
  ['CAVALO','TORRE','REI','BISPO'].forEach((id,k)=>{const p=new THREE.Group();p.name='peça '+id;g.add(p);cil(p,'base',0,.012,0,.028,.032,.024,m.preto);cil(p,'corpo',0,.05,0,.014,.022,.06,m.preto);
   if(id==='REI'){caixa(p,'cruz',0,.1,0,.008,.04,.008,m.preto);caixa(p,'cruz',0,.105,0,.025,.008,.008,m.preto);}else if(id==='TORRE')cil(p,'ameias',0,.09,0,.022,.018,.03,m.preto);else if(id==='BISPO')bola(p,'mitra',0,.095,0,.02,m.preto);else caixa(p,'cabeça',0,.095,.01,.02,.04,.04,m.preto);
   p.userData.fora=[-.22+k*.07,.758,.15];pecas.set(id,p);});
  mec.jogos={aplicar(){const r=prog.resolvido('jogos');for(const [id,p] of pecas){if(r){const k=d.resposta.indexOf(id);p.position.set(-.21+k*.14,.775,0);}else p.position.set(...p.userData.fora);}}};
  tornarInterativo(g,'Examinar o tabuleiro de testemunhos',()=>abrir(d,{aoResolver:()=>mec.jogos.aplicar()}));
 }

 // ============ Jardim de inverno: bancada com três vasos ============
 {
  const d=desafio('jardim-memoria'),g=montar(grupo,fisica,d,1.1,.42,.75);
  caixa(g,'bancada de ferro',0,.4,0,1.1,.04,.42,m.ferro);for(const x of [-.5,.5])for(const z of [-.17,.17])caixa(g,'pé da bancada',x,.2,z,.04,.4,.04,m.ferro);
  const vasos=new Map();
  [['HERA',m.folhas,-.36],['ROSA',m.rosa,0],['SAMAMBAIA',m.tecido3,.36]].forEach(([id,flor,x])=>{
   const v=new THREE.Group();v.name='vaso '+id;v.position.set(x,.42,0);g.add(v);
   cil(v,'vaso de barro',0,.11,0,.11,.08,.22,m.barro);cil(v,'terra',0,.215,0,.1,.1,.01,m.terra);
   for(let k=0;k<5;k++)bola(v,'folhagem',Math.sin(k*1.3)*.06,.27+(k%3)*.04,Math.cos(k*1.7)*.06,.045,id==='ROSA'?m.folhas:flor);
   if(id==='ROSA')for(let k=0;k<3;k++)bola(v,'rosa',Math.sin(k*2.1)*.05,.34+k*.02,Math.cos(k*2.1)*.05,.032,m.rosa);
   placaTexto(v,'etiqueta '+id,0,.11,.112,.12,.05,(ctx,w,h)=>{ctx.fillStyle='#e9dcc0';ctx.fillRect(0,0,w,h);ctx.fillStyle='#2b2118';ctx.font='italic bold 30px Georgia';ctx.textAlign='center';ctx.fillText(id[0]+id.slice(1).toLowerCase(),w/2,h*.68);},160,64);
   vasos.set(id,v);
  });
  documento('carta-jardim',[0,.422,.07],0,g);recompensas.push(['carta-jardim',()=>prog.resolvido('jardim-memoria')]);
  const carta=objeto('documento: '+documentos['carta-jardim'].nome);
  mec['jardim-memoria']={aplicar(){const r=prog.resolvido('jardim-memoria');const v=vasos.get('ROSA');v.position.set(0,.42,r?-.13:0);v.rotation.x=r?-.35:0;}};
  void carta;
  tornarInterativo(g,'Examinar os vasos',()=>abrir(d,{aoResolver:()=>mec['jardim-memoria'].aplicar()}));
 }

 // ============ Quarto infantil: caixa de música ============
 {
  const d=desafio('infantil-memoria'),caixaMusica=objeto(d.objeto);
  if(caixaMusica)tornarInterativo(caixaMusica,'Abrir a caixa de música',()=>abrir(d,{aoResolver:()=>{[1,2,3,0,1].forEach((n,k)=>setTimeout(()=>prog.audio?.nota(n,.6),300+k*380));}}));
 }

 // ============ Sala de costura: máquina, bolso e chave do quarto de Lia ============
 {
  const d=desafio('costura-padrao'),maquina=objeto(d.objeto);
  const chave=chaveModelo('chave do quarto interditado',new THREE.MeshStandardMaterial({color:0x5a5148,metalness:.7,roughness:.45}));chave.position.set(21.25,4.432,7.1);chave.rotation.y=.4;grupo.add(chave);
  prog.item('chave-interditado','Chave do quarto interditado','Chave escurecida, com a cabeça em forma de agulha.',chave);
  recompensas.push(['chave-interditado',()=>prog.resolvido('costura-padrao')]);
  if(maquina)tornarInterativo(maquina,'Usar a máquina de costura',()=>abrir(d,{aoResolver:()=>{chave.visible=!prog.possui('chave-interditado');audio()?.som('mecanismo',chave.position);}}));
 }

 // ============ Quarto interditado: quadro de cortiça com registros ============
 {
  const d=desafio('registro-interditado'),g=montar(grupo,fisica,d,.9,.04,.7);
  const quadro=placaTexto(g,'quadro de cortiça',0,1.7,.02,.9,.7,(ctx,w,h)=>{
   ctx.fillStyle='#9c7a4e';ctx.fillRect(0,0,w,h);ctx.fillStyle='rgba(60,40,20,.25)';for(let k=0;k<300;k++)ctx.fillRect((k*97)%w,(k*53)%h,3,3);
   ctx.strokeStyle='#5a3a22';ctx.lineWidth=14;ctx.strokeRect(0,0,w,h);
   const cartoes=[['ACORDAR','sol'],['JANTAR','mesa'],['????',null],['DORMIR','lua']];
   ctx.strokeStyle='#a01818';ctx.lineWidth=3;ctx.beginPath();cartoes.forEach((_,k)=>{const x=60+k*120,y=k%2?250:140;k?ctx.lineTo(x+40,y+50):ctx.moveTo(x+40,y+50);});ctx.stroke();
   cartoes.forEach(([t,s],k)=>{const x=60+k*120,y=k%2?250:140;ctx.save();ctx.translate(x+40,y+50);ctx.rotate((k-1.5)*.06);ctx.fillStyle=s?'#efe6cf':'#d8cdb0';ctx.fillRect(-45,-55,90,110);
    if(s)desenharSimbolo(ctx,s,0,-12,26,'#2b2118');else{ctx.strokeStyle='#8a7a5a';ctx.setLineDash([5,4]);ctx.strokeRect(-40,-50,80,100);ctx.setLineDash([]);}
    ctx.fillStyle='#2b2118';ctx.font='bold 15px "Courier New"';ctx.textAlign='center';ctx.fillText(t,0,42);ctx.fillStyle='#b01c1c';ctx.beginPath();ctx.arc(0,-50,6,0,7);ctx.fill();ctx.restore();});
   ctx.fillStyle='#2b2118';ctx.font='bold 22px "Courier New"';ctx.fillText('PACIENTE L. — SEQUÊNCIA DO DIA',60,60);
  },512,400);
  caixa(g,'moldura do quadro',0,1.7,0,.94,.74,.02,m.madeira);quadro.position.z=.012;
  tornarInterativo(g,'Examinar o quadro de registros',()=>abrir(d));
  documento('registros-interditado',[-10.0,4.456,-6.15],Math.PI);
 }

 // ============ Quarto de hóspedes: mala do visitante (≠ baú de enxoval) ============
 {
  const d=desafio('reflexo');
  const g=new THREE.Group();g.name='mala de couro do visitante';g.position.set(-19.05,3.64,4.9);g.rotation.y=-Math.PI/2;grupo.add(g);
  fisica.registrar(-19.05,4.9,.47,.74,3.64,3.64+.3);
  caixa(g,'fundo da mala',0,.012,0,.7,.024,.45,m.couroEscuro);
  for(const s of [-1,1]){caixa(g,'lateral da mala',s*.34,.1,0,.02,.18,.45,m.couro);caixa(g,'frente da mala',0,.1,s*.215,.7,.18,.02,m.couro);}
  for(const s of [-1,1])caixa(g,'cinta de couro',s*.2,.1,.226,.05,.19,.006,m.couroEscuro);
  caixa(g,'roupas dobradas',-.12,.07,0,.4,.08,.38,m.tecido);caixa(g,'camisa dobrada',.17,.06,.04,.24,.06,.3,m.tecido2);caixa(g,'papéis soltos',.17,.095,-.05,.18,.008,.14,m.papel);
  const tampa=new THREE.Group();tampa.name='tampa da mala';tampa.position.set(0,.19,-.225);g.add(tampa);
  caixa(tampa,'tampa de couro',0,.02,.225,.72,.04,.46,m.couro);cil(tampa,'alça',0,.05,.38,.012,.012,.16,m.couroEscuro).rotation.z=Math.PI/2;
  for(const s of [-1,0,1])caixa(tampa,'disco do segredo',s*.05,0,.457,.035,.035,.012,m.latao);
  for(const s of [-1,1])caixa(tampa,'fecho de latão',s*.22,0,.455,.05,.04,.012,m.latao);
  documento('bilhetes',[0,.112,.03],Math.PI/2,g);recompensas.push(['bilhetes',()=>prog.resolvido('reflexo')]);
  let abertura=0;
  mec.reflexo={aplicar(){abertura=prog.resolvido('reflexo')?1:0;tampa.rotation.x=-1.9*abertura;}};
  prog.aoAtualizar(dt=>{const alvo=prog.resolvido('reflexo')?1:0;if(abertura!==alvo){abertura=Math.min(1,abertura+(dt||.016)*1.2);tampa.rotation.x=-1.9*abertura;}});
  tornarInterativo(g,()=>prog.resolvido('reflexo')?'':'Examinar a mala de couro',()=>{if(prog.resolvido('reflexo'))return;abrir(d,{aoResolver:()=>audio()?.som('bau',g.position)});});
  documento('nota-visitante',[-18.75,4.446,9.05],Math.PI);
 }

 // ============ Banheiro antigo: escrita espelhada na parede oposta ao espelho ============
 {
  // Acima da altura da cabeça: no reflexo, o raio passa sobre o corpo do personagem e a luminária.
  const escrita=placaTexto(grupo,'inscrição invertida na parede',9.1,6.3,3.215,1.0,.45,(ctx,w,h)=>{
   ctx.clearRect?.(0,0,w,h);
   const g=ctx.createRadialGradient(w/2,h/2,20,w/2,h/2,w*.5);g.addColorStop(0,'rgba(22,15,10,.8)');g.addColorStop(1,'rgba(22,15,10,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   ctx.save();ctx.translate(w,0);ctx.scale(-1,1);ctx.fillStyle='rgba(236,222,190,.95)';ctx.textAlign='center';
   ctx.font='bold 40px Georgia';ctx.fillText('MALA',w/2,56);ctx.font='bold 120px Georgia';ctx.fillText('2 · 7 · 4',w/2,190);ctx.restore();
  },512,230);
  escrita.material.transparent=true;escrita.material.depthWrite=false;escrita.renderOrder=2;
  let espelho=null;const alvo=new THREE.Vector3(9.1,5.47,9.82),p=new THREE.Vector3();
  grupo.updateMatrixWorld(true);grupo.traverse(o=>{if(o.isReflector&&o.getWorldPosition(p).distanceTo(alvo)<.6)espelho=o;});
  if(espelho)tornarInterativo(espelho,'Observar o reflexo',()=>{
   const r=prog.renderizador,real=r&&r.reflexosAtivos!==false&&r.perfil?.reflexo>0&&!prog.vrAtivo?.();
   if(real){prog.mostrarAviso('Espelho do banheiro','O vidro mostra o banheiro às suas costas. Fique diante dele e observe com atenção a parede atrás de você.',6000);return;}
   // Modo de inspeção funcional quando o reflexo real está desativado ou indisponível.
   prog.abrirPainel({titulo:'REFLEXO NO ESPELHO',estilo:'cofre',texto:'Com os reflexos desativados, você aproxima a lanterna do vidro e reconhece, na parede às suas costas, uma inscrição que o espelho desinverte: “MALA — 2 · 7 · 4”.',bloqueado:true});
  });
 }

 // ============ Pistas distribuídas ============
 documento('convite-jantar',[-7.3,.535,6.45],.3);
 documento('bilhete-clara',[8.0,.884,5.0],-.4);
 documento('nota-estar',[-5.3,.864,3.55],0);
 documento('registro-biblioteca',[-7.6,.815,13.85],-Math.PI/14);
 documento('caderno-partidas',[-15.9,.776,8.45],-.18);
 documento('caderno-lia',[-12.35,3.836,9.14],.1);
 documento('molde',[21.2,4.42,6.65],0);
 // Escrivaninha do escritório: a ficha 3/3 substitui uma das folhas cenográficas.
 const folhaAntiga=objeto('documento-0');
 // A ficha fica sobre a pilha de papéis (não por baixo), visível de quem se aproxima da escrivaninha.
 if(folhaAntiga){folhaAntiga.removeFromParent();documento('ficha-arquivo',[-.42,.903,-1.0],.35);}
 // Papéis cenográficos do escritório recebem texto real, em vez de linhas decorativas.
 const cenografico=objeto('documento-1');
 if(cenografico?.material){
  const c=desenharPagina({estilo:'manuscrito',papel:'antigo',titulo:'Correspondência',linhas:['Prezado Alarico,','os homens da organização chegarão no fim do mês.','Peço discrição com as crianças.','Lembre-se do relógio.'],assinatura:'— O.'},undefined,{escala:.4});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;cenografico.material.map=t;cenografico.material.needsUpdate=true;
 }

 // ============ Trancas com orientação narrativa ============
 const trancaInterditado=m=>{
  if(!prog.possui('chave-interditado'))return false;
  prog.acessos.liberar('interditado');const pos=m.grupo.getWorldPosition(new THREE.Vector3());audio()?.som('trinco',pos);
  prog.concluir('interditado','A chave em forma de agulha gira. As correntes cedem e a porta do quarto de Lia se abre.');
  if(m.alternar()!==false)setTimeout(()=>audio()?.som('porta-abrir',pos),250);return true;
 };
 trancaInterditado.mensagem=()=>prog.resolvido('costura-padrao')?'A fechadura em forma de agulha espera a chave escurecida do bolso do vestido.':prog.possui('diario')?'Tábuas, correntes e uma fechadura de latão em forma de agulha. O diário de Clara fala de uma chave guardada no bolso de um vestido.':'Tábuas, correntes e uma fechadura de latão em forma de agulha. Alguém escondeu esta chave longe daqui.';
 prog.interacao.trancas.set('interditado',trancaInterditado);
 const trancaJardim=()=>false;
 trancaJardim.mensagem=()=>'A porta do jardim de inverno está presa por uma lingueta interna. Um cabo de bronze corre pela parede em direção à biblioteca.';
 prog.interacao.trancas.set('jardim',trancaJardim);

 // ============ Estado, reinício e recuperação ============
 function atualizarRecompensas(){for(const [id,cond] of recompensas){const it=prog.inventario.itens.get(id);if(it)it.objeto.visible=cond()&&!prog.possui(id);}}
 const aplicarTudo=()=>{for(const v of Object.values(mec))v.aplicar();atualizarRecompensas();};
 prog.registrarEstado('investigacao',()=>({}),()=>aplicarTudo());
 prog.aoReiniciar(()=>{bloqueios.clear();aplicarTudo();});
 aplicarTudo();
 return Object.keys(mec);
}
