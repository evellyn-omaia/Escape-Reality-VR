// Testes sem navegador das regras críticas; não substituem o percurso CDP e o headset.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {Enigmas,desafios,enigmasObrigatorios} from '../scripts/sistemas/enigmas.js';
import {desafiosMansao} from '../scripts/sistemas/desafios-mansao.js';
import {Progressao} from '../scripts/sistemas/progressao.js';
import {Cronometro} from '../scripts/sistemas/cronometro.js';
import {validarProgresso,ArmazenamentoLocal,Persistencia} from '../scripts/sistemas/persistencia.js';
import {Fisica} from '../scripts/motor/fisica.js';
import {validarTeletransporte} from '../scripts/vr/locomocao.js';
const resultados=[];
function t(nome,fn){try{fn();resultados.push([nome,true]);}catch(erro){resultados.push([nome,false,erro.message]);}}
const enigmas=new Enigmas();
t('identificadores únicos',()=>assert.equal(new Set(desafios.map(d=>d.id)).size,desafios.length));
t('revelação excluída dos pré-requisitos',()=>assert(!enigmasObrigatorios.includes('revelacao')));
t('três pistas em todos os objetivos',()=>assert(desafios.every(d=>d.pistas.length===3)));
t('partida nova bloqueada',()=>assert(!enigmas.podeFinalizar()));
t('capítulo final isolado não permite vitória',()=>{for(const id of ['camara','terminal','protocolo','relatorio','revelacao'])enigmas.concluir(id);assert(!enigmas.podeFinalizar());});
t('nenhum enigma desconhecido é concluído',()=>assert.equal(enigmas.concluir('inexistente'),false));
t('penalidades originais',()=>{enigmas.reiniciar();for(let n=0;n<3;n++)enigmas.solicitar();assert.equal(enigmas.penalidade,105);assert.equal(enigmas.quantidade,3);assert.equal(enigmas.solicitar(),null);});
globalThis.document={body:{classList:{add(){},remove(){}}}};
const elementos=new Map(),elemento=seletor=>{if(!elementos.has(seletor))elementos.set(seletor,{textContent:'',focus(){},nextElementSibling:{textContent:''}});return elementos.get(seletor);};
const cronometro=new Cronometro();cronometro.acumulado=123000;
const p=Object.create(Progressao.prototype);Object.assign(p,{enigmas,cronometro,controles:{pausar(){}},audio:{som(){}},
 interacao:{finalizada:false,atualizarObjetivos(){},vitoria:{hidden:true,querySelector:elemento}},mostrarAviso(titulo,texto){this.ultimoAviso={titulo,texto};}});
