import * as THREE from 'three';
export function marcarArquitetura(grupo){grupo.traverse(o=>{o.userData.arquitetura=true;});}
export function separarDecoracao(grupo){
 const decoracao=new THREE.Group();decoracao.name='decoração com visibilidade independente';
 for(const objeto of [...grupo.children]){
  let essencial=false;
  objeto.traverse(o=>{if(o.userData.arquitetura||o.userData.mecanismo||o.userData.interruptor||o.userData.preparacaoEnigma||o.userData.itemInventario||o.userData.avisoMansao)essencial=true;});
  if(!essencial)decoracao.add(objeto);
 }
 grupo.add(decoracao);grupo.decoracaoCenario=decoracao;
}
export function definirVisibilidade(grupo,visivel){
 // Paredes, pisos, tetos, portas e interações permanecem na cena.
 const decoracao=grupo.decoracaoCenario;
 if(decoracao)decoracao.visible=visivel;
}
