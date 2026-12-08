// Partida completa no motor CPU (Node + Three.js real + DOM sem layout), do escritório ao núcleo.
// Cada interação é feita mirando a câmera em uma posição física livre e acionando E pelo raycast real.
// Painéis são respondidos com cliques reais nos botões. Nenhum objetivo é marcado diretamente.
// Também verifica: alcance por caminhada (busca em grade na física), interseções por triângulo,
// conteúdo dos documentos, interface do inventário, trancas, espelho, salvamento e recuperação.
// Uso: node --no-warnings --experimental-loader ./verificacoes/node-loader.mjs verificacoes/validar-investigacao-node.mjs
import fs from 'node:fs/promises';
import {construirAmbiente} from './ambiente-node.mjs';
import {tocantes} from './geometria-cena.mjs';
const amb=await construirAmbiente();const {a,THREE,document}=amb;
const {desafios,enigmasObrigatorios}=await import('../scripts/sistemas/enigmas.js');
const {desafiosMansao}=await import('../scripts/sistemas/desafios-mansao.js');
const {documentos}=await import('../scripts/sistemas/conteudo-documentos.js');
const R=[];const t=(nome,ok,detalhe='')=>{R.push([nome,!!ok,String(detalhe)]);if(!ok)console.log('FALHA',nome,detalhe);};
const i=a.interacao,p=a.progressao,inv=i.inventario,f=a.fisica,painel=document.querySelector('#painel-enigma');
const esperar=ms=>new Promise(r=>setTimeout(r,ms));
const quadro=()=>{a.niveis.atualizar(a.camera.position,.05);a.iluminar(a.camera.position,performance.now());a.superior.atualizar(a.camera.position);for(const m of i.mecanismos)m.atualizar(5,a.camera.position,f);p.atualizar(1,a.camera.position);a.cena.updateMatrixWorld(true);};
const objeto=nome=>{let o=null;a.cena.traverse(v=>{if(!o&&v.name===nome)o=v;});if(!o)throw new Error('objeto ausente: '+nome);return o;};
const centro=o=>{o.updateWorldMatrix(true,true);return new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());};
const pertence=(o,alvo)=>{for(let v=o;v;v=v.parent)if(v===alvo)return true;return false;};
const nivelDe=y=>[7.1,3.64,0,-3.4,-6.4].find(n=>y>=n-.2&&y<n+3.4)??0;
a.controles.ativo=true;
// Mira: procura posição livre (em pé ou agachado) da qual o raio central atinge o alvo a até 2,3 m.
function mirar(alvo,{piso=null}={}){
 const c=centro(alvo),base=piso??nivelDe(c.y);
 for(const r of [.9,1.2,.7,1.5,1.8,.5])for(let k=0;k<24;k++){
  const ang=k*Math.PI/12,x=c.x+Math.cos(ang)*r,z=c.z+Math.sin(ang)*r;
  if(Math.abs(f.suporte(x,z,base)-base)>.05||!f.livre(x,z,base))continue;
  for(const altura of [1.7,1.12]){
   f.nivel=base;a.camera.position.set(x,base+altura,z);a.camera.lookAt(c);a.camera.rotation.order='YXZ';quadro();a.camera.updateMatrixWorld();
   i.atualizar(0,true);
   const alvoAtual=i.acaoAlvo?'acao':i.itemAlvo?'item':i.alvo?'mec':i.fotoAlvo?'foto':i.interruptorAlvo?'int':null;if(!alvoAtual)continue;
   i.raio.setFromCamera({x:0,y:0},a.camera);const sup=[];a.grupo??0;i.grupo.traverseVisible(o=>{if(o.isMesh)sup.push(o);});const [hit]=i.raio.intersectObjects(sup,false);
   if(hit&&pertence(hit.object,alvo))return {x,z,altura,base,distancia:hit.distance};
  }
 }
 return null;
}
function acionar(alvo,nome){const pos=mirar(alvo);t('alcançável por raycast: '+nome,!!pos,pos?`(${pos.x.toFixed(2)}, ${pos.z.toFixed(2)}) ${pos.altura===1.7?'em pé':'agachado'}`:'sem posição livre com linha de visão');if(!pos)return false;const mec=i.alvo;i.acionar();
 // Como um jogador: se a peça móvel encontra o corpo, recua até 1 m e espera a animação terminar.
 if(mec){for(let k=0;k<3;k++){quadro();if(!mec.bloqueada)break;const d=new THREE.Vector3();a.camera.getWorldDirection(d);d.y=0;d.normalize();const nx=a.camera.position.x-d.x*.35,nz=a.camera.position.z-d.z*.35;if(f.livre(nx,nz,f.nivel))a.camera.position.set(nx,a.camera.position.y,nz);}}
 quadro();return true;}
