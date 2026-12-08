import fs from 'node:fs/promises';
import {abrirSessao} from './sessao-cdp.mjs';
const sessao=await abrirSessao();
try {
 const dados=await sessao.avaliar(`(async()=>{
  const a=__qa,r=a.renderizador.webgl;r.setAnimationLoop(null);
  const salvo={pos:a.camera.position.clone(),ativo:a.controles.ativo};
  const pontos=[[0,1.7,8],[-7.5,1.7,6.5],[0,5.34,1.5],[7.5,5.34,6.5]];
  const resultados=[];
  try{for(const p of pontos){
   a.camera.position.set(...p);a.camera.rotation.set(0,0,0);a.camera.updateMatrixWorld();a.iluminar(a.camera.position,performance.now());a.superior.atualizar(a.camera.position);a.cena.updateMatrixWorld(true);
   a.controles.ativo=true;
   const medir=(nome,fn,n=120)=>{const tempos=[];for(let i=0;i<n+30;i++){const t=performance.now();fn();if(i>=30)tempos.push(performance.now()-t);}tempos.sort((a,b)=>a-b);return {nome,media:tempos.reduce((a,b)=>a+b,0)/tempos.length,p95:tempos[Math.floor(tempos.length*.95)],n};};
   resultados.push({posicao:p,colisores:a.fisica.colisores.length,sistemas:[
    medir('raycast e mecanismos',()=>a.interacao.atualizar(0,true)),
    medir('colisoes: oito consultas',()=>{for(let i=0;i<8;i++)a.fisica.livre(p[0]+i*.01,p[2],p[1]-1.7);}),
    medir('iluminacao',()=>{a.iluminar(a.camera.position,performance.now());a.superior.atualizar(a.camera.position);})
   ]});
  }}finally{a.camera.position.copy(salvo.pos);a.controles.ativo=salvo.ativo;}
  return resultados;
 })()`);
 await fs.mkdir('capturas/desempenho',{recursive:true});
 const saida=process.argv[2]??'capturas/desempenho/sistemas.json';
 await fs.writeFile(saida,JSON.stringify(dados,null,2));console.log(JSON.stringify(dados,null,2));
} finally {sessao.fechar();}
