import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
// Sessão Chromium dedicada, igual às verificações funcionais existentes.
const op = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')));
const duracao = Number(op.segundos ?? 60);
if (!(duracao >= 5)) throw new Error('Use pelo menos 5 segundos (60 para resultados finais).');
const tabs = await (await fetch('http://127.0.0.1:9222/json/list')).json();
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0;
const pendentes = new Map(), erros = [];
function enviar(method, params = {}) { return new Promise((resolve, reject) => {
 const chave = ++id;
 const timer = setTimeout(() => {pendentes.delete(chave);reject(new Error('Timeout: '+method));}, 180000);
 pendentes.set(chave, m => {clearTimeout(timer);m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);});
 ws.send(JSON.stringify({id: chave, method, params}));
}); }
ws.onmessage = ({data}) => {
 const m = JSON.parse(data);
 if (m.id) {pendentes.get(m.id)?.(m);pendentes.delete(m.id);}
 if (m.method === 'Runtime.exceptionThrown') erros.push(m.params.exceptionDetails.text);
 if (m.method === 'Fetch.requestPaused') void (async () => {
  const res = await fetch(m.params.request.url);
  const principal=m.params.request.url.includes('/principal.js');
  let codigo=await res.text();
  if(principal)codigo+='\nwindow.__qa=motor;';
  else if(op.semAntialias)codigo=codigo.replace('antialias:true','antialias:false');
  const body = Buffer.from(codigo).toString('base64');
  await enviar('Fetch.fulfillRequest',{requestId:m.params.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'text/javascript'}],body});
 })().catch(e => erros.push(e.message));
};
async function avaliar(expression) {
 const r = await enviar('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
 if(r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
 return r.result.value;
}
const pausa = ms => new Promise(r => setTimeout(r,ms));
try {
 await enviar('Runtime.enable');await enviar('Page.enable');await enviar('Page.bringToFront');
 await enviar('Fetch.enable',{patterns:[{urlPattern:'*/scripts/principal.js',requestStage:'Request'},...(op.semAntialias?[{urlPattern:'*/scripts/motor/renderizador.js',requestStage:'Request'}]:[])]});
 const resultados = [];
 for (const tamanho of (op.resolucoes ?? '1280x720,1920x1080').split(',')) {
  const [width,height] = tamanho.split('x').map(Number);
  await enviar('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  let carregado=false;
  for (const perfil of (op.perfis ?? 'baixa,media,alta,ultra,automatica').split(',')) {
   if(!carregado){
   await enviar('Page.navigate',{url:(op.url??'http://127.0.0.1:5500')+'/?modo=desenvolvimento'});
   let pronto = false;
   for(let n=0;n<120;n++){try{pronto=await avaliar('!!window.__qa');}catch{}if(pronto)break;await pausa(500);}
   if(!pronto)throw new Error('Motor indisponível');
   await avaliar('(async()=>{if(__qa.pronto)await __qa.pronto;return true})()');
   await pausa(5000);
   carregado=true;
   }
   const resultado = await avaliar(`(async()=>{
    const a=__qa,r=a.renderizador.webgl;
    r.setAnimationLoop(null);a.reiniciar();
    if(a.alterarQualidade)await a.alterarQualidade(${JSON.stringify(perfil)});
    else a.renderizador.qualidade(${JSON.stringify(perfil)});
    const desligar=${JSON.stringify(op.desligar ?? '')};
    if(desligar==='sombras')r.shadowMap.enabled=false;
    if(desligar==='resolucao'){r.setPixelRatio(.75);r.setSize(innerWidth,innerHeight);}
    if(desligar==='reflexos')a.cena.traverse(o=>{if(o.isReflector)o.onBeforeRender=()=>{};});
    if(desligar==='particulas')a.cena.traverse(o=>{if(o.isPoints)o.visible=false;});
    r.setAnimationLoop(null);a.acessos.configurar(true);a.energia.definirInspecao(true);
    const gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
    const hardware=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
    const pontos=[[0,1.7,1.5],[0,1.7,9],[-8,1.7,9],[0,1.7,9],[-1.96,1.7,15.85],[-1.96,5.34,8.6],[0,5.34,1.5],[5,5.34,6],[0,5.34,1.5],[-5,5.34,-3],[0,5.34,1.5],[-1.96,5.34,8.6],[-1.96,1.7,15.85],[0,1.7,1.5]];
    a.renderizador.adaptacao=${JSON.stringify(perfil==='automatica')};
    const quadros=[],cpu=[],calls=[],tri=[];let anterior,inicio,medido=0;const quente=${Number(op.aquecimento??30000)};
    await new Promise(resolve=>{function quadro(t){
     inicio??=t;const decorrido=t-inicio;
     const progresso=decorrido<quente?decorrido/quente:(decorrido-quente)/${duracao * 1000};
     const fase=progresso*(pontos.length-1),i=Math.min(pontos.length-2,Math.floor(fase)),f=Math.min(1,fase-i);
     const p=pontos[i],q=pontos[i+1];a.camera.position.set(...p.map((v,k)=>v+(q[k]-v)*f));
     a.camera.rotation.set(Math.sin(progresso*24)*.15,progresso*21,0);
     if(${JSON.stringify(perfil==='automatica')}&&a.renderizador.atualizar)a.renderizador.atualizar(anterior?t-anterior:0,t,true);
     const antes=performance.now();
     a.iluminar(a.camera.position,t,true);a.superior.atualizar(a.camera.position,true);
     a.lanterna.luz.visible=Math.floor(decorrido/6000)%2===0;
     if(desligar==='luzes')a.cena.traverse(o=>{if(o.isLight&&!o.isHemisphereLight)o.intensity=0;});
     for(const m of a.interacao.mecanismos){if(m.ambiente)m.alvo=Math.floor(decorrido/4000)%2;m.atualizar(.016,a.camera.position,a.fisica);}
     a.camera.updateMatrixWorld();r.info.reset();r.info.autoReset=false;r.render(a.cena,a.camera);
     if(anterior&&anterior-inicio>=quente){quadros.push(t-anterior);medido+=t-anterior;cpu.push(performance.now()-antes);calls.push(r.info.render.calls);tri.push(r.info.render.triangles);}
     anterior=t;if(decorrido<quente||medido<${duracao * 1000})requestAnimationFrame(quadro);else resolve();
    }requestAnimationFrame(quadro);});
    const ordenados=[...quadros].sort((a,b)=>a-b),media=v=>v.reduce((a,b)=>a+b,0)/v.length;
    const percentil=p=>ordenados[Math.min(ordenados.length-1,Math.floor(ordenados.length*p))];
    const texturas=new Set();a.cena.traverse(o=>{for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)for(const v of Object.values(m))if(v?.isTexture)texturas.add(v);});
    const faltantes=[...texturas].filter(t=>!t.isRenderTargetTexture&&(!t.image||!(t.image.width>0))).length;
    return {hardware,navegador:navigator.userAgent,perfil:${JSON.stringify(perfil)},perfilFinal:a.renderizador.efetivo,pixelRatioFinal:r.getPixelRatio(),resolucao:${JSON.stringify(tamanho)},duracao:quadros.reduce((a,b)=>a+b,0)/1000,amostras:quadros.length,fps:1000/media(quadros),low1:1000/media(ordenados.slice(Math.floor(ordenados.length*.99))),p95:percentil(.95),p99:percentil(.99),cpuMs:media(cpu),drawCalls:media(calls),triangulos:media(tri),travadas:quadros.filter(v=>v>50).length,travadasMs:quadros.filter(v=>v>50).reduce((a,b)=>a+b,0),memoria:performance.memory?.usedJSHeapSize,geometrias:r.info.memory.geometries,texturas:r.info.memory.textures,programas:r.info.programs.length,texturasSemImagem:faltantes};
   })()`);
   resultado.desligar=op.desligar ?? null;
   resultados.push(resultado);console.log(JSON.stringify(resultado));
   const parcial=op.saida??'capturas/desempenho/resultado.json';
   await fs.mkdir(path.dirname(parcial),{recursive:true});
   await fs.writeFile(parcial,JSON.stringify({parcial:true,resultados},null,2));
   if(op.capturas){
    await fs.mkdir(op.capturas,{recursive:true});
    for(const [nome,p,alvo] of [['corredor',[0,5.34,1.5],[-13,5.2,1.5]],['principal',[-5.05,5.34,3.95],[-8,4.9,7.5]],['escritorio',[0,1.7,1.5],[0,1.4,-2]]]){
     await avaliar(`document.querySelector('#menu').hidden=true;document.querySelector('#hud').hidden=true;__qa.camera.position.set(${p});__qa.camera.lookAt(${alvo});__qa.camera.updateMatrixWorld();__qa.lanterna.luz.visible=false;__qa.iluminar(__qa.camera.position,performance.now());__qa.superior.atualizar(__qa.camera.position);__qa.renderizador.webgl.render(__qa.cena,__qa.camera);true`);
     const foto=await enviar('Page.captureScreenshot',{format:'png'});
     await fs.writeFile(path.join(op.capturas,tamanho+'-'+perfil+'-'+nome+'.png'),Buffer.from(foto.data,'base64'));
    }
   }
  }
 }
 const saida=op.saida ?? 'capturas/desempenho/resultado.json';
 await fs.mkdir(path.dirname(saida),{recursive:true});
 await fs.writeFile(saida,JSON.stringify({data:new Date().toISOString(),host:{cpu:os.cpus()[0]?.model,ram:os.totalmem()},tipo:duracao>=60?'percurso sintetico de renderizacao':'diagnostico curto',limitacoes:'Câmera programada: não mede caminhada física, controles, inventário ou custo de raycast. cpuMs inclui submissão WebGL e não é tempo de GPU.',erros,resultados},null,2));
} finally {await enviar('Fetch.disable').catch(()=>{});ws.close();}
