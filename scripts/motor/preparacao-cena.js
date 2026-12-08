// Faz os primeiros envios de buffers e passes de sombra sob a tela de carregamento.
export async function prepararCena(motor, informar=()=>{}) {
 const {salas}=await import('../mansao/terreo/planta.js');
 const {ambientesSuperiores}=await import('../mansao/superior/planta.js');
 const a=motor,r=a.renderizador.webgl;
 const posicao=a.camera.position.clone(),rotacao=a.camera.quaternion.clone();
 const inspecao=a.energia.iluminacaoTotal,lanterna=a.lanterna.luz.visible;
 const vistas=[{x:0,z:0,l:7,p:6,y:1.7},...salas.map(s=>({...s,y:1.7})),...ambientesSuperiores.map(s=>({...s,y:5.34}))];
 try{
  a.energia.definirInspecao(true);
  for(let i=0;i<vistas.length;i++){
   const s=vistas[i];informar(i+1,vistas.length);
   a.camera.position.set(s.x+(s.l??7)*.32,s.y,s.z-(s.p??7)*.32);
   a.camera.lookAt(s.x,s.y-.3,s.z+1);a.camera.updateMatrixWorld();
   a.iluminar(a.camera.position,performance.now(),true);a.superior.atualizar(a.camera.position,true);
   for(const ligada of [true,false]){a.lanterna.luz.visible=ligada;r.render(a.cena,a.camera);}
   await new Promise(resolve=>requestAnimationFrame(resolve));
  }
 }finally{
  a.camera.position.copy(posicao);a.camera.quaternion.copy(rotacao);a.camera.updateMatrixWorld();
  a.lanterna.luz.visible=lanterna;a.energia.definirInspecao(inspecao);
  a.iluminar(a.camera.position,performance.now(),true);a.superior.atualizar(a.camera.position,true);
 }
}
