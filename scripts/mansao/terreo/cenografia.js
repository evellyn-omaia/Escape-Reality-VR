import * as THREE from 'three';
import {acompanharRecurso} from '../../motor/recursos.js';
import {RoundedBoxGeometry} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/geometries/RoundedBoxGeometry.js';
import {GLTFLoader} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';
import {mergeGeometries} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/utils/BufferGeometryUtils.js';
import {texturaTerreo} from './materiais.js';

const base = new URL('../../../recursos/modelos/terreo/', import.meta.url);
const loader = new GLTFLoader();
const modelos = new Map();
const cima = new THREE.Vector3(0, 1, 0);
const retratos = new Map();

export function bancada(grupo, fisica, m, mecanismos = [], deslocamentoX = 0, acessos = null, coordenadasLocais = false) {
 const malha = (nome, geo, mat, x, y, z) => {
  const objeto = new THREE.Mesh(geo, mat);
  objeto.name = nome;
  objeto.position.set(x, y, z);
  objeto.castShadow = objeto.receiveShadow = true;
  grupo.add(objeto);
  return objeto;
 };
 const caixa = (nome, x, y, z, l, a, p, mat, r = 0) => malha(nome,
  r ? new RoundedBoxGeometry(l, a, p, 1, Math.min(r, l / 2, a / 2, p / 2)) : new THREE.BoxGeometry(l, a, p),
  mat, x, y, z);
 const cil = (x, y, z, r1, r2, h, mat) => malha('torno', new THREE.CylinderGeometry(r1, r2, h, 16), mat, x, y, z);
 const bola = (x, y, z, r, mat, sx = 1, sy = 1, sz = 1) => {
  const o = malha('esfera', new THREE.SphereGeometry(r, 14, 10), mat, x, y, z);
  o.scale.set(sx, sy, sz);
  return o;
 };
 const linha = (a, b, r, mat) => {
  const inicio = new THREE.Vector3(...a), fim = new THREE.Vector3(...b), eixo = fim.clone().sub(inicio);
  const o = cil(...inicio.lerp(fim, .5), r, r, eixo.length(), mat);
  o.quaternion.setFromUnitVectors(cima, eixo.normalize());
  return o;
 };
 const tubo = (pontos, raio, mat) => {
  const curva = new THREE.CatmullRomCurve3(pontos.map(p => new THREE.Vector3(...p)));
  return malha('curva', new THREE.TubeGeometry(curva, 18, raio, 8), mat, 0, 0, 0);
 };
 const torno = (x, y, z, perfil, mat, segmentos = 24) =>
  malha('perfil torneado', new THREE.LatheGeometry(perfil.map(p => new THREE.Vector2(...p)), segmentos), mat, x, y, z);
 const torus = (x, y, z, r, grossura, mat) =>
  malha('anel', new THREE.TorusGeometry(r, grossura, 8, 24), mat, x, y, z);
 const sub = (nome, x, y, z, rot = 0) => {
  const local = new THREE.Group();
  local.name = nome;
  local.position.set(x, y, z);
  local.rotation.y = rot;
  grupo.add(local);
  return bancada(local, fisica, m, mecanismos, deslocamentoX, acessos, coordenadasLocais);
 };
 const colisor = (x, z, l, p, altura = 1.4, rot = 0, baseY = 0) => {
  if(coordenadasLocais){
   grupo.updateWorldMatrix(true,false);
   const centro=new THREE.Vector3(x,baseY,z).applyMatrix4(grupo.matrixWorld);
   const angulo=new THREE.Euler().setFromRotationMatrix(grupo.matrixWorld).y+rot;
   const c=Math.abs(Math.cos(angulo)),s=Math.abs(Math.sin(angulo));
   return fisica.registrar(centro.x,centro.z,c*l+s*p,s*l+c*p,centro.y,centro.y+altura);
  }
  const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot));
  return fisica.registrar(x + deslocamentoX, z, c * l + s * p, s * l + c * p, baseY, altura);
 };
 const modelo = (id, x, y, z, medida, rot = 0, eixo = 'y') => {
  const suporte = sub(id, x, y, z, rot).grupo;
  if (!modelos.has(id)) modelos.set(id, loader.loadAsync(new URL(id + '.glb', base).href));
  acompanharRecurso(modelos.get(id).then(({scene}) => {
   const cena = scene.clone();
   const caixa = new THREE.Box3().setFromObject(cena);
   const centro = caixa.getCenter(new THREE.Vector3());
   const escala = medida / caixa.getSize(new THREE.Vector3())[eixo];
   cena.scale.multiplyScalar(escala);
   cena.position.x -= centro.x * escala;
   cena.position.y -= caixa.min.y * escala;
   cena.position.z -= centro.z * escala;
   cena.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
   suporte.add(cena);
  }));
  return suporte;
 };
 const quadro = (x, y, z, l, a, rot, indice = 1) => {
  const h = sub('retrato em moldura vitoriana', x, y, z, rot);
  if (!retratos.has(indice)) retratos.set(indice, new THREE.MeshStandardMaterial({
   map: texturaTerreo(`retrato-0${indice}.jpg`), roughness: .85
  }));
  h.caixa('pintura', 0, 0, .026, l, a, .035, retratos.get(indice));
  for (const lado of [-1, 1]) {
   h.caixa('moldura', lado * l / 2, 0, .036, .083, a + .08, .08, m.moldura, .014);
   h.caixa('moldura', 0, lado * a / 2, .036, l + .08, .083, .08, m.moldura, .014);
   h.caixa('friso dourado', lado * (l / 2 - .045), 0, .078, .016, a - .07, .014, m.ouro);
   h.caixa('friso dourado', 0, lado * (a / 2 - .045), .078, l - .07, .016, .014, m.ouro);
  }
  for (const dx of [-l / 2, l / 2]) for (const dy of [-a / 2, a / 2])
   h.bola(dx, dy, .076, .047, m.ouro, 1, 1, .35);
  for(const lado of [-1,1]){
   h.tubo([[0,a/2+.025,.068],[lado*.08,a/2+.15,.069],[lado*.19,a/2+.09,.069],
    [lado*.12,a/2+.038,.069]],.017,m.ouro);
   for(let i=0;i<3;i++)h.bola(lado*(l/2+.026),a*(.27-i*.27),.079,.025,m.ouro,.6,1.7,.45);
  }
 };
 // Caixa horizontal com um vão retangular (x0..x1, z0..z1) nas mesmas coordenadas.
 // As partes mantêm o UV da face superior da caixa inteira, sem esticar a textura.
 const caixaComVao = (nome, x, y, z, l, a, p, mat, vao) => {
  const minX = x - l / 2, maxX = x + l / 2, minZ = z - p / 2, maxZ = z + p / 2;
  const partes = [[minX, vao.x0, minZ, maxZ], [vao.x1, maxX, minZ, maxZ], [vao.x0, vao.x1, minZ, vao.z0], [vao.x0, vao.x1, vao.z1, maxZ]];
  return partes.filter(([a0, a1, b0, b1]) => a1 - a0 > .001 && b1 - b0 > .001).map(([a0, a1, b0, b1]) => {
   const geo = new THREE.BoxGeometry(a1 - a0, a, b1 - b0), pos = geo.attributes.position, uv = geo.attributes.uv;
   const cx = (a0 + a1) / 2, cz = (b0 + b1) / 2;
   for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + cx - minX) / l, (maxZ - (pos.getZ(i) + cz)) / p);
   return malha(nome, geo, mat, cx, y, cz);
  });
 };
 return {grupo, m, fisica, mecanismos, acessos, malha, caixa, caixaComVao, cil, bola, linha, tubo, torno, torus, sub, colisor, modelo, quadro};
}

