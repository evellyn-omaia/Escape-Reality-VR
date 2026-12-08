// QA: procura posições livres junto às paredes de um cômodo (por triângulo), com área livre à frente para o jogador.
import {construirAmbiente} from './ambiente-node.mjs';
import {tocantes,caixaDe} from './geometria-cena.mjs';
const amb=await construirAmbiente();
const PORTAS=[[4,6.5],[-4,6.5],[-4,13.5],[4,13.5],[-11,6.5],[11,6.5],[18,6.5],[-18,6.5],[14.5,10],[0,3],[0,10],
 ...[-7.5,-14.5,-21.5,7.5,14.5,21.5].map(x=>[x,3]),[-7.5,0]];const cena=amb.a.cena;
// uso: nome,x0,x1,z0,z1,piso,lx,lz,altura
for(const arg of process.argv.slice(2)){
 const [nome,...v]=arg.split(',');const [x0,x1,z0,z1,y,lx,lz,alt]=v.map(Number);const res=[];
 const paredes=[['N',z0,'z',1],['S',z1,'z',-1],['O',x0,'x',1],['L',x1,'x',-1]];
 for(const [lado,fixo,eixo,sinal] of paredes){
  const [a,b]=eixo==='z'?[x0,x1]:[z0,z1];
  for(let t=a+.6;t<=b-.6;t+=.25){
   const prof=eixo==='z'?lz:lx,largura=eixo==='z'?lx:lz;
   const OFF=Number(process.env.OFF??.16);const c=fixo+sinal*(OFF+prof/2);
   const [cx,cz]=eixo==='z'?[t,c]:[c,t];
   const corpo=eixo==='z'?caixaDe(cx,y+.06+alt/2,cz,lx,alt,lz):caixaDe(cx,y+.06+alt/2,cz,lx,alt,lz);
   const fc=fixo+sinal*(OFF+prof+.35);const frente=eixo==='z'?caixaDe(t,y+.9,fc,largura,1.4,.6):caixaDe(fc,y+.9,t,.6,1.4,largura);
   const pontoX=eixo==='z'?t:fixo,pontoZ=eixo==='z'?fixo:t;if(PORTAS.some(([px,pz])=>Math.hypot(px-pontoX,pz-pontoZ)<1.3))continue;
   if(!tocantes(cena,corpo,{limite:1}).length&&!tocantes(cena,frente,{limite:1}).length&&amb.a.fisica.livre(eixo==='z'?t:fc,eixo==='z'?fc:t,y))res.push(`${lado}:${cx.toFixed(2)},${cz.toFixed(2)}`);
  }
 }
 console.log(nome+' → '+(res.join('  ')||'nenhum'));
}
amb.fechar();process.exit(0);
