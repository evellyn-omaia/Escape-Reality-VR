import os from 'node:os';
import path from 'node:path';
﻿import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const [{webSocketDebuggerUrl}] = await (await fetch('http://127.0.0.1:9222/json/list')).json();
const ws=new WebSocket(webSocketDebuggerUrl);
await new Promise(r => ws.onopen=r);
let id=0;const pending=new Map(),errors=new Set(), files=new Set();
ws.onmessage=({data})=>{const m=JSON.parse(data);if(m.id){pending.get(m.id)?.(m);pending.delete(m.id);return;}
 if(m.method==='Runtime.exceptionThrown')errors.add(m.params.exceptionDetails.exception?.description??m.params.exceptionDetails.text);
 if(m.method==='Runtime.consoleAPICalled'&&['error','warning'].includes(m.params.type))errors.add(m.params.args.map(a=>a.value??a.description).join(' '));
 if(m.method==='Network.responseReceived'){
  const r=m.params.response;if(r.url.includes('/recursos/'))files.add(r.url);
  if(r.status>=400&&!r.url.endsWith('/favicon.ico'))errors.add(r.status+' '+r.url);
 }
 if(m.method==='Network.loadingFailed'&&m.params.errorText!=='net::ERR_ABORTED')errors.add(m.params.errorText+' '+m.params.blockedReason);
 if(m.method==='Fetch.requestPaused')void (async()=>{
  const r=await fetch(m.params.request.url);
  const body=Buffer.from(await r.text()+'\nwindow.__qa = motor;').toString('base64');
  await send('Fetch.fulfillRequest',{requestId:m.params.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'text/javascript; charset=utf-8'}],body});
 })().catch(erro=>console.error(JSON.stringify(erro)));
};
function send(method,params={}){return new Promise((r,j)=>{pending.set(++id,m=>m.error?j(m.error):r(m.result));ws.send(JSON.stringify({id,method,params}));});}
async function evaluate(expression){const x=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(x.exceptionDetails)throw new Error(x.exceptionDetails.exception?.description??x.exceptionDetails.text);return x.result.value;}

