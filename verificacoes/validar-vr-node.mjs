import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {construirAmbiente} from './ambiente-node.mjs';
import {RealidadeVirtual} from '../scripts/vr/realidade-virtual.js';
const env=await construirAmbiente(),{a,THREE,window}=env,resultados=[];
const t=(nome,fn)=>{try{fn();resultados.push([nome,true]);}catch(e){resultados.push([nome,false,e.message]);}};
try{
 const controles=[new THREE.Group(),new THREE.Group()];
 const xr={isPresenting:false,setReferenceSpaceType(){},getController:n=>controles[n],setFramebufferScaleFactor(){},updateCamera(){},async setSession(s){this.isPresenting=true;s.addEventListener('end',()=>this.isPresenting=false);}};
 a.renderizador.webgl.xr=xr;a.renderizador.redimensionar=()=>{};a.renderizador.nivel='media';
 const vr=new RealidadeVirtual(a),sessao=document.createElement('div');sessao.visibilityState='visible';sessao.end=async()=>sessao.dispatchEvent(new window.Event('end'));
 const original=vr.ui.botao;vr.ui.botao=function(...args){original.apply(this,args);this.alvos.at(-1).rotulo=args[0];};
 let agora=1000;const atualizar=()=>{vr.ui.atualizar(agora+=200);};
 const clicar=nome=>{const b=vr.ui.alvos.find(b=>b.rotulo===nome);assert(b,'Botão ausente: '+nome);vr.ui.selecionar(new THREE.Vector2((b.x+b.w/2)/1024,1-(b.y+b.h/2)/1024));atualizar();};
 const procurar=nome=>{for(let n=0;n<12;n++){if(vr.ui.alvos.some(b=>b.rotulo===nome))return;const mais=vr.ui.alvos.find(b=>b.rotulo.startsWith('Mais ações'));assert(mais,'Sem paginação para: '+nome);clicar(mais.rotulo);}throw new Error('Ação inacessível: '+nome);};
 await vr.entrar(sessao);atualizar();
 t('sessão simulada ativa o mesmo motor e baixa qualidade',()=>{assert(vr.ativo&&a.controles.imersivo&&a.controles.ativo);assert.equal(a.renderizador.nivel,'baixa');assert.equal(vr.motor.progressao,a.progressao);});
 const inv=a.interacao.inventario;inv.itens.get('carta').objeto.visible=true;inv.coletar('carta');inv.abrir('carta');atualizar();
 t('documento aparece em 3D com frente voltada ao jogador',()=>{assert(vr.ui.preview.visible);assert(vr.ui.preview.children.length);assert(vr.ui.canvas._qaTextos.some(v=>v.texto==='Documento reservado'));});
 t('botão de uso e descrição não aparecem em VR',()=>{assert(!vr.ui.alvos.some(b=>b.rotulo==='Selecionar para uso'));assert(!vr.ui.canvas._qaTextos.some(v=>v.texto.includes('A hora em que tudo parou')));});
 procurar('Aproximar');clicar('Aproximar');procurar('Aproximar');clicar('Aproximar');
 t('zoom de documento limitado sem perder controles',()=>assert.equal(vr.ui.zoomObjeto,1.4));
 const caberEntreCabecalhoEBotoes=()=>{
  a.cena.updateMatrixWorld(true);const caixa=new THREE.Box3().setFromObject(vr.ui.preview),normal=new THREE.Vector3(0,0,1).applyQuaternion(vr.ui.malha.quaternion);
  const plano=new THREE.Plane().setFromNormalAndCoplanarPoint(normal,vr.ui.malha.position),pos=a.camera.getWorldPosition(new THREE.Vector3());
  for(const x of [caixa.min.x,caixa.max.x])for(const y of [caixa.min.y,caixa.max.y])for(const z of [caixa.min.z,caixa.max.z]){
   const raio=new THREE.Ray(pos,new THREE.Vector3(x,y,z).sub(pos).normalize()),p=raio.intersectPlane(plano,new THREE.Vector3());assert(p);vr.ui.malha.worldToLocal(p);
   const px=(p.x/1.8+.5)*1024,py=(.5-p.y/1.8)*1024;assert(px>=12&&px<=1012&&py>=64&&py<600,JSON.stringify({px,py}));
  }
 };
 t('folha em zoom máximo não cobre cabeçalho nem ações',caberEntreCabecalhoEBotoes);
 inv.inspecionar('caderno-zelador');atualizar();vr.ui.zoomObjeto=1.4;atualizar();
 t('caderno em zoom máximo não cobre cabeçalho nem ações',caberEntreCabecalhoEBotoes);
 inv.inspecionar('carta');atualizar();
 procurar('Girar objeto');const antes=vr.ui.preview.rotation.y;clicar('Girar objeto');t('rotação do modelo pelo controle',()=>assert.notEqual(vr.ui.preview.rotation.y,antes));
 procurar('Voltar à investigação');clicar('Voltar à investigação');t('retorno do inventário retoma partida VR',()=>assert(!inv.aberto&&!a.interacao.modal&&a.controles.ativo));
 a.progressao.abrirPainel({titulo:'TERMINAL',texto:'Digite o identificador.',campos:[{tipo:'texto',rotulo:'Projeto',tamanho:12}],validar:([v])=>({ok:v==='MNEMOSINE',mensagem:'Resultado'})});atualizar();
 procurar('Projeto: …');clicar('Projeto: …');
 t('teclado virtual cabe na textura e tem todas as letras',()=>{assert(vr.ui.alvos.every(b=>b.x>=0&&b.y>=0&&b.x+b.w<=1024&&b.y+b.h<=1024));for(const letra of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')assert(vr.ui.alvos.some(b=>b.rotulo===letra));});
 for(const letra of 'MNEMOSINE')clicar(letra);clicar('Pronto');
 t('resposta de texto digitada sem teclado físico',()=>assert.equal(a.progressao.painel.querySelector('input').value,'MNEMOSINE'));
 procurar('Confirmar');clicar('Confirmar');t('formulário do jogo recebe resposta da interface VR',()=>assert(a.progressao.painel.querySelector('[data-confirmar]').disabled));a.progressao.fecharPainel();atualizar();
 a.progressao.abrirPainel({titulo:'GERADOR',campos:[{tipo:'opcoes',rotulo:'Símbolo',opcoes:['Lua','Chave','Olho']}],validar:()=>({ok:false})});atualizar();
 procurar('Símbolo: LUA');clicar('Símbolo: LUA');t('seletores funcionam sem teclado ou mouse físico',()=>assert.equal(a.progressao.painel.querySelector('select').value,'CHAVE'));a.progressao.fecharPainel();
 a.fisica.registrar(.6,1.5,.1,4);t('teleporte continua respeitando colisões',()=>assert.equal(vr.teleportar({x:1,y:0,z:1.5}),false));
 const resolvidos=[...a.interacao.enigmas.resolvidos];await vr.sair();await new Promise(r=>setTimeout(r,0));
 t('saída simulada restaura modo computador e qualidade',()=>{assert(!vr.ativo&&!a.controles.imersivo);assert.equal(a.renderizador.nivel,'media');assert.deepEqual([...a.interacao.enigmas.resolvidos],resolvidos);});
 const falhas=resultados.filter(([,ok])=>!ok);for(const [nome,ok,erro] of resultados)if(!ok)console.log('FALHA '+nome+' · '+erro);
 await fs.mkdir('capturas/validacao-final',{recursive:true});await fs.writeFile('capturas/validacao-final/vr-simulado.json',JSON.stringify({data:new Date().toISOString(),metodo:'Controlador e eventos de sessão simulados em Node, lógica/geometry reais; sem navegador, renderização estéreo, rastreamento ou headset',verificacoes:resultados.length,falhas:falhas.length,resultados},null,2));
 console.log(`${resultados.length-falhas.length}/${resultados.length} verificações WebXR simuladas. Compatibilidade e conforto em headset: pendentes.`);if(falhas.length)process.exitCode=1;
}finally{env.fechar();}
