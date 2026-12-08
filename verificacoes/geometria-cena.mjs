// QA: interseção precisa (por triângulo, coordenadas de mundo) entre uma caixa e a cena.
import * as THREE from 'three';
const tri=new THREE.Triangle(),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),aabb=new THREE.Box3();
export function tocantes(cena,alvo,{ignorar=()=>false,limite=50}={}){
 const achados=[];
 cena.updateMatrixWorld(true);
 cena.traverse(o=>{
  if(!o.isMesh||achados.length>=limite||ignorar(o))return;
  for(let p=o;p;p=p.parent)if(p.visible===false&&p!==o&&p.userData?.ignorarSonda)return;
  const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
  aabb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);if(!aabb.intersectsBox(alvo))return;
  const pos=g.attributes.position,idx=g.index,n=idx?idx.count:pos.count;
  for(let i=0;i<n;i+=3){
   const ia=idx?idx.getX(i):i,ib=idx?idx.getX(i+1):i+1,ic=idx?idx.getX(i+2):i+2;
   a.fromBufferAttribute(pos,ia).applyMatrix4(o.matrixWorld);b.fromBufferAttribute(pos,ib).applyMatrix4(o.matrixWorld);c.fromBufferAttribute(pos,ic).applyMatrix4(o.matrixWorld);
   tri.set(a,b,c);if(alvo.intersectsTriangle(tri)){achados.push({nome:o.name,ponto:a.toArray().map(v=>+v.toFixed(2))});return;}
  }
 });
 return achados;
}
export const caixaDe=(x,y,z,lx,ly,lz)=>new THREE.Box3(new THREE.Vector3(x-lx/2,y-ly/2,z-lz/2),new THREE.Vector3(x+lx/2,y+ly/2,z+lz/2));
