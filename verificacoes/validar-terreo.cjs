const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
async function main() {
 const destino=process.env.CAPTURAS_DESTINO??'capturas/terreo';
 const target = (await (await fetch('http://127.0.0.1:9222/json/list')).json()).find(t=>t.type==='page');
 const ws = new WebSocket(target.webSocketDebuggerUrl);
 await new Promise(resolve=>ws.addEventListener('open',resolve,{once:true}));
 const pending=new Map(), errors=[];
 let seq=0;
 function send(method,params={}) {
  const id=++seq;
  return new Promise((resolve,reject)=>{
   pending.set(id,{resolve,reject});
   ws.send(JSON.stringify({id,method,params}));
  });
 }
 ws.addEventListener('message',async ({data})=>{
  const {id,result,error,method,params}=JSON.parse(data);
  if(id){const call=pending.get(id);pending.delete(id);if(error)call.reject(error);else call.resolve(result);return;}
  if(method==='Fetch.requestPaused'){
   const {requestId,request}=params;
   const original=await (await fetch(request.url)).text();
   await send('Fetch.fulfillRequest',{requestId,responseCode:200,
    responseHeaders:[{name:'Content-Type',value:'application/javascript; charset=utf-8'}],
    body:Buffer.from(original+'\nwindow.__motor=motor;').toString('base64')});
  }
  if(method==='Runtime.consoleAPICalled'&&params.type==='log')console.log(...params.args.map(a=>a.value??a.description));
  if(method==='Runtime.exceptionThrown')errors.push(params.exceptionDetails.exception?.description??params.exceptionDetails.text);
  if(method==='Runtime.consoleAPICalled'&&['error','warning'].includes(params.type))
   errors.push(params.args.map(a=>a.value??a.description).join(' '));
  if(method==='Log.entryAdded'&&params.entry.level==='error'&&!params.entry.url?.endsWith('/favicon.ico'))errors.push(params.entry.text+' '+params.entry.url);
 });
 async function evalPage(expression){
  const r = await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
 }
 try {
  await Promise.all(['Page','Runtime','Log'].map(domain=>send(domain+'.enable')));
  await send('Emulation.setDeviceMetricsOverride',{width:1600,height:900,deviceScaleFactor:1,mobile:false});
  await send('Fetch.enable',{patterns:[{urlPattern:'*://127.0.0.1:5500/scripts/principal.js'}]});
  await send('Page.navigate',{url:'about:blank'});await new Promise(r=>setTimeout(r,300));errors.length=0;await send('Page.navigate',{url:'http://127.0.0.1:5500/'});
  for(let i=0;i<120 && !await evalPage('!!window.__motor');i++){
   if(i===119)throw Error('Game failed to load '+JSON.stringify(errors));
   await new Promise(r=>setTimeout(r,500));
  }
  await evalPage(`(async()=>{
   await __motor.pronto;__motor.renderizador.webgl.setAnimationLoop(null);
   window.T=await import('three');
   window.salas=(await import('/scripts/mansao/terreo/planta.js')).salas;
   window.abrirVista=(pos,alvo)=>{
    const m=__motor;m.fisica.nivel=0;m.camera.position.set(...pos);m.camera.lookAt(...alvo);
    m.camera.fov=64;m.camera.updateProjectionMatrix();
    m.iluminar(m.camera.position,performance.now());m.cena.updateMatrixWorld(true);
    m.renderizador.webgl.render(m.cena,m.camera);
   };
   return true;
  })()`);
  console.log('Jogo carregado');
  const testes=await evalPage(`(async()=>{
   const m=__motor,{camera,fisica,interacao:i,controles,acessos}=m;
   const falhas=[],resultados=[];
   const verificar=(valor,nome)=>{resultados.push([nome,!!valor]);if(!valor)falhas.push(nome);};
   const tecla=()=>document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}));
   const apontar=(pos,alvo)=>{
    camera.position.set(...pos);camera.lookAt(...alvo);
    m.iluminar(camera.position,performance.now());m.cena.updateMatrixWorld(true);
    i.atualizar(0);
   };
   const animar=()=>{for(let n=0;n<12;n++)i.atualizar(.05);};
   controles.ativo=true;
   verificar(!acessos.desenvolvimento && camera.position.z===1.5,'início normal no escritório');
   verificar(!acessos.permite('hall')&&!acessos.permite('jardim'),'trancas iniciais');
   apontar([0,1.7,1.65],[0,1.2,2.93]);tecla();animar();
   verificar(i.porta.valor===0&&!fisica.livre(0,3.12),'saída do escritório bloqueada antes do enigma');
   apontar([-1.2,1.7,1.75],[-1.2,1.95,2.87]);tecla();
   verificar(i.chaveGaveta.visible,'quadro revela a chave');
   camera.lookAt(-1.12,1.95,2.85);i.atualizar(0);tecla();
   verificar(i.inventario.possui('chave-gaveta'),'coleta da chave pequena');
   apontar([-2.05,1.7,.1],[-3.1,1.11,.1]);tecla();animar();
   verificar(i.gavetaLiberada,'gaveta desbloqueada');
   const carta=i.inventario.itens.get('carta').objeto.getWorldPosition(new T.Vector3());
   apontar([-2.37,1.7,.1],carta.toArray());tecla();
   verificar(i.inventario.possui('carta'),'coleta do documento');
   i.inventario.inspecionar('carta');
   apontar([3.28,1.7,-.94],[3.32,.55,-1.86]);tecla();
   verificar(!i.painel.hidden,'abertura do painel do cofre');
   const input=i.painel.querySelector('input');input.value='0900';input.form.requestSubmit();
   verificar(i.cofreLiberado,'combinação do cofre');
   i.modal=false;i.painel.hidden=true;document.body.classList.remove('modal-interacao');animar();
   const chave=i.chaveSaida.getWorldPosition(new T.Vector3());
   apontar([3.32,1.7,-1.18],[chave.x+.08,chave.y,chave.z]);tecla();
   verificar(i.inventario.possui('chave-saida'),'coleta da chave de saída');
   apontar([0,1.7,1.65],[0,1.2,2.93]);tecla();animar();
   verificar(acessos.permite('hall')&&i.porta.valor===1,'enigma libera hall e porta');
   verificar(!acessos.permite('jardim'),'enigma do escritório preserva a tranca do jardim');
   for(const porta of i.mecanismos.filter(p=>p!==i.porta&&p.folha&&p.colisor.minY<1&&p.ambiente!=='jardim')){
    const {x,z,c,s}=porta.colisor.folha;
    apontar([x+s*1.76,1.7,z+c*1.76],[x,1.25,z]);tecla();animar();
    verificar(porta.valor===1&&fisica.livre(x,z),'porta liberada no modo normal '+x.toFixed(1)+','+z);
    porta.reiniciar();
   }
   const jardim=i.mecanismos.find(p=>p.ambiente==='jardim');
   apontar([2.5,1.7,13.5],[4,1.25,13.5]);tecla();animar();
   verificar(jardim.valor===0&&i.indicador.textContent.includes('trancado'),'porta do jardim no modo normal');
   verificar(!fisica.livre(7.5,13.5),'proteção central do jardim');
   jardim.valor=1;jardim.aplicar();
   const p={x:3.4,z:13.5};fisica.mover(p,1.7,0);
   verificar(p.x<=4,'bloqueio central impede acesso alternativo com folha aberta');
   jardim.reiniciar();
   acessos.liberar('jardim');
   verificar(acessos.permite('jardim'),'desbloqueio por ambiente');
   acessos.configurar(true,false);m.reiniciar();controles.ativo=true;
   verificar(acessos.desenvolvimento&&!acessos.estados.get('jardim').liberado&&acessos.permite('jardim'),'inspeção preserva estado original');
   const interruptores=[];
   m.cena.traverse(o=>{if(o.userData.interruptor&&o.getWorldPosition(new T.Vector3()).y<3)interruptores.push(o);});
   verificar(interruptores.length===11,'onze interruptores do terreo');
   verificar([...m.iluminar.estados].every(([id,valor])=>id==='jardim'||!valor),'luzes principais inicialmente apagadas');
   m.energia.restaurar();const luzesTestadas=[];
   for(const objeto of interruptores){
    const comando=objeto.userData.interruptor;
    const centro=objeto.getWorldPosition(new T.Vector3());
    const frente=new T.Vector3(0,0,1).transformDirection(objeto.matrixWorld);
    const pos=centro.clone().addScaledVector(frente,.9);pos.y=1.7;
    apontar(pos.toArray(),centro.toArray());
    verificar(i.interruptorAlvo===comando,'raycast interruptor '+comando.id);
    verificar(fisica.livre(pos.x,pos.z,0),'aproximacao do interruptor '+comando.id);
    const antes=new Map(m.iluminar.estados);
    tecla();
    verificar(comando.ligado,'acender com E '+comando.id);
    verificar([...antes].every(([id,valor])=>id===comando.id||m.iluminar.estados.get(id)===valor),'independencia '+comando.id);
    camera.position.set(0,1.7,15.1);m.iluminar(camera.position,performance.now());
    verificar(comando.ligado,'persistencia ao circular '+comando.id);
    apontar(pos.toArray(),centro.toArray());tecla();
    verificar(!comando.ligado,'apagar com E '+comando.id);
    luzesTestadas.push(comando.id);
   }
   const portas=i.mecanismos.filter(p=>p!==i.porta&&p.folha&&p.colisor.minY<1);
   const portasTestadas=[];
   for(const porta of portas){
    const {x,z,c,s}=porta.colisor.folha;
    apontar([x+s*1.76,1.7,z+c*1.76],[x,1.25,z]);
    verificar(i.alvo===porta,'mira na porta '+x.toFixed(1)+','+z);
    tecla();animar();
    verificar(porta.valor===1,'abertura em desenvolvimento '+x.toFixed(1)+','+z);
    verificar(fisica.livre(x,z),'soleira livre '+x.toFixed(1)+','+z);
    const passo={x:x+s*.65,z:z+c*.65};fisica.mover(passo,-s*1.3,-c*1.3);
    verificar(Math.hypot(passo.x-(x-s*.65),passo.z-(z-c*.65))<.01,'atravessar porta '+x.toFixed(1)+','+z);
    const folha=porta.colisor.folha,distancia=z===13.5||z===17?.46:1.1;
    apontar([x+s*distancia,1.7,z+c*distancia],[folha.x,1.25,folha.z]);tecla();animar();
    verificar(porta.valor===0,'fechamento com E '+x.toFixed(1)+','+z);
    porta.alternar();animar();
    portasTestadas.push([+x.toFixed(2),+z.toFixed(2)]);
   }
   console.log('Portas e interruptores avaliados; iniciando raios das frestas.');let raiosFechamento=0;const frestas=[];
   for(const porta of [...portas,i.porta]){
    porta.reiniciar();m.cena.updateMatrixWorld(true);
    const escritorio=porta===i.porta;
    const pai=porta.grupo.parent;
    const largura=escritorio?1.04:porta.folha.largura+.02;
    const altura=escritorio?2.195:porta.folha.altura+.015;
    const baseZ=escritorio?2.93:0;
    const superficies=[];m.cena.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.geometry.computeBoundingBox();const limite=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);if(limite.min.y<3)superficies.push(o);}});
    const raio=new T.Raycaster();
    for(let faixa=0;faixa<=10;faixa++){
     const pontos=[[-largura/2+.001,altura*faixa/10],[largura/2-.001,altura*faixa/10],
      [-largura/2+largura*faixa/10,.004],[-largura/2+largura*faixa/10,altura]];
     for(const [px,py] of pontos)for(const lado of [-1,1])for(const angulo of [-.5,0,.5]){
      const destino=new T.Vector3(px,py,baseZ).applyMatrix4(pai.matrixWorld);
      const origem=new T.Vector3(px+angulo,py,baseZ+lado).applyMatrix4(pai.matrixWorld);
      raio.set(origem,destino.clone().sub(origem).normalize());raio.far=origem.distanceTo(destino)+.2;
      const hit=raio.intersectObjects(superficies,false)[0];
      raiosFechamento++;
      if(!hit)frestas.push([porta.ambiente,px,py,lado,angulo]);
     }
    }
    porta.alvo=porta.valor=1;porta.aplicar();
   }
   verificar(!frestas.length,'vedacao das bordas das onze portas em ambos os lados');
   window.__frestas=frestas;window.__raiosFechamento=raiosFechamento;
   console.log('Frestas avaliadas; iniciando circulacao.');const fila=[[0,151]],visitados=new Set(['0,151']);
   for(let n=0;n<fila.length;n++){
    const [x,z]=fila[n];
    for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2]]){
     const px=x+dx,pz=z+dz,id=px+','+pz;
     if(px< -250||px>250||pz< -33||pz>205||visitados.has(id)||!fisica.livre(px/10,pz/10,0))continue;
     visitados.add(id);fila.push([px,pz]);
    }
   }
   const circulacao=[];
   for(const sala of [...salas,{id:'escritorio',x:0,z:0,l:8,p:6}]){
    const pontos=fila.filter(([x,z])=>Math.abs(x/10-sala.x)<(sala.l??7)/2-.15&&Math.abs(z/10-sala.z)<(sala.p??7)/2-.15).length;
    verificar(pontos>20,'circulação em '+sala.id);
    circulacao.push([sala.id,pontos]);
   }
   camera.position.set(-1.96,1.7,15.71);camera.rotation.set(0,0,0);
   controles.teclas.add('KeyW');
   for(let n=0;n<64;n++)m.jogador.atualizar(.05,controles);
   controles.teclas.clear();
   verificar(Math.abs(fisica.nivel-3.64)<.001&&camera.position.z<9.15,'subida ao mezanino');
   controles.teclas.add('KeyS');
   for(let n=0;n<64;n++)m.jogador.atualizar(.05,controles);
   controles.teclas.clear();
   verificar(fisica.nivel===0&&camera.position.z>15.45,'descida do mezanino');
   acessos.configurar(true,true);m.reiniciar();
   verificar(!acessos.permite('jardim')&&!acessos.permite('hall'),'aplicar trancas originais em desenvolvimento');
   acessos.configurar(false);m.reiniciar();
   verificar(!acessos.permite('jardim')&&i.porta.valor===0&&portas.every(p=>p.valor===0),'retorno ao modo normal e reinício');
   const {Acessos}=await import('/scripts/sistemas/acessos.js');
   const publicado=new Acessos(false);
   publicado.configurar(true);
   verificar(!publicado.desenvolvimento&&!publicado.permite('jardim'),'recursos de desenvolvimento desabilitados fora de servidor local');
   acessos.configurar(true);m.reiniciar();controles.ativo=false;
   document.getElementById('menu').hidden=true;document.getElementById('hud').hidden=true;
   const painel=document.getElementById('configuracao-desenvolvimento');
   const modo=painel.querySelector('[data-modo]'),trancas=painel.querySelector('[data-trancas]');
   modo.checked=true;modo.dispatchEvent(new Event('change',{bubbles:true}));
   verificar(acessos.desenvolvimento&&acessos.permite('jardim'),'configuração pelo menu');
   trancas.checked=true;trancas.dispatchEvent(new Event('change',{bubbles:true}));
   verificar(!acessos.permite('jardim')&&camera.position.z===1.5,'trancas originais pelo menu');
   verificar(painel.querySelector('[data-estados]').textContent.includes(acessos.descricao('jardim')),'visualização do estado original');
   trancas.checked=false;trancas.dispatchEvent(new Event('change',{bubbles:true}));
   document.getElementById('menu').hidden=true;document.getElementById('hud').hidden=true;
   return {falhas,resultados,portasTestadas,circulacao,raiosFechamento,frestas};
  })()`);
  console.log(JSON.stringify({falhas:testes.falhas,verificacoes:testes.resultados.length}));
  const shots = [
   ['08-estar',[-5.1,1.7,4.05],[-7.75,1.17,8.34]],
   ['13-escritorio',[1.24,1.75,2.45],[.0,1.14,-1.48]]
  ];
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'escape-capturas-'));console.log('PASTA',dir);
  fs.mkdirSync(dir,{recursive:true});
  for(const [nome,pos,alvo] of shots){
   await evalPage('abrirVista('+JSON.stringify(pos)+','+JSON.stringify(alvo)+')');
   const shot=await send('Page.captureScreenshot',{format:'png',fromSurface:true});
   fs.writeFileSync(path.join(dir,nome+'.png'),Buffer.from(shot.data,'base64'));
   console.log(nome);
   await evalPage("__motor.lanterna.luz.visible=true;abrirVista("+JSON.stringify(pos)+","+JSON.stringify(alvo)+")");
   let outra=await send('Page.captureScreenshot',{format:'png',fromSurface:true});
   fs.writeFileSync(path.join(dir,nome+'-lanterna.png'),Buffer.from(outra.data,'base64'));
   await evalPage("__motor.lanterna.luz.visible=false;__motor.iluminar.estados.set('"+(nome==='08-estar'?'estar':'escritorio')+"',true);abrirVista("+JSON.stringify(pos)+","+JSON.stringify(alvo)+")");
   outra=await send('Page.captureScreenshot',{format:'png',fromSurface:true});
   fs.writeFileSync(path.join(dir,nome+'-acesa.png'),Buffer.from(outra.data,'base64'));

  }
  const espelho=await evalPage(`(()=>{
   __motor.energia.restaurar();__motor.iluminar.estados.set('lavabo',true);
   const m=__motor, gl=m.renderizador.webgl;m.renderizador.qualidade('alta');
   const alvo=m.cena.getObjectByName('reflexo do lavatório').getRenderTarget();
   const a=new Uint16Array(384*512*4),b=new Uint16Array(a.length);
   abrirVista([-21.55,1.74,7.14],[-21.55,1.83,9.73]);
   gl.readRenderTargetPixels(alvo,0,0,384,512,a);
   abrirVista([-22.42,1.76,7.42],[-21.55,1.83,9.73]);
   gl.readRenderTargetPixels(alvo,0,0,384,512,b);
   let cor=0,alterados=0;
   for(let i=0;i<a.length;i+=4){
    if(a[i]||a[i+1]||a[i+2])cor++;
    if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])alterados++;
   }
   return {pixelsComCor:cor,pixelsAlterados:alterados};
  })()`);
  console.log('espelho',espelho,'erros',errors);fs.mkdirSync(destino,{recursive:true});fs.writeFileSync(path.join(destino,'validacao-atual.json'),JSON.stringify({resolucao:[1600,900],...testes,espelho,erros:errors},null,2));
  fs.writeFileSync(path.join(dir,'validacao.json'),JSON.stringify({resolucao:[1600,900],...testes,espelho,erros:errors},null,2));
  assert.deepEqual(testes.falhas,[]);
  assert.deepEqual(errors,[]);
  assert(espelho.pixelsComCor>20000&&espelho.pixelsAlterados>10000);fs.cpSync(dir,destino,{recursive:true});
 } finally {ws.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
