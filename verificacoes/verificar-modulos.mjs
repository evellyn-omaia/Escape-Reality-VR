import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
async function listar(pasta){const itens=await fs.readdir(pasta,{withFileTypes:true});return (await Promise.all(itens.map(v=>v.isDirectory()?listar(path.join(pasta,v.name)):path.join(pasta,v.name)))).flat();}
const arquivos=(await listar('scripts')).filter(v=>v.endsWith('.js'));
for(const arquivo of arquivos){
 const fonte=await fs.readFile(arquivo,'utf8');execFileSync(process.execPath,['--input-type=module','--check'],{input:fonte,stdio:['pipe','pipe','pipe']});
 for(const [,relativo] of fonte.matchAll(/(?:from\s*|import\s*)['"]([^'"]+)['"]/g))if(relativo.startsWith('.'))await fs.access(path.resolve(path.dirname(arquivo),relativo));
 if(fonte.includes('\uFFFD'))throw new Error('Caractere inválido: '+arquivo);
}
const html=await fs.readFile('index.html','utf8'),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(v=>v[1]);
if(new Set(ids).size!==ids.length)throw new Error('Identificadores HTML repetidos');
for(const id of ['nova-investigacao','iniciar','entrar-vr','excluir-progresso','volume-geral','volume-ambiente','qualidade'])if(!ids.includes(id))throw new Error('Controle ausente: '+id);
console.log(`${arquivos.length} módulos com sintaxe e imports locais válidos; controles do menu presentes.`);
