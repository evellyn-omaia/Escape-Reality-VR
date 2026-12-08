import fs from 'node:fs/promises';
import {abrirSessao} from './sessao-cdp.mjs';
const s=await abrirSessao();
try{
 const dados=await s.avaliar(`(async()=>{
  const a=__qa,r=a.renderizador.webgl,THREE=await import('three');r.setAnimationLoop(null);a.renderizador.qualidade('media');
  const gl=r.getContext(),timer=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const resultados=[];
  for(const [nome,p,alvo] of [['hall',[0,1.7,9],[0,3,15]],['espelho',[8.1,5.34,7.25],[9.1,5.47,9.82]]]){
   a.camera.position.set(...p);a.camera.lookAt(...alvo);a.camera.updateMatrixWorld();a.energia.definirInspecao(true);a.iluminar(a.camera.position,performance.now());a.superior.atualizar(a.camera.position);
   for(const modo of ['base','sombras','reflexos','luzes','pbr','particulas','resolucao','decoracao']){
    a.camera.lookAt(...alvo);a.camera.updateMatrixWorld();
    const sombras=r.shadowMap.enabled,ratio=r.getPixelRatio(),restaurar=[],temporarios=[];
    if(modo==='sombras')r.shadowMap.enabled=false;
    if(modo==='resolucao'){r.setPixelRatio(.75);r.setSize(innerWidth,innerHeight);}
    a.cena.traverse(o=>{
     if(modo==='reflexos'&&o.isReflector){const f=o.onBeforeRender;o.onBeforeRender=()=>{};restaurar.push(()=>o.onBeforeRender=f);}
     if(modo==='luzes'&&o.isLight&&!o.isHemisphereLight){const v=o.intensity;o.intensity=0;restaurar.push(()=>o.intensity=v);}
     if(modo==='particulas'&&o.isPoints){const v=o.visible;o.visible=false;restaurar.push(()=>o.visible=v);}
     if(modo==='decoracao'&&o.name==='decoração com visibilidade independente'){const v=o.visible;o.visible=false;restaurar.push(()=>o.visible=v);}
     if(modo==='pbr'&&o.isMesh&&!o.isReflector){
      const original=o.material;
      const criar=m=>{if(!m.isMeshStandardMaterial)return m;const b=new THREE.MeshBasicMaterial({color:m.color,map:m.map,side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest});temporarios.push(b);return b;};
      o.material=Array.isArray(original)?original.map(criar):criar(original);restaurar.push(()=>o.material=original);
     }
    });
    const tempos=[],chamadas=[],gpu=[],consultas=[];let anterior,inicio,medido=0;
    try{await new Promise(resolve=>{function quadro(t){
     inicio??=t;
     a.iluminar(a.camera.position,t,true);a.superior.atualizar(a.camera.position,true);
     if(modo==='decoracao')a.cena.traverse(o=>{if(o.name==='decoração com visibilidade independente')o.visible=false;});
     if(modo==='luzes')a.cena.traverse(o=>{if(o.isLight&&!o.isHemisphereLight)o.intensity=0;});
     const q=timer&&consultas.length<4?gl.createQuery():null;
     if(q)gl.beginQuery(timer.TIME_ELAPSED_EXT,q);
     r.info.autoReset=false;r.info.reset();r.render(a.cena,a.camera);
     if(q){gl.endQuery(timer.TIME_ELAPSED_EXT);consultas.push({q,medir:anterior&&anterior-inicio>2000});}
     while(consultas.length&&gl.getQueryParameter(consultas[0].q,gl.QUERY_RESULT_AVAILABLE)){
      const v=consultas.shift();if(v.medir&&!gl.getParameter(timer.GPU_DISJOINT_EXT))gpu.push(gl.getQueryParameter(v.q,gl.QUERY_RESULT)/1e6);gl.deleteQuery(v.q);
     }
     if(anterior&&anterior-inicio>2000){tempos.push(t-anterior);medido+=t-anterior;chamadas.push(r.info.render.calls);}anterior=t;
     if(t-inicio<2000||medido<5000)requestAnimationFrame(quadro);else resolve();
    }requestAnimationFrame(quadro);});}
    finally{for(const f of restaurar)f();for(const m of temporarios)m.dispose();r.shadowMap.enabled=sombras;r.setPixelRatio(ratio);r.setSize(innerWidth,innerHeight);}
    for(const v of consultas)gl.deleteQuery(v.q);
    resultados.push({vista:nome,modo,amostras:tempos.length,fps:1000/(tempos.reduce((a,b)=>a+b,0)/tempos.length),drawCalls:chamadas.reduce((a,b)=>a+b,0)/chamadas.length,gpuMs:gpu.length?gpu.reduce((a,b)=>a+b,0)/gpu.length:null,amostrasGPU:gpu.length});
   }
  }
  return resultados;
 })()`);
 await fs.mkdir('capturas/desempenho',{recursive:true});await fs.writeFile(process.argv[2]??'capturas/desempenho/isolamento.json',JSON.stringify({limites:'Vistas fixas, aquecimento de 2 s e coleta de pelo menos 5 s. Diagnóstico, não benchmark final. Luzes são atualizadas e animação é sinalizada em cada quadro. O teste de luzes zera intensidades, mantendo a quantidade de fontes nos shaders. Antialias exige novo contexto; colisões e raycasts são medidos separadamente. Decoração pode ser isolada no motor atualizado. gpuMs é tempo da GPU quando timer queries não disjuntas estão disponíveis.',resultados:dados},null,2));console.log(JSON.stringify(dados,null,2));
}finally{s.fechar();}