for(const ausente of enigmasObrigatorios)t('conclusão recusa pendência: '+ausente,()=>{
 enigmas.resolvidos=new Set(enigmasObrigatorios.filter(id=>id!==ausente));p.interacao.finalizada=false;cronometro.encerrado=false;
 assert.equal(p.finalizar(),false);assert(!p.interacao.finalizada);assert(!cronometro.encerrado);assert(!enigmas.resolvidos.has('revelacao'));
 assert.match(p.ultimoAviso.titulo,/Existem 1 enigmas pendentes/);assert(p.ultimoAviso.texto.includes(desafios.find(d=>d.id===ausente).titulo));
});
t('todos os pré-requisitos permitem conclusão legítima',()=>{
 enigmas.resolvidos=new Set(enigmasObrigatorios);assert(enigmas.podeFinalizar());assert.equal(p.finalizar(),true);
 assert(p.interacao.finalizada&&cronometro.encerrado&&enigmas.resolvidos.has('revelacao'));assert.equal(p.resultadoFinal.feitos,desafios.length);
 assert.equal(p.resultadoFinal.tempo,123);assert(!p.interacao.vitoria.hidden);
});
t('conclusão não se repete',()=>assert.equal(p.finalizar(),false));
for(const d of desafiosMansao){
 t('resposta realizável: '+d.id,()=>{assert(d.resposta.length>0);const c=d.campo;
  const ids=c.tipo==='discos'?['0','1','2','3','4','5','6','7','8','9']:c.tipo==='estante'?c.livros.map(l=>l.id):c.tipo==='memoria'?c.simbolos.map(s=>s.id):c.opcoes.map(o=>typeof o==='string'?o.toUpperCase():o.id);
  assert(d.resposta.every(v=>ids.includes(v)));if(['ordem','estante'].includes(c.tipo))assert.equal(new Set(d.resposta).size,d.resposta.length);});
 t('dependências válidas: '+d.id,()=>assert((d.requisitos??[]).every(id=>desafios.some(v=>v.id===id))));
}
function permutar(itens){return itens.length?itens.flatMap((v,n)=>permutar(itens.filter((_,k)=>k!==n)).map(resto=>[v,...resto])):[[]];}
t('lugares possuem solução única',()=>{
 const d=desafiosMansao.find(v=>v.id==='mesa'),solucoes=permutar(d.campo.opcoes).filter(v=>v[3]==='Alarico'&&v[2]==='Lia'&&v.indexOf('Bento')===v.indexOf('Clara')+1&&v.indexOf('Lia')===v.indexOf('Bento')+1);
 assert.equal(solucoes.length,1);assert.deepEqual(solucoes[0].map(v=>v.toUpperCase()),d.resposta);
});
t('arquivo da família possui solução única',()=>{
 const d=desafiosMansao.find(v=>v.id==='biblioteca'),solucoes=permutar(d.campo.livros.map(l=>l.id)).filter(v=>v.indexOf('RAIZ')+1===v.indexOf('TRONCO')&&v.indexOf('FLOR')<v.indexOf('RAIZ')&&Math.abs(v.indexOf('FLOR')-v.indexOf('SEMENTE'))!==1);
 assert.equal(solucoes.length,1);assert.deepEqual(solucoes[0],d.resposta);
});
t('tabuleiro possui solução única',()=>{
 const d=desafiosMansao.find(v=>v.id==='jogos'),solucoes=permutar(d.campo.opcoes.map(o=>o.id)).filter(v=>v[0]==='CAVALO'&&v.indexOf('TORRE')+1===v.indexOf('REI')&&v.indexOf('BISPO')>v.indexOf('REI'));
 assert.equal(solucoes.length,1);assert.deepEqual(solucoes[0],d.resposta);
});
const base={versao:2,resolvidos:['quadro'],inventario:[],energia:{disponivel:false,interruptores:{}},estado:{porao:{},sotao:{retratos:[0,2]}},tempo:123,penalidade:15,pistas:1,niveis:[['quadro',1]],mecanismos:[],acessos:[],configuracoes:{}};
t('salvamento válido é aceito',()=>assert(validarProgresso(base)));
for(const [nome,alteracao] of [
 ['versão antiga',{versao:1}],['versão futura',{versao:3}],['tempo negativo',{tempo:-1}],['NaN',{tempo:NaN}],['objetivo desconhecido',{resolvidos:['fantasma']}],
 ['nível de pista inválido',{niveis:[['quadro',4]]}],['mecanismo inválido',{mecanismos:[{valor:2,alvo:0}]}],['inventário incompleto',{inventario:null}],
 ['energia incompleta',{energia:{}}],['retratos corrompidos',{estado:{sotao:{retratos:'III'}}}],['retrato fora da lista',{estado:{sotao:{retratos:[9]}}}],['configuração ausente',{configuracoes:null}]
])t('rejeita '+nome,()=>assert.equal(validarProgresso({...base,...alteracao}),null));
t('salvamento de vitória exige revalidação no núcleo',()=>assert(!validarProgresso({...base,resolvidos:['quadro','revelacao']}).resolvidos.includes('revelacao')));
const memoria=new Map();globalThis.localStorage={getItem:k=>memoria.get(k)??null,setItem:(k,v)=>memoria.set(k,v),removeItem:k=>memoria.delete(k)};
const persist=Object.create(Persistencia.prototype);persist.armazenamento=new ArmazenamentoLocal();
t('JSON corrompido não interrompe o menu',()=>{localStorage.setItem('escape-reality-vr:investigacao:v1','{');assert.equal(persist.ler(),null);});
t('adaptador local preserva dados',()=>{persist.armazenamento.gravar(base);assert.equal(persist.ler().tempo,123);assert.deepEqual(persist.ler().estado.sotao.retratos,[0,2]);});
t('exclusão remove progresso',()=>{assert(persist.excluir());assert.equal(persist.ler(),null);});
t('armazenamento indisponível não causa exceção',()=>{persist.armazenamento={ler(){throw new Error('bloqueado');},excluir(){throw new Error('bloqueado');}};assert.equal(persist.ler(),null);assert.equal(persist.excluir(),false);});
const f=new Fisica();
t('teleporte livre',()=>assert.deepEqual(validarTeletransporte(f,{x:0,z:0},{x:2,y:0,z:0}),{x:2,y:0,z:0}));
t('teleporte não muda nível durante validação',()=>{validarTeletransporte(f,{x:0,z:0},{x:2,y:0,z:0});assert.equal(f.nivel,0);});
t('teleporte respeita distância',()=>assert.equal(validarTeletransporte(f,{x:0,z:0},{x:8,y:0,z:0}),null));
t('teleporte rejeita outro piso',()=>assert.equal(validarTeletransporte(f,{x:0,z:0},{x:2,y:3.64,z:0}),null));
t('teleporte rejeita coordenadas inválidas',()=>assert.equal(validarTeletransporte(f,{x:0,z:0},{x:NaN,y:0,z:0}),null));
f.registrar(1,0,.1,8);
t('teleporte não atravessa parede',()=>assert.equal(validarTeletransporte(f,{x:0,z:0},{x:2,y:0,z:0}),null));
f.colisores=[];enigmas.reiniciar();f.areas.push({x:2,z:0,l:2,p:2,permite:()=>enigmas.podeFinalizar()});
t('teleporte não atravessa sala final trancada',()=>assert.equal(validarTeletransporte(f,{x:0,z:0},{x:2,y:0,z:0}),null));
t('sala final bloqueia colisão mesmo após liberar acesso de desenvolvimento',()=>assert(!f.livre(2,0)));
t('sala final libera após todos os objetivos',()=>{enigmas.resolvidos=new Set(enigmasObrigatorios);assert(f.livre(2,0));assert(validarTeletransporte(f,{x:0,z:0},{x:2,y:0,z:0}));});
const falhas=resultados.filter(([,ok])=>!ok);for(const [nome,ok,detalhe] of resultados)console.log((ok?'ok ':'FALHA ')+nome+(detalhe?' · '+detalhe:''));
await fs.mkdir('capturas/finalizacao',{recursive:true});await fs.writeFile('capturas/finalizacao/regras.json',JSON.stringify({data:new Date().toISOString(),verificacoes:resultados.length,falhas:falhas.length,resultados},null,2));
console.log(`${resultados.length-falhas.length}/${resultados.length} verificações das regras aprovadas. Navegador e headset: pendentes.`);if(falhas.length)process.exitCode=1;
