export async function abrirSessao() {
 const tabs=await(await fetch('http://127.0.0.1:9222/json/list')).json();
 const tab=tabs.find(t=>t.type==='page'&&t.url.includes('5500'))??tabs.find(t=>t.type==='page');
 if(!tab)throw new Error('Abra um Chromium de teste na porta 9222.');
 const ws=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
 let id=0;const pendentes=new Map();
 function enviar(method,params={}) {return new Promise((resolve,reject)=>{
  const chave=++id,timer=setTimeout(()=>{pendentes.delete(chave);reject(new Error('Timeout CDP: '+method));},method==='Runtime.evaluate'?600000:30000);
  pendentes.set(chave,m=>{clearTimeout(timer);m.error?reject(new Error(JSON.stringify(m.error))):resolve(m.result);});
  ws.send(JSON.stringify({id:chave,method,params}));
 });}
 ws.onmessage=({data})=>{const m=JSON.parse(data);if(m.id){pendentes.get(m.id)?.(m);pendentes.delete(m.id);}};
 async function avaliar(expression,opcoes={}){const r=await enviar('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,...opcoes});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value;}
 await avaliar('if(!window.__qa&&window.__motor)window.__qa=window.__motor;true');
 return {enviar,avaliar,fechar:()=>ws.close()};
}
