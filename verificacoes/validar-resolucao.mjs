import assert from 'node:assert/strict';
import {ResolucaoDinamica,SeletorAutomatico} from '../scripts/motor/resolucao-dinamica.js';
let ratio=1,alteracoes=0;
const adaptador=new ResolucaoDinamica(v=>{ratio=v;alteracoes++;});
function simular(ms,segundos,ativo=true,inicio=0){for(let t=inicio;t<inicio+segundos*1000;t+=ms)adaptador.observar(ms,t,ativo,ratio,.6,1,30);}
simular(50,3);assert.equal(ratio,1,'não altera durante janela curta');
simular(50,30,true,3000);assert(ratio<1&&ratio>=.6);assert(alteracoes<=5,'limita recriação de buffers');
const pausado=ratio;simular(50,30,false,33000);assert.equal(ratio,pausado,'pausa não adapta');
assert.equal(adaptador.janela,0,'pausa descarta a janela parcial');
simular(1000,30,true,63000);assert.equal(ratio,pausado,'pausas longas não provocam adaptação');
simular(10,60,true,93000);assert(ratio>pausado&&ratio<=1,'recupera gradualmente');
let ratio60=.6;
const tela60=new ResolucaoDinamica(v=>ratio60=v);
for(let tempo=0;tempo<90000;tempo+=1000/60)tela60.observar(1000/60,tempo,true,ratio60,.6,.75,60);
assert.equal(ratio60,.75,'recupera resolução também quando limitado pelo VSync de 60 Hz');
// Modo Automático: cada passo simula um quadro com a média suavizada já estabilizada.
function percorrer(seletor,estado,ms,segundos,inicio,ratio=.9,maximo=.9){
 let trocas=[];
 for(let t=inicio;t<inicio+segundos*1000;t+=ms){const p=seletor.avaliar(estado.perfil,ms,t,ratio,maximo);if(p){estado.perfil=p;trocas.push([p,t]);}}
 return trocas;
}
const s1=new SeletorAutomatico(),e1={perfil:'media'};
assert.deepEqual(percorrer(s1,e1,18,120,1000),[],'Médio a 55 FPS permanece no Médio');
assert.deepEqual(percorrer(s1,e1,40,3,121000),[],'pico curto não rebaixa');
assert.deepEqual(percorrer(s1,e1,18,5,124000),[],'pico curto é descartado');
const rebaixar=percorrer(s1,e1,24,20,129000);
assert.equal(rebaixar.length,1,'Médio a ~41 FPS rebaixa uma vez');assert.equal(rebaixar[0][0],'baixa');
assert(rebaixar[0][1]-129000>=8000,'rebaixamento exige 8 s sustentados');
assert.deepEqual(percorrer(s1,e1,18.2,180,149000,.75,.75),[],'Baixo a 55 FPS não volta ao Médio');
const s2=new SeletorAutomatico(),e2={perfil:'media'};
percorrer(s2,e2,24,10,1000);assert.equal(e2.perfil,'baixa');
assert.deepEqual(percorrer(s2,e2,1000/60,50,11000,.75,.75),[],'carência após rebaixamento');
assert.equal(percorrer(s2,e2,1000/60,60,61000,.75,.75)[0]?.[0],'media','folga longa permite voltar ao Médio');
percorrer(s2,e2,24,10,121000);assert.equal(e2.perfil,'baixa');
assert.deepEqual(percorrer(s2,e2,1000/60,300,131000,.75,.75),[],'após dois rebaixamentos permanece no Baixo');
assert.deepEqual(percorrer(s2,e2,1000/60,60,431000,.6,.75),[],'não sobe com resolução reduzida');
const s3=new SeletorAutomatico();
for(let t=1000;t<7000;t+=24)s3.avaliar('media',24,t,.9,.9);s3.pausar();
assert.equal(s3.avaliar('media',24,7500,.9,.9),null,'pausa reinicia a contagem');
console.log('Resolução dinâmica e modo Automático: 22 verificações aprovadas.');
