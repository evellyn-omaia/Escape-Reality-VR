// Revalidação de recursos locais: cada script, estilo ou página é conferido no servidor
// (requisição condicional, normalmente 304). Impede que o navegador misture módulos antigos
// em cache com módulos novos. Não armazena nada offline e não intercepta outros domínios.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',evento=>evento.waitUntil(self.clients.claim()));
self.addEventListener('fetch',evento=>{
 const pedido=evento.request,url=new URL(pedido.url);
 if(pedido.method!=='GET'||url.origin!==self.location.origin||pedido.mode==='navigate')return;
 if(!/\.(m?js|css|html|json)$/i.test(url.pathname))return;
 evento.respondWith(fetch(url.href,{cache:'no-cache',credentials:'same-origin'}).catch(()=>fetch(pedido)));
});