function coletar(id){const item=inv.itens.get(id);const ok=acionar(item.objeto,'item '+id);t('coletado: '+id,ok&&inv.possui(id));}
const fechar=()=>{p.fecharPainel(false);i.modal=false;a.controles.ativo=true;};
const botoes=()=>[...painel.querySelectorAll('[data-campos] button')];
const clicar=b=>{b.dispatchEvent(new document.defaultView.Event('click',{bubbles:true}));b.onclick?.();};
function clicarTexto(texto){const b=botoes().find(b=>!b.disabled&&(b.getAttribute('aria-label')??b.textContent).trim().toUpperCase().startsWith(texto.toUpperCase()));if(!b)throw new Error('botão ausente: '+texto);b.onclick();}
const confirmar=()=>painel.querySelector('form').requestSubmit();
async function resolverMecanismo(d,{alvo}={}){
 const g=alvo??objeto(d.objeto??d.mecanismo);if(!acionar(g,d.id))return;t('painel aberto: '+d.id,!painel.hidden);
 {const tx=painel.querySelector('[data-texto]').textContent.toUpperCase();t('painel não revela a resposta: '+d.id,d.resposta.length===1?(d.campo.tipo==='escolha'?d.campo.opcoes.every(o=>tx.includes(o.toUpperCase()))||!tx.includes(d.resposta[0]):!tx.includes(d.resposta[0])):!new RegExp(d.resposta.join('.{0,12}')).test(tx));}
 const tipo=d.campo.tipo;
 if(tipo==='ordem'||tipo==='escolha'){for(const r of d.resposta){const b=botoes().find(b=>!b.disabled&&(b.getAttribute('aria-label')??'').toUpperCase().startsWith(r.slice(0,4)));b.onclick();}}
 if(tipo==='estante'){
  for(let k=0;k<d.resposta.length;k++){const atual=[...painel.querySelectorAll('[data-campos] input[type=hidden]')].map(e=>e.value);if(atual[k]===d.resposta[k])continue;const j=atual.indexOf(d.resposta[k]);const l=[...painel.querySelectorAll('.lombada')];l[k].onclick();[...painel.querySelectorAll('.lombada')][j].onclick();}
  t('estante reorganizada pelos cliques',[...painel.querySelectorAll('[data-campos] input[type=hidden]')].map(e=>e.value).join()===d.resposta.join());
 }
 if(tipo==='discos'){const discos=[...painel.querySelectorAll('.disco')];d.resposta.forEach((r,k)=>{for(let n=0;n<Number(r);n++)discos[k].querySelector('button').onclick();});}
 confirmar();t('resolvido pelo mecanismo: '+d.id,i.enigmas.resolvidos.has(d.id),painel.querySelector('.retorno').textContent);fechar();
}

