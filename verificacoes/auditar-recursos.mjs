import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
async function listar(pasta){const entradas=await fs.readdir(pasta,{withFileTypes:true});return (await Promise.all(entradas.map(e=>e.isDirectory()?listar(path.join(pasta,e.name)):path.join(pasta,e.name)))).flat();}
function dimensoes(b){
 if(b.subarray(1,4).toString()==='PNG')return [b.readUInt32BE(16),b.readUInt32BE(20)];
 if(b[0]!==255||b[1]!==216)return null;
 let i=2;while(i+8<b.length){if(b[i++]!==255)continue;let m=b[i++];while(m===255)m=b[i++];if(m===217||m===218)break;if(m===1||(m>=208&&m<=215))continue;const n=b.readUInt16BE(i);if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(m))return [b.readUInt16BE(i+5),b.readUInt16BE(i+3)];if(n<2)break;i+=n;}
 return null;
}
const imagens=[],modelos=[],hashes=new Map();
for(const arquivo of await listar('recursos')){
 if(!/\.(jpg|png|glb)$/i.test(arquivo))continue;
 const b=await fs.readFile(arquivo),hash=createHash('sha256').update(b).digest('hex');
 if(!hashes.has(hash))hashes.set(hash,[]);hashes.get(hash).push(arquivo);
 if(/\.glb$/i.test(arquivo)){
  const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString('utf8'));
  let vertices=0,triangulos=0;
  for(const m of j.meshes??[])for(const p of m.primitives){const pos=j.accessors[p.attributes.POSITION].count;vertices+=pos;if((p.mode??4)===4)triangulos+=(p.indices===undefined?pos:j.accessors[p.indices].count)/3;}
  modelos.push({arquivo,bytes:b.length,vertices,triangulosPorPrimitivas:triangulos});
 }else{const d=dimensoes(b);imagens.push({arquivo,bytes:b.length,dimensoes:d,estimativaRGBA8ComMipmaps:d?Math.ceil(d[0]*d[1]*4*4/3):null});}
}
const dados={imagens:imagens.sort((a,b)=>b.bytes-a.bytes),modelos:modelos.sort((a,b)=>b.bytes-a.bytes),duplicatas:[...hashes.values()].filter(v=>v.length>1),nota:'Estimativa RGBA8 por arquivo, incluindo mipmaps. Não mede VRAM real, texturas procedurais, clones com parâmetros distintos nem texturas embutidas nos GLB. Compressão JPEG em disco não equivale à compressão na GPU.'};
await fs.mkdir('capturas/desempenho',{recursive:true});await fs.writeFile('capturas/desempenho/recursos.json',JSON.stringify(dados,null,2));
console.log({imagens:imagens.length,modelos:modelos.length,duplicatas:dados.duplicatas.length,estimativaMiB:imagens.reduce((a,b)=>a+(b.estimativaRGBA8ComMipmaps??0),0)/1048576});
