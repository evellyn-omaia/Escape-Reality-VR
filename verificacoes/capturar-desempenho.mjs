import fs from 'node:fs/promises';
import {abrirSessao} from './sessao-cdp.mjs';
const sessao=await abrirSessao(),pasta=process.argv[2]??'capturas/desempenho/visual';
try{
 await fs.mkdir(pasta,{recursive:true});
 await sessao.enviar('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
 await sessao.avaliar("__qa.reiniciar();for(const m of __qa.interacao.mecanismos){m.valor=m.alvo=0;m.aplicar();}__qa.renderizador.qualidade('media');__qa.renderizador.adaptacao=false;__qa.renderizador.webgl.toneMappingExposure=1.05;__qa.camera.fov=70;__qa.renderizador.redimensionar(__qa.camera);true");
 const vistas=await sessao.avaliar(`(async()=>{
  const {salas}=await import('/scripts/mansao/terreo/planta.js');
  const {ambientesSuperiores}=await import('/scripts/mansao/superior/planta.js');
  return [['escritorio',[0,1.7,1.5],[0,1.4,-2]],
   ...salas.map(s=>s.id==='hall'?['hall',[2.2,1.7,16],[-1,2,9]]:[s.id,[s.x+2.45,1.7,s.z-2.55],[s.x,1.3,s.z+1]]),
   ...ambientesSuperiores.map(s=>s.id==='corredor'?['corredor',[0,5.34,1.5],[-13,5.2,1.5]]:[s.id,[s.x+2.45,5.34,s.z+(s.entradaSul?2.55:-2.55)],[s.x,4.9,s.z+(s.entradaSul?-1:1)]])];
 })()`);
 await fs.writeFile(pasta+'/vistas.json',JSON.stringify({resolucao:[1920,1080],perfil:'media',fov:70,iluminacao:'inspecao de desenvolvimento',vistas},null,2));
 for(const [nome,p,alvo] of vistas){
  await sessao.avaliar(`document.querySelector('#menu').hidden=true;document.querySelector('#hud').hidden=true;__qa.camera.position.set(${p});__qa.camera.lookAt(${alvo});__qa.camera.updateMatrixWorld();__qa.lanterna.luz.visible=false;__qa.energia.definirInspecao(true);__qa.iluminar(__qa.camera.position,performance.now());__qa.superior.atualizar(__qa.camera.position);__qa.renderizador.webgl.render(__qa.cena,__qa.camera);true`);
  const foto=await sessao.enviar('Page.captureScreenshot',{format:'png'});
  await fs.writeFile(pasta+'/'+nome+'.png',Buffer.from(foto.data,'base64'));
 }
 console.log(pasta);
}finally{sessao.fechar();}
