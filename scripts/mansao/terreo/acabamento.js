import * as THREE from "three";
import { RoundedBoxGeometry } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/geometries/RoundedBoxGeometry.js";
const base = new URL("../../../recursos/texturas/terreo/", import.meta.url);
const carregador = new THREE.TextureLoader();
function textura(nome) {
  const t = carregador.load(new URL(nome, base).href);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export function acabamentoTerreo(grupo, fisica, h) {
  const { caixa, cil, linha, mat, luz, nogueira, moldura, ouro, madeira } = h;
  const veludo = mat(0x681b29, 0.9),
    couro = mat(0x492027, 0.65),
    marfim = mat(0xbfa787),
    folha = mat(0x344b29),
    ferro = mat(0x251a15),
    chama = new THREE.MeshBasicMaterial({ color: 0xffbd55 });
  function malha(geo, m, x, y, z) {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    grupo.add(o);
    return o;
  }
  function red(x, y, z, l, a, p, m, r = 0.06) {
    return malha(
      new RoundedBoxGeometry(l, a, p, 3, Math.min(r, l / 2, a / 2, p / 2)),
      m,
      x,
      y,
      z
    );
  }
  function torneado(x, y, z, h, r, m) {
    const pts = [
      [0.64, 0],
      [0.8, 0.04],
      [0.55, 0.12],
      [0.45, 0.3],
      [0.86, 0.42],
      [1, 0.53],
      [0.67, 0.65],
      [0.55, 0.8],
      [0.85, 0.91],
      [0.85, 1],
    ].map(([a, b]) => new THREE.Vector2(a * r, b * h));
    return malha(new THREE.LatheGeometry(pts, 16), m, x, y, z);
  }
  function assento(x, z, l = 1, rot = 0) {
    const inicio = grupo.children.length;
    red(x, 0.35, z, l, 0.35, 0.85, nogueira);
    red(x, 0.56, z, l - 0.16, 0.22, 0.72, veludo);
    red(x, 1.02, z - 0.33, l, 0.94, 0.24, veludo, 0.12);
    for (const dx of [-l / 2 + 0.12, l / 2 - 0.12]) {
      red(x + dx, 0.78, z, 0.22, 0.28, 0.8, couro, 0.11);
      for (const dz of [-0.28, 0.28])
        torneado(x + dx, 0.02, z + dz, 0.23, 0.065, moldura);
    }
    for (let i = 0; i < Math.floor(l / 0.16); i++)
      for (let j = 0; j < 3; j++) {
        const xx = x - l / 2 + 0.12 + i * 0.16 + (j % 2) * 0.04;
        if (xx > x + l / 2 - 0.1) continue;
        malha(
          new THREE.SphereGeometry(0.021, 8, 6),
          ouro,
          xx,
          0.76 + j * 0.18,
          z - 0.197
        );
      }
    for (const o of grupo.children.slice(inicio)) {
      const dx = o.position.x - x,
        dz = o.position.z - z;
      o.position.x = x + dx * Math.cos(rot) + dz * Math.sin(rot);
      o.position.z = z - dx * Math.sin(rot) + dz * Math.cos(rot);
      o.rotation.y += rot;
    }
    fisica.registrar(
      x,
      z,
      Math.abs(Math.cos(rot)) * l + Math.abs(Math.sin(rot)) * 0.9,
      Math.abs(Math.sin(rot)) * l + Math.abs(Math.cos(rot)) * 0.9,
      0,
      1.5
    );
  }
  function livro(x, y, z, i) {
    red(x, y, z, 0.25, 0.045, 0.18, [veludo, nogueira, folha][i % 3], 0.009);
    red(x, y, z + 0.006, 0.22, 0.026, 0.16, marfim, 0.004);
  }
  function vela(x, y, z) {
    torneado(x, y, z, 0.14, 0.09, ouro);
    cil(x, y + 0.25, z, 0.035, 0.04, 0.22, marfim);
    malha(
      new THREE.SphereGeometry(0.035, 10, 8),
      chama,
      x,
      y + 0.39,
      z
    ).scale.set(0.6, 1.65, 0.6);
  }
  function vaso(x, y, z) {
    const pts = [
      [0, 0],
      [0.11, 0],
      [0.17, 0.07],
      [0.19, 0.18],
      [0.12, 0.29],
      [0.07, 0.35],
      [0.1, 0.39],
    ].map(([a, b]) => new THREE.Vector2(a, b));
    malha(new THREE.LatheGeometry(pts, 20), marfim, x, y, z);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        xx = x + Math.cos(a) * 0.17,
        zz = z + Math.sin(a) * 0.17;
      linha([x, y + 0.3, z], [xx, y + 0.67, zz], 0.008, folha);
      malha(new THREE.SphereGeometry(0.065, 8, 6), veludo, xx, y + 0.67, zz);
    }
  }
  const retratos = Array.from(
    { length: 4 },
    (_, i) =>
      new THREE.MeshStandardMaterial({
        map: textura(`retrato-0${i + 1}.jpg`),
        roughness: 0.9,
      })
  );
  let ri = 0;
  for (const o of grupo.children) {
    if (o.name === "retrato") o.material = retratos[ri++ % 4];
    if (o.name === "tapete" || o.name === "passadeira") {
      o.material = new THREE.MeshStandardMaterial({
        map: textura("tapete.jpg"),
        roughness: 1,
      });
    }
  }
  // Sala de estar: substitui a geometria visível do sofá, mantendo seus colisores originais.
  for (const o of grupo.children.slice()) {
    if (
      o.position.x < -4 &&
      o.position.x > -11 &&
      o.position.z > 3 &&
      o.position.z < 10 &&
      ["sofa-base", "sofa-encosto", "almofada", "braco-sofa"].includes(o.name)
    )
      o.visible = false;
  }
  assento(-7.5, 4.2, 2.5);
  assento(-9.45, 6.3, 0.85, Math.PI / 2);
  assento(-5.55, 8.65, 0.85, -Math.PI / 2);
  // Mesa de centro com acabamento e objetos, sem alterar o volume físico original.
  red(-7.5, 0.92, 6.75, 1.56, 0.12, 0.85, madeira, 0.055);
  for (let i = 0; i < 3; i++) livro(-7.8, 0.99 + i * 0.048, 6.65, i);
  vela(-7.08, 0.99, 6.75);
  // Lareira: molduras em camadas, lenha e brasas, sem colisores novos na passagem.
  for (const dx of [-0.86, 0.86]) {
    red(-7.5 + dx, 0.73, 9.69, 0.27, 1.24, 0.18, moldura);
    for (let i = 0; i < 3; i++)
      red(-7.5 + dx, 0.24 + i * 0.35, 9.56, 0.3, 0.08, 0.12, ouro, 0.015);
  }
  for (let i = 0; i < 5; i++) {
    const o = cil(-7.5 + (i - 2) * 0.16, 0.19, 9.64, 0.055, 0.065, 0.38, ferro);
    o.rotation.z = 1.2;
  }
  luz(-7.5, 0.65, 9.35, 0xff7733, 6);
  vela(-8.2, 1.46, 9.55);
  vela(-6.8, 1.46, 9.55);
  // Jantar: duas cadeiras de cabeceira e acabamento da mesa existente.
  assento(7.5, 4.55, 0.56, Math.PI);
  assento(7.5, 8.45, 0.56, 0);
  red(7.5, 0.91, 6.5, 1.28, 0.11, 2.58, madeira, 0.055);
  red(7.5, 0.975, 6.5, 0.42, 0.018, 2.45, veludo, 0.008);
  vaso(7.5, 1, 6.5);
  vela(7.5, 1, 5.65);
  vela(7.5, 1, 7.35);
  for (const x of [7.12, 7.88])
    for (const z of [5.65, 6.5, 7.35]) {
      cil(x, 0.99, z, 0.14, 0.12, 0.025, marfim);
      linha([x + 0.18, 1, z - 0.11], [x + 0.18, 1, z + 0.11], 0.012, ouro);
    }
  // Hall: objetos de mesa em consoles existentes; preserva a faixa de circulação central.
  for (const z of [4.35, 10.3, 15.8]) {
    vaso(3.48, 1.02, z + 0.17);
    livro(3.48, 1.04, z - 0.19, 1);
  }
  // Vigas e teias no alto; teias são linhas sem colisão.
  const teia = new THREE.LineBasicMaterial({
    color: 0xb8aea0,
    transparent: true,
    opacity: 0.35,
  });
  for (const [x, y, z, dir] of [
    [3.8, 5.75, 3.45, -1],
    [-3.8, 5.75, 16.65, 1],
    [-10.8, 3.2, 9.8, 1],
    [10.8, 3.2, 3.2, -1],
  ]) {
    const pontos = [];
    const raios = 7;
    for (let i = 0; i < raios; i++) {
      const a = (i * Math.PI) / 2 / (raios - 1);
      pontos.push(
        x,
        y,
        z,
        x + dir * Math.cos(a) * 0.85,
        y - Math.sin(a) * 0.85,
        z
      );
      if (i < raios - 1)
        for (let k = 1; k <= 5; k++) {
          const r = k * 0.16,
            b = ((i + 1) * Math.PI) / 2 / (raios - 1);
          pontos.push(
            x + dir * Math.cos(a) * r,
            y - Math.sin(a) * r,
            z,
            x + dir * Math.cos(b) * r,
            y - Math.sin(b) * r,
            z
          );
        }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pontos, 3));
    grupo.add(new THREE.LineSegments(geo, teia));
  }
}
