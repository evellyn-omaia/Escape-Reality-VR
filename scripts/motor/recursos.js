import {prepararRaycasts} from './raycast-estatico.js';
// A construção da cena registra também a montagem assíncrona dos modelos.
const pendentes = new Set();
const falhas = [];
export function acompanharRecurso(promessa) {
 pendentes.add(promessa);
 promessa.then(() => pendentes.delete(promessa), erro => {
  falhas.push(erro);pendentes.delete(promessa);
 });
 return promessa;
}
export async function prepararRecursos(cena, renderizador, camera, aoCarregar) {
 while (pendentes.size) await Promise.allSettled([...pendentes]);
 if (falhas.length) throw new AggregateError(falhas, 'Falha ao carregar recursos da mansão.');
 aoCarregar?.();
 const texturas = new Set(),geometrias=new Set();
 cena.traverse(objeto => {
  if(objeto.geometry)geometrias.add(objeto.geometry);
  for (const material of (Array.isArray(objeto.material) ? objeto.material : [objeto.material])) {
   if (!material) continue;
   for (const valor of Object.values(material)) if (valor?.isTexture) texturas.add(valor);
  }
 });
 // Mesh.raycast usa a caixa local antes de percorrer os triângulos.
 for(const geometria of geometrias)geometria.computeBoundingBox();
 prepararRaycasts(cena);
 for (const textura of texturas) {
  if (textura.isRenderTargetTexture) continue;
  if (!textura.image || !textura.image.width) throw new Error('Textura sem imagem: '+textura.name);
  // Inclui clones criados antes de TextureLoader concluir a imagem compartilhada.
  textura.needsUpdate = true;
  renderizador.initTexture(textura);
 }
 cena.updateMatrixWorld(true);
 await renderizador.compileAsync(cena, camera);
 return {texturas: texturas.size};
}
