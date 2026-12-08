import * as THREE from 'three';
import {frenteDocumento,versoDocumento} from './texto-documento-inicial.js';

function texturaEscrita(linhas){
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=1096;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#e5d6b4';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.fillStyle='#30281f';ctx.font='normal 58px Georgia, serif';ctx.textBaseline='alphabetic';
 // Uma única fonte/cor em todas as linhas. Sem realce das iniciais ou quebras extras.
 const passo=124,inicio=(canvas.height-(linhas.length-1)*passo)/2+18;
 linhas.forEach((linha,n)=>ctx.fillText(linha,64,inicio+n*passo));
 const textura=new THREE.CanvasTexture(canvas);textura.colorSpace=THREE.SRGBColorSpace;
 return textura;
}
export function criarDocumentoInicial(){
 const frente=texturaEscrita(frenteDocumento),verso=texturaEscrita(versoDocumento);
 // Orienta o verso para continuar em pé ao virar a folha pelo eixo vertical da inspeção.
 verso.center.set(.5,.5);verso.rotation=Math.PI;
 const borda=new THREE.MeshStandardMaterial({color:0xd3c19c,roughness:1});
 const material=map=>new THREE.MeshStandardMaterial({map,roughness:1});
 // BoxGeometry: faces laterais, +Y (frente), -Y (verso), duas bordas.
 const folha=new THREE.Mesh(new THREE.BoxGeometry(.28,.006,.2),[borda,borda,material(frente),material(verso),borda,borda]);
 folha.name='documento-4';folha.castShadow=folha.receiveShadow=true;
 folha.userData.documentoInicial=true;folha.userData.rotacaoInspecao=[Math.PI/2,0,0];
 return folha;
}
