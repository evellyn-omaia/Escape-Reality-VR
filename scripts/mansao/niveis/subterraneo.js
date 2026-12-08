import * as THREE from 'three';
import {bancada} from '../terreo/cenografia.js';
import {yPorao} from './porao.js';
import {construirSalas,finalizarSalas,atualizarVisibilidade,ancora,tornarInterativo} from './construtor.js';

// Nível 03 — Subterrâneo (instalação científica). O túnel desce da porta reforçada do porão (x = -9).
export const ySub=-6.4,alturaSub=3;
export const salasSub=[
 {id:'sub-seguranca',nome:'Corredor de segurança',x:-22,z:.8,l:14,p:3},
 {id:'sub-controle',nome:'Sala de controle',x:-18.5,z:-4.2,l:7,p:7},
 {id:'sub-pesquisas',nome:'Arquivo de pesquisas',x:-25.5,z:-4.2,l:7,p:7},
 {id:'sub-laboratorio',nome:'Laboratório experimental',x:-18.5,z:5.8,l:7,p:7},
 {id:'sub-camara',nome:'Câmara de experimentos',x:-25.5,z:5.8,l:7,p:7},
 {id:'sub-final',nome:'Sala final',x:-32.5,z:.8,l:7,p:7,altura:3.6}
];
const portas=[
 {x:-18.5,z:-.7},{x:-25.5,z:-.7},{x:-18.5,z:2.3},{x:-25.5,z:2.3,largura:1.6,altura:2.4},
 {x:-29,z:.8,largura:1.6,altura:2.4},{x:-15,z:.8,largura:2.4,altura:2.9}
];
const tunel={x0:-15,x1:-9,z:.8,largura:2.6};
const protocolo=['7','3','9'];

