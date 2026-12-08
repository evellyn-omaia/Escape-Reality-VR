import * as THREE from 'three';
import {documentos} from './conteudo-documentos.js';
import {frenteDocumento,versoDocumento} from '../fases/texto-documento-inicial.js';
import {criarFolhaMundo,criarLivroMundo} from './livros.js';

// O documento reservado mantém o modelo próprio; para leitura usa as mesmas linhas da folha 3D.
documentos.carta={tipo:'folha',nome:'Documento reservado',dimensoes:[.28,.2],paginas:[
 {estilo:'impresso',papel:'antigo',linhas:frenteDocumento},
 {estilo:'impresso',papel:'antigo',linhas:versoDocumento}]};

/** Retorna a especificação do documento (ou null) e substitui modelos antigos sem texto. */
export function configurarDocumento(id,objeto){
 const doc=documentos[id];if(!doc)return null;
 objeto.userData.documentoPista=true;objeto.userData.rotacaoInspecao=[Math.PI/2,0,0];
 if(objeto.userData.documentoInicial||objeto.userData.documento===id)return doc;
 // Modelos antigos (caixas lisas) dão lugar ao objeto com conteúdo real nas faces.
 // O novo modelo ocupa a mesma base do antigo: não afunda na superfície em que estava apoiado.
 let base=null;for(const filho of objeto.children){filho.updateMatrix();const g=filho.geometry;if(!g)continue;g.computeBoundingBox?.();const y=g.boundingBox?filho.position.y+g.boundingBox.min.y*filho.scale.y:null;if(y!==null)base=Math.min(base??y,y);}
 for(const filho of [...objeto.children])objeto.remove(filho);
 const modelo=doc.tipo==='livro'?criarLivroMundo(id,doc):criarFolhaMundo(id,doc);
 if(base!==null){const caixa=new THREE.Box3().setFromObject(modelo);modelo.position.y+=base-caixa.min.y+.006;}
 objeto.add(modelo);
 return doc;
}
