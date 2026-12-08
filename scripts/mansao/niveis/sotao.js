import * as THREE from 'three';
import {bancada,compactarCenario} from '../terreo/cenografia.js';
import {alturaSuperior} from '../superior/planta.js';
import {construirSalas,finalizarSalas,atualizarVisibilidade,ancora,tornarInterativo} from './construtor.js';

// Nível 04 — Sótão, sobre a ala leste do andar superior. Acesso pelo alçapão do corredor dos quartos.
export const ySotao=7.1,alturaSotao=2.5;
export const salasSotao=[
 {id:'sotao-principal',nome:'Sótão principal',x:18.5,z:5,l:13,p:10,altura:2.9,semPiso:true},
 {id:'sotao-arquivo',nome:'Arquivo familiar',x:8,z:2.5,l:8,p:5},
 {id:'sotao-deposito',nome:'Depósito de objetos antigos',x:8,z:7.5,l:8,p:5},
 {id:'sotao-esquecidos',nome:'Quarto de objetos esquecidos',x:0,z:5,l:8,p:10},
 {id:'sotao-secreto',nome:'Compartimento secreto',x:-5.5,z:5,l:3,p:4}
];
const portas=[{x:12,z:2.5},{x:12,z:7.5},{x:4,z:2.5},{x:4,z:7.5},{x:-4,z:5,largura:1.2,altura:2.1}];
// Escada ao longo de x, sob o vão do teto do corredor (x 21.9–24.7, z 0.3–1.5 no mundo).
// A escada começa em x 21.25 para manter livre a passagem ao lado da porta aberta da sala de costura.
const escada={x0:21.25,x1:24.4,z:.9,largura:1.1},vao={x0:21.9,x1:24.4,z0:.3,z1:1.5};
const retratos=[
 {numero:'III',letra:'T',x:15,z:9.55,rot:Math.PI},
 {numero:'I',letra:'L',x:24.45,z:6.5,rot:-Math.PI/2},
 {numero:'IV',letra:'E',x:4.6,z:9.55,rot:Math.PI},
 {numero:'II',letra:'E',x:12.6,z:4.2,rot:Math.PI/2}
];

function texturaRetrato(numero,letra,indice){
 const c=document.createElement('canvas');c.width=128;c.height=160;const g=c.getContext('2d');
 const fundo=['#3d3228','#2e3a35','#3a2f3a','#33302a'][indice%4];
 g.fillStyle=fundo;g.fillRect(0,0,128,160);
 g.fillStyle='#6b5a48';g.beginPath();g.ellipse(64,70,28,36,0,0,Math.PI*2);g.fill();
 g.fillStyle='#21190f';g.fillRect(30,100,68,60);
 g.fillStyle='#d9c28f';g.font='bold 26px Georgia';g.textAlign='center';g.fillText(numero,64,30);
 g.font='bold 40px Georgia';g.fillStyle='#e8d49c';g.fillText(letra,64,150);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}

