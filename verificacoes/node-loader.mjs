// Apenas QA: resolve o Three.js já usado pelo jogo e seus addons, sem navegador.
import path from 'node:path';
import os from 'node:os';
import {pathToFileURL} from 'node:url';
const raiz=path.resolve(process.env.ESCAPE_QA_DEPS??path.join(os.tmpdir(),'escape-reality-vr-validacao-node'),'node_modules','three');
export async function resolve(specifier,context,next){
 if(specifier==='three')return {url:pathToFileURL(path.join(raiz,'build','three.module.js')).href,shortCircuit:true};
 const prefixo='https://cdn.jsdelivr.net/npm/three@0.170.0/';
 if(specifier.startsWith(prefixo))return {url:pathToFileURL(path.join(raiz,specifier.slice(prefixo.length))).href,shortCircuit:true};
 if(specifier.startsWith('/scripts/'))return {url:pathToFileURL(path.resolve('.'+specifier)).href,shortCircuit:true};
 return next(specifier,context);
}
