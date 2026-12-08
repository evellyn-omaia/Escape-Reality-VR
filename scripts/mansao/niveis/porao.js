import * as THREE from 'three';
import {bancada,compactarCenario} from '../terreo/cenografia.js';
import {construirSalas,finalizarSalas,atualizarVisibilidade,ancora,tornarInterativo} from './construtor.js';

// Nível 02 — Porão. Fica sob a ala leste e a área externa ao sul; a escada sai da cozinha.
export const yPorao=-3.4,alturaPorao=3;
export const salasPorao=[
 {id:'porao-corredor',nome:'Corredor do porão',x:11,z:.8,l:28,p:3},
 {id:'porao-tecnica',nome:'Sala técnica',x:.5,z:-4.2,l:7,p:7},
 {id:'porao-adega',nome:'Adega',x:7.5,z:-4.2,l:7,p:7},
 {id:'porao-gerador',nome:'Sala do gerador',x:14.5,z:-4.2,l:7,p:7},
 {id:'porao-oficina',nome:'Oficina de manutenção',x:21.5,z:-4.2,l:7,p:7},
 {id:'porao-arquivo',nome:'Arquivo antigo',x:7.5,z:5.8,l:7,p:7},
 {id:'porao-deposito',nome:'Depósito',x:21.5,z:5.8,l:7,p:7},
 {id:'porao-acesso',nome:'Acesso ao subterrâneo',x:-6,z:.8,l:6,p:3}
];
const portas=[
 {x:.5,z:-.7},{x:7.5,z:-.7},{x:14.5,z:-.7},{x:21.5,z:-.7},{x:7.5,z:2.3},{x:21.5,z:2.3},
 {x:16.6,z:2.3,largura:1.4,altura:2.95},{x:-3,z:.8,largura:1.6,altura:2.5},{x:-9,z:.8,largura:1.6,altura:2.4}
];
// Abertura no piso da cozinha (mesmo valor de salas[].vao em terreo/planta.js).
const vao={x0:15.9,x1:17.3,z0:3.95,z1:6.3},escadaInicio=6.3,escadaFim=2.3;
export const simbolosGerador=['Lua','Chave','Olho','Ampulheta','Sol','Estrela'];
const sequenciaGerador='LUA,CHAVE,OLHO,AMPULHETA';