const pasta=await fs.mkdtemp(path.join(os.tmpdir(),'mansao-superior-'));
const delay=ms=>new Promise(r=>setTimeout(r,ms));
try{
 await send('Runtime.enable');await send('Page.enable');await send('Network.enable');
 await send('Fetch.enable',{patterns:[{urlPattern:'*/scripts/principal.js',requestStage:'Request'}]});
 await send('Emulation.setDeviceMetricsOverride',{width:1600,height:900,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:'about:blank'});await delay(500);await send('Page.navigate',{url:'http://127.0.0.1:5500/?modo=desenvolvimento'});
 for(let n=0;n<30&&!await evaluate('!!window.__qa');n++)await delay(1000);
 assert(await evaluate('!!window.__qa'),await evaluate("document.querySelector('#mensagem')?.textContent"));
 await evaluate('(async()=>{await __qa.pronto;__qa.renderizador.webgl.setAnimationLoop(null);return true;})()');await delay(5000);
 console.log('INICIALIZADO',files.size,'recursos');
 const resultados=await evaluate(`(async()=>{
 const a=__qa,f=a.fisica,e=a.energia,i=a.interacao,resultados=[];
 const t=(nome,ok)=>resultados.push([nome,!!ok]);
 const {ambientesSuperiores:salas}=await import('/scripts/mansao/superior/planta.js');
 t('oito ambientes',a.superior.ambientes.length===8);
 t('energia indisponivel inicialmente',!e.disponivel);
 for(const id of e.ambientes.keys())t('sem luz eletrica: '+id,!e.acesa(id));
 t('interruptor sem energia',e.alternar('principal').sucesso===false&&!e.ambientes.get('principal'));
 const salvo=JSON.stringify(e.serializar());e.definirInspecao(true);
 for(const id of e.ambientes.keys())t('inspecao iluminada: '+id,e.acesa(id));
 t('inspecao preserva estado',JSON.stringify(e.serializar())===salvo);
 e.definirInspecao(false);t('sair da inspecao restaura escuridao',!e.acesa('principal'));
 e.restaurar();t('restaurar nao acende automaticamente',!e.acesa('principal'));
 e.alternar('principal');t('interruptor com energia',e.acesa('principal')&&!e.acesa('infantil'));
 e.definirInspecao(true);e.definirInspecao(false);t('interruptor preservado apos inspecao',e.acesa('principal'));
 const dados=e.serializar();e.reiniciar();e.carregar(dados);t('serializacao',e.acesa('principal'));e.reiniciar();
 a.acessos.configurar(false);t('jardim trancado',!a.acessos.permite('jardim'));t('interditado trancado',!a.acessos.permite('interditado'));
 t('area interditada bloqueia',!f.livre(-7.5,-2,3.64));
 // 8 cômodos + trava da escada do sótão (níveis novos).
 t('bloqueio do andar nao invade terreo',f.areas.filter(r=>r.minY===3.64).length===9);
 a.acessos.configurar(true);
 for(const m of i.mecanismos){if(m.ambiente){m.valor=m.alvo=1;m.aplicar();}}
 for(const s of salas){
  t('piso: '+s.id,f.pisos.some(p=>p.x===s.x&&p.z===s.z&&p.y===3.64));
  if(s.id==='corredor')continue;
  const p={x:s.x,z:s.entradaSul?.8:2.2};f.nivel=3.64;
  const alvo=s.entradaSul?-1:4.2;f.mover(p,0,alvo-p.z);
  t('passagem pela porta: '+s.id,Math.abs(p.z-alvo)<.06&&f.nivel===3.64);
  const porta=i.mecanismos.find(m=>m.ambiente===s.id);t('porta: '+s.id,!!porta&&Math.abs(porta.colisor.minY-3.64)<.01);
  porta.valor=porta.alvo=0;porta.aplicar();t('porta fechada colide: '+s.id,!f.livre(s.x,s.entradaSul?0:3,3.64));porta.valor=porta.alvo=1;porta.aplicar();
 }
 f.nivel=0;const p={x:-1.96,z:15.85};f.mover(p,0,8.6-p.z);t('subida pela escada',Math.abs(p.z-8.6)<.06&&Math.abs(f.nivel-3.64)<.01);
 f.mover(p,1.96,0);f.mover(p,0,1.5-p.z);t('conexao do mezanino',Math.abs(p.z-1.5)<.06&&f.nivel===3.64);
 f.mover(p,0,8.6-p.z);f.mover(p,-1.96,0);f.mover(p,0,15.85-p.z);t('descida pela escada',Math.abs(p.z-15.85)<.06&&f.nivel===0);
 a.reiniciar();
 i.fotoAlvo=true;i.acionar();i.fotoAlvo=false;t('quadro revela chave',i.chaveGaveta.visible);
 i.itemAlvo='chave-gaveta';i.acionar();i.itemAlvo=null;i.inventario.selecionado='chave-gaveta';i.alvo=i.gavetas[3];i.acionar();t('enigma da gaveta',i.gavetaLiberada);
 i.itemAlvo='carta';i.acionar();i.itemAlvo=null;i.inventario.aoInspecionar('carta');i.alvo=i.cofre;i.acionar();
 i.painel.querySelector('input').value='0900';i.painel.querySelector('form').dispatchEvent(new Event('submit',{cancelable:true}));t('cofre inicial preservado',i.cofreLiberado&&i.chaveSaida.visible);
 a.reiniciar();a.controles.ativo=true;document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF',bubbles:true}));t('lanterna independente da energia',a.lanterna.luz.visible&&!e.disponivel);a.controles.ativo=false;
 t('espelho superior',a.superior.ambientes.find(r=>r.sala.id==='banheiro').grupo.getObjectsByProperty('isReflector',true).length===1);
 const THREE=await import('three');
 i.modal=false;a.controles.ativo=true;e.reiniciar();
 for(const {sala,grupo} of a.superior.ambientes){
  a.superior.atualizar(new THREE.Vector3(sala.x,5.34,sala.z));
  const interruptor=grupo.getObjectByName('interruptor-'+sala.id);
  const centro=interruptor.getWorldPosition(new THREE.Vector3());
  const frente=new THREE.Vector3(0,0,1).transformDirection(interruptor.matrixWorld);
  const p=centro.clone().addScaledVector(frente,.8);p.y=5.34;
  a.camera.position.copy(p);a.camera.lookAt(centro);a.camera.updateMatrixWorld();a.cena.updateMatrixWorld(true);i.atualizar(0);
  t('raycast interruptor: '+sala.id,i.interruptorAlvo===interruptor.userData.interruptor);
  t('aproximacao interruptor: '+sala.id,f.livre(p.x,p.z,3.64));
  i.acionar();t('E sem energia: '+sala.id,!e.acesa(sala.id));
  e.restaurar();i.acionar();t('E com energia: '+sala.id,e.acesa(sala.id));e.reiniciar();
 }
 a.controles.ativo=false;
 const painel=document.querySelector('#configuracao-desenvolvimento'),luz=painel.querySelector('[data-iluminacao]');
 luz.checked=true;luz.dispatchEvent(new Event('change',{bubbles:true}));t('controle de luz no menu',e.iluminacaoTotal&&!e.disponivel);
 const modo=painel.querySelector('[data-modo]');modo.checked=false;modo.dispatchEvent(new Event('change',{bubbles:true}));t('sair do desenvolvimento',!e.iluminacaoTotal&&!a.acessos.desenvolvimento);
 a.acessos.configurar(true);a.reiniciar();
 // Veda??es avaliadas contra a geometria dos pr?prios portais, em ambos os lados.
 for(const {sala,grupo} of a.superior.ambientes){
  if(sala.id==='corredor')continue;
  const porta=i.mecanismos.find(m=>m.ambiente===sala.id),superficies=[];
  porta.reiniciar();grupo.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();superficies.push(o);}});
  a.cena.updateMatrixWorld(true);const raio=new THREE.Raycaster();let frestas=0;
  for(let n=0;n<=10;n++)for(const [x,y] of [[-.72,n*.24],[.72,n*.24],[-.72+n*.144,.005],[-.72+n*.144,2.4]])for(const lado of [-1,1]){
   const destino=new THREE.Vector3(x,y,0).applyMatrix4(porta.grupo.parent.matrixWorld);
   const origem=new THREE.Vector3(x,y,lado).applyMatrix4(porta.grupo.parent.matrixWorld);
   raio.set(origem,destino.clone().sub(origem).normalize());raio.far=1.2;
   if(!raio.intersectObjects(superficies,false).length)frestas++;
  }
  t('vedacao superior: '+sala.id,frestas===0);
  porta.alternar();for(let n=0;n<12;n++)porta.atualizar(.05,{x:sala.x+2,y:5.34,z:sala.z},f);
  t('abertura animada: '+sala.id,porta.valor===1);
  porta.alternar();for(let n=0;n<12;n++)porta.atualizar(.05,{x:sala.x+2,y:5.34,z:sala.z},f);
  t('fechamento animado: '+sala.id,porta.valor===0);
  porta.valor=porta.alvo=1;porta.aplicar();
 }
 const fila=[[0,6]],visitados=new Set(['0,6']);
 for(let n=0;n<fila.length;n++)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const x=fila[n][0]+dx,z=fila[n][1]+dz,chave=x+','+z;
  if(x< -99||x>99||z< -27||z>39||visitados.has(chave)||f.suporte(x/4,z/4,3.64)!==3.64||!f.livre(x/4,z/4,3.64))continue;
  visitados.add(chave);fila.push([x,z]);
 }
 for(const {sala:s} of a.superior.ambientes)t('circulacao continua: '+s.id,fila.filter(([x,z])=>Math.abs(x/4-s.x)<s.l/2-.3&&Math.abs(z/4-s.z)<s.p/2-.3).length>30);
 e.restaurar();e.definirInspecao(true);const original=JSON.stringify(e.serializar());e.alternar('principal');t('inspecao protege interruptores',JSON.stringify(e.serializar())===original);
 const refletor=a.superior.ambientes.find(r=>r.sala.id==='banheiro').grupo.getObjectsByProperty('isReflector',true)[0];
 const gl=a.renderizador.webgl,alvo=refletor.getRenderTarget(),antes=new Uint16Array(384*512*4),depois=new Uint16Array(antes.length);
 a.renderizador.qualidade('alta');
 const refletir=(x,z,buffer)=>{a.camera.position.set(x,5.34,z);a.camera.lookAt(9.1,5.47,9.82);a.iluminar(a.camera.position,performance.now());a.superior.atualizar(a.camera.position);gl.render(a.cena,a.camera);gl.readRenderTargetPixels(alvo,0,0,384,512,buffer);};
 refletir(8.1,7.25,antes);refletir(7.3,7.6,depois);let coloridos=0,alterados=0;
 for(let n=0;n<antes.length;n+=4){if(antes[n]||antes[n+1]||antes[n+2])coloridos++;if(antes[n]!==depois[n]||antes[n+1]!==depois[n+1]||antes[n+2]!==depois[n+2])alterados++;}
 t('reflexo superior renderizado',coloridos>20000);t('reflexo superior acompanha camera',alterados>10000);
 e.reiniciar();


 return resultados;
 })()`);
 console.log('TESTES',resultados.length,'FALHAS',resultados.filter(r=>!r[1]));
 console.log('PASTA',pasta);
 await evaluate("document.querySelector('#menu').hidden=true;document.querySelector('#hud').hidden=true;__qa.energia.definirInspecao(true);true");
 const views=[
 ['18-corredor',[0,5.34,1.5],[-13,5.2,1.5]],
 ['19-principal',[-5.05,5.34,3.95],[-8,4.9,7.5]],
 ['20-infantil',[-12.05,5.34,3.95],[-15,4.65,7.5]],
 ['21-hospedes',[-19.05,5.34,3.95],[-22,4.9,7.5]],
 ['22-banheiro',[5.05,5.34,3.95],[8,4.7,7.5]],
 ['23-particular',[12.05,5.34,3.95],[15,4.9,7.1]],
 ['24-costura',[19.05,5.34,3.95],[22,4.9,7.4]],
 ['25-interditado',[-5.05,5.34,-.95],[-8,4.85,-4.3]]
 ];
 for(const [nome,p,t] of views){
  await evaluate(`__qa.camera.position.set(${p});__qa.camera.lookAt(${t});__qa.camera.updateMatrixWorld();__qa.iluminar(__qa.camera.position,performance.now());__qa.superior.atualizar(__qa.camera.position);__qa.renderizador.webgl.render(__qa.cena,__qa.camera);true`);
  await delay(500);const foto=await send('Page.captureScreenshot',{format:'png'});await fs.writeFile(path.join(pasta,nome+'.png'),Buffer.from(foto.data,'base64'));
 }
 for(const [nome,ligada] of [['26-comparativo-escuro',false],['27-comparativo-iluminado',true]]){
  await evaluate(`__qa.energia.definirInspecao(${ligada});__qa.camera.position.set(-5.05,5.34,3.95);__qa.camera.lookAt(-8,4.9,7.5);__qa.superior.atualizar(__qa.camera.position);__qa.lanterna.luz.visible=false;__qa.renderizador.webgl.render(__qa.cena,__qa.camera);true`);
  const foto=await send('Page.captureScreenshot',{format:'png'});await fs.writeFile(path.join(pasta,nome+'.png'),Buffer.from(foto.data,'base64'));
 }
 const relatorio={resolucao:[1600,900],resultados,falhas:resultados.filter(r=>!r[1]),erros:[...errors],recursos:files.size};
 await fs.writeFile(path.join(pasta,'validacao.json'),JSON.stringify(relatorio,null,2));console.log('RESULTADO',resultados.length,'falhas',relatorio.falhas,'erros',relatorio.erros);await fs.cp(pasta,process.env.CAPTURAS_DESTINO??'capturas/superior',{recursive:true});assert.deepEqual(relatorio.falhas,[]);assert.deepEqual(relatorio.erros,[]);
}catch(erro){console.error(erro,JSON.stringify(erro));process.exitCode=1;}finally{ws.close();}