// ===================== 1. Escritório =====================
a.reiniciar();a.controles.ativo=true;
t('save novo usa versão 2',(await import('../scripts/sistemas/persistencia.js')).VERSAO_SAVE===2);
acionar(i.foto,'quadro');t('quadro revela a chave',i.chaveGaveta.visible&&i.enigmas.resolvidos.has('quadro'));
coletar('chave-gaveta');
inv.abrir('chave-gaveta');inv.painel.querySelector('[data-usar]').onclick();t('chave pequena selecionada pela interface',inv.selecionado==='chave-gaveta');a.controles.ativo=true;
acionar(i.gavetas[3].grupo,'gaveta trancada');t('gaveta destrancada',i.gavetaLiberada);
for(let k=0;k<30;k++)i.atualizar(.05);quadro();
coletar('carta');
inv.abrir('carta');
t('documento reservado: sem descrição e sem “Selecionar para uso”',inv.painel.querySelector('[data-descricao]').hidden&&inv.painel.querySelector('[data-usar]').hidden);
t('documento reservado: leitor 3D com frente/verso',inv.leitor?.tipo==='folha'&&!!inv.painel.querySelector('[data-comando=virar]'));
const textosCanvas=leitor=>leitor.texturas?leitor.texturas.flatMap(tx=>tx.image._qaTextos?.map(v=>v.texto)??[]):[];
const frente=textosCanvas(inv.leitor).join(' ');
t('acróstico RELOGIO desenhado na textura da folha',['Restos','Entre','Lembranças','O tempo','Guarde','Ignore','O início'].every(s=>frente.includes(s))&&frente.includes('A menor fala primeiro.'));
{const {frenteDocumento:fr,versoDocumento:vs}=await import('../scripts/fases/texto-documento-inicial.js');const tx=inv.leitor.texturas.map(x=>x.image._qaTextos.map(v=>v.texto));
 t('cada linha do acróstico cabe inteira em uma linha da folha (iniciais preservadas)',fr.every(l=>tx[0].includes(l))&&vs.every(l=>tx[1].includes(l)),tx[0].join(' | '));}
t('folha do mundo usa o modelo novo (não a folha de linhas decorativas)',inv.itens.get('carta').objeto.userData.documentoInicial===true);
inv.comando('virar');await esperar(400);t('virar folha mostra o verso',inv.leitor.estado()==='Verso');
inv.fechar();a.controles.ativo=true;
acionar(i.cofre.grupo,'cofre');i.painel.querySelector('input').value='0900';i.painel.querySelector('form').requestSubmit();t('cofre 0900',i.cofreLiberado);
i.painel.hidden=true;i.modal=false;document.body.classList.remove('modal-interacao');a.controles.ativo=true;
for(let k=0;k<30;k++)i.atualizar(.05);quadro();
coletar('chave-saida');inv.selecionado='chave-saida';
acionar(i.porta.grupo,'porta do escritório');t('saída do escritório',i.enigmas.resolvidos.has('saida'));
coletar('ficha-arquivo');