export function construirSubterraneo(ctx){
 const {fisica,grupo,mecanismos,acessos,energia,m,progressao:prog,ancoras}=ctx;
 const nivel=new THREE.Group();nivel.name='Nível · Subterrâneo';grupo.add(nivel);
 const salas=construirSalas(nivel,fisica,m,mecanismos,acessos,{y:ySub,altura:alturaSub,salas:salasSub,portas,parede:m.concreto,piso:m.concretoEscuro,teto:m.concretoEscuro});
 const sala=id=>salas.find(s=>s.sala.id===id).h;

 // Túnel de entrada: rampa ao longo de x, de y -3.4 (porão) a -6.4.
 const t=new THREE.Group();t.name='Túnel de entrada';nivel.add(t);
 const tb=bancada(t,fisica,m,mecanismos,0,acessos,false),comp=tunel.x1-tunel.x0,desnivel=yPorao-ySub,cx=(tunel.x0+tunel.x1)/2;
 const piso=tb.caixa('piso do túnel',cx,(yPorao+ySub)/2-.08,tunel.z,Math.hypot(comp,desnivel),.14,tunel.largura,m.concretoEscuro);piso.rotation.z=Math.atan2(desnivel,comp);
 for(const lado of [-1,1]){
  const z=tunel.z+lado*(tunel.largura/2+.06);
  tb.caixa('parede do túnel',cx,(ySub-.1-.6)/2,z,comp,-.6-ySub+.1,.12,m.concreto);
  fisica.registrar(cx,z,comp,.12,ySub-.2,-.6);
  tb.linha([tunel.x0,ySub+2.4,z-lado*.1],[tunel.x1,yPorao+2.4,z-lado*.1],.05,m.metal);
 }
 tb.caixa('teto do túnel',cx,-.55,tunel.z,comp,.1,tunel.largura+.24,m.concretoEscuro);
 tb.caixa('fechamento do túnel',tunel.x0-.06,(ySub+alturaSub-.6)/2,tunel.z,.12,-.6-ySub-alturaSub,tunel.largura+.24,m.concreto);
 for(let i=0;i<4;i++){const x=tunel.x0+.8+i*1.5,yb=ySub+desnivel*(x-tunel.x0)/comp;tb.caixa('faixa de segurança',x,yb+.01,tunel.z,.12,.02,tunel.largura-.2,m.indicadorVermelho);tb.bola(x,yb+2.35,tunel.z+1.2,.05,m.emergencia);}
 fisica.registrarRampa(tunel.z,tunel.largura,tunel.x1,tunel.x0,-desnivel,yPorao,'x');

 // --- Decoração ---
 const seg=sala('sub-seguranca');
 for(const x of [-5,0,5]){seg.caixa('luminária tubular',x,2.9,0,1.4,.06,.14,m.lampadaAcesa);}
 seg.linha([-6.8,2.6,-1.3],[6.8,2.6,-1.3],.06,m.metal);seg.linha([-6.8,2.75,-1.3],[6.8,2.75,-1.3],.04,m.metalPintado);
 seg.caixa('catraca de segurança',0,.5,-1,.3,1,.6,m.metal,.03);seg.colisor(0,-1,.35,.65,1);
 seg.caixa('câmera de vigilância',6.6,2.6,1.2,.25,.15,.15,m.escuro,.02);
 seg.caixa('placa: Projeto M.',-6.86,1.9,0,.03,.4,1.1,m.metalPintado);
 const ctr=sala('sub-controle');
 ctr.caixa('console principal',0,.5,-2.9,4.4,1,.9,m.metalPintado,.04);ctr.colisor(0,-2.9,4.5,1,1);
 for(let i=0;i<5;i++){const tela=ctr.caixa('monitor',-1.8+i*.9,1.45,-3.2,.8,.55,.06,m.telaApagada);tela.userData.telaControle=true;}
 for(let i=0;i<12;i++)ctr.bola(-2+i*.36,1.02,-2.55,.03,i%3?m.indicadorVerde:m.indicadorVermelho);
 ctr.caixa('rack de servidores',-3,1.1,1.8,.7,2.2,1.2,m.escuro,.03);ctr.colisor(-3,1.8,.75,1.25,2.2);
 for(let y=.3;y<2.1;y+=.25)ctr.caixa('led do rack',-2.64,y,1.8,.01,.03,.9,m.indicadorVerde);
 ctr.caixa('mesa',2.2,.75,1.8,1.4,.06,.8,m.metal);ctr.cil(2.2,.37,1.8,.06,.06,.74,m.metal);ctr.colisor(2.2,1.8,1.45,.85,.9);
 const pes=sala('sub-pesquisas');
 for(const x of [-2.6,-1.4,-.2,1]){pes.caixa('arquivo de aço',x,.75,-3.1,1.05,1.5,.6,m.metalPintado,.02);for(let k=0;k<3;k++)pes.caixa('gaveta',x,.3+k*.45,-2.79,.9,.36,.02,m.metal);}
 pes.colisor(-.8,-3.1,4.7,.65,1.5);
 pes.caixa('mesa de leitura',1.8,.76,.8,1.6,.06,.9,m.metal);pes.cil(1.8,.38,.8,.06,.06,.74,m.metal);pes.colisor(1.8,.8,1.65,.95,.9);
 pes.caixa('quadro de anotações',-3.36,1.6,.8,.04,1.1,2.2,m.papelVelho);
 for(let i=0;i<6;i++)pes.caixa('ficha presa',-3.33,1.3+(i%2)*.4,0+i*.32,.01,.25,.2,m.papel);
 const lab=sala('sub-laboratorio');
 for(const z of [-1,1.6]){lab.caixa('bancada de laboratório',.3,.9,z,3.4,.08,.9,m.metal);lab.caixa('gabinete',.3,.43,z,3.3,.86,.8,m.metalPintado);lab.colisor(.3,z,3.45,.95,1);
  for(let i=0;i<5;i++){lab.cil(-1+i*.6,1.06,z,.06,.06,.25,m.vidroLab);lab.cil(-1+i*.6,1.0,z,.055,.055,.12,m.liquido);}}
 lab.caixa('cilindro de contenção',-2.6,1.1,-2.7,.01,.01,.01,m.metal);lab.cil(-2.6,1.1,-2.7,.45,.45,2.2,m.vidroLab);lab.cil(-2.6,.8,-2.7,.4,.4,1.5,m.liquido);lab.cil(-2.6,2.25,-2.7,.5,.5,.12,m.metal);lab.cil(-2.6,.05,-2.7,.5,.5,.1,m.metal);lab.colisor(-2.6,-2.7,1,1,2.3);
 const cam=sala('sub-camara');
 cam.cil(0,.06,.2,1.6,1.6,.12,m.metal);
 const anel=cam.torus(0,1.5,.2,1.25,.08,m.metalPintado);anel.rotation.x=Math.PI/2;
 cam.caixa('cadeira de experimentos',0,.55,.2,.7,.5,.7,m.couro,.06);cam.caixa('encosto',0,1.05,.5,.7,.9,.12,m.couro,.04);cam.colisor(0,.3,.8,.85,1.2);
 for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5])cam.linha([Math.cos(a)*1.25,0,.2+Math.sin(a)*1.25],[Math.cos(a)*1.25,1.5,.2+Math.sin(a)*1.25],.04,m.metal);
 const fin=sala('sub-final');
 fin.cil(0,.1,0,1.2,1.4,.2,m.metal);fin.colisor(0,0,1.6,1.6,1.2);
 for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;fin.caixa('arquivo de memória',Math.cos(a)*3,1.2,Math.sin(a)*3,.5,2.4,.5,m.metalPintado,.03).rotation.y=-a;fin.colisor(Math.cos(a)*3,Math.sin(a)*3,.55,.55,2.4);}
 for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;fin.caixa('fita de memória',Math.cos(a)*2.74,1.6,Math.sin(a)*2.74,.03,.8,.3,m.tela);}

 finalizarSalas(salas);

 // Portas deslizantes controladas pelos enigmas.
 const portaDeslizante=(nome,x,z,eixo,id)=>{
  const g=new THREE.Group();g.name=nome;g.position.set(x,ySub,z);nivel.add(g);
  const pb=bancada(g,fisica,m);const folha=pb.sub('folha',0,0,0);
  const [lx,lz]=eixo==='x'?[1.62,.14]:[.14,1.62];
  folha.caixa('folha de aço',0,1.2,0,lx,2.4,lz,m.metalPintado,.02);
  folha.caixa('visor',0,1.7,0,eixo==='x'?.5:.16,.25,eixo==='x'?.16:.5,m.vidroLab);
  const luz=folha.bola(eixo==='x'?.6:.09,2.1,eixo==='x'?.09:.6,.04,m.indicadorVermelho);
  const colisor=fisica.registrar(x,z,lx+.04,lz+.04,ySub,ySub+2.4);
  return {g,folha,luz,colisor,eixo,id};
 };
 const portaCamara=portaDeslizante('porta da câmara',-25.5,2.3,'x','camara');
 const portaFinal=portaDeslizante('porta da sala final',-29,.8,'z','final');
 fisica.areas.push({x:-32.5,z:.8,l:7,p:7,minY:ySub-.2,maxY:ySub+3.6,permite:()=>prog.enigmas.podeFinalizar()});
 tornarInterativo(portaCamara.g,()=>acessos.permite('camara')?'':'Examinar porta da câmara',()=>{if(!acessos.permite('camara'))prog.avisar('Porta lacrada. "Liberação pelo terminal da sala de controle."');});
 tornarInterativo(portaFinal.g,()=>prog.enigmas.podeFinalizar()?'':'Examinar porta da sala final',()=>{prog.validarConclusao();});

 // Terminal da sala de controle.
 const terminal=new THREE.Group();terminal.name='terminal da sala de controle';terminal.position.set(-18.5,ySub+1,-6.85);nivel.add(terminal);
 {const tm=bancada(terminal,fisica,m);tm.caixa('teclado',0,.03,.35,.6,.04,.22,m.escuro,.01);tm.caixa('tela do terminal',0,.45,.1,.7,.5,.05,m.tela);}
 tornarInterativo(terminal,()=>prog.resolvido('terminal')?'Terminal · acesso concedido':'Usar terminal',()=>{
  if(prog.resolvido('terminal')){prog.avisar('ACESSO CONCEDIDO. Câmara de experimentos liberada.');return;}
  prog.abrirPainel({titulo:'TERMINAL · SALA DE CONTROLE',estilo:'terminal',texto:'> IDENTIFIQUE O PROJETO PARA LIBERAR A CÂMARA DE EXPERIMENTOS',
   campos:[{tipo:'texto',rotulo:'Nome do projeto',tamanho:12}],botao:'Enviar',
   validar:([v])=>{
    if(v!=='MNEMOSINE'){ctx.audio?.som('interferencia',terminal.position);return {ok:false,mensagem:'> PROJETO NÃO RECONHECIDO.'};}
    acessos.liberar('camara');ctx.audio?.som('mecanismo');prog.concluir('terminal','A porta da câmara de experimentos foi destravada.');
    return {ok:true,mensagem:'> ACESSO CONCEDIDO.'};
   }});
 });

 // Console da câmara: três reguladores (0–9).
 const consoleCamara=new THREE.Group();consoleCamara.name='console da câmara';consoleCamara.position.set(-28.2,ySub,6.5);consoleCamara.rotation.y=Math.PI/2;nivel.add(consoleCamara);
 {const cc=bancada(consoleCamara,fisica,m,mecanismos,0,acessos,true);cc.caixa('console',0,.55,0,1.4,1.1,.6,m.metalPintado,.03);cc.caixa('painel inclinado',0,1.15,.05,1.3,.05,.45,m.escuro);for(let i=0;i<3;i++)cc.cil(-.4+i*.4,1.2,.05,.07,.07,.06,m.metal);cc.colisor(0,0,1.45,.65,1.1);}
 const digitos=['0','1','2','3','4','5','6','7','8','9'];
 tornarInterativo(consoleCamara,()=>prog.resolvido('camara')?'Câmara estabilizada':'Usar console da câmara',()=>{
  if(prog.resolvido('camara'))return;
  prog.abrirPainel({titulo:'CONSOLE DA CÂMARA DE EXPERIMENTOS',estilo:'industrial',texto:'Campo instável. Ajuste os reguladores conforme o protocolo de estabilização.',
   campos:['Frequência','Intensidade','Fase'].map(r=>({tipo:'opcoes',rotulo:r,opcoes:digitos})),botao:'Estabilizar',
   validar:v=>{
    if(v.join()!==protocolo.join()){ctx.audio?.som('mecanismo');return {ok:false,mensagem:'O campo oscila e volta ao estado instável.'};}
    ctx.audio?.som('mecanismo');prog.concluir('camara','A câmara se estabiliza. A sala final aguarda a conclusão de todos os objetivos.');
    if(prog.enigmas.podeFinalizar())acessos.liberar('final');
    return {ok:true,mensagem:'Campo estável.',atraso:1400};
   }});
 });

 // Núcleo de memória: conclusão real da partida.
 const nucleo=new THREE.Group();nucleo.name='núcleo de memória';nucleo.position.set(-32.5,ySub+1.25,.8);nivel.add(nucleo);
 const brilho=new THREE.MeshStandardMaterial({color:0x6fd6ff,emissive:0x3fb8ff,emissiveIntensity:1.6,roughness:.2});
 const esfera=new THREE.Mesh(new THREE.IcosahedronGeometry(.32,1),brilho);esfera.name='núcleo';nucleo.add(esfera);
 const aro=new THREE.Mesh(new THREE.TorusGeometry(.5,.025,8,32),m.metal);aro.name='aro do núcleo';nucleo.add(aro);
 tornarInterativo(nucleo,()=>prog.interacao.finalizada?'':'Tocar o núcleo de memória',()=>{
  if(!prog.validarConclusao())return;
  // Enigma final: combina descobertas do andar superior, do quarto interditado e do sótão.
  prog.abrirPainel({titulo:'NÚCLEO DE MEMÓRIA',estilo:'terminal',
   texto:'> REGISTROS ORIGINAIS BLOQUEADOS. A restauração exige três confirmações: a data da primeira sessão, a lembrança apagada e o nome do esquecimento.',
   campos:[{tipo:'texto',rotulo:'Data da primeira sessão (dia e mês, quatro algarismos)',tamanho:4,numerico:true},{tipo:'opcoes',rotulo:'Lembrança apagada',opcoes:['Acordar','Jantar','Jardim','Dormir']},{tipo:'texto',rotulo:'Rio do esquecimento',tamanho:8}],
   botao:'Restaurar memória',
   validar:([data,lembranca,rio])=>{
    const erros=[data!=='2310'&&'data',lembranca!=='JARDIM'&&'lembrança',rio!=='LETE'&&'esquecimento'].filter(Boolean);
    if(erros.length){ctx.audio?.som('interferencia',nucleo.position);return {ok:false,mensagem:'> RESTAURAÇÃO RECUSADA. '+erros.length+' confirmação(ões) não corresponde(m) aos registros.'};}
    setTimeout(()=>prog.finalizar(),900);return {ok:true,mensagem:'> MEMÓRIA RESTAURADA.',atraso:800};
   }});
 });

 // Itens.
 const item=(nome,x,y,z)=>{const g=new THREE.Group();g.name=nome;g.position.set(x,y,z);nivel.add(g);return g;};
 const relatorio=item('relatório do projeto',-23.7,ySub+.8,-3.4);
 {const r=bancada(relatorio,fisica,m);r.caixa('pasta',0,0,0,.24,.02,.32,m.metalPintado);r.caixa('carimbo',0,.012,.05,.12,.002,.06,m.indicadorVermelho);}
 prog.item('relatorio','Relatório do projeto','',relatorio);
 const ficha=item('ficha de protocolo',-16.75,ySub+.95,7.15);
 {const f=bancada(ficha,fisica,m);f.caixa('prancheta',0,0,0,.24,.015,.32,m.madeiraVelha);f.caixa('ficha',0,.01,0,.2,.004,.27,m.papel);}
 prog.item('protocolo','Ficha de protocolo','',ficha);

 let tempo=0;
 prog.aoAtualizar((dt,p)=>{
  tempo+=dt||0;
  const pronto=prog.enigmas.podeFinalizar();
  acessos.estados.get('final').liberado=pronto;
  for(const porta of [portaCamara,portaFinal]){
   const aberta=porta.id==='final'?pronto:acessos.permite(porta.id);porta.colisor.ativo=!aberta;
   const alvo=aberta?1.55:0,eixo=porta.eixo==='x'?'x':'z';
   porta.folha.grupo.position[eixo]=THREE.MathUtils.damp(porta.folha.grupo.position[eixo],alvo,3,dt||.016);
   porta.luz.material=aberta?m.indicadorVerde:m.indicadorVermelho;
  }
  esfera.rotation.y=tempo*.6;aro.rotation.x=tempo*.8;brilho.emissiveIntensity=1.4+Math.sin(tempo*2.2)*.4;
  anel.rotation.z=prog.resolvido('camara')?tempo*.4:Math.sin(tempo*7)*.05;
  const noNivel=p.y<-2.6&&p.x<-9;
  nivel.visible=noNivel||(p.y<-.6&&p.x<-3&&acessos.permite('subterraneo'));
  atualizarVisibilidade(salas,p,noNivel);
 });
 const ligado=()=>energia.disponivel;
 const novas=[
  ancora(-12,ySub+2.6,.8,0xff4030,8),
  ancora(-17,ySub+2.6,.8,0xbfe6ff,20,ligado),ancora(-27,ySub+2.6,.8,0xbfe6ff,20,ligado),
  ancora(-18.5,ySub+2.6,-4.2,0x8fe8c0,24,ligado),ancora(-25.5,ySub+2.6,-4.2,0xd8e8ff,20,ligado),
  ancora(-18.5,ySub+2.6,5.8,0xa8f0e0,24,ligado),ancora(-25.5,ySub+2.6,5.8,0x9fc8ff,20,ligado),
  ancora(-32.5,ySub+2.2,.8,0x6fd6ff,26,ligado)
 ];
 for(const a of novas){a.faixa=[ySub-1,-2.6];ancoras.push(a);}
 return {nivel,salas};
}
