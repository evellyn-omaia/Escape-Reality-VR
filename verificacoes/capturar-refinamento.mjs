// Capturas visuais reais (WebGL no navegador) dos pontos corrigidos neste refinamento.
// Requer: servidor em 127.0.0.1:5500 e Chromium/Edge com --remote-debugging-port=9222.
// Estados de enigmas são aplicados diretamente APENAS para enquadrar as capturas; a jogabilidade
// é validada em validar-investigacao-node.mjs. O motor é exposto só nesta sessão (interceptação CDP).
import fs from 'node:fs/promises';
const destino=process.env.CAPTURAS_DESTINO??'capturas/refinamento';
const alvo=(await (await fetch('http://127.0.0.1:9222/json/list')).json()).find(t=>t.type==='page');
const ws=new WebSocket(alvo.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));
const pendentes=new Map(),erros=[];let seq=0;
const enviar=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pendentes.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
ws.addEventListener('message',async({data})=>{
 const {id,result,error,method,params}=JSON.parse(data);
 if(id){const c=pendentes.get(id);pendentes.delete(id);error?c.reject(error):c.resolve(result);return;}
 if(method==='Fetch.requestPaused'){const original=await (await fetch(params.request.url)).text();
  await enviar('Fetch.fulfillRequest',{requestId:params.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/javascript; charset=utf-8'}],body:Buffer.from(original+'\nwindow.__motor=motor;').toString('base64')});}
 if(method==='Runtime.exceptionThrown')erros.push(params.exceptionDetails.exception?.description??params.exceptionDetails.text);
 if(method==='Runtime.consoleAPICalled'&&params.type==='error')erros.push(params.args.map(a=>a.value??a.description).join(' '));
});
const avaliar=async expression=>{const r=await enviar('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
const esperar=ms=>new Promise(r=>setTimeout(r,ms));
const tamanho=async(w,h)=>{await enviar('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});await avaliar(`dispatchEvent(new Event('resize'));true`);await esperar(300);};
const capturar=async nome=>{const {data}=await enviar('Page.captureScreenshot',{format:'png'});await fs.writeFile(`${destino}/${nome}.png`,Buffer.from(data,'base64'));console.log('captura',nome);};
await fs.mkdir(destino,{recursive:true});
try{
 await Promise.all(['Page','Runtime','Network'].map(d=>enviar(d+'.enable')));
 await enviar('Network.setBypassServiceWorker',{bypass:true});await enviar('Network.setCacheDisabled',{cacheDisabled:true});
 await enviar('Fetch.enable',{patterns:[{urlPattern:'*://127.0.0.1:5500/scripts/principal.js*'}]});
 await tamanho(1280,720);
 await enviar('Page.navigate',{url:'http://127.0.0.1:5500/'});
 for(let k=0;k<240&&!await avaliar('!!window.__motor').catch(()=>false);k++)await esperar(500);
 await avaliar('__motor.pronto.then(()=>true)');
 // Menu nas três resoluções, aba Investigação e aba Gráficos.
 for(const [w,h] of [[1280,720],[1366,768],[1920,1080]]){
  await tamanho(w,h);await avaliar(`document.querySelector('#aba-btn-investigacao').click();true`);await capturar(`menu-investigacao-${w}x${h}`);
  await avaliar(`document.querySelector('#aba-btn-graficos').click();true`);await capturar(`menu-graficos-${w}x${h}`);
 }
 await tamanho(1280,720);
 await avaliar(`(async()=>{
  const m=__motor;m.renderizador.webgl.setAnimationLoop(null);m.investigacaoIniciada=true;
  document.querySelector('#menu').hidden=true;document.querySelector('#hud').hidden=false;
  await m.alterarQualidade('media');m.energia.restaurar();m.energia.definirInspecao(true);m.lanterna.luz.visible=true;
  window.vista=(nivel,pos,alvo)=>{m.fisica.nivel=nivel;m.camera.position.set(...pos);m.camera.lookAt(...alvo);m.camera.fov=66;m.camera.updateProjectionMatrix();
   for(let k=0;k<3;k++){m.iluminar(m.camera.position,performance.now(),true);m.superior.atualizar(m.camera.position,true);m.niveis.atualizar(m.camera.position,.05);m.progressao.atualizar(1,m.camera.position);for(const mec of m.interacao.mecanismos)mec.atualizar(5,{x:999,y:-99,z:999},m.fisica);}
   m.avatar.atualizar(0,m.camera,nivel,false,true);m.cena.updateMatrixWorld(true);
   for(const e of m.renderizador.espelhos)e.userData.invalidarReflexo=true;m.renderizador.webgl.render(m.cena,m.camera);m.renderizador.webgl.render(m.cena,m.camera);};
  window.resolver=ids=>{for(const id of ids)m.interacao.enigmas.concluir(id);m.progressao.carregar(m.progressao.serializar());};
  return true;})()`);
 const vistas=[
  ['01-jantar-parede-retratos-antes-de-resolver',0,[7.5,1.6,8.6],[7.5,1.35,3.1]],
  ['02-jantar-mesa-em-miniatura',0,[5.85,1.5,4.75],[5.85,.85,3.58]],
  ['03-biblioteca-estante-do-arquivo',0,[-6.1,1.45,15.3],[-4.5,.7,15.3]],
  ['04-musica-pianola',0,[13.1,1.5,12.6],[11.62,.95,12.6]],
  ['05-jogos-tabuleiro',0,[-12.9,1.5,8.6],[-11.62,.8,8.6]],
  ['06-jardim-vasos',0,[6.5,1.5,13.35],[6.5,.55,12.0]],
  ['07-hospedes-mala-fechada',3.64,[-20.25,5.1,4.9],[-19.05,3.85,4.9]],
  ['08-banheiro-espelho-reflexo',3.64,[9.1,5.34,7.3],[9.1,5.45,9.82]],
  ['08b-banheiro-parede-da-inscricao',3.64,[9.1,5.34,5.6],[9.1,6.1,3.215]],
  ['09-interditado-quadro',3.64,[-5.7,5.25,-4.5],[-4.12,5.34,-4.5]],
  ['10-costura-maquina-e-molde',3.64,[21.2,5.2,5.6],[21.0,4.45,6.7]]
 ];
 for(const [nome,nivel,pos,alvo] of vistas){await avaliar(`vista(${nivel},${JSON.stringify(pos)},${JSON.stringify(alvo)});true`);await esperar(150);await capturar(nome);}
 await avaliar(`resolver(['mesa','biblioteca','jogos','jardim-memoria','reflexo','costura-padrao']);true`);
 for(const [nome,nivel,pos,alvo] of [['11-jantar-gaveta-com-fotografia',0,[5.85,1.5,4.85],[5.85,.75,3.75]],['12-biblioteca-volumes-ordenados',0,[-6.1,1.45,15.3],[-4.5,.7,15.3]],['13-jardim-carta-sob-o-vaso',0,[6.5,1.4,13.1],[6.5,.45,12.05]],['14-hospedes-mala-aberta-bilhetes',3.64,[-20.15,5.1,4.9],[-19.05,3.75,4.9]],['15-costura-chave-revelada',3.64,[21.25,5.2,8.0],[21.25,4.43,7.1]]])
  {await avaliar(`vista(${nivel},${JSON.stringify(pos)},${JSON.stringify(alvo)});true`);await esperar(150);await capturar(nome);}
 // Painel da partitura (memória musical) com cliques reais.
 for(const [w,h] of [[1280,720],[1366,768],[1920,1080]]){
  await tamanho(w,h);
  await avaliar(`(()=>{const m=__motor;m.interacao.enigmas.resolvidos.delete('musica');let p=null;m.cena.traverse(o=>{if(!p&&o.name==='pianola da lembrança')p=o;});p.userData.acaoJogo.acionar();
   const b=[...document.querySelectorAll('.simbolo-memoria')];b[0].click();b[2].click();b[0].click();return true;})()`);
  await esperar(120);await capturar(`16-painel-partitura-${w}x${h}`);await avaliar(`__motor.progressao.fecharPainel(false);true`);
 }
 // Inventário: documento reservado (frente/verso), diário aberto e bilhetes.
 for(const [w,h] of [[1280,720],[1920,1080]]){
  await tamanho(w,h);
  await avaliar(`(()=>{const inv=__motor.interacao.inventario;for(const id of ['carta','diario','bilhetes','registro-biblioteca'])inv.coletados.add(id);inv.abrir('carta');return true;})()`);await esperar(300);await capturar(`17-inventario-carta-frente-${w}x${h}`);
  await avaliar(`__motor.interacao.inventario.comando('virar');true`);await esperar(900);await avaliar(`__motor.interacao.inventario.desenhar();true`);await capturar(`18-inventario-carta-verso-${w}x${h}`);
  await avaliar(`(()=>{const inv=__motor.interacao.inventario;inv.inspecionar('diario');inv.comando('abrir');return true;})()`);await esperar(1300);
  await avaliar(`__motor.interacao.inventario.comando('proxima');true`);await esperar(1000);await avaliar(`__motor.interacao.inventario.desenhar();true`);await capturar(`19-inventario-diario-paginas-${w}x${h}`);
  await avaliar(`__motor.interacao.inventario.comando('ampliar');true`);await esperar(200);await capturar(`20-diario-texto-ampliado-${w}x${h}`);
  await avaliar(`(()=>{const inv=__motor.interacao.inventario;inv.fecharAmpliacao();inv.inspecionar('bilhetes');return true;})()`);await esperar(300);await capturar(`21-inventario-bilhetes-${w}x${h}`);
  await avaliar(`__motor.interacao.inventario.fechar();true`);
 }
 await fs.writeFile(`${destino}/erros-console.json`,JSON.stringify(erros,null,1));
 console.log('erros de console:',erros.length);
}finally{ws.close();}
