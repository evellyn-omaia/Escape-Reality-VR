import {formatarTempo} from './cronometro.js';
import {desafios} from './enigmas.js';

// Coordena os capítulos 2 a 8: painéis de enigma, avisos narrativos e conclusão da investigação.
// Os níveis recebem este contexto e registram seus próprios enigmas, reinícios e atualizações.
export class Progressao {
 constructor({interacao,acessos,energia,audio,cronometro,controles}){
  Object.assign(this,{interacao,acessos,energia,audio,cronometro,controles});
  this.inventario=interacao.inventario;this.enigmas=interacao.enigmas;
  this.reinicios=[];this.atualizacoes=[];
  this.criarPainel();this.criarAviso();
  interacao.aoReiniciar=()=>this.reiniciar();
  interacao.aoColetar=(id,novo)=>{if(novo)this.concluido(id);};
 }
 aoReiniciar(fn){this.reinicios.push(fn);}
 aoAtualizar(fn){this.atualizacoes.push(fn);}
 atualizar(dt,posicao){for(const fn of this.atualizacoes)fn(dt,posicao);}
 reiniciar(){this.fecharPainel(false);this.aviso.hidden=true;for(const fn of this.reinicios)fn();}
 avisar(texto){this.interacao.avisar(texto);}
 item(id,nome,descricao,objeto){this.inventario.registrar(id,nome,descricao,objeto);return objeto;}
 possui(id){return this.inventario.possui(id);}
 resolvido(id){return this.enigmas.resolvidos.has(id);}
 // Marca o enigma, atualiza o objetivo e mostra o feedback de conclusão.
 concluir(id,mensagem){
  if(!this.enigmas.concluir(id))return false;
  this.interacao.atualizarObjetivos();this.audio?.som('vitoria');
  this.concluido(id,mensagem);return true;
 }
 concluido(id,mensagem){
  const d=desafios.find(v=>v.id===id);if(!d)return;
  this.mostrarAviso('Enigma concluído',mensagem??d.titulo);
 }
 mostrarAviso(titulo,texto,duracao=4200){
  this.aviso.querySelector('strong').textContent=titulo;this.aviso.querySelector('span').textContent=texto;
  this.aviso.hidden=false;clearTimeout(this.timerAviso);this.timerAviso=setTimeout(()=>{this.aviso.hidden=true;},duracao);
 }
 criarAviso(){
  this.aviso=document.createElement('div');this.aviso.id='aviso-narrativo';this.aviso.hidden=true;
  this.aviso.innerHTML='<strong></strong><span></span>';document.querySelector('#hud').append(this.aviso);
 }
 criarPainel(){
  this.painel=document.createElement('div');this.painel.id='painel-enigma';this.painel.hidden=true;
  this.painel.innerHTML='<section><h2 data-titulo></h2><p data-texto></p><form><div data-campos></div><button data-confirmar>Confirmar</button></form><p aria-live="polite" class="retorno"></p><button type="button" class="fechar">Voltar à investigação</button></section>';
  document.body.append(this.painel);
  this.painel.querySelector('.fechar').onclick=()=>this.fecharPainel();
  this.painel.addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();this.fecharPainel();}});
  this.painel.querySelector('form').addEventListener('submit',e=>{
   e.preventDefault();if(!this.config)return;
   const valores=[...this.painel.querySelectorAll('[data-campos] input,[data-campos] select')].map(c=>c.value.trim().toUpperCase());
   const r=this.config.validar(valores);
   this.painel.querySelector('.retorno').textContent=r.mensagem??'';
   if(r.ok){this.painel.querySelector('[data-confirmar]').disabled=true;setTimeout(()=>this.fecharPainel(),r.atraso??1100);}
  });
 }
 // campos: [{tipo:'texto',rotulo,tamanho}] ou [{tipo:'opcoes',rotulo,opcoes:[...]}]
 abrirPainel(config){
  this.config=config;const i=this.interacao;
  i.modal=true;document.body.classList.add('modal-interacao');this.controles.pausar();
  this.painel.querySelector('[data-titulo]').textContent=config.titulo;
  this.painel.querySelector('[data-texto]').textContent=config.texto??'';
  this.painel.querySelector('.retorno').textContent=config.aviso??'';
  const confirmar=this.painel.querySelector('[data-confirmar]');confirmar.textContent=config.botao??'Confirmar';confirmar.disabled=!!config.bloqueado;
  const campos=this.painel.querySelector('[data-campos]');campos.replaceChildren();
  for(const c of config.campos??[]){
   const rotulo=document.createElement('label');rotulo.textContent=c.rotulo??'';
   let entrada;
   if(c.tipo==='opcoes'){entrada=document.createElement('select');for(const o of c.opcoes){const op=document.createElement('option');op.value=o.toUpperCase();op.textContent=o;entrada.append(op);}}
   else{entrada=document.createElement('input');entrada.autocomplete='off';if(c.tamanho)entrada.maxLength=c.tamanho;if(c.numerico)entrada.inputMode='numeric';}
   entrada.disabled=!!config.bloqueado;rotulo.append(entrada);campos.append(rotulo);
  }
  this.painel.hidden=false;(campos.querySelector('input,select')??this.painel.querySelector('.fechar')).focus();
 }
 fecharPainel(retomar=true){
  if(this.painel.hidden)return;
  this.painel.hidden=true;this.config=null;this.interacao.modal=false;document.body.classList.remove('modal-interacao');
  if(retomar)Promise.resolve(this.controles.iniciar()).catch(console.warn);
 }
 // Conclusão real da partida: congela o cronômetro e apresenta resultados e revelação provisória.
 finalizar(){
  const i=this.interacao;if(i.finalizada)return;
  i.finalizada=true;const tempo=this.cronometro.finalizar();this.audio?.som('vitoria');
  i.modal=true;document.body.classList.add('modal-interacao');this.controles.pausar();
  const total=desafios.length,feitos=desafios.filter(d=>this.enigmas.resolvidos.has(d.id)).length;
  const v=i.vitoria;
  v.querySelector('.rotulo').textContent='INVESTIGAÇÃO CONCLUÍDA';
  v.querySelector('h2').textContent='A Mansão dos Esquecidos';
  v.querySelector('h2').nextElementSibling.textContent='No núcleo, as gravações mostram a última sessão do Projeto Mnemosine: os moradores não desapareceram da mansão — tiveram suas memórias apagadas e reescritas, até esquecerem que um dia viveram ali. Os retratos cobertos, os quartos intactos e o relógio parado são o que restou de uma realidade que a organização tentou substituir. Agora, o registro original está em suas mãos.';
  v.querySelector('[data-resultado]').textContent=`Enigmas concluídos: ${feitos}/${total} · Pistas usadas: ${this.enigmas.quantidade} · Penalidade: +${this.enigmas.penalidade} s · Tempo real: ${formatarTempo(tempo)} · Tempo final: ${formatarTempo(tempo+this.enigmas.penalidade)}`;
  v.querySelector('[data-repetir]').textContent='Nova investigação';
  v.hidden=false;v.querySelector('[data-repetir]').focus();
  this.resultadoFinal={feitos,total,pistas:this.enigmas.quantidade,penalidade:this.enigmas.penalidade,tempo};
 }
}
