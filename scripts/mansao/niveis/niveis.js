import {criarMateriais} from '../terreo/materiais.js';
import {materiaisNiveis,LuzesNiveis} from './construtor.js';
import {construirPorao} from './porao.js';
import {construirSotao} from './sotao.js';
import {construirSubterraneo} from './subterraneo.js';

// Níveis da investigação continuada: porão (02), subterrâneo (03) e sótão (04).
export function construirNiveis({cena,fisica,grupo,mecanismos,acessos,energia,audio,progressao}){
 const m=materiaisNiveis(criarMateriais()),ancoras=[];
 const ctx={cena,fisica,grupo,mecanismos,acessos,energia,audio,m,progressao,ancoras};
 const niveis={porao:construirPorao(ctx),sotao:construirSotao(ctx),subterraneo:construirSubterraneo(ctx)};
 const luzes=new LuzesNiveis(cena);
 // Andares inteiros fora de vista: abaixo do térreo, só a cozinha (topo da escada) segue visível;
 // no sótão, o térreo some e do andar superior fica apenas o corredor (visto pelo vão do alçapão).
 const filho=nome=>grupo.children.find(o=>o.name===nome);
 const terreo=filho('mansão · térreo'),superior=grupo.children.find(o=>o.name.includes('Andar superior'));
 let faixaAnterior='';
 const ocultarAndares=y=>{
  const faixa=y<-1.2?'abaixo':y>8.2?'sotao':'meio';if(faixa===faixaAnterior)return;faixaAnterior=faixa;
  if(terreo){terreo.visible=faixa!=='sotao';for(const c of terreo.children)c.visible=faixa!=='abaixo'||c.name==='Cozinha';}
  if(superior){superior.visible=faixa!=='abaixo';for(const c of superior.children)c.visible=faixa!=='sotao'||c.name.includes('Corredor');}
 };
 return {...niveis,luzes,ancoras,atualizar(posicao,dt){ocultarAndares(posicao.y);progressao.atualizar(dt,posicao);luzes.atualizar(posicao,ancoras);}};
}
