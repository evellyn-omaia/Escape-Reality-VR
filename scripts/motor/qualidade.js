// Limites explícitos; o perfil Médio conserva PBR e reflexos reais.
import * as THREE from 'three';
export const perfis = {
 baixa: {pixelRatio:.75, sombras:0, mapaSombra:256, reflexo:160, intervaloReflexo:220, anisotropia:2},
 media: {pixelRatio:.9, sombras:3, mapaSombra:512, reflexo:256, intervaloReflexo:100, anisotropia:4},
 alta: {pixelRatio:1.5, sombras:5, mapaSombra:1024, reflexo:384, intervaloReflexo:33, anisotropia:8},
 ultra: {pixelRatio:2, sombras:Infinity, mapaSombra:1024, reflexo:512, intervaloReflexo:0, anisotropia:8}
};

export function configurarReflexos(cena, renderizador) {
 const espelhos=[];
 cena.traverse(o=>{if(o.isReflector)espelhos.push(o);});
 // Evita recursão sem percorrer toda a mansão em cada reflexão.
 for(const espelho of espelhos){
  const original=espelho.onBeforeRender;
  const ultimaCamera=new THREE.Vector3(Infinity,Infinity,Infinity);
  let ultimo=-Infinity,preenchido=false;
  espelho.onBeforeRender=function(renderer,scene,camera,...resto){
   const perfil=renderizador.perfil;
   if(perfil.reflexo===0||renderizador.reflexosAtivos===false)return;
   if(camera!==renderizador.cameraPrincipal)return;
   const agora=performance.now();
   if(!espelho.userData.invalidarReflexo&&preenchido&&camera.position.distanceToSquared(ultimaCamera)<.25&&agora-ultimo<perfil.intervaloReflexo)return;
   espelho.getWorldPosition(renderizador.posicaoEspelho);
   if(preenchido&&!espelho.userData.invalidarReflexo&&camera.position.distanceToSquared(renderizador.posicaoEspelho)>144)return;
   const ocultos=[];
   for(const outro of espelhos)if(outro!==espelho&&outro.visible){ocultos.push(outro);outro.visible=false;}
   try{original.call(this,renderer,scene,camera,...resto);preenchido=true;ultimo=agora;ultimaCamera.copy(camera.position);espelho.userData.invalidarReflexo=false;}
   finally{for(const outro of ocultos)outro.visible=true;}
  };
 }
 return espelhos;
}
