import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {abrirSessao} from './sessao-cdp.mjs';
const s=await abrirSessao();
try{
 const resultado=await s.avaliar(`(async()=>{
  const a=__qa;await a.pronto;a.renderizador.webgl.setAnimationLoop(null);a.cena.updateMatrixWorld(true);
  const THREE=await import('three'),malhas=[];a.cena.traverse(o=>{if(o.raycastOriginal)malhas.push(o);});
  malhas.sort((a,b)=>b.geometry.attributes.position.count-a.geometry.attributes.position.count);
  let raios=0,positivos=0,semente=1741;const falhas=[];
  const aleatorio=()=>{semente=(Math.imul(semente,1664525)+1013904223)>>>0;return semente/4294967296;};
  const raio=new THREE.Raycaster();
  for(const o of malhas.slice(0,30))for(let n=0;n<24;n++){
   const caixa=o.geometry.boundingBox,centro=caixa.getCenter(new THREE.Vector3()),tamanho=caixa.getSize(new THREE.Vector3());
   const direcao=new THREE.Vector3(aleatorio()-.5,aleatorio()-.5,aleatorio()-.5).normalize();
   const alvo=centro.clone().add(new THREE.Vector3((aleatorio()-.5)*tamanho.x*.6,(aleatorio()-.5)*tamanho.y*.6,(aleatorio()-.5)*tamanho.z*.6));
   const origem=centro.clone().addScaledVector(direcao,tamanho.length()+1).applyMatrix4(o.matrixWorld);alvo.applyMatrix4(o.matrixWorld);
   raio.set(origem,alvo.sub(origem).normalize());raio.far=n%3===0?2.3:100;
   if(n<8){
    const g=o.geometry,p=g.attributes.position,indice=g.index,quantidade=indice?indice.count:p.count;
    const inicio=Math.floor(aleatorio()*Math.floor(quantidade/3))*3;
    const vertices=[0,1,2].map(k=>new THREE.Vector3().fromBufferAttribute(p,indice?indice.getX(inicio+k):inicio+k).applyMatrix4(o.matrixWorld));
    const centro=vertices[0].clone().add(vertices[1]).add(vertices[2]).multiplyScalar(1/3);
    const normal=vertices[1].clone().sub(vertices[0]).cross(vertices[2].clone().sub(vertices[0])).normalize();
    if(normal.lengthSq()>0)raio.set(centro.clone().addScaledVector(normal,.2),normal.negate());
   }
   const antes=[],depois=[];o.raycastOriginal.call(o,raio,antes);o.raycast(raio,depois);
   const ordenar=(a,b)=>a.distance-b.distance||a.faceIndex-b.faceIndex;antes.sort(ordenar);depois.sort(ordenar);
   raios++;if(antes.length)positivos++;
   if(antes.length!==depois.length||antes.some((v,i)=>Math.abs(v.distance-depois[i].distance)>1e-6||v.faceIndex!==depois[i].faceIndex||depois[i].object!==o))falhas.push({malha:o.uuid,n,antes:antes.length,depois:depois.length});
  }
  return {malhasAceleradas:malhas.length,raios,positivos,falhas};
 })()`);
 await fs.mkdir('capturas/desempenho',{recursive:true});await fs.writeFile('capturas/desempenho/validacao-raycasts.json',JSON.stringify(resultado,null,2));
 console.log(resultado);assert(resultado.raios>0&&resultado.positivos>0);assert.deepEqual(resultado.falhas,[]);
}finally{s.fechar();}
