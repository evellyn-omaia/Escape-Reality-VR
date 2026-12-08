export class MonitorDesempenho {
 constructor(renderer, obterEstado) {
  this.renderer=renderer;this.obterEstado=obterEstado;this.amostras=[];this.ultimo=0;
  const local=['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname);
  if(!local)return;
  const rotulo=document.createElement('label');rotulo.textContent='Painel de desempenho ';
  const controle=document.createElement('input');controle.type='checkbox';rotulo.append(controle);
  (document.querySelector('#aba-desenvolvimento')??document.body).append(rotulo);document.querySelector('#aba-btn-desenvolvimento')?.removeAttribute('hidden');
  this.painel=document.createElement('pre');this.painel.hidden=true;
  Object.assign(this.painel.style,{position:'fixed',top:'8px',right:'8px',margin:'0',padding:'8px',background:'#000b',color:'#fff',fontSize:'12px',pointerEvents:'none',zIndex:100});
  document.body.append(this.painel);controle.onchange=()=>{this.painel.hidden=!controle.checked;};
 }
 atualizar(tempo,dt) {
  if(!this.painel||this.painel.hidden)return;
  this.amostras.push(dt);if(tempo-this.ultimo<500)return;
  const media=this.amostras.reduce((a,b)=>a+b,0)/this.amostras.length;
  const r=this.renderer,estado=this.obterEstado();
  this.painel.textContent=`${(1000/media).toFixed(1)} FPS · ${media.toFixed(1)} ms\n${r.info.render.calls} chamadas · ${r.info.render.triangles} triângulos\n${r.info.memory.geometries} geometrias · ${r.info.memory.textures} texturas\n${estado} · ${r.domElement.width} × ${r.domElement.height}`;
  this.amostras.length=0;this.ultimo=tempo;
 }
}