// Agrupa malhas opacas por material dentro de cada cômodo, mantendo malhas de interação separadas.
export function compactarCenario(grupo) {
 grupo.updateMatrixWorld(true);
 const inversa = grupo.matrixWorld.clone().invert();
 const lotes = new Map();
 grupo.traverse(o => {
  if (!o.isMesh || Array.isArray(o.material) || o.material.transparent) return;
  for(let pai=o; pai && pai!==grupo; pai=pai.parent) if(pai.userData.avisoMansao || pai.userData.interruptor || pai.userData.preparacaoEnigma || pai.userData.mecanismo) return;
  const chave=o.material.id+':'+o.castShadow+':'+!!o.userData.arquitetura;
  if (!lotes.has(chave)) lotes.set(chave, []);
  lotes.get(chave).push(o);
 });
 for (const objetos of lotes.values()) {
  if (objetos.length < 2) continue;
  const geometrias = objetos.map(o => {
   const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
   g.clearGroups();
   return g.applyMatrix4(inversa.clone().multiply(o.matrixWorld));
  });
  const geo = mergeGeometries(geometrias);
  geometrias.forEach(g => g.dispose());
  if (!geo) continue;
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  for (const o of objetos) {
   o.removeFromParent();
   o.geometry.dispose();
  }
  const o = new THREE.Mesh(geo, objetos[0].material);
  o.name = 'cenário estático';
  o.userData.arquitetura=!!objetos[0].userData.arquitetura;
  o.castShadow = objetos[0].castShadow;
  o.receiveShadow = true;
  grupo.add(o);
 }
}
