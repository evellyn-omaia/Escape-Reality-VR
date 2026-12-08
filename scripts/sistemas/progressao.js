import {formatarTempo} from './cronometro.js';
import {desafios} from './enigmas.js';
import {prepararPainel} from './painel.js';

// Coordena os capítulos 2 a 8: painéis de enigma, avisos narrativos e conclusão da investigação.
// Os níveis recebem este contexto e registram seus próprios enigmas, reinícios e atualizações.
export class Progressao {
 constructor({interacao,acessos,energia,audio,cronometro,controles}){
  Object.assign(this,{interacao,acessos,energia,audio,cronometro,controles});
  this.inventario=interacao.inventario;this.enigmas=interacao.enigmas;
  this.reinicios=[];this.atualizacoes=[];this.estados=new Map();
  this.criarPainel();this.criarAviso();
  interacao.aoReiniciar=()=>this.reiniciar();
  interacao.aoColetar=(id,novo)=>{if(novo)this.concluido(id);};
 }
 registrarEstado(id,salvar,carregar){this.estados.set(id,{salvar,carregar});}
 serializar(){return Object.fromEntries([...this.estados].map(([id,e])=>[id,e.salvar()]));}
 carregar(dados){for(const [id,e] of this.estados)e.carregar(dados?.[id]);}
 aoReiniciar(fn){this.reinicios.push(fn);}
 aoAtualizar(fn){this.atualizacoes.push(fn);}
 atualizar(dt,posicao){for(const fn of this.atualizacoes)fn(dt,posicao);}
 reiniciar(){this.fecharPainel(false);clearTimeout(this.timerAviso);this.aviso.hidden=true;this.resultadoFinal=null;for(const fn of this.reinicios)fn();}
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
  this.painel.innerHTML='<section><h2 data-titulo></h2><p data-texto></p><form><div data-campos></div><button type="submit" data-confirmar>Confirmar</button></form><p aria-live="polite" class="retorno"></p><button type="button" class="fechar">Voltar à investigação</button></section>';
  document.body.append(this.painel);
  this.painel.querySelector('.fechar').onclick=()=>this.fecharPainel();
  prepararPainel(this.painel,()=>this.fecharPainel());
  this.painel.addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();this.fecharPainel();}});
  this.painel.querySelector('form').addEventListener('submit',e=>{
   e.preventDefault();if(!this.config||this.config.bloqueado||this.memoria?.reproduzindo||this.painel.querySelector('[data-confirmar]').disabled)return;
   const valores=[...this.painel.querySelectorAll('[data-campos] input,[data-campos] select')].map(c=>c.value.trim().toUpperCase());
   const r=this.config.validar(valores);
   this.painel.querySelector('.retorno').textContent=r.mensagem??'';
   if(!r.ok)this.audio?.som('erro');
   if(r.ok){this.painel.querySelector('[data-confirmar]').disabled=true;this.timerPainel=setTimeout(()=>this.fecharPainel(),r.atraso??1100);}
  });
 }
 // Tipos de campo: texto, opcoes, ordem, escolha, memoria, estante, discos.
 // Valores são lidos dos inputs ocultos/visíveis em [data-campos], na ordem do DOM.
 abrirPainel(config){
  clearTimeout(this.timerPainel);this.cancelarMemoria();
  this.config=config;const i=this.interacao;
  i.modal=true;document.body.classList.add('modal-interacao');this.controles.pausar();
  this.painel.className=this.painel.className.split(' ').filter(c=>!c.startsWith('estilo-')).join(' ');
  if(config.estilo)this.painel.classList.add('estilo-'+config.estilo);
  this.painel.querySelector('[data-titulo]').textContent=config.titulo;
  this.painel.querySelector('[data-texto]').textContent=config.texto??'';
  this.painel.querySelector('.retorno').textContent=config.aviso??'';
  const confirmar=this.painel.querySelector('[data-confirmar]');confirmar.textContent=config.botao??'Confirmar';confirmar.disabled=!!config.bloqueado;confirmar.hidden=!config.campos?.length&&!!config.bloqueado;
  const campos=this.painel.querySelector('[data-campos]');campos.replaceChildren();
  for(const c of config.campos??[]){
   const rotulo=document.createElement('label');rotulo.textContent=c.rotulo??'';
   const construtor={ordem:'campoOrdem',escolha:'campoOrdem',memoria:'campoMemoria',estante:'campoEstante',discos:'campoDiscos'}[c.tipo];
   if(construtor){this[construtor](campos,rotulo,c,config);continue;}
   let entrada;
   if(c.tipo==='opcoes'){entrada=document.createElement('select');for(const o of c.opcoes){const op=document.createElement('option');op.value=o.toUpperCase();op.textContent=o;entrada.append(op);}}
   else{entrada=document.createElement('input');entrada.autocomplete='off';if(c.tamanho)entrada.maxLength=c.tamanho;if(c.numerico)entrada.inputMode='numeric';}
   entrada.disabled=!!config.bloqueado;rotulo.append(entrada);campos.append(rotulo);
  }
  this.painel.hidden=false;(campos.querySelector('input:not([type=hidden]):not(:disabled),select:not(:disabled)')??campos.querySelector('button:not(:disabled)')??this.painel.querySelector('.voltar-painel')).focus();
 }
 ocultos(campos,n){return Array.from({length:n},()=>{const el=document.createElement('input');el.type='hidden';el.value='';campos.append(el);return el;});}
 botao(texto,classe=''){const b=document.createElement('button');b.type='button';b.textContent=texto;if(classe)b.className=classe;return b;}
 // Montagem por peças: cada peça entra uma vez; símbolos acompanham os nomes.
 campoOrdem(campos,rotulo,c,config){
  const pecas=document.createElement('div');pecas.className='pecas-enigma';
  const ordem=document.createElement('div');ordem.className='ordem-enigma';ordem.setAttribute('aria-live','polite');
  const entradas=this.ocultos(campos,c.quantidade??1);const nomes=new Map();
  const atualizar=()=>{ordem.textContent=entradas.map((el,n)=>`${n+1}: ${nomes.get(el.value)??'—'}`).join(' · ');};
  for(const [n,o] of c.opcoes.entries()){
   const opcao=typeof o==='string'?{id:o.toUpperCase(),nome:o}:o;nomes.set(opcao.id,(opcao.glifo?opcao.glifo+' ':'')+opcao.nome);
   const b=this.botao('');b.innerHTML='';if(opcao.glifo){const s=document.createElement('span');s.className='icone-peca';s.setAttribute('aria-hidden','true');s.textContent=opcao.glifo;b.append(s);}b.append(opcao.nome);
   b.disabled=!!config.bloqueado;b.setAttribute('aria-label',opcao.nome);
   b.onclick=()=>{const vazio=entradas.find(el=>!el.value);if(!vazio)return;vazio.value=opcao.id;b.disabled=true;this.audio?.som('mecanismo');atualizar();};
   pecas.append(b);
  }
  const limpar=this.botao(c.tipo==='escolha'?'Escolher novamente':'Reorganizar');limpar.disabled=!!config.bloqueado;
  limpar.onclick=()=>{for(const el of entradas)el.value='';for(const b of pecas.children)b.disabled=false;atualizar();};
  campos.append(rotulo,pecas,ordem,limpar);atualizar();
 }
 // Memória musical e visual: reprodução automática bloqueia a entrada; cada toque registra, ilumina e soa.
 campoMemoria(campos,rotulo,c,config){
  const entradas=this.ocultos(campos,c.sequencia.length);const simbolos=c.simbolos;
  const grade=document.createElement('div');grade.className='simbolos-memoria';
  const seq=document.createElement('div');seq.className='sequencia-memoria';seq.setAttribute('aria-live','polite');seq.setAttribute('aria-label','Sequência registrada');
  const estado={reproduzindo:false};this.memoria=estado;const timers=estado.timers=[];
  const botoes=simbolos.map((s,n)=>{
   const b=this.botao('','simbolo-memoria');b.dataset.simbolo=s.id;b.setAttribute('aria-label',s.nome);
   const g=document.createElement('span');g.className='glifo';g.setAttribute('aria-hidden','true');g.textContent=s.glifo;b.append(g,s.nome);
   b.onclick=()=>{
    if(estado.reproduzindo||config.bloqueado)return;
    const vazio=entradas.find(el=>!el.value);if(!vazio){this.painel.querySelector('.retorno').textContent='A sequência já está completa. Confirme, apague o último símbolo ou limpe.';return;}
    vazio.value=s.id;acender(b,n,260);atualizar();this.painel.querySelector('.retorno').textContent='';
   };
   grade.append(b);return b;
  });
  const acender=(b,n,ms)=>{b.classList.add('aceso');this.audio?.nota(n,ms/1000+.15);config.aoAcender?.(n,ms);timers.push(setTimeout(()=>b.classList.remove('aceso'),ms));};
  const atualizar=()=>{seq.replaceChildren(...entradas.map((el,k)=>{const v=document.createElement('span');const s=simbolos.find(x=>x.id===el.value);v.className='vaga'+(s?'':' vazia');v.textContent=s?.glifo??String(k+1);v.title=s?.nome??'vazio';if(s)v.setAttribute('aria-label',s.nome);return v;}));};
  const reproduzir=this.botao('▶ Reproduzir lembrança'),apagar=this.botao('← Apagar último'),limpar=this.botao('Limpar sequência');
  const linha=document.createElement('div');linha.className='linha-controles';linha.append(reproduzir,apagar,limpar);
  const travar=v=>{estado.reproduzindo=v;for(const b of [...botoes,apagar,limpar,reproduzir])b.disabled=v||!!config.bloqueado;const conf=this.painel.querySelector('[data-confirmar]');conf.disabled=v||!!config.bloqueado;};
  reproduzir.onclick=()=>{
   if(estado.reproduzindo)return;travar(true);for(const el of entradas)el.value='';atualizar();
   this.painel.querySelector('.retorno').textContent='Observe e escute a lembrança…';
   c.sequencia.forEach((id,k)=>{const n=simbolos.findIndex(s=>s.id===id);timers.push(setTimeout(()=>acender(botoes[n],n,560),500+k*850));});
   timers.push(setTimeout(()=>{travar(false);this.painel.querySelector('.retorno').textContent='Agora reproduza a lembrança.';},500+c.sequencia.length*850+200));
  };
  apagar.onclick=()=>{const ult=[...entradas].reverse().find(el=>el.value);if(ult)ult.value='';atualizar();};
  limpar.onclick=()=>{for(const el of entradas)el.value='';atualizar();};
  if(config.bloqueado)travar(true);
  campos.append(rotulo,linha,grade,seq);atualizar();
 }
 cancelarMemoria(){if(this.memoria){for(const t of this.memoria.timers)clearTimeout(t);this.memoria=null;}}
 // Estante: clicar em dois volumes troca suas posições.
 campoEstante(campos,rotulo,c,config){
  const entradas=this.ocultos(campos,c.livros.length);const ordem=[...(c.inicial??c.livros.map(l=>l.id))];
  const estante=document.createElement('div');estante.className='estante-visual';estante.setAttribute('role','group');estante.setAttribute('aria-label','Volumes na estante, da esquerda para a direita');
  let escolhido=null;
  const desenhar=()=>{
   estante.replaceChildren();ordem.forEach((id,k)=>{
    entradas[k].value=id;const l=c.livros.find(v=>v.id===id);
    const b=this.botao('','lombada');b.style.background=l.cor;b.style.height=l.altura+'px';b.setAttribute('aria-label',`Posição ${k+1}: ${l.nome}`);
    if(escolhido===k)b.classList.add('escolhida');b.disabled=!!config.bloqueado;
    const m=document.createElement('span');m.className='marca';m.textContent=l.marca;m.setAttribute('aria-hidden','true');
    const t=document.createElement('span');t.className='titulo-lombada';t.textContent=l.nome.toUpperCase();
    b.append(m,t);
    b.onclick=()=>{if(escolhido===null){escolhido=k;this.audio?.som('papel');}else{[ordem[escolhido],ordem[k]]=[ordem[k],ordem[escolhido]];escolhido=null;this.audio?.som('livro-fechar');}desenhar();};
    estante.append(b);
   });
  };
  const dica=document.createElement('p');dica.className='nota';dica.textContent='Clique em um volume e depois em outro para trocá-los de lugar.';
  campos.append(rotulo,estante,dica);desenhar();
 }
 // Discos numerados (cofres e segredos de mala).
 campoDiscos(campos,rotulo,c,config){
  const area=document.createElement('div');area.className='discos';
  for(let k=0;k<c.quantidade;k++){
   const entrada=document.createElement('input');entrada.type='hidden';entrada.value='0';
   const d=document.createElement('div');d.className='disco';const saida=document.createElement('output');saida.textContent='0';saida.setAttribute('aria-label','Disco '+(k+1));
   const mudar=v=>{entrada.value=String((Number(entrada.value)+v+10)%10);saida.textContent=entrada.value;this.audio?.som('relogio');};
   const mais=this.botao('▲'),menos=this.botao('▼');mais.setAttribute('aria-label','Aumentar disco '+(k+1));menos.setAttribute('aria-label','Diminuir disco '+(k+1));
   mais.onclick=()=>mudar(1);menos.onclick=()=>mudar(-1);mais.disabled=menos.disabled=!!config.bloqueado;
   d.append(mais,saida,menos,entrada);area.append(d);
  }
  campos.append(rotulo,area);
 }
 fecharPainel(retomar=true){
  clearTimeout(this.timerPainel);this.cancelarMemoria();
  if(this.painel.hidden)return;
  const aoFechar=this.config?.aoFechar;
  this.painel.hidden=true;this.config=null;this.interacao.modal=false;document.body.classList.remove('modal-interacao');
  aoFechar?.();
  if(retomar)Promise.resolve(this.controles.iniciar()).catch(console.warn);
 }
 // Conclusão real da partida: congela o cronômetro e apresenta resultados e revelação provisória.
 validarConclusao(){
  const pendentes=this.enigmas.pendentes();
  if(!pendentes.length)return true;
  this.mostrarAviso(`Investigação incompleta. Existem ${pendentes.length} enigmas pendentes.`,pendentes.map(d=>d.titulo).join(' · '),12000);
  this.interacao.atualizarObjetivos();return false;
 }
 finalizar(){
  const i=this.interacao;if(i.finalizada)return false;
  if(!this.validarConclusao())return false;
  this.concluir('revelacao','As memórias da mansão voltam a tocar.');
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
  return true;
 }
}
