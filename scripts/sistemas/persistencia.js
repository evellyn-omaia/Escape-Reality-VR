import {desafios} from './enigmas.js';

export const CHAVE_PROGRESSO='escape-reality-vr:investigacao:v2';
export const VERSAO_SAVE=2;
const finito=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
// Adaptador substituível por armazenamento remoto; o jogo não depende de rede.
export class ArmazenamentoLocal {
 ler(){return localStorage.getItem(CHAVE_PROGRESSO);}
 gravar(dados){localStorage.setItem(CHAVE_PROGRESSO,JSON.stringify(dados));}
 excluir(){localStorage.removeItem(CHAVE_PROGRESSO);}
}
export function validarProgresso(dados){
 if(!dados||dados.versao!==VERSAO_SAVE||!Array.isArray(dados.resolvidos)||!Array.isArray(dados.inventario)||!dados.energia||!dados.estado)return null;
 const ids=new Set(desafios.map(d=>d.id));
 if(dados.resolvidos.some(id=>!ids.has(id))||!finito(dados.tempo,0,1e8)||!finito(dados.penalidade,0,1e8)||!finito(dados.pistas,0,desafios.length*3))return null;
 if(!Array.isArray(dados.niveis)||dados.niveis.some(v=>!Array.isArray(v)||!ids.has(v[0])||!Number.isInteger(v[1])||!finito(v[1],0,3)))return null;
 if(!Array.isArray(dados.mecanismos)||dados.mecanismos.some(v=>!v||!finito(v.valor,0,1)||!finito(v.alvo,0,1)))return null;
 if(!Array.isArray(dados.acessos)||!dados.configuracoes||typeof dados.estado!=='object')return null;
 if(typeof dados.configuracoes!=='object'||Array.isArray(dados.configuracoes)||![dados.tempo,dados.pistas,dados.penalidade].every(Number.isInteger))return null;
 if(dados.inventario.some(id=>typeof id!=='string')||dados.acessos.some(id=>typeof id!=='string'))return null;
 if(typeof dados.energia!=='object'||Array.isArray(dados.energia)||typeof dados.energia.interruptores!=='object'||!dados.energia.interruptores)return null;
 if(Array.isArray(dados.estado)||dados.estado.sotao?.retratos!==undefined&&!Array.isArray(dados.estado.sotao.retratos))return null;
 if(dados.estado.sotao?.retratos?.some(n=>!Number.isInteger(n)||n<0||n>3))return null;
 // Vitória é reapresentada somente depois de uma nova validação no núcleo.
 return {...dados,resolvidos:[...new Set(dados.resolvidos.filter(id=>id!=='revelacao'))]};
}
export class Persistencia {
 constructor(motor,armazenamento=new ArmazenamentoLocal()){
  this.motor=motor;this.armazenamento=armazenamento;this.carregando=false;
  const observar=(obj,metodos)=>{for(const nome of metodos){const original=obj[nome];obj[nome]=(...args)=>{const r=original.apply(obj,args);this.agendar();return r;};}};
  observar(motor.interacao.enigmas,['concluir','solicitar']);observar(motor.interacao.inventario,['coletar','usar']);
  observar(motor.acessos,['liberar']);observar(motor.energia,['alternar','restaurar']);
  observar(motor.progressao,['fecharPainel']);
  observar(motor.lanterna,['alternar']);motor.progressao.aoSalvar=()=>this.agendar();
  for(const m of motor.interacao.mecanismos)observar(m,['alternar']);
  this.intervalo=setInterval(()=>this.salvar(),30000);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.salvar();});
  window.addEventListener('pagehide',()=>this.salvar());
 }
 ler(){try{const texto=this.armazenamento.ler();return texto?validarProgresso(JSON.parse(texto)):null;}catch{return null;}}
 get disponivel(){return !!this.ler();}
 agendar(){if(this.carregando)return;clearTimeout(this.timer);this.timer=setTimeout(()=>this.salvar(),250);}
 salvar(){
  const a=this.motor,i=a.interacao;
  if(this.carregando||!a.carregado||a.acessos.desenvolvimento||!a.investigacaoIniciada)return false;
  const dados={versao:VERSAO_SAVE,data:new Date().toISOString(),capitulo:i.enigmas.atual()?.capitulo??1,
   posicao:{x:a.camera.position.x,z:a.camera.position.z,y:a.fisica.nivel,rotacao:a.camera.rotation.y},
   inventario:[...i.inventario.coletados],selecionado:i.inventario.selecionado,resolvidos:[...i.enigmas.resolvidos],
   acessos:[...a.acessos.estados].filter(([,v])=>v.liberado).map(([id])=>id),energia:a.energia.serializar(),
   mecanismos:i.mecanismos.map(m=>({valor:m.valor,alvo:m.alvo})),estado:a.progressao.serializar(),
   tempo:a.cronometro.segundos(),pistas:i.enigmas.quantidade,penalidade:i.enigmas.penalidade,niveis:[...i.enigmas.niveis],
   configuracoes:{qualidade:a.vr&&(a.vr.ativo||a.vr.restaurandoQualidade)?a.vr.qualidadeAnterior:a.renderizador.nivel,adaptacao:a.renderizador.adaptacao,exposicao:a.renderizador.webgl.toneMappingExposure,
    sensibilidade:a.controles.sensibilidade,atmosfera:a.atmosfera?.intensidade??2,resolucaoDinamica:a.renderizador.resolucaoDinamica!==false,reflexos:a.renderizador.reflexosAtivos!==false,geral:a.audio.volumeGeral,musica:a.audio.volumeMusica,efeitos:a.audio.volumeEfeitos,ambiente:a.audio.volumeAmbiente},lanterna:a.lanterna.luz.visible};
  try{this.armazenamento.gravar(dados);this.aoAlterar?.();return true;}catch{this.erro='Não foi possível salvar neste navegador.';return false;}
 }
 async continuar(){
  const d=this.ler(),a=this.motor,i=a.interacao;if(!d)return false;
  if(d.inventario.some(id=>!i.inventario.itens.has(id))||d.mecanismos.length!==i.mecanismos.length)return false;
  this.carregando=true;
  try{
   a.reiniciar();a.investigacaoIniciada=true;
   i.enigmas.resolvidos=new Set(d.resolvidos);i.enigmas.niveis=new Map(d.niveis);i.enigmas.quantidade=d.pistas;i.enigmas.penalidade=d.penalidade;
   const inv=i.inventario;inv.coletados=new Set(d.inventario);inv.selecionado=inv.possui(d.selecionado)&&!inv.itens.get(d.selecionado)?.documento?d.selecionado:null;
   for(const [id,item] of inv.itens)item.objeto.visible=!inv.possui(id);inv.atualizarStatus();
   for(const id of d.acessos)if(a.acessos.estados.has(id)&&id!=='final')a.acessos.liberar(id);
   a.energia.carregar(d.energia);i.gavetaLiberada=i.enigmas.resolvidos.has('gaveta');i.cofreLiberado=i.enigmas.resolvidos.has('cofre');
   i.portaLiberada=i.enigmas.resolvidos.has('saida');i.foto.position.copy(i.fotoBase);if(i.enigmas.resolvidos.has('quadro'))i.foto.position.x-=.4;
   i.chaveGaveta.visible=i.enigmas.resolvidos.has('quadro')&&!inv.possui('chave-gaveta');i.chaveSaida.visible=i.cofreLiberado&&!inv.possui('chave-saida');
   i.mecanismos.forEach((m,n)=>{const e=d.mecanismos[n];if(e){m.valor=e.valor;m.alvo=e.alvo;m.aplicar();}});
   a.progressao.carregar(d.estado);a.cronometro.acumulado=d.tempo*1000;a.cronometro.inicio=null;a.cronometro.encerrado=false;
   a.lanterna.luz.visible=d.lanterna===true;
   const c=d.configuracoes;
   if(['automatica','baixa','media','alta','ultra'].includes(c.qualidade)&&c.qualidade!==a.renderizador.nivel)await a.alterarQualidade(c.qualidade);
   a.renderizador.adaptacao=c.adaptacao!==false;
   if(a.atmosfera&&[0,1,2,3].includes(c.atmosfera))a.atmosfera.intensidade=c.atmosfera;
   if(c.resolucaoDinamica===false)a.renderizador.definirResolucaoDinamica?.(false);if(c.reflexos===false)a.renderizador.definirReflexos?.(false);
   if(finito(c.exposicao,.6,2))a.renderizador.webgl.toneMappingExposure=c.exposicao;
   if(finito(c.sensibilidade,.5,2))a.controles.sensibilidade=c.sensibilidade;
   for(const [chave,campo] of [['geral','volumeGeral'],['musica','volumeMusica'],['efeitos','volumeEfeitos'],['ambiente','volumeAmbiente']])if(finito(c[chave],0,1))a.audio[campo]=c[chave];
   // Atualiza colisores das folhas antes de validar a posição restaurada.
   for(const m of i.mecanismos)m.atualizar(0,a.camera.position,a.fisica);
   a.niveis.atualizar(a.camera.position,1);
   const segura=p=>p&&finito(p.x,-40,30)&&finito(p.z,-12,25)&&finito(p.y,-7,8)&&Math.abs(a.fisica.suporte(p.x,p.z,p.y)-p.y)<.1&&a.fisica.livre(p.x,p.z,p.y);
   const candidatas=[d.posicao,{x:0,y:0,z:1.5}];const pos=candidatas.find(segura)??{x:0,y:0,z:1.5};
   a.fisica.nivel=pos.y;a.camera.position.set(pos.x,pos.y+1.7,pos.z);a.camera.rotation.set(0,finito(pos.rotacao,-1e6,1e6)?pos.rotacao:0,0,'YXZ');
   i.atualizarObjetivos();return true;
  }finally{this.carregando=false;}
 }
 excluir(){clearTimeout(this.timer);try{this.armazenamento.excluir();this.aoAlterar?.();return true;}catch{return false;}}
}
