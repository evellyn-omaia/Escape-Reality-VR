import * as THREE from 'three';
import {RoomEnvironment} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js';
export class Renderizador {
 constructor(elemento){this.webgl=new THREE.WebGLRenderer({antialias:true});this.webgl.outputColorSpace=THREE.SRGBColorSpace;this.webgl.toneMapping=THREE.ACESFilmicToneMapping;this.webgl.toneMappingExposure=1.05;this.webgl.shadowMap.enabled=true;this.webgl.shadowMap.type=THREE.PCFSoftShadowMap;elemento.append(this.webgl.domElement);this.qualidade('media');}
 redimensionar(camera){this.webgl.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.updateProjectionMatrix();}
 iluminarMateriais(cena){
  const ambiente=new RoomEnvironment();
  const gerador=new THREE.PMREMGenerator(this.webgl);
  this.reflexos=gerador.fromScene(ambiente,.028);
  cena.environment=this.reflexos.texture;
  cena.environmentIntensity=.095;
  ambiente.dispose();
  gerador.dispose();
 }
 qualidade(nivel){const fatores={baixa:.75,media:1,alta:1.5,ultra:2};this.webgl.setPixelRatio(Math.min(devicePixelRatio,fatores[nivel]??1));this.webgl.shadowMap.enabled=nivel!=='baixa';this.webgl.setSize(innerWidth,innerHeight);}
}
