import * as THREE from 'three';
import {InterfaceVR} from './interface-vr.js';
import {validarTeletransporte} from './locomocao.js';

export class RealidadeVirtual {
 constructor(motor){
  this.motor=motor;motor.vr=this;this.ativo=false;this.continuo=false;this.raio=new THREE.Raycaster();this.matriz=new THREE.Matrix4();
  this.origem=new THREE.Group();this.camera=new THREE.PerspectiveCamera(70,1,.05,50);this.origem.add(this.camera);motor.cena.add(this.origem);
  this.controles=[];this.fontes=new Map();this.ui=new InterfaceVR(this);
  const xr=motor.renderizador.webgl.xr;xr.enabled=true;xr.setReferenceSpaceType('local-floor');
  for(let n=0;n<2;n++){
   const controle=xr.getController(n);this.origem.add(controle);this.controles.push(controle);
   const linha=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,0,-1)]),new THREE.LineBasicMaterial({color:0xe7c78c}));linha.scale.z=6;controle.add(linha);
   controle.addEventListener('connected',e=>this.fontes.set(controle,e.data));controle.addEventListener('disconnected',()=>this.fontes.delete(controle));
   controle.addEventListener('selectstart',()=>this.selecionar(controle));
   controle.addEventListener('squeezestart',()=>{this.teleportando=controle;});
   controle.addEventListener('squeezeend',()=>{
    if(this.teleportando===controle&&this.destino&&!motor.interacao.modal)this.teleportar(this.destino);
    this.teleportando=null;this.destino=null;
   });
  }
  this.marcador=new THREE.Mesh(new THREE.RingGeometry(.18,.24,24),new THREE.MeshBasicMaterial({color:0x7bdba1,side:THREE.DoubleSide}));this.marcador.rotation.x=-Math.PI/2;this.marcador.visible=false;motor.cena.add(this.marcador);
  this.oclusao=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),new THREE.MeshBasicMaterial({color:0x080807,side:THREE.BackSide,depthTest:false}));this.oclusao.renderOrder=999;this.oclusao.visible=false;this.camera.add(this.oclusao);
 }
 async detectar(){
  const botao=document.getElementById('entrar-vr'),estado=document.getElementById('estado-vr');
  let compativel=false;try{compativel=!!(isSecureContext&&navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr'));}catch{}
  botao.disabled=!compativel;botao.textContent=compativel?'Entrar em VR':'VR indisponível neste dispositivo';
  estado.textContent=compativel?'Suporte WebXR experimental. Validação em headset pendente.':'Use um navegador com WebXR e headset compatível em HTTPS ou localhost.';
 }
 sincronizarOrigem(){
  const a=this.motor;this.origem.position.set(a.camera.position.x,a.fisica.nivel,a.camera.position.z);this.origem.rotation.set(0,a.camera.rotation.y,0);
  this.camera.position.set(0,1.7,0);this.camera.rotation.set(0,0,0);this.origem.updateMatrixWorld(true);
 }
 async entrar(sessao){
  const a=this.motor;await a.pronto;
  this.qualidadeAnterior=a.renderizador.nivel;await a.alterarQualidade('baixa');
  a.renderizador.webgl.xr.setFramebufferScaleFactor(.8);
  this.sincronizarOrigem();a.controles.pausar();
  this.sessao=sessao;this.ativo=true;a.controles.imersivo=true;a.controles.ativo=true;a.audio.iniciar();
  sessao.addEventListener('end',()=>this.encerrar(),{once:true});
  sessao.addEventListener('visibilitychange',()=>{a.controles.ativo=sessao.visibilityState==='visible';if(!a.controles.ativo)a.persistencia.salvar();});
  try{await a.renderizador.webgl.xr.setSession(sessao);a.controles.aoAlterar(true);this.ui.reposicionar();}
  catch(erro){this.encerrar();throw erro;}
 }
 async sair(){if(this.sessao)await this.sessao.end();}
 encerrar(){
  if(!this.ativo)return;const a=this.motor;this.restaurandoQualidade=true;this.ativo=false;this.sessao=null;this.teleportando=null;this.destino=null;
  this.ui.fechar();this.marcador.visible=false;this.oclusao.visible=false;
  a.camera.position.y=a.fisica.nivel+1.7;
  if(!a.fisica.livre(a.camera.position.x,a.camera.position.z,a.fisica.nivel)){a.fisica.nivel=0;a.camera.position.set(0,1.7,1.5);}
  a.controles.imersivo=false;a.controles.ativo=false;a.controles.teclas.clear();
  a.persistencia.salvar();a.controles.aoAlterar(false);
  a.alterarQualidade(this.qualidadeAnterior).then(()=>a.renderizador.redimensionar(a.camera)).catch(console.warn).finally(()=>{this.restaurandoQualidade=false;a.persistencia.salvar();});
 }
 apontar(controle){controle.updateWorldMatrix(true,false);this.matriz.extractRotation(controle.matrixWorld);this.raio.ray.origin.setFromMatrixPosition(controle.matrixWorld);this.raio.ray.direction.set(0,0,-1).applyMatrix4(this.matriz).normalize();this.raio.far=6;}
 superficies(){const lista=[];this.motor.interacao.grupo.traverseVisible(o=>{if(o.isMesh)lista.push(o);});return lista;}
 selecionar(controle){
  if(!this.ativo||!this.motor.controles.ativo||this.bloqueado)return;
  this.apontar(controle);
  const [ui]=this.raio.intersectObject(this.ui.malha);const [hit]=this.raio.intersectObjects(this.superficies(),false);
  if(ui&&(!hit||ui.distance<hit.distance)){this.ui.selecionar(ui.uv);return;}
  const i=this.motor.interacao;if(i.modal||i.finalizada||!hit||hit.distance>2.3)return;
  Object.assign(i,{acaoAlvo:null,interruptorAlvo:null,avisoMansao:null,itemAlvo:null,fotoAlvo:false,alvo:null});
  let o=hit.object;while(o){
   if(o.userData.acaoJogo){i.acaoAlvo=o.userData.acaoJogo;break;}
   if(o.userData.interruptor){i.interruptorAlvo=o.userData.interruptor;break;}
   if(o.userData.avisoMansao){i.avisoMansao=o.userData.avisoMansao;break;}
   if(o.userData.itemInventario){i.itemAlvo=o.userData.itemInventario;break;}
   if(o.userData.revelarChave){i.fotoAlvo=true;break;}
   if(o.userData.mecanismo){i.alvo=o.userData.mecanismo;break;}o=o.parent;
  }
  i.acionar();aSalvar(this.motor);
 }
 teleportar(destino){
  const a=this.motor,seguro=validarTeletransporte(a.fisica,a.camera.position,destino);if(!seguro)return false;
  this.origem.position.x+=seguro.x-a.camera.position.x;this.origem.position.z+=seguro.z-a.camera.position.z;this.origem.position.y=seguro.y;
  a.fisica.nivel=seguro.y;this.destino=null;aSalvar(a);return true;
 }
 girar(angulo){
  const a=this.motor,pivo=new THREE.Vector3(a.camera.position.x,this.origem.position.y,a.camera.position.z);
  this.origem.position.sub(pivo).applyAxisAngle(new THREE.Vector3(0,1,0),angulo).add(pivo);this.origem.rotation.y+=angulo;
 }
 atualizar(dt,agora){
  if(!this.ativo)return;const a=this.motor,r=a.renderizador.webgl;if(!r.xr.isPresenting)return;
  r.xr.updateCamera(this.camera);this.camera.getWorldPosition(a.camera.position);this.camera.getWorldQuaternion(a.camera.quaternion);
  this.bloqueado=!a.fisica.livre(a.camera.position.x,a.camera.position.z,a.fisica.nivel);this.oclusao.visible=this.bloqueado;
  if(this.bloqueado)a.interacao.avisar('Retorne à área livre para continuar.');
  if(a.controles.ativo&&!a.interacao.modal&&!a.interacao.finalizada&&!this.bloqueado){
   for(const [controle,fonte] of this.fontes){
    const eixos=fonte.gamepad?.axes??[],x=eixos.length>2?eixos[2]:eixos[0]??0,y=eixos.length>3?eixos[3]:eixos[1]??0;
    if(fonte.handedness==='right'){
     if(Math.abs(x)>.65&&!controle.userData.girando){this.girar(-Math.sign(x)*Math.PI/6);controle.userData.girando=true;}
     if(Math.abs(x)<.3)controle.userData.girando=false;
    }else if(this.continuo&&Math.hypot(x,y)>.2){
     const v=new THREE.Vector3(x,0,y).clampLength(0,1).applyAxisAngle(new THREE.Vector3(0,1,0),a.camera.rotation.y).multiplyScalar(dt*1.4);
     const pos={x:a.camera.position.x,z:a.camera.position.z},antes=a.fisica.nivel;a.fisica.mover(pos,v.x,v.z);
     this.origem.position.x+=pos.x-a.camera.position.x;this.origem.position.z+=pos.z-a.camera.position.z;this.origem.position.y+=a.fisica.nivel-antes;
    }
   }
  }
  this.destino=null;this.marcador.visible=false;
  if(this.teleportando&&!a.interacao.modal&&!this.bloqueado){
   this.apontar(this.teleportando);const [hit]=this.raio.intersectObjects(this.superficies(),false);
   if(hit?.face){const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
    if(normal.y>.65)this.destino=validarTeletransporte(a.fisica,a.camera.position,hit.point);
   }
   if(this.destino){this.marcador.position.set(this.destino.x,this.destino.y+.025,this.destino.z);this.marcador.visible=true;}
  }
  this.ui.atualizar(agora);
 }
}
const aSalvar=a=>a.persistencia.agendar();
