import * as THREE from 'three';
// Particiona só a consulta: não modifica buffers, materiais ou draw calls.
export function prepararRaycasts(cena){
 cena.traverse(objeto=>{
  if(!objeto.isMesh||objeto.name!=='cenário estático'||Array.isArray(objeto.material)||objeto.raycastOriginal)return;
  const origem=objeto.geometry,posicoes=origem.attributes.position,indice=origem.index;
  const total=indice?indice.count:posicoes.count;
  if(total<3072)return;
  const blocos=[],ponto=new THREE.Vector3();
  for(let inicio=0;inicio<total;inicio+=1536){
   const fim=Math.min(total,inicio+1536),caixa=new THREE.Box3();
   for(let i=inicio;i<fim;i++)caixa.expandByPoint(ponto.fromBufferAttribute(posicoes,indice?indice.getX(i):i));
   const geometria=new THREE.BufferGeometry();geometria.attributes=origem.attributes;geometria.index=indice;
   geometria.setDrawRange(inicio,fim-inicio);geometria.boundingBox=caixa;
   geometria.boundingSphere=caixa.getBoundingSphere(new THREE.Sphere());
   const consulta=new THREE.Mesh(geometria,objeto.material);consulta.matrixWorld=objeto.matrixWorld;
   blocos.push(consulta);
  }
  const inversa=new THREE.Matrix4(),raio=new THREE.Ray();
  objeto.raycastOriginal=objeto.raycast;
  objeto.raycast=function(raycaster,resultados){
   inversa.copy(this.matrixWorld).invert();raio.copy(raycaster.ray).applyMatrix4(inversa);
   for(const bloco of blocos){
    if(!raio.intersectsBox(bloco.geometry.boundingBox))continue;
    bloco.material=this.material;const inicio=resultados.length;
    bloco.raycast(raycaster,resultados);
    for(let i=inicio;i<resultados.length;i++)resultados[i].object=this;
   }
  };
 });
}