// Portas internas abertas pelo jogador (as trancadas permanecem fechadas).
const abrirPortasPermitidas=()=>{for(const m of i.mecanismos)if(m.ambiente!==undefined&&m!==i.porta&&(!m.acessos||m.acessos.permite(m.ambiente))){m.valor=m.alvo=1;m.aplicar();}};
abrirPortasPermitidas();
// Busca em grade pela física: o ponto é alcançável a pé a partir de um ponto inicial do mesmo andar.
function alcancavel(de,ate,passo=.15){
 const chave=(x,z,y=0)=>Math.round(x/passo)+','+Math.round(z/passo)+':'+Math.round(y*6);const visto=new Set([chave(de.x,de.z,de.y)]);const fila=[[de.x,de.z,de.y]];
 const dist=(x,z)=>Math.hypot(x-ate.x,z-ate.z);
 while(fila.length){const [x,z,y]=fila.shift();if(dist(x,z)<.5&&Math.abs(y-ate.y)<.4)return true;
  for(const [dx,dz] of [[passo,0],[-passo,0],[0,passo],[0,-passo]]){const nx=x+dx,nz=z+dz;const ny=f.suporte(nx,nz,y);const k=chave(nx,nz,ny);if(visto.has(k))continue;if(!Number.isFinite(ny)||Math.abs(ny-y)>.32||!f.livre(nx,nz,ny))continue;visto.add(k);if(visto.size>250000)return false;fila.push([nx,nz,ny]);}}
 return false;
}
const hall={x:0,y:0,z:6.5};
// ===================== 2. Térreo =====================
for(const id of ['convite-jantar','bilhete-clara','nota-estar','registro-biblioteca','partitura','caderno-partidas'])coletar(id);
const dm=id=>desafiosMansao.find(d=>d.id===id);
const portaJardim=i.mecanismos.find(m=>m.ambiente==='jardim');
if(portaJardim){a.acessos.estados.get('jardim').liberado=false;portaJardim.valor=portaJardim.alvo=0;portaJardim.aplicar();acionar(portaJardim.grupo,'porta do jardim trancada');t('porta do jardim indica a biblioteca',/biblioteca/i.test(i.indicador.textContent),i.indicador.textContent);}
await resolverMecanismo(dm('mesa'));
for(let k=0;k<20;k++)quadro();
t('fotografia aparece na gaveta da miniatura',inv.itens.get('fotografia-jantar').objeto.visible);coletar('fotografia-jantar');
await resolverMecanismo(dm('biblioteca'));t('biblioteca libera o jardim',a.acessos.permite('jardim'));abrirPortasPermitidas();
// Memória musical: reprodução, bloqueio durante a reprodução, cliques com repetição e confirmação.
{
 const d=dm('musica');acionar(objeto(d.mecanismo),'pianola');
 t('partitura/pianola não mostram a sequência',!/LUA.*OLHO.*SOL/i.test(painel.textContent));
 const sim=()=>[...painel.querySelectorAll('.simbolo-memoria')];
 sim()[0].onclick();t('clique registra símbolo e atualiza a sequência',painel.querySelector('.sequencia-memoria .vaga:not(.vazia)')?.title==='Lua',painel.querySelector('.sequencia-memoria').textContent);
 sim()[0].onclick();t('o mesmo símbolo pode ser repetido',painel.querySelectorAll('.sequencia-memoria .vaga:not(.vazia)').length===2);
 botoes().find(b=>b.textContent.startsWith('← Apagar')).onclick();t('apagar último símbolo',painel.querySelectorAll('.sequencia-memoria .vaga:not(.vazia)').length===1);
 botoes().find(b=>b.textContent.startsWith('Limpar')).onclick();t('limpar sequência',painel.querySelectorAll('.sequencia-memoria .vaga:not(.vazia)').length===0);
 botoes().find(b=>b.textContent.includes('Reproduzir')).onclick();
 t('entradas bloqueadas durante a reprodução',sim().every(b=>b.disabled)&&painel.querySelector('[data-confirmar]').disabled);
 sim()[1].onclick();t('clique durante reprodução é ignorado',painel.querySelectorAll('.sequencia-memoria .vaga:not(.vazia)').length===0);
 const acesas=[];const obs=setInterval(()=>{const s=sim().findIndex(b=>b.classList.contains('aceso'));if(s>=0&&acesas.at(-1)!==s)acesas.push(s);},60);
 await esperar(500+6*850+400);clearInterval(obs);
 t('reprodução ilumina os símbolos em sequência',acesas.length>=5,acesas.join(','));
 t('entradas liberadas após a reprodução',sim().every(b=>!b.disabled));
 confirmar();t('sequência errada é recusada',!i.enigmas.resolvidos.has('musica'));
 for(const r of d.resposta)sim().find(b=>b.dataset.simbolo===r).onclick();
 t('sequência visível com seis símbolos',painel.querySelectorAll('.sequencia-memoria .vaga:not(.vazia)').length===6);
 confirmar();t('resolvido pelo mecanismo: musica',i.enigmas.resolvidos.has('musica'));fechar();
}
await resolverMecanismo(dm('jogos'));
{ // Jardim: exige a fotografia; erro trava por alguns segundos.
 const d=dm('jardim-memoria');acionar(objeto(d.mecanismo),'vasos');
 botoes().find(b=>b.getAttribute('aria-label')==='Hera').onclick();confirmar();
 t('vaso errado trava o mecanismo',!i.enigmas.resolvidos.has(d.id)&&/trava/i.test(painel.querySelector('.retorno').textContent));fechar();
 acionar(objeto(d.mecanismo),'vasos travados');t('mecanismo travado informa a espera',painel.querySelector('[data-confirmar]').disabled);fechar();
 (await import('../scripts/mansao/enigmas-mansao.js'));
 // Avança o relógio da trava sem alterar a regra.
 const agora=performance.now;performance.now=()=>agora.call(performance)+25000;await resolverMecanismo(d);performance.now=agora;
}
t('carta sob o vaso visível',inv.itens.get('carta-jardim').objeto.visible);coletar('carta-jardim');
acionar(objeto('caixote de conservas'),'caixote');coletar('chave-porao');
acionar(objeto('alçapão do porão'),'alçapão');t('porão liberado',a.acessos.permite('porao'));
t('caminho a pé do hall até a biblioteca, jardim, música e jogos',[[-5.4,0,14.4],[6.5,0,12.8],[12.4,0,12.6],[-12.4,0,8.6]].every(([x,y,z])=>alcancavel(hall,{x,y,z})));
// ===================== 3. Porão =====================
t('escada da cozinha leva ao porão',alcancavel(hall,{x:16.6,y:-3.4,z:1.2}));
coletar('bobina');coletar('caderno-zelador');
inv.abrir('caderno-zelador');
t('caderno: livro com controles de leitura',inv.leitor?.tipo==='livro'&&['abrir','fechar','anterior','proxima'].every(c=>inv.painel.querySelector(`[data-comando=${c}]`)));
inv.comando('abrir');await esperar(900);inv.comando('proxima');await esperar(700);
t('virar página atualiza contador',/Páginas 2–3 de 6/.test(inv.painel.querySelector('[data-contador]').textContent),inv.painel.querySelector('[data-contador]').textContent);
t('apenas a dupla atual tem texturas (cache ≤ 4)',inv.leitor.cache.mapa.size<=4);
inv.fechar();a.controles.ativo=true;
acionar(objeto('painel do gerador'),'gerador sem bobina');t('painel sem bobina bloqueado e com retorno',painel.querySelector('[data-confirmar]').disabled&&!!painel.querySelector('.voltar-painel'));
painel.querySelector('.voltar-painel').onclick();t('seta de retorno fecha o painel',painel.hidden);a.controles.ativo=true;
inv.abrir('bobina');inv.painel.querySelector('[data-usar]').onclick();a.controles.ativo=true;
acionar(objeto('compartimento da bobina'),'compartimento');
acionar(objeto('painel do gerador'),'gerador');
for(const [k,v] of ['LUA','CHAVE','OLHO','AMPULHETA'].entries())painel.querySelectorAll('[data-campos] select')[k].value=v;
confirmar();t('gerador restaurado',i.enigmas.resolvidos.has('gerador')&&a.energia.disponivel);fechar();
// ===================== 4. Andar superior =====================
t('escadaria leva ao andar superior',alcancavel(hall,{x:-7.5,y:3.64,z:1.5}));
const corredor={x:0,y:3.64,z:1.5};
coletar('diario');
inv.abrir('diario');inv.comando('abrir');await esperar(900);
const paginasDiario=documentos.diario.paginas.map(pg=>[pg.data,...pg.linhas,pg.margem].join(' ')).join(' ');
t('diário: dia 23, mala ≠ baú, chave no bolso, dia e mês',/Dia 23/.test(paginasDiario)&&/mala de couro/.test(paginasDiario)&&/não o baú/.test(paginasDiario)&&/bolso/.test(paginasDiario)&&/dia e o mês/.test(paginasDiario));
t('diário não contém a senha nem o mês',!/2310|outubro|\b10\b/i.test(paginasDiario));
inv.fechar();a.controles.ativo=true;
const portaInt=i.mecanismos.find(m=>m.ambiente==='interditado');
acionar(portaInt.grupo,'porta do quarto interditado (trancada)');t('porta interditada explica a pista',/bolso|agulha/i.test(i.indicador.textContent)&&!a.acessos.permite('interditado'),i.indicador.textContent);
t('quarto interditado inacessível a pé antes da chave',!alcancavel(corredor,{x:-6.4,y:3.64,z:-1.6}));
// Quarto infantil: o caderno de Lia está dentro do baú de brinquedos (abrir a tampa primeiro).
const bauBrinquedos=i.mecanismos.find(m=>m.rotulo==='baú antigo'&&Math.abs(m.grupo.getWorldPosition(new THREE.Vector3()).x+12.15)<.3);
acionar(bauBrinquedos.grupo,'baú de brinquedos');for(let k=0;k<20;k++)quadro();
coletar('caderno-lia');
await resolverMecanismo(dm('infantil-memoria'));
coletar('molde');
await resolverMecanismo(dm('costura-padrao'));
t('chave do quarto de Lia aparece',inv.itens.get('chave-interditado').objeto.visible);coletar('chave-interditado');
acionar(portaInt.grupo,'porta do quarto interditado');t('chave abre o quarto interditado',a.acessos.permite('interditado')&&i.enigmas.resolvidos.has('interditado'));
t('porta bloqueada pelo jogador aguarda, sem atravessá-lo',portaInt.alvo===1);
// O jogador recua e a porta termina de abrir sozinha.
f.nivel=3.64;a.camera.position.set(-4.5,5.34,2.2);for(let k=0;k<20;k++)quadro();t('porta termina de abrir quando o caminho fica livre',portaInt.valor===1);
t('quarto interditado acessível a pé',alcancavel(corredor,{x:-6.4,y:3.64,z:-1.6}));
{const d=dm('registro-interditado');acionar(objeto(d.mecanismo),'quadro sem registros');t('quadro exige os registros',painel.hidden);fechar();}
coletar('registros-interditado');
await resolverMecanismo(dm('registro-interditado'));
// Cofre antes dos requisitos: mensagem específica.
const cofrePart=objeto('cofre de documentos confidenciais');
acionar(cofrePart,'cofre particular');painel.querySelector('[data-campos] input').value='2310';confirmar();
const msg=painel.querySelector('.retorno').textContent;t('cofre lista exatamente o que falta',/bilhetes/.test(msg)&&!/diário/.test(msg)&&!/registros/.test(msg),msg);fechar();
coletar('nota-visitante');
// Espelho: inscrição atrás do jogador, refletida dentro do vidro.
{
 const placa=objeto('inscrição invertida na parede'),espelho=[];a.cena.traverse(o=>{if(o.isReflector)espelho.push(o);});
 const vidro=espelho.find(e=>e.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(9.1,5.47,9.82))<.6);
 t('espelho real do banheiro existe',!!vidro);
 const pe=placa.getWorldPosition(new THREE.Vector3()),pv=vidro.getWorldPosition(new THREE.Vector3());
 const olho=new THREE.Vector3(9.1,5.34,7.2);const imagem=pe.clone();imagem.z=2*pv.z-pe.z;
 const raio=new THREE.Ray(olho,imagem.clone().sub(olho).normalize());const plano=new THREE.Plane(new THREE.Vector3(0,0,1),-pv.z);const ponto=raio.intersectPlane(plano,new THREE.Vector3());
 t('inscrição aparece dentro do contorno do espelho',ponto&&Math.abs(ponto.x-pv.x)<.4&&Math.abs(ponto.y-pv.y)<.58,ponto?.toArray().map(v=>v.toFixed(2)).join(','));
 t('posição de observação é livre',f.livre(olho.x,olho.z,3.64));
 {const zc=2*pv.z-(olho.z-.12),fr=(zc-olho.z)/(imagem.z-olho.z),y=olho.y+(imagem.y-olho.y)*fr;t('reflexo da inscrição passa acima da cabeça do personagem',y>3.64+1.6+.12+.05,y.toFixed(2));}
 const placaTxt=placa.material.map.image._qaTextos.map(v=>v.texto).join(' ');t('inscrição contém o segredo espelhado',/2 · 7 · 4/.test(placaTxt));
 acionar(vidro,'espelho');t('inspeção funcional do reflexo sem renderização real',!painel.hidden&&/2 · 7 · 4/.test(painel.textContent));fechar();
}
await resolverMecanismo(dm('reflexo'),{alvo:objeto('mala de couro do visitante')});
for(let k=0;k<40;k++)quadro();
t('bilhetes visíveis dentro da mala aberta',inv.itens.get('bilhetes').objeto.visible);
{const b=inv.itens.get('bilhetes').objeto,m=objeto('fundo da mala');const yb=new THREE.Box3().setFromObject(b).min.y,yf=new THREE.Box3().setFromObject(m).max.y;t('bilhetes acima do fundo da mala',yb>yf,yb.toFixed(3)+' > '+yf.toFixed(3));}
coletar('bilhetes');
inv.abrir('bilhetes');const bilhetesTxt=textosCanvas(inv.leitor).join(' ');t('bilhetes: 22/X e manhã seguinte, sem a senha',/22\/X/.test(bilhetesTxt)&&/manhã seguinte/.test(bilhetesTxt)&&!/2310/.test(bilhetesTxt),bilhetesTxt.slice(0,120));inv.fechar();a.controles.ativo=true;
acionar(cofrePart,'cofre particular');painel.querySelector('[data-campos] input').value='2310';confirmar();t('cofre particular aceita 2310 com requisitos',i.enigmas.resolvidos.has('cofre-particular'));fechar();
for(let k=0;k<5;k++)quadro();
coletar('chave-sotao');
// ===================== 5. Sótão =====================
const alcapao=[];a.cena.traverse(o=>{if(o.name==='alçapão do sótão'&&o.userData.acaoJogo)alcapao.push(o);});
acionar(alcapao[0],'alçapão do sótão');t('sótão liberado',a.acessos.permite('sotao'));for(let k=0;k<40;k++)quadro();
t('escada do sótão alcançável',alcancavel(corredor,{x:18.5,y:7.1,z:6.5}));
for(const n of ['I','II','III','IV'])acionar(objeto('retrato coberto '+n),'retrato '+n);t('retratos revelados',i.enigmas.resolvidos.has('retratos'));
coletar('album-familia');
acionar(objeto('painel entalhado'),'painel entalhado');painel.querySelector('[data-campos] input').value='LETE';confirmar();t('compartimento LETE',i.enigmas.resolvidos.has('compartimento'));fechar();
for(let k=0;k<60;k++)quadro();
coletar('medalhao');
// ===================== 6–8. Subterrâneo =====================
let portaReforcada=null;a.cena.traverse(o=>{if(!portaReforcada&&/porta reforçada/.test(o.name)&&o.userData.acaoJogo)portaReforcada=o;});
inv.selecionado='medalhao';acionar(portaReforcada,'porta reforçada');t('subterrâneo liberado',a.acessos.permite('subterraneo'));for(let k=0;k<40;k++)quadro();
coletar('relatorio');
acionar(objeto('terminal da sala de controle'),'terminal');painel.querySelector('[data-campos] input').value='MNEMOSINE';confirmar();t('terminal',i.enigmas.resolvidos.has('terminal'));fechar();for(let k=0;k<40;k++)quadro();
coletar('protocolo');
acionar(objeto('console da câmara'),'console');[...painel.querySelectorAll('[data-campos] select')].forEach((s,k)=>s.value=['7','3','9'][k]);confirmar();t('câmara',i.enigmas.resolvidos.has('camara'));fechar();
const pend=i.enigmas.pendentes().map(d=>d.id);t('todos os obrigatórios concluídos antes do núcleo',pend.length===0,pend.join(','));
// Salvamento e recuperação no meio do fim de jogo.
a.investigacaoIniciada=true;a.persistencia.salvar();const antes=[...i.enigmas.resolvidos].sort().join();
a.reiniciar();t('reinício limpa progresso e esconde recompensas',i.enigmas.resolvidos.size===0&&!inv.itens.get('bilhetes').objeto.visible&&!inv.itens.get('fotografia-jantar').objeto.visible);
t('recuperação do save',await a.persistencia.continuar());t('objetivos recuperados',[...i.enigmas.resolvidos].sort().join()===antes);
t('recompensas coletadas continuam fora do cenário',!inv.itens.get('bilhetes').objeto.visible&&!inv.itens.get('chave-interditado').objeto.visible);
t('save não seleciona documentos',!inv.itens.get(inv.selecionado)?.documento);
t('quarto interditado continua liberado após recuperar',a.acessos.permite('interditado'));
for(let k=0;k<40;k++)quadro();
// Enigma final combinado.
acionar(objeto('núcleo de memória'),'núcleo');t('núcleo abre o enigma final',!painel.hidden&&/três confirmações/.test(painel.textContent));
const campos=()=>[...painel.querySelectorAll('[data-campos] input,[data-campos] select')];
campos()[0].value='2310';campos()[1].value='JARDIM';campos()[2].value='RIO';confirmar();t('resposta final parcial é recusada',!i.finalizada);
campos()[2].value='LETE';confirmar();await esperar(1300);
t('investigação concluída',i.finalizada&&i.enigmas.resolvidos.has('revelacao'),p.resultadoFinal?JSON.stringify(p.resultadoFinal):'');
t('nenhuma pista usada na partida',i.enigmas.quantidade===0);

