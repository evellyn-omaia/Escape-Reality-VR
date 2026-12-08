import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {construirAmbiente} from './ambiente-node.mjs';
import {frenteDocumento,versoDocumento} from '../scripts/fases/texto-documento-inicial.js';
const env=await construirAmbiente(),{a,THREE}=env,resultados=[];
const t=(nome,fn)=>{try{fn();resultados.push([nome,true]);}catch(e){resultados.push([nome,false,e.message]);}};
try{
 const inv=a.interacao.inventario,carta=inv.itens.get('carta').objeto;
 t('acróstico exato RELOGIO',()=>assert.equal(frenteDocumento.map(l=>l[0]).join(''),'RELOGIO'));
 t('frente contém as sete linhas exatas',()=>assert.deepEqual(carta.material[2].map.image._qaTextos.map(v=>v.texto),frenteDocumento));
 t('verso contém as quatro linhas exatas',()=>assert.deepEqual(carta.material[3].map.image._qaTextos.map(v=>v.texto),versoDocumento));
 t('nenhum realce nas iniciais',()=>{
  const chamadas=carta.material[2].map.image._qaTextos;assert.equal(new Set(chamadas.map(v=>v.fonte)).size,1);assert.equal(new Set(chamadas.map(v=>v.cor)).size,1);
  assert(chamadas.every(v=>!v.fonte.includes('bold')));assert.equal(chamadas.length,7);
 });
 t('as duas superfícies têm texturas distintas',()=>assert.notEqual(carta.material[2].map,carta.material[3].map));
 const capturar=(x=0)=>{
  inv.cena.updateMatrixWorld(true);const raio=new THREE.Raycaster(new THREE.Vector3(x,0,3),new THREE.Vector3(0,0,-1));
  return raio.intersectObject(inv.modelo,true).find(h=>{for(let o=h.object;o;o=o.parent)if(!o.visible)return false;return true;});
 };
 const uvTexto=(x,y)=>{
  inv.cena.updateMatrixWorld(true);const raio=new THREE.Raycaster(new THREE.Vector3(x,y,3),new THREE.Vector3(0,0,-1));const hit=raio.intersectObject(inv.modelo,true).find(h=>{for(let o=h.object;o;o=o.parent)if(!o.visible)return false;return true;});
  const material=Array.isArray(hit.object.material)?hit.object.material[hit.face.materialIndex]:hit.object.material;
  material.map.updateMatrix();return hit.uv.clone().applyMatrix3(material.map.matrix);
 };
 const {documentos}=await import('../scripts/sistemas/conteudo-documentos.js');
 const esperar=ms=>new Promise(r=>setTimeout(r,ms));
 for(const id of Object.keys(documentos)){
  const item=inv.itens.get(id);if(!item){t(id+' · registrado no inventário',()=>assert.fail('ausente'));continue;}
  item.objeto.visible=true;inv.coletar(id);inv.abrir(id);inv.inspecionar(id);const doc=documentos[id];
  t(id+' · sem descrição e sem botão de uso',()=>{assert(item.documento);assert.equal(item.descricao,'');assert(inv.painel.querySelector('[data-descricao]').hidden);assert(inv.painel.querySelector('[data-usar]').hidden);});
  t(id+' · instrução preservada',()=>assert(inv.painel.querySelector('[data-instrucao]').textContent.startsWith('Arraste para girar · Role para aproximar')));
  t(id+' · não seleciona nem aceita uso',()=>{assert.notEqual(inv.selecionado,id);inv.selecionado=id;assert.equal(inv.usar(id),false);inv.selecionado=null;});
  t(id+' · modelo do mundo tem texto nas faces',()=>{let textos=0;item.objeto.traverse(o=>{for(const m of [o.material].flat())if(m?.map?.image?._qaTextos)textos+=m.map.image._qaTextos.length;});assert(textos>0||item.objeto.userData.documentoInicial);});
  if(doc.tipo==='folha'){
   t(id+' · frente é a superfície visível da inspeção',()=>{const hit=capturar();assert(hit);assert.equal(hit.face.materialIndex,4);assert(inv.leitor.texturas[0].image._qaTextos.length>0||doc.foto);});
   t(id+' · frente tem orientação correta do texto',()=>{assert(uvTexto(-.1,.1).x<uvTexto(.1,.1).x);assert(uvTexto(0,.1).y>uvTexto(0,-.1).y);});
   inv.comando('virar');await esperar(600);
   t(id+' · verso visível ao virar a folha',()=>{const hit=capturar();assert(hit);assert.equal(hit.face.materialIndex,5);assert.equal(inv.leitor.estado(),'Verso');});
   t(id+' · verso não fica invertido ou espelhado',()=>{assert(uvTexto(-.1,.1).x<uvTexto(.1,.1).x);assert(uvTexto(0,.1).y>uvTexto(0,-.1).y);});
  }else{
   t(id+' · capa visível com o livro fechado',()=>{const hit=capturar();assert(hit);assert.equal(hit.face.materialIndex,4);assert.equal(inv.leitor.estado(),'Capa · livro fechado');});
   inv.comando('abrir');await esperar(1000);
   t(id+' · abre e mostra a primeira página',()=>{assert(inv.leitor.aberto);assert(/Página/.test(inv.leitor.estado()));const hit=capturar(.3);assert(hit);assert(hit.object.material.map?.image?._qaTextos?.length>0);});
   t(id+' · página tem orientação correta do texto',()=>{assert(uvTexto(.15,.1).x<uvTexto(.35,.1).x);assert(uvTexto(.25,.1).y>uvTexto(.25,-.1).y);});
   const total=doc.paginas.length;let virou=0;while(inv.leitor.dupla<inv.leitor.duplas-1&&virou<10){inv.comando('proxima');await esperar(500);virou++;}
   t(id+' · todas as páginas alcançáveis ('+total+')',()=>assert.equal(inv.leitor.dupla,inv.leitor.duplas-1));
   t(id+' · cache limitado às duplas próximas',()=>assert(inv.leitor.cache.mapa.size<=4));
   inv.comando('anterior');await esperar(500);t(id+' · página anterior',()=>assert.equal(inv.leitor.dupla,inv.leitor.duplas-2));
   inv.comando('fechar');await esperar(900);t(id+' · fecha o livro',()=>assert(!inv.leitor.aberto));
  }
  inv.fechar();
 }
 t('H continua abrindo pistas graduais',()=>{a.controles.ativo=true;document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyH'}));assert(!a.interacao.pistas.hidden);});
 a.interacao.pistas.querySelector('[data-fechar]').click();
 t('itens de mecanismo conservam o botão de uso',()=>{const i=inv.itens.get('bobina');i.objeto.visible=true;inv.coletar('bobina');inv.abrir('bobina');assert(!inv.painel.querySelector('[data-usar]').hidden);assert(!i.documento);inv.fechar();});
 const falhas=resultados.filter(([,ok])=>!ok);for(const [nome,ok,erro] of resultados)if(!ok)console.log('FALHA '+nome+' · '+erro);
 await fs.mkdir('capturas/validacao-final',{recursive:true});await fs.writeFile('capturas/validacao-final/documentos-cpu.json',JSON.stringify({data:new Date().toISOString(),metodo:'Textos desenhados, materiais, UV/orientação e DOM reais; sem renderização de fontes ou teste visual de legibilidade',verificacoes:resultados.length,falhas:falhas.length,resultados},null,2));
 console.log(`${resultados.length-falhas.length}/${resultados.length} verificações dos documentos. Legibilidade final nas três resoluções: pendente.`);if(falhas.length)process.exitCode=1;
}finally{env.fechar();}
