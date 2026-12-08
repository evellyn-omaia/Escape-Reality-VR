// QA: lista objetos que tocam caixas informadas (por triângulo). Uso: ... sonda-cena.mjs "x,y,z,lx,ly,lz" ...
import {construirAmbiente} from './ambiente-node.mjs';
import {tocantes,caixaDe} from './geometria-cena.mjs';
const amb=await construirAmbiente();
for(const arg of process.argv.slice(2)){const v=arg.split(',').map(Number);const r=tocantes(amb.a.cena,caixaDe(...v));console.log('== '+arg+(r.length?'':' LIVRE'));for(const x of r)console.log('  ',x.nome,x.ponto.join(','));}
amb.fechar();process.exit(0);