export function construirPorao(ctx){
 const {cena,fisica,grupo,mecanismos,acessos,energia,m,progressao:prog,ancoras}=ctx;
 const nivel=new THREE.Group();nivel.name='Nível · Porão';grupo.add(nivel);
 const salas=construirSalas(nivel,fisica,m,mecanismos,acessos,{y:yPorao,altura:alturaPorao,salas:salasPorao,portas,parede:m.tijolo,piso:m.pisoPedra,teto:m.concretoEscuro});
 const sala=id=>salas.find(s=>s.sala.id===id).h;

 // Escada e poço (coordenadas do mundo).
 const poco=new THREE.Group();poco.name='escada do porão';nivel.add(poco);
 const e=bancada(poco,fisica,m,mecanismos,0,acessos,false),cx=(vao.x0+vao.x1)/2,lx=vao.x1-vao.x0;
 const degraus=14,passo=(escadaInicio-escadaFim)/degraus;
 for(let i=0;i<degraus;i++){
  const z=escadaInicio-passo*(i+.5),topo=yPorao*(i+1)/degraus;
  e.caixa('degrau de madeira',cx,topo-.05,z,lx-.06,.1,passo+.02,m.madeiraVelha);
  e.caixa('espelho do degrau',cx,topo-.2,z-passo/2+.02,lx-.06,.3,.03,m.madeiraVelha);
 }
 for(const lado of [-1,1]){
  const x=cx+lado*(lx/2+.06);
  e.caixa('parede do poço',x,yPorao/2-.05,(escadaInicio+escadaFim)/2,.12,-yPorao+.1,escadaInicio-escadaFim,m.tijolo);
  e.linha([cx+lado*(lx/2-.06),.9,escadaInicio],[cx+lado*(lx/2-.06),yPorao+.9,escadaFim+.2],.022,m.ferro);
  for(let k=0;k<=4;k++){const z=escadaInicio-k*(escadaInicio-escadaFim-.2)/4,yb=yPorao*(escadaInicio-z)/(escadaInicio-escadaFim);e.linha([cx+lado*(lx/2-.06),yb,z],[cx+lado*(lx/2-.06),yb+.9,z],.015,m.ferro);}
 }
 e.caixa('parede do poço',cx,yPorao/2-.05,escadaInicio+.06,lx+.24,-yPorao+.1,.12,m.tijolo);
 e.caixa('teto do poço',cx,-.23,(escadaFim+3)/2,lx+.24,.12,3-escadaFim,m.concretoEscuro);
 fisica.registrarRampa(cx,lx,escadaInicio,escadaFim,yPorao);
 compactarCenario(poco);
 fisica.registrarVazio(cx,(vao.z0+vao.z1)/2,lx,vao.z1-vao.z0);
 // Paredes do poço abaixo do piso e guarda-corpo na cozinha; o guarda-corpo para em z 6 para não
 // estreitar a passagem cozinha → despensa (porta em z 6.5).
 for(const lado of [-1,1]){
  fisica.registrar(cx+lado*(lx/2+.08),(escadaInicio+escadaFim)/2,.14,escadaInicio-escadaFim,yPorao-.1,-.4);
  fisica.registrar(cx+lado*(lx/2+.08),(vao.z0+6)/2,.1,6-vao.z0,0,1);
 }
 // Guarda-corpo visível na cozinha.
 for(const lado of [-1,1]){
  const x=cx+lado*(lx/2+.04);
  e.linha([x,.95,vao.z0],[x,.95,6],.025,m.ferro);
  for(const z of [vao.z0+.05,(vao.z0+6)/2,5.95])e.linha([x,0,z],[x,.95,z],.02,m.ferro);
 }
 // Alçapão com cadeado: dobradiça a oeste, abre para cima.
 const alcapao=e.sub('alçapão do porão',vao.x0,.02,(vao.z0+vao.z1)/2);
 const tampa=alcapao.sub('tampa',0,0,0);
 tampa.caixa('tábuas do alçapão',lx/2,.02,0,lx-.02,.05,vao.z1-vao.z0-.02,m.madeiraVelha);
 for(const dz of [-.8,0,.8])tampa.caixa('travessa de ferro',lx/2,.05,dz,lx-.1,.015,.07,m.ferro);
 const cadeado=tampa.sub('cadeado',lx-.12,.08,0);cadeado.caixa('corpo do cadeado',0,0,0,.09,.11,.04,m.ouro,.01);cadeado.torus(0,.07,0,.035,.008,m.ferro);
 fisica.areas.push({x:cx,z:(vao.z0+vao.z1)/2,l:lx,p:vao.z1-vao.z0+.2,minY:-4,maxY:3.2,permite:()=>acessos.permite('porao')});
 let aberturaAlcapao=0;
 tornarInterativo(alcapao.grupo,()=>acessos.permite('porao')?'':'Examinar alçapão',()=>{
  if(acessos.permite('porao'))return;
  if(!prog.possui('chave-porao')){prog.avisar('Alçapão trancado. Etiqueta do cadeado: "chave com as conservas".');return;}
  acessos.liberar('porao');ctx.audio?.som('mecanismo');
  prog.concluir('porao','O alçapão se abre. Uma escada desce para a escuridão.');
 });

 // Caixote de conservas na despensa (térreo), guarda a chave do alçapão.
 const despensa=new THREE.Group();despensa.name='caixote de conservas';despensa.position.set(19.9,0,4.35);grupo.add(despensa);
 const d=bancada(despensa,fisica,m,mecanismos,0,acessos,true);
 d.caixa('caixote',0,.22,0,.62,.44,.5,m.madeiraVelha,.02);
 for(const x of [-.2,0,.2])d.cil(x,.5,0,.06,.06,.12,m.ceramica);
 const tampaCaixote=d.sub('tampa do caixote',0,.45,-.25);tampaCaixote.caixa('tampa',0,.012,.25,.64,.025,.52,m.madeiraVelha);
 d.colisor(0,0,.64,.52,.5);
 let caixoteAberto=false;
 tornarInterativo(despensa,()=>caixoteAberto?'':'Abrir caixote de conservas',()=>{
  if(caixoteAberto)return;caixoteAberto=true;tampaCaixote.grupo.rotation.x=-1.9;chavePorao.visible=!prog.possui('chave-porao');ctx.audio?.som('mecanismo');prog.aoSalvar?.();
  prog.avisar('Entre os potes, uma chave de ferro com etiqueta: "porão".');
 });

 // --- Decoração por ambiente (coordenadas locais de cada sala) ---
 const cor=sala('porao-corredor');
 for(const z of [-1.1,-.85])cor.linha([-13.8,2.7,z],[13.8,2.7,z],.07,m.metal);
 cor.linha([-13.8,2.55,1.2],[13.8,2.55,1.2],.03,m.ferrugem);
 for(let x=-12;x<=12;x+=4){cor.linha([x,2.9,-1.1],[x,2.6,-1.1],.02,m.ferro);}
 for(const x of [-9,0,9]){cor.cil(x,2.82,0,.05,.05,.2,m.ferro);cor.bola(x,2.66,0,.06,m.lampadaAcesa);cor.torus(x,2.66,0,.075,.006,m.ferro);}
 cor.caixa('caixote',12.6,.3,-1,.7,.6,.6,m.madeiraVelha,.02);cor.caixa('caixote',12.7,.82,-1.05,.5,.44,.45,m.madeiraVelha,.02);cor.colisor(12.6,-1,.75,.65,1.1);
 cor.caixa('placa',-13.86,1.9,0,.03,.4,.9,m.ferrugem);

 const tec=sala('porao-tecnica');
 for(const x of [-2.5,-1.3,-.1]){tec.caixa('armário elétrico',x,1,-3.2,1,2,.5,m.metalPintado,.02);tec.caixa('puxador',x+.35,1.1,-2.94,.03,.3,.03,m.ferro);}
 tec.colisor(-1.3,-3.2,3.6,.6,2);
 tec.caixa('quadro de fusíveis',2.2,1.5,-3.3,1.2,.9,.12,m.metal);
 for(let i=0;i<6;i++)tec.cil(1.75+i*.18,1.5,-3.2,.035,.035,.08,m.ceramica).rotation.x=Math.PI/2;
 tec.caixa('mesa',2.3,.75,-1.6,1.4,.06,.7,m.madeiraVelha);for(const [x,z] of [[1.7,-1.9],[2.9,-1.9],[1.7,-1.3],[2.9,-1.3]])tec.caixa('perna',x,.37,z,.06,.74,.06,m.madeiraVelha);
 tec.caixa('rádio antigo',2.1,.92,-1.7,.5,.3,.25,m.nogueira,.03);tec.bola(2.3,.94,-1.57,.04,m.ouro);
 tec.colisor(2.3,-1.6,1.45,.75,.8);
 for(let y=.5;y<2.6;y+=.5)tec.linha([3.3,y,-3.3],[3.3,y,3.3],.012,m.ferrugem);

 const ad=sala('porao-adega');
 for(const x of [-2.6,-.9]){
  ad.caixa('estante de vinhos',x,1.1,-3.15,1.5,2.2,.55,m.madeiraVelha);
  for(let r=0;r<4;r++)for(let c=0;c<6;c++){const g=ad.cil(x-.6+c*.24,.4+r*.5,-2.95,.04,.04,.32,r%2?m.verde:m.vinho);g.rotation.x=Math.PI/2;}
 }
 ad.colisor(-1.75,-3.15,3.4,.6,2.2);
 for(const [x,z] of [[2.6,-2.5],[2.6,-1.4],[2.6,-.3]]){const b=ad.cil(x,.5,z,.42,.42,.85,m.madeiraVelha);b.rotation.z=Math.PI/2;ad.torus(x-.3,.5,z,.42,.02,m.ferro).rotation.y=Math.PI/2;ad.torus(x+.3,.5,z,.42,.02,m.ferro).rotation.y=Math.PI/2;}
 ad.colisor(2.6,-1.4,1,3.2,1);
 ad.caixa('mesa de degustação',-1,.8,1.4,1.2,.06,.7,m.carvalho);ad.cil(-1,.4,1.4,.08,.12,.75,m.carvalho);ad.cil(-.8,.92,1.35,.035,.03,.22,m.vinho);ad.colisor(-1,1.4,1.2,.7,.9);

 const ger=sala('porao-gerador');
 const motor=ger.sub('gerador elétrico',-.6,0,-1.6);motor.grupo.userData.preparacaoEnigma={id:'motor-gerador',tipo:'vibracao'};
 motor.caixa('base de concreto',0,.15,0,3,.3,1.4,m.concreto);
 motor.caixa('bloco do motor',-.6,.75,0,1.3,.9,1,m.metalPintado,.04);
 const alternador=motor.cil(.75,.8,0,.48,.48,1.3,m.metal);alternador.rotation.z=Math.PI/2;
 motor.cil(1.42,.8,0,.5,.5,.06,m.ferro).rotation.z=Math.PI/2;
 const volante=motor.sub('volante',-1.32,.8,0);const roda=volante.torus(0,0,0,.42,.05,m.ferro);roda.rotation.y=Math.PI/2;
 for(let i=0;i<4;i++){const r=volante.caixa('raio do volante',0,0,0,.03,.8,.05,m.ferro);r.rotation.x=i*Math.PI/4;}
 for(let i=0;i<5;i++)motor.caixa('aleta',-.6,1.25,-.4+i*.2,1.2,.04,.04,m.ferro);
 motor.linha([-.9,1.2,.2],[-.9,2.95,.2],.08,m.ferrugem);motor.linha([-.4,1.2,-.2],[-.4,2.95,-.2],.05,m.metal);
 motor.colisor(0,0,3.1,1.5,1.3);
 const indicadores=[];
 const painelGer=ger.sub('painel do gerador',2.2,0,-2.6);
 painelGer.caixa('gabinete',0,.9,0,1.1,1.8,.45,m.metalPintado,.03);
 painelGer.caixa('face do painel',0,1.25,.23,.95,.8,.02,m.escuro);
 for(let i=0;i<4;i++){painelGer.cil(-.33+i*.22,1.42,.25,.07,.07,.04,m.marfim).rotation.x=Math.PI/2;painelGer.caixa('ponteiro',-.33+i*.22,1.45,.275,.012,.08,.01,m.escuro);}
 for(let i=0;i<3;i++){const verde=painelGer.bola(-.25+i*.25,1.05,.25,.035,m.indicadorVerde);const verm=painelGer.bola(-.25+i*.25,.95,.25,.035,m.indicadorVermelho);indicadores.push(verde,verm);}
 const alavanca=painelGer.sub('alavanca',.42,1.1,.3);alavanca.linha([0,0,0],[0,.35,.0],.02,m.ferro);alavanca.bola(0,.37,0,.045,m.vinho);
 const encaixe=painelGer.sub('compartimento da bobina',-.35,.55,.24);encaixe.caixa('tampa do compartimento',0,0,0,.3,.25,.02,m.ferro);
 const bobinaInstalada=encaixe.cil(0,0,.04,.06,.06,.18,m.cobre);bobinaInstalada.rotation.z=Math.PI/2;bobinaInstalada.visible=false;
 painelGer.colisor(0,0,1.15,.5,1.8);
 ger.caixa('grelha de ventilação',-3.34,2.2,-1.5,.06,.6,1,m.ferro);
 for(let i=0;i<5;i++)ger.caixa('aleta da grelha',-3.3,1.98+i*.11,-1.5,.04,.03,.95,m.escuro);
 ger.linha([3.3,2.8,-3.3],[3.3,2.8,3.3],.06,m.metal);ger.linha([3.3,.3,3.3],[3.3,2.8,3.3],.06,m.metal);
 ger.caixa('placa de aviso',2.3,1.8,3.36,.7,.4,.02,m.vinho);
 tornarInterativo(painelGer.grupo,()=>prog.resolvido('gerador')?'Painel do gerador · em funcionamento':'Usar painel do gerador',()=>{
  if(prog.resolvido('gerador')){prog.avisar('O gerador está em funcionamento.');return;}
  const temBobina=bobinaInstalada.visible;
  prog.abrirPainel({titulo:'PAINEL DO GERADOR',estilo:'industrial',
   texto:(temBobina?'Bobina de ignição instalada. ':'O compartimento de ignição está vazio. ')+'Ajuste os quatro seletores de símbolos e acione a alavanca.',
   campos:[1,2,3,4].map(n=>({tipo:'opcoes',rotulo:'Seletor '+n,opcoes:simbolosGerador})),
   botao:'Acionar alavanca',bloqueado:!temBobina,aviso:temBobina?'':'Falta uma peça: a bobina de ignição.',
   validar:v=>{
    if(!bobinaInstalada.visible)return {ok:false,mensagem:'Instale a bobina no compartimento usando o inventário.'};
    if(v.join(',')!==sequenciaGerador){ctx.audio?.som('metalico',painelGer.grupo.getWorldPosition(new THREE.Vector3()));return {ok:false,mensagem:'A alavanca trava. A sequência de símbolos está incorreta.'};}
    ativarGerador();return {ok:true,mensagem:'O motor tosse, gira e estabiliza. Os indicadores acendem.',atraso:1600};
   }});
 });
 tornarInterativo(encaixe.grupo,()=>bobinaInstalada.visible?'Bobina instalada':'Examinar compartimento da bobina',()=>{
  if(bobinaInstalada.visible){prog.avisar('A bobina já está encaixada. Configure o painel.');return;}
  if(!prog.inventario.usar('bobina')){prog.avisar('Encaixe vazio. Encontre a bobina na oficina e selecione-a no inventário.');return;}
  bobinaInstalada.visible=true;ctx.audio?.som('engrenagem',encaixe.grupo.getWorldPosition(new THREE.Vector3()));prog.mostrarAviso('Peça instalada','A bobina ocupa o encaixe. Os seletores do painel estão disponíveis.');
 });
 let vibracao=0;const posMotor=motor.grupo.position.clone();
 prog.aoAtualizar(dt=>{if(vibracao<=0)return;vibracao-=dt||.016;const a=Math.max(0,vibracao)*.006;motor.grupo.position.set(posMotor.x+(Math.random()-.5)*a,posMotor.y+(Math.random()-.5)*a,posMotor.z+(Math.random()-.5)*a);if(vibracao<=0)motor.grupo.position.copy(posMotor);});
 const ativarGerador=()=>{
  energia.restaurar(['corredor']);
  if(ctx.audio){ctx.audio.geradorLigado=true;ctx.audio.som('energia',painelGer.grupo.getWorldPosition(new THREE.Vector3()));ctx.audio.definirAndar?.(ctx.audio.andar,true);}
  vibracao=1.8;
  prog.concluir('gerador','Energia restaurada');
  prog.mostrarAviso('Energia restaurada','A eletricidade voltou. O corredor dos quartos acendeu; os demais cômodos dependem dos interruptores.',6000);
 };

 const of=sala('porao-oficina');
 of.caixa('bancada',0,.9,-3,3,.08,.9,m.carvalho);for(const x of [-1.4,1.4])for(const z of [-3.35,-2.65])of.caixa('perna',x,.45,z,.08,.9,.08,m.carvalho);
 of.caixa('painel de ferramentas',0,1.9,-3.35,2.6,1.1,.04,m.madeiraVelha);
 for(let i=0;i<6;i++){of.linha([-1.1+i*.44,1.6,-3.3],[-1.1+i*.44,2.1,-3.3],.015,m.ferro);of.caixa('cabeça de ferramenta',-1.1+i*.44,2.13,-3.3,.12,.05,.03,m.ferro);}
 of.caixa('morsa',-1.1,1.02,-2.8,.25,.16,.2,m.metalPintado);
 of.caixa('caixa de ferramentas',1,1.03,-3.1,.5,.2,.25,m.vinho,.02);
 of.colisor(0,-3,3.1,1,1);
 of.caixa('tambor de óleo',2.7,.45,2.6,.01,.01,.01,m.ferro);of.cil(2.7,.45,2.6,.3,.3,.9,m.ferrugem);of.cil(2.05,.45,2.7,.3,.3,.9,m.metalPintado);of.colisor(2.4,2.65,1.4,.7,.9);
 for(let y=.5;y<2.2;y+=.55)of.caixa('prateleira',-3.2,y,1,.5,.04,2.4,m.madeiraVelha);of.colisor(-3.2,1,.55,2.4,2.2);
 for(let i=0;i<4;i++)of.caixa('lata',-3.2,.62+(i%2)*.55,i*.5,.2,.2,.2,m.ferrugem);

 const arq=sala('porao-arquivo');
 for(const x of [-2.5,-1.2,.1]){arq.caixa('arquivo de aço',x,.75,3.1,1,1.5,.6,m.metalPintado,.02);for(let k=0;k<3;k++)arq.caixa('gaveta de arquivo',x,.3+k*.45,2.79,.9,.36,.02,m.metal);}
 arq.colisor(-1.2,3.1,3.6,.65,1.5);
 for(let y=.4;y<2.4;y+=.6){arq.caixa('estante',3.15,y,0,.5,.04,3,m.madeiraVelha);for(let i=0;i<5;i++)arq.caixa('caixa de documentos',3.15,y+.16,-1.2+i*.6,.4,.28,.45,m.papelVelho);}
 arq.colisor(3.15,0,.55,3.1,2.3);
 arq.caixa('escrivaninha',-1.5,.78,-1.2,1.5,.06,.8,m.nogueira);for(const [x,z] of [[-2.15,-1.5],[-.85,-1.5],[-2.15,-.9],[-.85,-.9]])arq.caixa('perna',x,.38,z,.06,.76,.06,m.nogueira);
 arq.colisor(-1.5,-1.2,1.55,.85,.9);
 arq.cil(-2,.95,-1.4,.08,.1,.3,m.ouro);arq.bola(-2,1.15,-1.4,.1,m.lampadaAcesa);
 for(let i=0;i<3;i++)arq.caixa('pasta',-1.2+i*.08,.83,-1.0,.25,.03,.33,m.papel);

 const dep=sala('porao-deposito');
 for(const [x,z,s] of [[-2.4,2.6,.9],[-1.4,2.8,.7],[-2.5,1.6,.6],[2.4,-2.4,.8],[2.5,-1.5,.6]]){dep.caixa('caixote',x,s/2,z,s,s,s,m.madeiraVelha,.02);dep.colisor(x,z,s+.05,s+.05,s);}
 dep.caixa('móvel coberto',1.6,.6,2.5,1.8,1.2,.8,m.lencol,.12);dep.colisor(1.6,2.5,1.85,.85,1.2);
 for(const x of [-2.6,-1.9])dep.bola(x,.25,-.6,.32,m.pano,1,.75,1);
 dep.cil(-2.8,.55,-2.4,.22,.18,1.1,m.barro);
 dep.colisor(-2.25,-.6,1.4,.7,.5);

 const ac=sala('porao-acesso');
 ac.caixa('faixa de advertência',-2.86,2.6,0,.03,.2,2.4,m.indicadorVermelho);
 ac.caixa('placa',1.5,1.7,-1.36,.8,.45,.02,m.ferrugem);
 ac.cil(-2.6,2.7,1.2,.07,.07,.12,m.emergencia);

 finalizarSalas(salas);

 // Porta reforçada do subterrâneo (parede oeste do vestíbulo), corre para o sul.
 const portaSub=new THREE.Group();portaSub.name='porta reforçada do subterrâneo';portaSub.position.set(-9.02,yPorao,.8);nivel.add(portaSub);
 const ps=bancada(portaSub,fisica,m,mecanismos,0,acessos,true);
 const folha=ps.sub('folha',0,0,0);
 folha.caixa('chapa de aço',0,1.2,0,.14,2.4,1.62,m.metalPintado,.02);
 for(const z of [-.55,0,.55])folha.caixa('reforço',.08,1.2,z,.04,2.3,.12,m.ferro);
 const leitor=folha.sub('encaixe do medalhão',.1,1.35,.45);leitor.cil(0,0,0,.1,.1,.03,m.ouro).rotation.z=Math.PI/2;
 const luzPorta=folha.bola(.12,2.05,-.55,.04,m.indicadorVermelho);
 const colisorPorta=fisica.registrar(-9.02,.8,.2,1.62,yPorao,yPorao+2.4);
 fisica.areas.push({x:-10.5,z:.8,l:2.6,p:3,minY:yPorao-4,maxY:yPorao+3,permite:()=>acessos.permite('subterraneo')});
 tornarInterativo(portaSub,()=>acessos.permite('subterraneo')?'':'Examinar porta reforçada',()=>{
  if(acessos.permite('subterraneo'))return;
  if(!energia.disponivel){prog.avisar('A porta está sem energia. O leitor não responde.');return;}
  if(!prog.possui('medalhao')){prog.avisar('Um encaixe circular aguarda um medalhão com um símbolo.');return;}
  acessos.liberar('subterraneo');ctx.audio?.som('mecanismo');
  prog.concluir('subterraneo','A porta reforçada desliza. Um túnel desce sob a mansão.');
 });

 // Itens e anotações.
 const itemGrupo=(nome,x,y,z)=>{const g=new THREE.Group();g.name=nome;g.position.set(x,y,z);nivel.add(g);return g;};
 const chavePorao=itemGrupo('chave do porão',19.9,.575,4.25);grupo.add(chavePorao);
 {const ch=bancada(chavePorao,fisica,m);ch.torus(0,0,0,.03,.008,m.ferro).rotation.x=Math.PI/2;ch.caixa('haste',.08,0,0,.11,.014,.014,m.ferro);ch.caixa('dente',.12,0,.015,.02,.014,.03,m.ferro);}
 prog.item('chave-porao','Chave do porão','Chave de ferro com uma etiqueta: "porão".',chavePorao);
 const bobina=itemGrupo('bobina de ignição',21.8,yPorao+.98,-6.95);
 {const b=bancada(bobina,fisica,m);b.cil(0,.05,0,.06,.06,.18,m.cobre).rotation.z=Math.PI/2;b.cil(.11,.05,0,.025,.025,.06,m.ceramica).rotation.z=Math.PI/2;}
 prog.item('bobina','Bobina de ignição','Peça de reposição do gerador, enrolada em fio de cobre. Encaixa no compartimento de ignição do painel.',bobina);
 const caderno=itemGrupo('caderno do zelador',5.75,yPorao+.83,4.5);
 {const c=bancada(caderno,fisica,m);c.caixa('capa',0,0,0,.22,.03,.3,m.couro);c.caixa('folhas',0,.017,0,.2,.012,.28,m.papel);}
 prog.item('caderno-zelador','Caderno do zelador','',caderno);

 prog.registrarEstado('porao',()=>({caixoteAberto,bobinaInstalada:bobinaInstalada.visible}),dados=>{
  caixoteAberto=dados?.caixoteAberto===true;tampaCaixote.grupo.rotation.x=caixoteAberto?-1.9:0;
  chavePorao.visible=caixoteAberto&&!prog.possui('chave-porao');
  bobinaInstalada.visible=prog.resolvido('gerador')||dados?.bobinaInstalada===true&&prog.possui('bobina');
  if(ctx.audio)ctx.audio.geradorLigado=prog.resolvido('gerador');
 });
 let tempoGerador=0;
 prog.aoAtualizar((dt,pos)=>{
  aberturaAlcapao=THREE.MathUtils.damp(aberturaAlcapao,acessos.permite('porao')?1:0,4,dt||.016);
  tampa.grupo.rotation.z=aberturaAlcapao*1.95;
  const aberta=acessos.permite('subterraneo');colisorPorta.ativo=!aberta;
  folha.grupo.position.z=THREE.MathUtils.damp(folha.grupo.position.z,aberta?-1.55:0,3,dt||.016);
  luzPorta.material=aberta?m.indicadorVerde:m.indicadorVermelho;
  alavanca.grupo.rotation.x=THREE.MathUtils.damp(alavanca.grupo.rotation.x,prog.resolvido('gerador')?-1.1:0,6,dt||.016);
  const ligado=energia.disponivel;
  m.lampadaAcesa.emissiveIntensity=ligado?2.2:0;m.indicadorVerde.emissiveIntensity=ligado?1.8:0;
  for(let i=0;i<indicadores.length;i+=2){indicadores[i].visible=ligado;indicadores[i+1].visible=!ligado;}
  if(ligado){tempoGerador+=dt;volante.grupo.rotation.x=tempoGerador*9;}
  const noNivel=pos.y<-.6&&pos.y>-5.2&&pos.x>-9.2;
  nivel.visible=noNivel||Math.hypot(pos.x-cx,pos.z-5)<7||pos.y<-.6&&pos.y>-5.2&&pos.x>-16;
  atualizarVisibilidade(salas,pos,noNivel);
 });
 prog.aoReiniciar(()=>{
  caixoteAberto=false;tampaCaixote.grupo.rotation.x=0;chavePorao.visible=false;
  bobinaInstalada.visible=false;alavanca.grupo.rotation.x=0;tempoGerador=0;if(ctx.audio)ctx.audio.geradorLigado=false;vibracao=0;
 });
 chavePorao.visible=false;
 const luzServico=()=>energia.disponivel;
 const escadaLuz=ancora(cx,yPorao+1.6,3,0xc8a57a,7);escadaLuz.faixa=[yPorao-1,1.2];
 const novas=[
  ancora(2,yPorao+2.5,.8,0xffd7a0,30,luzServico),ancora(11,yPorao+2.5,.8,0xffd7a0,30,luzServico),ancora(20,yPorao+2.5,.8,0xffd7a0,30,luzServico),
  ancora(14.5,yPorao+2.6,-4,0xffe0b0,28,luzServico),ancora(21.5,yPorao+2.6,-4,0xffe0b0,26,luzServico),ancora(.5,yPorao+2.6,-4,0xffe0b0,22,luzServico),
  ancora(7.5,yPorao+2.6,-4,0xffc890,18,luzServico),ancora(7.5,yPorao+2.6,5.8,0xffe0b0,22,luzServico),ancora(21.5,yPorao+2.6,5.8,0xffe0b0,18,luzServico),
  ancora(-6,yPorao+2.6,.8,0xff3a2a,9)
 ];
 for(const a of novas){a.faixa=[yPorao-1,-.3];ancoras.push(a);}
 ancoras.push(escadaLuz);
 return {nivel,salas};
}
