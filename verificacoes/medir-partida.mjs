import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {abrirSessao} from './sessao-cdp.mjs';
const s=await abrirSessao();
const [largura,altura]=(process.argv.find(v=>v.startsWith('--resolucao='))?.split('=')[1]??'1280x720').split('x').map(Number);
try{
 await s.enviar('Emulation.setDeviceMetricsOverride',{width:largura,height:altura,deviceScaleFactor:1,mobile:false});
 const resultado=await s.avaliar(`(async()=>{
  const a=__qa;await a.pronto;const r=a.renderizador.webgl;r.setAnimationLoop(null);
  if(typeof a.quadro!=='function')throw new Error('Este percurso requer o motor atualizado.');
  a.renderizador.qualidade('media');a.renderizador.adaptacao=false;
  const iniciarOriginal=a.controles.iniciar;a.controles.iniciar=()=>Promise.resolve();
  const volumeMusica=a.audio.volumeMusica,volumeEfeitos=a.audio.volumeEfeitos;
  const camera=a.camera.position.clone(),rotacao=a.camera.quaternion.clone(),energia=a.energia.serializar(),inspecao=a.energia.iluminacaoTotal;
  const portas=a.interacao.mecanismos.map(m=>[m,m.valor,m.alvo]);
  const menu=document.querySelector('#menu'),hud=document.querySelector('#hud'),menuOculto=menu.hidden,hudOculto=hud.hidden;
  const rota=[[-1.96,8.6],[0,8.6],[0,1.5],[-7.5,1.5],[-7.5,4.2],[-7.5,1.5],[7.5,1.0],[7.5,4.2],[7.5,1.0],[0,1.5],[0,8.6],[-1.96,8.6],[-1.96,15.85]];
  const travadasDetalhe=[];let custoAnterior=0;const quadros=[],cpu=[],calls=[],tri=[],chegadas=[],bloqueios=[];
  let indice=0,anterior,inicio,medido=0,inventarioAberto=false,inventarioConcluido=false,energiaRestaurada=false,ultimoAvanco=0,distancia=0,minY=Infinity,maxY=-Infinity;
  try{
   a.energia.definirInspecao(false);a.acessos.configurar(true);a.reiniciar();
   // O quarto interditado começa trancado; no leste a rota contorna a folha aberta do banheiro (z 1,51–2,92).
   for(const [m] of portas)if(m.ambiente&&m.ambiente!=='interditado'){m.valor=m.alvo=1;m.aplicar();}
   a.fisica.nivel=0;a.camera.position.set(-1.96,1.7,15.85);a.camera.rotation.set(0,0,0);a.anterior=null;a.ultimoMenu=-Infinity;
   menu.hidden=true;hud.hidden=false;a.controles.ativo=true;
   a.audio.volumeMusica=a.audio.volumeEfeitos=0;a.audio.iniciar();
   await new Promise(resolve=>{function quadro(t){
    inicio??=t;const decorrido=t-inicio,dt=anterior?Math.min(.05,(t-anterior)/1000):0;
    if(!energiaRestaurada&&decorrido>15000){a.energia.restaurar();a.energia.alternar('principal');a.energia.alternar('banheiro');energiaRestaurada=true;}
    a.lanterna.luz.visible=Math.floor(decorrido/6000)%2===0;
    const porta=a.interacao.mecanismos.find(m=>m.ambiente==='costura');if(porta)porta.alvo=Math.floor(decorrido/4000)%2;
    if(!inventarioConcluido&&decorrido>30000&&!inventarioAberto){a.interacao.inventario.abrir('chave-gaveta');inventarioAberto=true;}
    if(inventarioAberto&&decorrido>33000){a.interacao.inventario.fechar();inventarioAberto=false;inventarioConcluido=true;}
    a.controles.teclas.clear();
    if(!inventarioAberto){
     const [x,z]=rota[indice%rota.length],dx=x-a.camera.position.x,dz=z-a.camera.position.z,d=Math.hypot(dx,dz);
     if(d<.12){chegadas.push({indice:indice%rota.length,tempo:decorrido/1000,nivel:a.fisica.nivel});indice++;ultimoAvanco=decorrido;}
     else{
      const alvo=Math.atan2(-dx,-dz),erro=Math.atan2(Math.sin(alvo-a.camera.rotation.y),Math.cos(alvo-a.camera.rotation.y));
      a.camera.rotation.y+=Math.sign(erro)*Math.min(Math.abs(erro),dt*2.5);
      if(Math.abs(erro)<.03)a.controles.teclas.add('KeyW');
     }
    }else{
     const inv=a.interacao.inventario;if(inv.modelo)inv.modelo.rotation.y+=dt;inv.desenhar();
    }
    const x=a.camera.position.x,z=a.camera.position.z,antes=performance.now();
    a.quadro(t);const custo=performance.now()-antes;
    distancia+=Math.hypot(a.camera.position.x-x,a.camera.position.z-z);minY=Math.min(minY,a.camera.position.y);maxY=Math.max(maxY,a.camera.position.y);
    if(decorrido-ultimoAvanco>12000){bloqueios.push({indice:indice%rota.length,posicao:a.camera.position.toArray()});ultimoAvanco=decorrido;}
    if(anterior&&decorrido>5000&&!inventarioAberto&&t-anterior>50)travadasDetalhe.push({tempo:+(decorrido/1000).toFixed(2),ms:+(t-anterior).toFixed(1),cpuQuadroAnterior:+custoAnterior.toFixed(1),programas:r.info.programs.length,posicao:a.camera.position.toArray().map(v=>+v.toFixed(2)),lanterna:a.lanterna.luz.visible});
    custoAnterior=custo;
    if(anterior&&decorrido>5000&&!inventarioAberto){quadros.push(t-anterior);medido+=t-anterior;cpu.push(custo);calls.push(r.info.render.calls);tri.push(r.info.render.triangles);}
    anterior=t;if(medido<60000)requestAnimationFrame(quadro);else resolve();
   }requestAnimationFrame(quadro);});
   const ordenados=[...quadros].sort((a,b)=>a-b),media=v=>v.reduce((a,b)=>a+b,0)/v.length;
   const estadoAudio=a.audio.contexto?.state;
   const antesReinicio=a.fisica.colisores.length;a.reiniciar();
   return {perfil:'media',viewport:[innerWidth,innerHeight],pixelRatio:r.getPixelRatio(),duracaoAtiva:medido/1000,fps:1000/media(quadros),low1:1000/media(ordenados.slice(Math.floor(ordenados.length*.99))),p95:ordenados[Math.floor(ordenados.length*.95)],p99:ordenados[Math.floor(ordenados.length*.99)],cpuMs:media(cpu),drawCalls:media(calls),triangulos:media(tri),travadas:quadros.filter(v=>v>50).length,travadasDetalhe,distancia,alturaCamera:[minY,maxY],chegadas,bloqueios,inventarioConcluido,energiaRestaurada,estadoAudio,reinicioSemAcumulo:a.fisica.colisores.length===antesReinicio,nota:'Loop real MotorJogo.quadro com controles programados, física, raycasts, HUD e mecanismos. Inventário 360 graus por 3 s, excluído das estatísticas ativas; áudio com volume zero e estado registrado. Não substitui teste manual ou VR.'};
  }finally{
   a.controles.teclas.clear();a.controles.ativo=false;a.controles.iniciar=iniciarOriginal;
   if(a.interacao.inventario.aberto){a.interacao.inventario.aberto=false;a.interacao.inventario.painel.hidden=true;a.interacao.modal=false;document.body.classList.remove('modal-interacao');}
   a.camera.position.copy(camera);a.camera.quaternion.copy(rotacao);
   a.energia.definirInspecao(false);a.energia.carregar(energia);a.energia.definirInspecao(inspecao);
   for(const [m,valor,alvo] of portas){m.valor=valor;m.alvo=alvo;m.aplicar();}
   a.audio.volumeMusica=volumeMusica;a.audio.volumeEfeitos=volumeEfeitos;await a.audio.contexto?.suspend();
   menu.hidden=menuOculto;hud.hidden=hudOculto;
  }
 })()`,{userGesture:true});
 await fs.mkdir('capturas/desempenho',{recursive:true});await fs.writeFile(process.argv.find(v=>v.startsWith('--saida='))?.split('=')[1]??'capturas/desempenho/partida-programada.json',JSON.stringify(resultado,null,2));console.log(resultado);
 assert(resultado.chegadas.length>=13,'percurso completo');assert(resultado.alturaCamera[1]>5.3,'andar superior visitado');assert(resultado.inventarioConcluido&&resultado.reinicioSemAcumulo);assert.deepEqual(resultado.bloqueios,[]);
}finally{s.fechar();}
