// Teclas de movimento com Ctrl (agachar) não podem acionar atalhos do navegador:
// Ctrl+D (favoritos), Ctrl+S, Ctrl+A etc. são cancelados enquanto o jogo tem o controle.
// Ctrl+W é reservado pelo Chrome/Edge: só pode ser capturado com Keyboard Lock (tela cheia).
// Por isso C também agacha, e um aviso de saída protege contra o fechamento acidental da aba.
const TECLAS_JOGO=new Set(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyF','KeyH','KeyI','KeyR','KeyC','Space','ShiftLeft','ShiftRight']);
export class ControlesComputador {
 constructor(canvas,camera,aoAlterar){
  this.aoAlterar=aoAlterar;this.canvas=canvas;this.camera=camera;this.teclas=new Set();this.sensibilidade=1;this.camera.rotation.order='YXZ';this.ativo=false;
  document.addEventListener('keydown',e=>{
   if(!this.ativo)return;
   this.teclas.add(e.code);
   if(['Space','ControlLeft','ControlRight'].includes(e.code)||(e.ctrlKey||e.metaKey)&&TECLAS_JOGO.has(e.code))e.preventDefault();
  },true);
  document.addEventListener('keyup',e=>this.teclas.delete(e.code));
  document.addEventListener('mousemove',e=>{if(!this.ativo)return;this.camera.rotation.y-=e.movementX*.002*this.sensibilidade;this.camera.rotation.x=Math.max(-1.5,Math.min(1.5,this.camera.rotation.x-e.movementY*.002*this.sensibilidade));});
  document.addEventListener('pointerlockchange',()=>{if(this.imersivo)return;this.ativo=document.pointerLockElement===canvas;this.teclas.clear();aoAlterar(this.ativo);});
  window.addEventListener('blur',()=>{this.teclas.clear();if(this.ativo)document.exitPointerLock();});
  // Última proteção: se o navegador ainda tentar fechar a aba durante a investigação, pede confirmação.
  window.addEventListener('beforeunload',e=>{if(this.protegerSaida){e.preventDefault();e.returnValue='';}});
 }
 pressionada(...codigos){return codigos.some(c=>this.teclas.has(c));}
 agachado(){return this.pressionada('ControlLeft','ControlRight','KeyC');}
 iniciar(){
  this.protegerSaida=true;
  if(this.imersivo){this.ativo=true;return Promise.resolve();}
  // Em tela cheia, o Keyboard Lock permite capturar inclusive Ctrl+W.
  if(document.fullscreenElement&&navigator.keyboard?.lock)navigator.keyboard.lock(['KeyW','KeyA','KeyS','KeyD','KeyC','ControlLeft','ControlRight']).catch(()=>{});
  return this.canvas.requestPointerLock();
 }
 pausar(){if(document.pointerLockElement===this.canvas)document.exitPointerLock();this.teclas.clear();}
}