export function construirSotao(ctx){
 const {fisica,grupo,mecanismos,acessos,m,progressao:prog,ancoras}=ctx;
 const nivel=new THREE.Group();nivel.name='Nível · Sótão';grupo.add(nivel);
 const salas=construirSalas(nivel,fisica,m,mecanismos,acessos,{y:ySotao,altura:alturaSotao,salas:salasSotao,portas,parede:m.madeiraVelha,piso:m.tabua,teto:m.madeiraVelha});
 const sala=id=>salas.find(s=>s.sala.id===id).h;
 const lua=new THREE.MeshStandardMaterial({color:0x223048,emissive:0x8fb0e8,emissiveIntensity:.9});

 // Piso do sótão principal com o vão da escada; pisos físicos em três partes ao redor do vão.
 const pri=sala('sotao-principal'),cxP=18.5,czP=5;
 pri.caixaComVao('piso',0,-.06,0,13,.12,10,m.tabua,{x0:vao.x0-cxP,x1:vao.x1-cxP,z0:vao.z0-czP,z1:vao.z1-czP});
 pri.caixa('patamar',24.55-cxP,-.06,vao.z0+.6-czP,.3,.12,1.2,m.tabua);
 fisica.registrarPiso(18.5,5.75,13,8.5,ySotao);
 fisica.registrarPiso((12+vao.x0)/2,.75,vao.x0-12,1.5,ySotao);
 fisica.registrarPiso((vao.x1+25)/2,.75,25-vao.x1,1.5,ySotao);
 // Guarda-corpo do vão no sótão (lados oeste e norte); o lado leste é a saída da escada.
 pri.linha([vao.x0-cxP-.04,.95,vao.z0-czP],[vao.x0-cxP-.04,.95,vao.z1-czP],.025,m.madeiraVelha);
 pri.linha([vao.x0-cxP,.95,vao.z1-czP+.04],[vao.x1-cxP-.6,.95,vao.z1-czP+.04],.025,m.madeiraVelha);
 for(const [x,z] of [[vao.x0,vao.z0],[vao.x0,vao.z1],[vao.x1-.6,vao.z1]])pri.caixa('balaústre',x-cxP,.48,z-czP,.06,.96,.06,m.madeiraVelha);
 fisica.registrar(vao.x0-.05,(vao.z0+vao.z1)/2,.1,vao.z1-vao.z0,ySotao,ySotao+1);
 fisica.registrar((vao.x0+vao.x1-.6)/2,vao.z1+.05,vao.x1-.6-vao.x0,.1,ySotao,ySotao+1);

 // Escada do corredor ao sótão (mundo).
 const esc=new THREE.Group();esc.name='escada do sótão';grupo.add(esc);
 const e=bancada(esc,fisica,m,mecanismos,0,acessos,false),h=ySotao-alturaSuperior,n=16,passo=(escada.x1-escada.x0)/n;
 for(let i=0;i<n;i++){
  const x=escada.x0+passo*(i+.5),topo=alturaSuperior+h*(i+1)/n;
  e.caixa('degrau do sótão',x,topo-.04,escada.z,passo+.02,.08,escada.largura,m.madeiraVelha);
  e.caixa('espelho do degrau',x+passo/2-.02,topo-.2,escada.z,.03,.28,escada.largura,m.madeiraVelha);
 }
 for(const lado of [-1,1]){
  const z=escada.z+lado*(escada.largura/2+.03),comp=Math.hypot(escada.x1-escada.x0,h);
  const longarina=e.caixa('longarina',(escada.x0+escada.x1)/2,alturaSuperior+h/2-.15,z,comp,.22,.05,m.madeiraVelha);longarina.rotation.z=Math.atan2(h,escada.x1-escada.x0);
 }
 e.linha([escada.x0+.1,alturaSuperior+.95,escada.z+.6],[escada.x1,ySotao+.95,escada.z+.6],.022,m.ferro);
 for(let k=0;k<=3;k++){const x=escada.x0+.1+k*(escada.x1-escada.x0-.1)/3,yb=alturaSuperior+h*(x-escada.x0)/(escada.x1-escada.x0);e.linha([x,yb,escada.z+.6],[x,yb+.95,escada.z+.6],.015,m.ferro);}
 fisica.registrarRampa(escada.z,escada.largura,escada.x0,escada.x1,h,alturaSuperior,'x');
 compactarCenario(esc);
 // Bloqueia a passagem sob a parte alta da escada para quem está no piso do corredor.
 fisica.registrar((21.9+escada.x1)/2,escada.z,escada.x1-21.9,escada.largura,alturaSuperior,alturaSuperior+.46);
 fisica.areas.push({x:(21.6+escada.x1)/2,z:escada.z,l:escada.x1-21.6,p:escada.largura,minY:alturaSuperior,maxY:ySotao+.2,permite:()=>acessos.permite('sotao')});

 // Alçapão do corredor (construído em superior/arquitetura.js): passa a ser controlado aqui.
 let alcapao=null;grupo.traverse(o=>{if(o.userData.alcapaoSotao)alcapao=o.userData.alcapaoSotao;});
 let abertura=0;
 if(alcapao){
  esc.attach(alcapao.grupo);delete alcapao.grupo.userData.avisoMansao;
  tornarInterativo(alcapao.grupo,()=>acessos.permite('sotao')?'':'Examinar alçapão do sótão',()=>{
   if(acessos.permite('sotao'))return;
   if(!prog.possui('chave-sotao')){prog.avisar('O alçapão do sótão está trancado por uma fechadura antiga.');return;}
   acessos.liberar('sotao');ctx.audio?.som('mecanismo');
   prog.concluir('sotao','O alçapão cede. Uma escada leva ao sótão.');
  });
 }

 // Capítulo 4 no andar superior: diário no quarto principal e cofre do escritório particular.
 const diario=new THREE.Group();diario.name='diário da família';diario.position.set(-5.2,alturaSuperior+.833,9.05);diario.rotation.y=.1;grupo.add(diario);
 {const d=bancada(diario,fisica,m);d.caixa('capa do diário',0,0,0,.2,.035,.27,m.vinho);d.caixa('páginas',.005,.002,0,.18,.03,.25,m.papel);}
 prog.item('diario','Diário da família','',diario);
 const chaveSotao=new THREE.Group();chaveSotao.name='chave do sótão';chaveSotao.position.set(16.9,alturaSuperior+1.13,4.85);grupo.add(chaveSotao);
 {const c=bancada(chaveSotao,fisica,m);c.torus(0,0,0,.028,.007,m.ouro).rotation.x=Math.PI/2;c.caixa('haste',.08,0,0,.11,.012,.012,m.ouro);c.caixa('dente',.12,0,.014,.02,.012,.026,m.ouro);}
 prog.item('chave-sotao','Chave do sótão','Chave de latão com cabeça trabalhada.',chaveSotao);
 let cofre=null;grupo.traverse(o=>{if(o.name==='cofre de documentos confidenciais')cofre=o;});
 if(cofre)tornarInterativo(cofre,()=>prog.resolvido('cofre-particular')?'':'Usar cofre de documentos',()=>{
  if(prog.resolvido('cofre-particular'))return;
  prog.abrirPainel({titulo:'COFRE DO ESCRITÓRIO PARTICULAR',texto:'Um mostrador de quatro algarismos. Uma plaqueta gravada: "dia e mês".',
   campos:[{tipo:'texto',rotulo:'Combinação',tamanho:4,numerico:true}],botao:'Girar maçaneta',
   validar:([v])=>{
    // Requisitos explícitos: o jogador vê exatamente o que ainda falta.
    const requisitos=[['diario','o diário da família (quarto principal)'],['bilhetes','os bilhetes da mala do visitante (quarto de hóspedes)'],['registro-interditado','a comparação dos registros do quarto interditado']];
    const faltam=requisitos.filter(([id])=>!prog.resolvido(id)).map(([,t])=>t);
    if(faltam.length){ctx.audio?.som('trancada');return {ok:false,mensagem:'Os ferrolhos internos não cedem. Antes de abrir os documentos, ainda falta: '+faltam.join('; ')+'.'};}
    if(v!=='2310'){ctx.audio?.som('mecanismo');return {ok:false,mensagem:'A maçaneta não cede.'};}
    chaveSotao.visible=!prog.possui('chave-sotao');ctx.audio?.som('mecanismo');
    prog.concluir('cofre-particular','O cofre se abre. Dentro, uma chave de latão.');
    return {ok:true,mensagem:'Clique. A porta blindada se abre.'};
   }});
 });

 // --- Decoração do sótão (coordenadas locais) ---
 for(const {h:s,sala:sl} of salas){
  const alt=sl.altura??alturaSotao;
  for(let x=-sl.l/2+1;x<sl.l/2;x+=2){s.caixa('tesoura do telhado',x,alt-.12,0,.14,.18,sl.p-.15,m.madeiraVelha);s.caixa('pendural',x,alt-.5,0,.1,.6,.1,m.madeiraVelha);}
 }
 pri.cil(-2,1.7,4.86,.38,.38,.03,lua).rotation.x=Math.PI/2;pri.torus(-2,1.7,4.84,.4,.04,m.madeiraVelha);
 for(const [x,z,s] of [[-5.5,-3.8,.7],[-4.6,-4,.55],[-5.4,3.6,.8]]){pri.caixa('caixa velha',x,s/2,z,s,s,s,m.papelVelho,.02);pri.colisor(x,z,s+.05,s+.05,s);}
 pri.caixa('móvel coberto',1.5,.55,3.8,2,1.1,.9,m.lencol,.14);pri.colisor(1.5,3.8,2.05,.95,1.1);
 pri.caixa('baú de viagem',-1,.3,-4.3,1,.6,.55,m.couro,.04);pri.colisor(-1,-4.3,1.05,.6,.6);
 pri.cil(-3,.6,-4.2,.25,.32,1.2,m.lencol);pri.colisor(-3,-4.2,.7,.7,1.2);
 const arq=sala('sotao-arquivo');
 for(const x of [-3,-1.8]){arq.caixa('estante de arquivo',x,1,-2.2,1.1,2,.45,m.madeiraVelha);for(let y=.3;y<2;y+=.45)for(let i=0;i<4;i++)arq.caixa('caixa de documentos',x-.4+i*.27,y+.12,-2.2,.22,.25,.38,m.papelVelho);}
 arq.colisor(-2.4,-2.2,2.4,.5,2);
 arq.caixa('mesa',1.5,.75,-1.5,1.4,.06,.8,m.nogueira);arq.cil(1.5,.38,-1.5,.06,.1,.72,m.nogueira);arq.colisor(1.5,-1.5,1.45,.85,.9);
 const album=arq.sub('álbum da família',1.4,.8,-1.5);album.caixa('álbum',0,0,0,.4,.05,.3,m.couro);album.caixa('foto',.05,.03,0,.18,.005,.13,m.papel);
 for(const f of [...album.grupo.children])album.grupo.remove(f);prog.item('album-familia','Álbum da família','',album.grupo);
 arq.caixa('baú de cartas',2.8,.3,1.8,.9,.6,.6,m.nogueira,.03);arq.colisor(2.8,1.8,.95,.65,.6);
 const dep=sala('sotao-deposito');
 dep.caixa('cavalo de balanço',-2.5,.45,1.5,.9,.6,.25,m.madeira,.06);dep.colisor(-2.5,1.5,1,.4,.9);
 dep.caixa('espelho coberto',2.8,1,1.8,1.1,1.8,.12,m.lencol,.05);dep.colisor(2.8,1.8,1.2,.3,1.8);
 for(const [x,z] of [[-.5,1.7],[.5,1.8],[1.2,-1.7]]){dep.caixa('mala antiga',x,.2,z,.7,.4,.45,m.couro,.04);dep.colisor(x,z,.75,.5,.4);}
 dep.cil(-3,.5,-1.6,.3,.3,1,m.ferrugem);dep.colisor(-3,-1.6,.65,.65,1);
 const esq=sala('sotao-esquecidos');
 esq.caixa('cama desmontada',-2.4,.4,3.5,2,.8,.25,m.madeiraVelha);esq.colisor(-2.4,3.5,2.05,.35,.8);
 esq.caixa('cadeira de rodas coberta',2.5,.5,-3.5,.8,1,.8,m.lencol,.12);esq.colisor(2.5,-3.5,.85,.85,1);
 for(let i=0;i<5;i++)esq.caixa('moldura vazia',1.8+i*.35,.5,4.6,.05,.8,.6,m.moldura,.01);
 esq.colisor(2.5,4.6,1.9,.3,1);
 esq.cil(0,1.7,4.86,.35,.35,.03,lua).rotation.x=Math.PI/2;
 const sec=sala('sotao-secreto');
 sec.caixa('pedestal',0,.5,0,.5,1,.5,m.marmoreEscuro??m.madeiraVelha);sec.colisor(0,0,.55,.55,1);
 for(const z of [-1.5,1.5])sec.caixa('prateleira com frascos',-1.2,1.2,z,.35,.04,.6,m.madeiraVelha);

 // Retratos cobertos: cada lençol retirado revela algarismo romano e letra.
 const revelados=new Set(),capas=[];
 retratos.forEach((r,i)=>{
  const g=new THREE.Group();g.name='retrato coberto '+r.numero;g.position.set(r.x,ySotao,r.z);g.rotation.y=r.rot;nivel.add(g);
  const q=bancada(g,fisica,m);
  q.caixa('moldura do retrato',0,1.4,0,.8,1,.06,m.moldura,.01);
  const tela=new THREE.Mesh(new THREE.PlaneGeometry(.66,.84),new THREE.MeshStandardMaterial({map:texturaRetrato(r.numero,r.letra,i),roughness:.8}));tela.position.set(0,1.4,.035);g.add(tela);
  const capa=q.caixa('lençol sobre o retrato',0,1.33,.08,.92,1.22,.05,m.lencol,.02);capas.push(capa);
  tornarInterativo(g,()=>capa.visible?'Retirar lençol':'',()=>{
   if(!capa.visible)return;capa.visible=false;revelados.add(i);ctx.audio?.som('interacao');prog.aoSalvar?.();
   prog.avisar('Retrato '+r.numero+': no canto da pintura, a letra "'+r.letra+'".');
   if(revelados.size===retratos.length)prog.concluir('retratos','Quatro retratos, quatro letras. A ordem está nos algarismos.');
  });
 });

 prog.registrarEstado('sotao',()=>({retratos:[...revelados]}),dados=>{
  revelados.clear();for(const n of dados?.retratos??[])if(Number.isInteger(n)&&n>=0&&n<capas.length)revelados.add(n);
  if(prog.resolvido('retratos'))capas.forEach((_,n)=>revelados.add(n));
  capas.forEach((c,n)=>c.visible=!revelados.has(n));
  chaveSotao.visible=prog.resolvido('cofre-particular')&&!prog.possui('chave-sotao');
 });
 finalizarSalas(salas);

 // Painel entalhado que oculta o compartimento secreto (parede oeste do quarto de objetos esquecidos).
 const painel=new THREE.Group();painel.name='painel entalhado';painel.position.set(-3.88,ySotao,5);nivel.add(painel);
 const pn=bancada(painel,fisica,m);const folha=pn.sub('folha do painel',0,0,0);
 folha.caixa('painel de madeira',0,1.05,0,.1,2.1,1.3,m.nogueira,.02);
 for(let i=0;i<4;i++)folha.caixa('placa de letra',.06,1.35,-.42+i*.28,.02,.2,.2,m.ouro);
 const colisorPainel=fisica.registrar(-3.9,5,.2,1.3,ySotao,ySotao+2.1);
 tornarInterativo(painel,()=>prog.resolvido('compartimento')?'':'Examinar painel entalhado',()=>{
  if(prog.resolvido('compartimento'))return;
  prog.abrirPainel({titulo:'PAINEL ENTALHADO',texto:'Quatro placas de latão giram e mostram letras. Gravado acima: "O que se bebe para esquecer".',
   campos:[{tipo:'texto',rotulo:'Palavra',tamanho:4}],botao:'Pressionar placas',
   validar:([v])=>{
    if(!prog.resolvido('retratos'))return {ok:false,mensagem:'Revele primeiro os quatro retratos para estabelecer a ordem das letras.'};
    if(v!=='LETE'){ctx.audio?.som('mecanismo');return {ok:false,mensagem:'As placas voltam à posição inicial.'};}
    ctx.audio?.som('mecanismo');prog.concluir('compartimento','O painel desliza e revela um compartimento escondido.');
    return {ok:true,mensagem:'Um trinco se solta atrás da madeira.'};
   }});
 });
 const medalhao=new THREE.Group();medalhao.name='medalhão';medalhao.position.set(-5.5,ySotao+1.04,5);nivel.add(medalhao);
 {const md=bancada(medalhao,fisica,m);md.cil(0,0,0,.09,.09,.02,m.ouro);md.torus(0,.012,0,.06,.008,m.escuro).rotation.x=Math.PI/2;md.bola(0,.015,0,.02,m.jade);}
 prog.item('medalhao','Medalhão do rio Lete','Medalhão de ouro com o símbolo de um olho sobre ondas. No verso, um encaixe circular gravado.',medalhao);

 // Poeira ao luar: pontos estáticos, sem luz extra.
 const pos=new Float32Array(420*3);for(let i=0;i<420;i++){pos[i*3]=-6+Math.random()*31;pos[i*3+1]=ySotao+.2+Math.random()*2.3;pos[i*3+2]=Math.random()*10;}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const poeira=new THREE.Points(geo,new THREE.PointsMaterial({color:0xc9d4e8,size:.018,transparent:true,opacity:.45,depthWrite:false}));poeira.name='poeira do sótão';nivel.add(poeira);

 const aberto=()=>acessos.permite('sotao');
 prog.aoAtualizar((dt,p)=>{
  abertura=THREE.MathUtils.damp(abertura,aberto()?1:0,3,dt||.016);
  if(alcapao){alcapao.tampa.rotation.z=abertura*Math.PI;alcapao.tampa.position.y=abertura*.24;}
  const secreto=prog.resolvido('compartimento');colisorPainel.ativo=!secreto;
  folha.grupo.position.z=THREE.MathUtils.damp(folha.grupo.position.z,secreto?-1.25:0,3,dt||.016);
  const noNivel=p.y>ySotao+.6;
  nivel.visible=noNivel||(p.y>alturaSuperior+.4&&abertura>.05&&Math.hypot(p.x-23,p.z-1)<9);
  atualizarVisibilidade(salas,p,noNivel);
  poeira.rotation.y=Math.sin(performance.now()*.00005)*.01;
 });
 prog.aoReiniciar(()=>{
  revelados.clear();for(const c of capas)c.visible=true;chaveSotao.visible=false;folha.grupo.position.z=0;
 });
 chaveSotao.visible=false;
 const faixa=[ySotao+.6,ySotao+4];
 for(const a of [
  ancora(18.5,ySotao+2.3,6.5,0x9fbcf0,40,undefined,12),ancora(0,ySotao+2.1,6.5,0x9fbcf0,32,undefined,11),ancora(8,ySotao+2,5,0x8aa6dc,22),
  ancora(-5.5,ySotao+2,5,0xb48a50,14,()=>prog.resolvido('compartimento'),5),ancora(23,ySotao+1.2,1,0xc8a57a,10)
 ]){a.faixa=faixa;ancoras.push(a);}
 // A luz da escada ajuda a subida a partir do corredor.
 const subida=ancora(22.5,ySotao-.5,.9,0xc8a57a,7,aberto,6);subida.faixa=[alturaSuperior+.8,ySotao+.6];ancoras.push(subida);
 return {nivel,salas};
}
