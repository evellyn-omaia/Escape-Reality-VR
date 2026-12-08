import {MotorJogo} from './motor/motor-jogo.js';
import {RealidadeVirtual} from './vr/realidade-virtual.js';
import {formatarTempo} from './sistemas/cronometro.js';
import {desafios} from './sistemas/enigmas.js';
export const VERSAO_JOGO='20261208-refinamento';
const obter=id=>document.getElementById(id),menu=obter('menu'),hud=obter('hud'),iniciar=obter('iniciar'),mensagem=obter('mensagem');
obter('versao-jogo').textContent='Versão local '+VERSAO_JOGO+'. Se esta versão não aparecer, recarregue com Ctrl+Shift+R.';
const motor=new MotorJogo(obter('cenario'),ativo=>{
 menu.hidden=ativo;hud.hidden=!ativo;
 if(!ativo&&motor?.investigacaoIniciada)motor.persistencia.salvar();
 if(!ativo)selecionarAba(abaAtual,false);
 atualizarMenu();
});
const vr=new RealidadeVirtual(motor);

// Abas: mouse, setas do teclado, Home/End. Apenas uma categoria fica visível.
const abas=[...document.querySelectorAll('.menu-abas [role=tab]')];let abaAtual=abas[0];
function selecionarAba(aba,focar=true){
 abaAtual=aba;
 for(const a of abas){const ativa=a===aba;a.setAttribute('aria-selected',ativa);a.tabIndex=ativa?0:-1;obter(a.getAttribute('aria-controls')).hidden=!ativa;}
 document.querySelector('.menu-conteudo').scrollTop=0;if(focar)aba.focus();
 if(aba.id==='aba-btn-salvamento')atualizarInfoProgresso();
}
for(const aba of abas){
 aba.addEventListener('click',()=>selecionarAba(aba));
 aba.addEventListener('keydown',e=>{
  const visiveis=abas.filter(a=>!a.hidden),i=visiveis.indexOf(aba);
  const destino={ArrowDown:visiveis[i+1],ArrowRight:visiveis[i+1],ArrowUp:visiveis[i-1],ArrowLeft:visiveis[i-1],Home:visiveis[0],End:visiveis.at(-1)}[e.key];
  if(destino){e.preventDefault();selecionarAba(destino);}
 });
}
// Confirmação dentro do menu (sem diálogos bloqueantes do navegador).
const caixaConfirmacao=obter('confirmacao-menu');
function confirmar(texto){
 return new Promise(resolver=>{
  selecionarAba(abas[0],false);caixaConfirmacao.hidden=false;caixaConfirmacao.querySelector('[data-texto]').textContent=texto;
  const fim=valor=>{caixaConfirmacao.hidden=true;resolver(valor);};
  caixaConfirmacao.querySelector('[data-sim]').onclick=()=>fim(true);caixaConfirmacao.querySelector('[data-nao]').onclick=()=>fim(false);
  caixaConfirmacao.querySelector('[data-nao]').focus();
 });
}
function atualizarInfoProgresso(){
 const caixa=obter('info-progresso'),dados=motor.persistencia.ler?.();
 if(!dados){caixa.textContent='Nenhuma investigação salva neste navegador.';return;}
 const feitos=dados.resolvidos.length,atual=desafios.find(d=>!dados.resolvidos.includes(d.id));
 caixa.innerHTML='';
 for(const [rotulo,valor] of [['Salvo em',new Date(dados.data).toLocaleString('pt-BR')],['Capítulo',dados.capitulo],['Objetivos',feitos+'/'+desafios.length],['Objetivo atual',atual?.titulo??'Concluída'],['Tempo',formatarTempo(dados.tempo)+' · penalidade +'+dados.penalidade+' s'],['Itens',dados.inventario.length]]){
  const linha=document.createElement('div');const s=document.createElement('strong');s.textContent=rotulo+': ';linha.append(s,String(valor));caixa.append(linha);
 }
}
function atualizarMenu(){
 const continuar=motor.investigacaoIniciada||motor.persistencia.disponivel;
 iniciar.textContent='Continuar investigação';iniciar.hidden=!continuar;
 obter('nova-investigacao').hidden=!!motor.investigacaoIniciada;
 obter('reiniciar').hidden=!motor.investigacaoIniciada;obter('voltar').hidden=!motor.investigacaoIniciada;
 obter('excluir-progresso').hidden=!motor.persistencia.disponivel;
 if(abaAtual.id==='aba-btn-salvamento')atualizarInfoProgresso();
}
async function entrar(){
 try{
  await motor.pronto;
  if(!motor.investigacaoIniciada&&motor.persistencia.disponivel){
   if(!await motor.persistencia.continuar()){mensagem.textContent='O progresso salvo é incompatível com esta versão. Inicie uma nova investigação.';return;}
   sincronizarConfiguracoes();
  }
  motor.investigacaoIniciada=true;await motor.iniciar();
 }catch(erro){mensagem.textContent='Clique em Continuar para capturar o mouse. '+erro.message;}
 atualizarMenu();
}
async function nova(){
 if((motor.persistencia.disponivel||motor.investigacaoIniciada)&&!await confirmar('Iniciar uma nova investigação e substituir o progresso atual?'))return;
 motor.persistencia.excluir();motor.reiniciar();motor.investigacaoIniciada=true;entrar();
}
function sincronizarConfiguracoes(){
 const valores={qualidade:motor.renderizador.nivel,exposicao:motor.renderizador.webgl.toneMappingExposure,sensibilidade:motor.controles.sensibilidade,
  'volume-geral':motor.audio.volumeGeral,'volume-musica':motor.audio.volumeMusica,'volume-efeitos':motor.audio.volumeEfeitos,'volume-ambiente':motor.audio.volumeAmbiente,
  'intensidade-atmosfera':motor.atmosfera?.intensidade??2};
 for(const [id,valor] of Object.entries(valores))obter(id).value=valor;
 obter('adaptacao').checked=motor.renderizador.adaptacao;obter('resolucao-dinamica').checked=motor.renderizador.resolucaoDinamica!==false;obter('reflexos').checked=motor.renderizador.reflexosAtivos!==false;
}
motor.persistencia.aoAlterar=atualizarMenu;
iniciar.addEventListener('click',entrar);obter('nova-investigacao').onclick=nova;obter('reiniciar').onclick=nova;
obter('voltar').onclick=()=>{
 motor.persistencia.salvar();motor.controles.pausar();menu.hidden=false;hud.hidden=true;mensagem.textContent='Investigação pausada. Seu progresso permanece salvo.';
};
obter('excluir-progresso').onclick=async()=>{
 if(!await confirmar('Excluir o progresso salvo neste navegador? Esta ação não pode ser desfeita.'))return;
 if(!motor.persistencia.excluir()){mensagem.textContent='Não foi possível excluir o progresso.';return;}
 motor.reiniciar();motor.investigacaoIniciada=false;atualizarMenu();atualizarInfoProgresso();mensagem.textContent='Progresso excluído.';
};
const agendar=()=>{motor.persistencia.agendar();motor.solicitarQuadroMenu?.();};
obter('sensibilidade').oninput=e=>{motor.controles.sensibilidade=Number(e.target.value);agendar();};
obter('exposicao').oninput=e=>{motor.renderizador.webgl.toneMappingExposure=Number(e.target.value);agendar();};
for(const [id,campo] of [['volume-geral','volumeGeral'],['volume-ambiente','volumeAmbiente'],['volume-musica','volumeMusica'],['volume-efeitos','volumeEfeitos']])obter(id).oninput=e=>{motor.audio[campo]=Number(e.target.value);agendar();};
obter('intensidade-atmosfera').onchange=e=>{if(motor.atmosfera)motor.atmosfera.intensidade=Number(e.target.value);agendar();};
obter('qualidade').onchange=async e=>{
 const seletor=e.target;seletor.disabled=true;iniciar.disabled=true;
 try{await motor.alterarQualidade(seletor.value);agendar();mensagem.textContent='Qualidade preparada.';}
 catch(erro){mensagem.textContent='Falha ao preparar qualidade: '+erro.message;seletor.value=motor.renderizador.nivel;}
 finally{seletor.disabled=false;iniciar.disabled=false;}
};
obter('adaptacao').onchange=e=>{motor.renderizador.adaptacao=e.target.checked;motor.renderizador.dinamica.reiniciar();agendar();};
obter('resolucao-dinamica').onchange=e=>{motor.renderizador.definirResolucaoDinamica(e.target.checked);agendar();};
obter('reflexos').onchange=e=>{motor.renderizador.definirReflexos(e.target.checked);agendar();};
obter('tela-cheia').onchange=async e=>{
 try{if(e.target.checked)await document.documentElement.requestFullscreen({navigationUI:'hide'});else if(document.fullscreenElement)await document.exitFullscreen();}
 catch(erro){e.target.checked=false;mensagem.textContent='Tela cheia indisponível: '+erro.message;}
};
document.addEventListener('fullscreenchange',()=>{obter('tela-cheia').checked=!!document.fullscreenElement;if(!document.fullscreenElement)navigator.keyboard?.unlock?.();});
document.addEventListener('pointerlockerror',()=>{if(!vr.ativo)mensagem.textContent='O navegador bloqueou o mouse. Clique em Continuar para tentar novamente.';});
iniciar.disabled=true;obter('nova-investigacao').disabled=true;obter('qualidade').disabled=true;mensagem.textContent='Preparando texturas, modelos e iluminação…';
motor.pronto.then(()=>{
 iniciar.disabled=false;obter('nova-investigacao').disabled=false;obter('qualidade').disabled=false;atualizarMenu();
 mensagem.textContent=motor.persistencia.disponivel?'Há uma investigação salva neste navegador.':'Uma mansão. Muitos segredos. Uma saída.';
 vr.detectar();
}).catch(()=>{});
obter('entrar-vr').onclick=async()=>{
 try{
  const xr=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']});
  try{if(!motor.investigacaoIniciada&&motor.persistencia.disponivel)await motor.persistencia.continuar();motor.investigacaoIniciada=true;await vr.entrar(xr);}
  catch(erro){await xr.end();throw erro;}
 }catch(erro){obter('estado-vr').textContent='Não foi possível entrar em VR: '+erro.message;}
};
