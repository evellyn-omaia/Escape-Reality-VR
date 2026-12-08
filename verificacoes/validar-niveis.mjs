// Valida porão, gerador, sótão, subterrâneo, progressão completa e conclusão real.
// Uso: servidor local na porta 5500 + Chromium com --remote-debugging-port=9222 já na página do jogo
// (sem ?modo=desenvolvimento, para valer as trancas da partida). Ex.: node verificacoes/validar-niveis.mjs
import fs from 'node:fs/promises';
import {abrirSessao} from './sessao-cdp.mjs';
const s=await abrirSessao();
try{
 const resultados=await s.avaliar(`(async()=>{
  const a=__qa;await a.pronto;a.renderizador.webgl.setAnimationLoop(null);
  const {Vector3}=await import('three');
  const {desafios,enigmasEscritorio}=await import('/scripts/sistemas/enigmas.js');
  const {desafiosMansao}=await import('/scripts/sistemas/desafios-mansao.js');
  const resultados=[],t=(nome,ok,detalhe='')=>resultados.push([nome,!!ok,detalhe]);
  const f=a.fisica,i=a.interacao,p=a.progressao,inv=i.inventario;
  const erros=[];addEventListener('error',e=>erros.push(e.message));
  const quadro=(n=1,dt=.05)=>{for(let k=0;k<n;k++){a.niveis.atualizar(a.camera.position,dt);a.iluminar(a.camera.position,performance.now());a.superior.atualizar(a.camera.position);}};
  // Caminhada pela física real: retorna a posição final e o nível alcançado.
  const pos=new Vector3();
  const colocar=(x,y,z)=>{pos.set(x,0,z);f.nivel=y;a.camera.position.set(x,y+1.7,z);quadro();};
  const andar=pontos=>{for(const [x,z] of pontos){for(let k=0;k<1200;k++){const dx=x-pos.x,dz=z-pos.z,d=Math.hypot(dx,dz);if(d<.03)break;const passo=Math.min(.05,d);f.mover(pos,dx/d*passo,dz/d*passo);a.camera.position.set(pos.x,f.nivel+1.7,pos.z);if(k%10===0)quadro();}}quadro(3);return {x:+pos.x.toFixed(2),z:+pos.z.toFixed(2),y:+f.nivel.toFixed(2)};};
  const perto=(r,x,z,tol=.15)=>Math.hypot(r.x-x,r.z-z)<tol;
  const objeto=nome=>{let o=null;a.cena.traverse(v=>{if(!o&&v.name===nome)o=v;});return o;};
  const acionarObjeto=nome=>{const o=objeto(nome);if(!o?.userData.acaoJogo)throw new Error('sem ação: '+nome);o.userData.acaoJogo.acionar();};
  const coletar=id=>{Object.assign(i,{itemAlvo:id,acaoAlvo:null,interruptorAlvo:null,avisoMansao:null,alvo:null,fotoAlvo:false});i.acionar();i.itemAlvo=null;return inv.possui(id);};
  const painel=document.querySelector('#painel-enigma');
  const responder=valores=>{const campos=[...painel.querySelectorAll('[data-campos] input,[data-campos] select')];campos.forEach((c,k)=>{c.value=valores[k];});painel.querySelector('form').requestSubmit();return painel.querySelector('.retorno').textContent;};
  const esperar=ms=>new Promise(r=>setTimeout(r,ms));
  const fecharPainel=()=>p.fecharPainel(false);

  // Mecanismos físicos (enigmas-mansao.js): respostas dadas pelos mesmos botões que o jogador usa.
  const nomeMecanismo=d=>d.objeto??(d.id==='reflexo'?'mala de couro do visitante':d.mecanismo);
  const antes={'jardim-memoria':()=>coletar('fotografia-jantar'),'registro-interditado':()=>{coletar('chave-interditado');const porta=i.mecanismos.find(m=>m.ambiente==='interditado');i.trancas.get('interditado')(porta);coletar('registros-interditado');}};
  const depois={'jardim-memoria':()=>coletar('carta-jardim'),'reflexo':()=>coletar('bilhetes')};
  const resolverMansao=capitulo=>{for(const d of desafiosMansao.filter(d=>d.capitulo===capitulo)){
   antes[d.id]?.();acionarObjeto(nomeMecanismo(d));t('mecanismo acessível: '+d.id,!painel.hidden);
   const botoes=()=>[...painel.querySelectorAll('[data-campos] button')];const c=d.campo;
   if(c.tipo==='memoria')for(const v of d.resposta)painel.querySelector(`.simbolo-memoria[data-simbolo="${v}"]`).onclick();
   else if(c.tipo==='discos'){const discos=[...painel.querySelectorAll('.disco')];d.resposta.forEach((v,k)=>{for(let n=0;n<Number(v);n++)discos[k].querySelector('button').onclick();});}
   else if(c.tipo==='estante'){for(let k=0;k<d.resposta.length;k++){const atual=[...painel.querySelectorAll('[data-campos] input[type=hidden]')].map(e=>e.value);if(atual[k]===d.resposta[k])continue;const j=atual.indexOf(d.resposta[k]);painel.querySelectorAll('.lombada')[k].onclick();painel.querySelectorAll('.lombada')[j].onclick();}}
   else for(const v of d.resposta){const b=botoes().find(b=>!b.disabled&&(b.getAttribute('aria-label')??'').toUpperCase().startsWith(v.slice(0,4)));if(!b)throw new Error('Peça ausente: '+d.id+' '+v);b.onclick();}
   painel.querySelector('form').requestSubmit();t('montagem correta: '+d.id,i.enigmas.resolvidos.has(d.id));fecharPainel();depois[d.id]?.();
  }};
  a.reiniciar();
  acionarObjeto('núcleo de memória');t('núcleo recusa partida incompleta',!i.finalizada&&!i.enigmas.resolvidos.has('revelacao')&&!a.cronometro.encerrado);
  t('função final recusa partida incompleta',p.finalizar()===false&&!i.finalizada);
  t('colisão da sala final impede entrada prematura',!f.livre(-31.5,.8,-6.4));
  const dev=a.acessos.desenvolvimento;a.acessos.desenvolvimento=true;
  acionarObjeto('núcleo de memória');t('desenvolvimento não registra vitória incompleta',!i.finalizada&&!i.enigmas.resolvidos.has('revelacao'));a.acessos.desenvolvimento=dev;
  // Escritório completo, pelas mesmas ações e formulário utilizados pelo jogador.
  Object.assign(i,{fotoAlvo:true,acaoAlvo:null,interruptorAlvo:null,avisoMansao:null,itemAlvo:null,alvo:null});i.acionar();
  t('quadro revela chave',i.chaveGaveta.visible);t('chave pequena coletada',coletar('chave-gaveta'));
  Object.assign(i,{fotoAlvo:false,itemAlvo:null,alvo:i.gavetas[3]});i.acionar();
  t('gaveta destrancada',i.gavetaLiberada);t('carta coletada',coletar('carta'));inv.inspecionar('carta');
  Object.assign(i,{itemAlvo:null,alvo:i.cofre});i.acionar();
  i.painel.querySelector('input').value='0900';i.painel.querySelector('form').requestSubmit();t('cofre inicial resolvido',i.cofreLiberado);
  i.painel.hidden=true;i.modal=false;document.body.classList.remove('modal-interacao');
  t('chave da saída coletada',coletar('chave-saida'));Object.assign(i,{itemAlvo:null,alvo:i.porta});i.acionar();
  t('escritório completo sem marcar objetivos artificialmente',enigmasEscritorio.every(id=>i.enigmas.resolvidos.has(id))&&i.enigmas.resolvidos.has('saida'));
  t('objetivo aponta capítulo 2',i.enigmas.atual()?.capitulo===2&&document.body.textContent.includes('Capítulo 2'),i.enigmas.atual()?.id);
  t('trancas novas fechadas',['porao','sotao','subterraneo','camara','final'].every(id=>!a.acessos.permite(id)));
  t('energia começa desligada',!a.energia.disponivel);
  resolverMansao(2);t('biblioteca libera jardim',a.acessos.permite('jardim'));

  // Porão: alçapão trancado impede a descida.
  colocar(16.6,0,7.6);let r=andar([[16.6,1.2]]);
  t('alçapão trancado bloqueia a escada',r.y===0&&r.z>6.2,JSON.stringify(r));
  acionarObjeto('alçapão do porão');t('alçapão sem chave continua trancado',!a.acessos.permite('porao'));
  t('chave do porão oculta antes do caixote',!objeto('chave do porão').visible);
  acionarObjeto('caixote de conservas');t('caixote revela a chave',objeto('chave do porão').visible);
  t('coleta da chave do porão',coletar('chave-porao'));
  acionarObjeto('alçapão do porão');t('chave libera o alçapão',a.acessos.permite('porao')&&i.enigmas.resolvidos.has('porao'));
  colocar(16.6,0,7.6);r=andar([[16.6,1.2]]);
  t('escada desce ao porão',Math.abs(r.y+3.4)<.01&&perto(r,16.6,1.2),JSON.stringify(r));
  t('iluminação do térreo apagada no porão',[...a.cena.children].filter(o=>o.isLight&&o.castShadow&&o.intensity>0&&o.position.y>0&&o.position.y<4).length===0);
  t('luzes dos níveis ativas no porão',a.niveis.luzes.luzes.some(l=>l.intensity>0));
  r=andar([[14.5,1],[14.5,-2.5]]);t('corredor → sala do gerador',perto(r,14.5,-2.5)&&r.y===-3.4,JSON.stringify(r));
  r=andar([[14.5,1],[21.5,1],[21.5,-1.8]]);t('corredor → oficina',perto(r,21.5,-1.8),JSON.stringify(r));
  r=andar([[21.5,1],[21.5,4.5]]);t('corredor → depósito',perto(r,21.5,4.5),JSON.stringify(r));
  r=andar([[21.5,1],[7.5,1],[7.5,3.5]]);t('corredor → arquivo antigo',perto(r,7.5,3.5),JSON.stringify(r));
  r=andar([[7.5,1],[7.5,-2]]);t('corredor → adega',perto(r,7.5,-2),JSON.stringify(r));
  r=andar([[7.5,1],[.5,1],[.5,-2]]);t('corredor → sala técnica',perto(r,.5,-2),JSON.stringify(r));
  r=andar([[.5,1],[-5,.8]]);t('corredor → acesso ao subterrâneo',perto(r,-5,.8),JSON.stringify(r));
  r=andar([[-12,.8]]);t('porta reforçada bloqueia o túnel',r.x>-9.1,JSON.stringify(r));
  r=andar([[-5,.8],[11,.8],[11,-3]]);t('parede do porão colide',r.z>-.75,JSON.stringify(r));

  // Gerador: ordem livre, sem soft-lock.
  acionarObjeto('painel do gerador');
  t('painel sem bobina fica bloqueado',!painel.hidden&&painel.querySelector('[data-confirmar]').disabled);
  const seta=painel.querySelector('.voltar-painel');t('seta fora da rolagem',seta?.getAttribute('aria-label')==='Voltar à investigação'&&!seta.closest('.conteudo-painel'));
  const iniciarOriginal=a.controles.iniciar;let retomadas=0;a.controles.iniciar=()=>{retomadas++;};
  seta.click();t('seta fecha sem bobina e retoma controles',painel.hidden&&!i.modal&&retomadas===1);
  acionarObjeto('painel do gerador');document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',bubbles:true}));
  t('Esc fecha sem bobina e retoma controles',painel.hidden&&!i.modal&&retomadas===2);a.controles.iniciar=iniciarOriginal;
  t('coleta da bobina',coletar('bobina'));t('coleta do caderno',coletar('caderno-zelador'));
  acionarObjeto('painel do gerador');t('coletar não instala automaticamente',painel.querySelector('[data-confirmar]').disabled);fecharPainel();
  inv.selecionado='bobina';acionarObjeto('compartimento da bobina');
  acionarObjeto('painel do gerador');let ret=responder(['OLHO','LUA','CHAVE','AMPULHETA']);
  t('sequência errada é recusada',!a.energia.disponivel&&/incorreta/.test(ret),ret);
  ret=responder(['LUA','CHAVE','OLHO','AMPULHETA']);
  t('sequência correta restaura a energia',a.energia.disponivel&&i.enigmas.resolvidos.has('gerador'),ret);
  t('corredor superior acende automaticamente',a.energia.acesa('corredor'));
  t('demais cômodos continuam apagados',!a.energia.acesa('principal')&&!a.energia.acesa('cozinha')&&!a.energia.acesa('hall'));
  t('interruptores habilitados',a.energia.alternar('cozinha').sucesso===true&&a.energia.acesa('cozinha'));a.energia.alternar('cozinha');
  t('aviso de energia restaurada',!document.querySelector('#aviso-narrativo').hidden&&/Energia/.test(document.querySelector('#aviso-narrativo').textContent));
  await esperar(1800);t('painel fecha após sucesso',painel.hidden);
  t('inspeção total independente',!a.energia.iluminacaoTotal);
  // Round-trip no motor real, usando adaptador em memória para preservar o save do usuário.
  colocar(11,-3.4,.8);const armazenamentoOriginal=a.persistencia.armazenamento,iniciadaOriginal=a.investigacaoIniciada;let salvo=null;
  a.persistencia.armazenamento={ler:()=>salvo,gravar:d=>salvo=JSON.stringify(d),excluir:()=>{salvo=null;}};
  a.investigacaoIniciada=true;a.cronometro.acumulado=137000;a.cronometro.inicio=null;
  i.enigmas.solicitar();const penalidadeSalva=i.enigmas.penalidade;
  t('salvamento grava após gerador',a.persistencia.salvar());
  a.reiniciar();t('continuar recupera o salvamento',await a.persistencia.continuar());
  t('recuperação preserva bobina, energia e enigma',inv.possui('bobina')&&a.energia.disponivel&&p.resolvido('gerador'));
  t('recuperação preserva tempo e penalidades',a.cronometro.segundos()===137&&i.enigmas.penalidade===penalidadeSalva);
  t('recuperação usa posição livre',f.livre(a.camera.position.x,a.camera.position.z,f.nivel)&&Math.abs(f.suporte(a.camera.position.x,a.camera.position.z)-f.nivel)<.1);
  clearTimeout(a.persistencia.timer);a.persistencia.armazenamento=armazenamentoOriginal;a.investigacaoIniciada=iniciadaOriginal;
  // Porta reforçada exige medalhão mesmo com energia.
  acionarObjeto('porta reforçada do subterrâneo');t('porta exige medalhão',!a.acessos.permite('subterraneo'));

  // Capítulo 4: diário e cofre do escritório particular.
  t('coleta do diário',coletar('diario'));
  resolverMansao(4);t('chave da costura abre o quarto interditado',a.acessos.permite('interditado')&&i.enigmas.resolvidos.has('interditado'));
  acionarObjeto('cofre de documentos confidenciais');ret=responder(['1023']);t('combinação errada recusada',!i.enigmas.resolvidos.has('cofre-particular'),ret);
  ret=responder(['2310']);t('cofre particular abre com 2310',i.enigmas.resolvidos.has('cofre-particular')&&objeto('chave do sótão').visible,ret);
  await esperar(1300);t('coleta da chave do sótão',coletar('chave-sotao'));

  // Sótão: escada bloqueada até abrir o alçapão.
  colocar(19.5,3.64,.9);r=andar([[24.1,.9]]);t('escada do sótão bloqueada antes do alçapão',r.y<4.2&&r.x<21.7,JSON.stringify(r));
  colocar(23,3.64,2.2);r=andar([[23,.9]]);t('não atravessa a parte alta da escada pelo corredor',r.z>1.3,JSON.stringify(r));
  acionarObjeto('alçapão do sótão');t('chave abre o alçapão',a.acessos.permite('sotao')&&i.enigmas.resolvidos.has('sotao'));
  colocar(19.5,3.64,.9);r=andar([[24.35,.9],[24.45,3]]);t('escada sobe ao sótão',Math.abs(r.y-7.1)<.01&&perto(r,24.45,3),JSON.stringify(r));
  quadro(5);t('nível do sótão visível',objeto('Nível · Sótão').visible);
  r=andar([[22,3],[22,1.0]]);t('guarda-corpo impede cair pelo vão',r.y===7.1&&r.z>1.5,JSON.stringify(r));
  colocar(24.45,7.1,3);r=andar([[18,3],[12.5,2.5],[8,2.5]]);t('sótão → arquivo familiar',perto(r,8,2.5)&&r.y===7.1,JSON.stringify(r));
  r=andar([[3,2.5],[0,5]]);t('arquivo → quarto de objetos esquecidos',perto(r,0,5)&&r.y===7.1,JSON.stringify(r));
  r=andar([[-5.5,5]]);t('painel entalhado fecha o compartimento',r.x>-3.8,JSON.stringify(r));
  for(const n of ['III','I'])acionarObjeto('retrato coberto '+n);
  const parcial=p.serializar();p.carregar(parcial);t('retratos parciais sobrevivem à restauração',p.serializar().sotao.retratos.length===2);
  for(const n of ['IV','II'])acionarObjeto('retrato coberto '+n);
  t('quatro retratos revelados',i.enigmas.resolvidos.has('retratos'));
  acionarObjeto('painel entalhado');ret=responder(['LETO']);t('palavra errada recusada',!i.enigmas.resolvidos.has('compartimento'),ret);
  ret=responder(['lete']);t('LETE abre o compartimento',i.enigmas.resolvidos.has('compartimento'),ret);
  await esperar(1300);quadro(60);
  r=andar([[-4.9,5]]);t('compartimento secreto acessível',r.x<-4.6&&r.y===7.1,JSON.stringify(r));
  t('coleta do medalhão',coletar('medalhao'));

  // Subterrâneo.
  colocar(-5,-3.4,.8);acionarObjeto('porta reforçada do subterrâneo');
  t('medalhão + energia liberam o subterrâneo',a.acessos.permite('subterraneo')&&i.enigmas.resolvidos.has('subterraneo'));
  quadro(60);r=andar([[-16,.8]]);t('túnel desce ao subterrâneo',Math.abs(r.y+6.4)<.01&&perto(r,-16,.8),JSON.stringify(r));
  quadro(3);t('porão oculto no subterrâneo profundo',!objeto('Nível · Porão').visible||a.camera.position.y>-3.6);
  r=andar([[-18.5,.8],[-18.5,-3]]);t('segurança → sala de controle',perto(r,-18.5,-3),JSON.stringify(r));
  r=andar([[-18.5,.8],[-25.5,.8],[-25.5,-3]]);t('segurança → arquivo de pesquisas',perto(r,-25.5,-3),JSON.stringify(r));
  r=andar([[-25.5,.8],[-18.5,.8],[-18.5,3.4]]);t('segurança → laboratório',perto(r,-18.5,3.4),JSON.stringify(r));
  r=andar([[-18.5,.8],[-25.5,.8],[-25.5,4.5]]);t('porta da câmara trancada',r.z<2.2,JSON.stringify(r));
  r=andar([[-25.5,.8],[-31,.8]]);t('porta da sala final trancada',r.x>-28.9,JSON.stringify(r));
  t('coleta do relatório',coletar('relatorio'));
  acionarObjeto('terminal da sala de controle');ret=responder(['LETE']);t('terminal recusa nome errado',!a.acessos.permite('camara'),ret);
  ret=responder(['Mnemosine']);t('terminal libera a câmara',a.acessos.permite('camara')&&i.enigmas.resolvidos.has('terminal'),ret);
  await esperar(1300);quadro(60);
  t('coleta da ficha de protocolo',coletar('protocolo'));
  r=andar([[-25.5,.8],[-25.5,5]]);t('câmara acessível',perto(r,-25.5,5),JSON.stringify(r));
  acionarObjeto('console da câmara');ret=responder(['9','3','7']);t('ordem invertida recusada',!a.acessos.permite('final'),ret);
  ret=responder(['7','3','9']);t('protocolo estabiliza a câmara',a.acessos.permite('final')&&i.enigmas.resolvidos.has('camara'),ret);
  await esperar(1600);quadro(60);
  r=andar([[-25.5,.8],[-31.5,.8]]);t('sala final acessível',perto(r,-31.5,.8),JSON.stringify(r));

  // Conclusão real.
  const segundosAntes=a.cronometro.segundos(performance.now());
  acionarObjeto('núcleo de memória');t('núcleo pede o enigma final combinado',!painel.hidden);responder(['2310','JARDIM','LETE']);await esperar(1400);
  const v=document.querySelector('#painel-vitoria');
  t('conclusão exibida',i.finalizada&&!v.hidden&&/CONCLUÍDA/.test(v.textContent));
  t('todos os enigmas concluídos',p.resultadoFinal?.feitos===desafios.length,(p.resultadoFinal?.feitos??0)+'/'+desafios.length+'; pendentes: '+i.enigmas.pendentes().map(d=>d.id).join(', '));
  t('resultado mostra tempo e penalidades',/Tempo final/.test(v.textContent)&&/Penalidade/.test(v.textContent));
  t('opções nova investigação e menu',!!v.querySelector('[data-repetir]')&&!!v.querySelector('[data-menu]'));
  await esperar(1200);t('cronômetro congelado',!!p.resultadoFinal&&a.cronometro.segundos(performance.now())===p.resultadoFinal.tempo&&p.resultadoFinal.tempo>=segundosAntes);
  t('sem nova conclusão duplicada',(acionarObjeto('núcleo de memória'),i.finalizada));

  // Reinício completo.
  a.reiniciar();quadro(3);
  t('reinício restaura trancas',['porao','sotao','subterraneo','camara','final'].every(id=>!a.acessos.permite(id)));
  t('reinício desliga a energia',!a.energia.disponivel&&!a.energia.acesa('corredor'));
  t('reinício oculta chaves escondidas',!objeto('chave do porão').visible&&!objeto('chave do sótão').visible);
  t('reinício recobre retratos',objeto('retrato coberto I').children.some(o=>o.name==='lençol sobre o retrato'&&o.visible));
  t('reinício limpa enigmas e vitória',i.enigmas.resolvidos.size===0&&document.querySelector('#painel-vitoria').hidden&&!i.finalizada);
  t('sem erros de página',erros.length===0,erros.join(' | '));
  a.renderizador.webgl.setAnimationLoop(tempo=>a.quadro(tempo));
  return resultados;
 })()`);
 const falhas=resultados.filter(([,ok])=>!ok);
 for(const [nome,ok,detalhe] of resultados)console.log((ok?'ok   ':'FALHA')+' '+nome+(detalhe&&!ok?' · '+detalhe:''));
 console.log(`\n${resultados.length-falhas.length}/${resultados.length} verificações de níveis aprovadas.`);
 await fs.writeFile('capturas/desempenho/validacao-niveis.json',JSON.stringify({data:new Date().toISOString(),verificacoes:resultados.length,falhas:falhas.length,resultados},null,1));
 if(falhas.length)process.exitCode=1;
}finally{s.fechar();}
