import fs from 'node:fs/promises';
import {construirAmbiente} from './ambiente-node.mjs';
const ambiente=await construirAmbiente();
try{
 const fonte=await fs.readFile('verificacoes/validar-niveis.mjs','utf8');
 const inicio=fonte.indexOf('s.avaliar(`')+'s.avaliar(`'.length,fim=fonte.indexOf('`);',inicio);
 const expressao=fonte.slice(inicio,fim);const resultados=await (0,eval)(expressao);
 const falhas=resultados.filter(([,ok])=>!ok);
 for(const [nome,ok,detalhe] of resultados)console.log((ok?'ok ':'FALHA ')+nome+(!ok?' · '+detalhe:''));
 await fs.mkdir('capturas/validacao-final',{recursive:true});
 await fs.writeFile('capturas/validacao-final/percurso-cpu.json',JSON.stringify({data:new Date().toISOString(),metodo:'Node, Three.js real, GLB reais, DOM sem layout, sem WebGL/decodificação de texturas',verificacoes:resultados.length,falhas:falhas.length,resultados},null,2));
 console.log(`${resultados.length-falhas.length}/${resultados.length} verificações do percurso CPU. Renderização e headset não testados.`);if(falhas.length)process.exitCode=1;
}finally{ambiente.fechar();}