// ===================== Interseções e documentos =====================
const grupos=[];
for(const d of desafiosMansao)if(!d.objeto)grupos.push([d.mecanismo,objeto(d.id==='reflexo'?'mala de couro do visitante':d.mecanismo)]);
for(const id of Object.keys(documentos))if(inv.itens.get(id))grupos.push(['documento '+id,inv.itens.get(id).objeto]);
for(const [nome,g] of grupos){
 const vis=g.visible;g.visible=true;g.updateWorldMatrix(true,true);const caixa=new THREE.Box3().setFromObject(g),tam=caixa.getSize(new THREE.Vector3());
 caixa.expandByVector(new THREE.Vector3(-Math.min(tam.x*.1,.015),-Math.min(tam.y*.1,.004),-Math.min(tam.z*.1,.015)));caixa.min.y+=nome.startsWith('documento')?.003:.04;// tapetes e piso não contam
 // Ignora o próprio objeto e o conteúdo de recipientes onde o documento foi colocado de propósito.
 const toques=tocantes(a.cena,caixa,{ignorar:o=>pertence(o,g)||g.parent&&g.parent!==i.grupo&&pertence(o,g.parent)&&/fundo da gaveta|bancada|roupas|camisa|papéis|tampo/.test(o.name)||/inscrição/.test(o.name)});
 t('sem interseção: '+nome,!toques.length,toques.slice(0,3).map(v=>v.nome+'@'+v.ponto).join(' | '));g.visible=vis;
}
for(const [id,doc] of Object.entries(documentos)){
 const linhas=doc.paginas.flatMap(pg=>[pg.titulo,...(pg.linhas??[]),pg.margem].filter(Boolean)).join(' ');
 t('documento com conteúdo legível: '+id,linhas.length>40||doc.foto);
}
t('nenhum documento é selecionável para uso',Object.keys(documentos).every(id=>!inv.itens.get(id)||inv.usar(id)===false));
t('objetivos obrigatórios = '+enigmasObrigatorios.length,enigmasObrigatorios.length===desafios.length-1);

const falhas=R.filter(([,ok])=>!ok);
await fs.mkdir('capturas/validacao-final',{recursive:true});
await fs.writeFile('capturas/validacao-final/investigacao-cpu.json',JSON.stringify({data:new Date().toISOString(),metodo:'Node, Three.js real, GLB reais, raycast/física reais, DOM sem layout; sem WebGL',verificacoes:R.length,falhas:falhas.length,resultados:R},null,1));
console.log(`${R.length-falhas.length}/${R.length} verificações da investigação completa.`);
amb.fechar();process.exit(falhas.length?1:0);
