// Requer jogo exposto somente na sessão CDP pelo validar-terreo.cjs.
import fs from 'node:fs/promises';
import {abrirSessao} from './sessao-cdp.mjs';
const s=await abrirSessao(),resultados=[];
try{
 await s.avaliar('(async()=>{await __qa.pronto;return true;})()');
 for(const [width,height] of [[1280,720],[1366,768],[1920,1080]]){
  await s.enviar('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  const r=await s.avaliar(`(()=>{
   const a=__qa,p=a.progressao,i=a.interacao;a.reiniciar();
   let o=null;a.cena.traverse(v=>{if(v.name==='painel do gerador')o=v;});o.userData.acaoJogo.acionar();
   const painel=p.painel,seta=painel.querySelector('.voltar-painel'),corpo=painel.querySelector('.conteudo-painel'),secao=painel.querySelector('section');
   corpo.scrollTop=99999;const b=seta.getBoundingClientRect(),c=secao.getBoundingClientRect();
   let retomou=0;const original=a.controles.iniciar;a.controles.iniciar=()=>retomou++;
   const antes=[...i.enigmas.resolvidos];seta.click();
   const retorno=painel.hidden&&!i.modal&&retomou===1&&JSON.stringify(antes)===JSON.stringify([...i.enigmas.resolvidos]);
   o.userData.acaoJogo.acionar();document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',bubbles:true}));
   const escape=painel.hidden&&!i.modal&&retomou===2;a.controles.iniciar=original;
   return [['cabeçalho e seta cabem',b.top>=0&&b.bottom<=innerHeight&&c.top>=0&&c.bottom<=innerHeight+1],['seta fora da rolagem',!seta.closest('.conteudo-painel')],['clique retoma sem perder progresso',retorno],['Esc retoma sem bobina',escape]];
  })()`);
  resultados.push(...r.map(([nome,ok])=>[width+'×'+height+' · '+nome,ok]));
 }
 const falhas=resultados.filter(([,ok])=>!ok);console.log(resultados);console.log(`${resultados.length-falhas.length}/${resultados.length} verificações da interface aprovadas.`);
 await fs.mkdir('capturas/finalizacao',{recursive:true});await fs.writeFile('capturas/finalizacao/interface.json',JSON.stringify({data:new Date().toISOString(),resultados,falhas:falhas.length},null,2));
 if(falhas.length)process.exitCode=1;
}finally{s.fechar();}
