import * as THREE from 'three';
export class Mecanismo {
 constructor(grupo,nomes,pivo,fisica,transformar,rotulo){this.grupo=new THREE.Group();this.grupo.position.set(...pivo);grupo.add(this.grupo);grupo.updateMatrixWorld(true);for(const nome of nomes){const objeto=grupo.getObjectByName(nome);if(objeto)this.grupo.attach(objeto);}this.grupo.userData.mecanismo=this;this.transformar=transformar;this.rotulo=rotulo;this.valor=0;this.alvo=0;this.caixa=new THREE.Box3();this.colisor=fisica.registrar(0,0,0,0);this.aplicar();}
 usarColisaoDaFolha(largura, altura, centroZ=0){
  this.folha={largura,altura,centroZ,centro:new THREE.Vector3(),direcao:new THREE.Vector3()};
  this.aplicar();
 }
 aplicar(){
  this.transformar(this.grupo,this.valor);
  this.grupo.updateWorldMatrix(true,true);
  if(this.folha){
   const {largura,altura,centroZ,centro,direcao}=this.folha;
   centro.set(largura/2,0,centroZ).applyMatrix4(this.grupo.matrixWorld);
   direcao.setFromMatrixColumn(this.grupo.matrixWorld,0);
   Object.assign(this.colisor,{folha:{x:centro.x,z:centro.z,c:direcao.x,s:-direcao.z,largura},minY:centro.y,maxY:centro.y+altura});
   return;
  }
  this.caixa.setFromObject(this.grupo);
  Object.assign(this.colisor,{minX:this.caixa.min.x,maxX:this.caixa.max.x,minZ:this.caixa.min.z,maxZ:this.caixa.max.z,minY:this.caixa.min.y,maxY:this.caixa.max.y});
 }
 alternar(){
  if(this.acessos && !this.acessos.permite(this.ambiente))return false;
  this.alvo=this.alvo===1?0:1;
  return true;
 }
 atualizar(dt,posicao,fisica){if(this.valor===this.alvo)return;const anterior=this.valor;this.valor+=Math.sign(this.alvo-this.valor)*Math.min(dt*2,Math.abs(this.alvo-this.valor));this.aplicar();if(posicao.y>this.colisor.minY&&posicao.y-1.7<this.colisor.maxY&&fisica.toca(this.colisor,posicao.x,posicao.z)){this.valor=anterior;this.aplicar();this.bloqueada=true;}else this.bloqueada=false;}
 reiniciar(){this.valor=this.alvo=0;this.aplicar();}
}
