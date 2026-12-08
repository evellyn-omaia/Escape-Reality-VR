import * as THREE from "three";
import { bancada, compactarCenario } from '../mansao/terreo/cenografia.js';
import { criarMateriais, materialParede, texturaTerreo } from '../mansao/terreo/materiais.js';
import { envelhecerSala } from '../mansao/terreo/desgaste.js';
import { janela, painel } from '../mansao/terreo/planta.js';
import { estante, pe, planta, vela, volumeDeitado } from '../mansao/terreo/mobiliario.js';
import {criarDocumentoInicial} from './documento-inicial.js';

function texturaDocumento() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#d0bd96';
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#3c3025';
  g.font = 'bold 24px Georgia';
  g.fillText('ARQUIVO RESERVADO', 32, 50);
  g.font = '15px monospace';
  g.fillText('RELATÓRIO / 01', 32, 83);
  for (let i = 0; i < 17; i++) g.fillRect(32, 115 + i * 18, 125 + i * 57 % 307, 3);
  g.strokeStyle = '#793b30';
  g.lineWidth = 4;
  g.strokeRect(300, 405, 164, 55);
  g.font = 'bold 16px Georgia';
  g.fillText('CONFIDENCIAL', 316, 439);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// Caixa com chanfros reais, mantendo a mesma envolvente dos colisores.
function geometriaSuave(l, a, p, r) {
  r = Math.min(r, l * 0.24, a * 0.24, p * 0.24);
  const f = new THREE.Shape();
  const x = -l / 2 + r,
    y = -a / 2 + r,
    w = l - 2 * r,
    h = a - 2 * r;
  f.moveTo(x, y);
  f.lineTo(x + w, y);
  f.lineTo(x + w, y + h);
  f.lineTo(x, y + h);
  f.closePath();
  const geo = new THREE.ExtrudeGeometry(f, {
    depth: p - 2 * r,
    bevelEnabled: true,
    bevelSize: r,
    bevelThickness: r,
    bevelSegments: 3,
    steps: 1,
    curveSegments: 1,
  });
  geo.translate(0, 0, -(p - 2 * r) / 2);
  return geo;
}
export function construirEscritorio(cena, fisica) {
  const m = criarMateriais();
  m.cortina = m.veludo.clone();
  const { madeira, teto, papel, tapete, nogueira: escura, ferro: metal, ouro: latão } = m;
  const parede = materialParede(0x786755, 3, 2);
  const material = (color, metalness = 0, roughness = .8) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness });
  const grupo = new THREE.Group();
  grupo.name = 'escritorio';
  cena.add(grupo);
  const decoracao = new THREE.Group();
  decoracao.name = 'decoração do escritório';
  grupo.add(decoracao);
  const h = bancada(decoracao, fisica, m);
  function caixa(nome, x, y, z, l, a, p, mat, colisor = false) {
    const m = new THREE.Mesh(
      /^(mesa-tampo|porta-cofre|gaveta-)/.test(nome)
        ? geometriaSuave(l, a, p, 0.065)
        : new THREE.BoxGeometry(l, a, p),
      mat
    );
    m.name = nome;
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    grupo.add(m);
    if (colisor) fisica.registrar(x, z, l, p);
    return m;
  }
  function cilindro(nome, x, y, z, r, a, mat) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, a, 20), mat);
    m.name = nome;
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    grupo.add(m);
    return m;
  }
  // Limites físicos e arquitetura.
  caixa('piso', 0, -.08, 0, 8, .16, 6, m.piso);
  caixa("teto", 0, 3.25, 0, 8, 0.1, 6, teto);
  caixa("parede-fundo", 0, 1.6, -3.06, 8, 3.2, 0.12, parede, true);
  caixa("parede-frente", -2.29, 1.6, 3.06, 3.42, 3.2, 0.12, parede, true);
  caixa("parede-frente", 2.29, 1.6, 3.06, 3.42, 3.2, 0.12, parede, true);
  caixa("verga", 0, 2.73, 3.06, 1.16, 0.94, 0.12, parede);
  caixa("parede-esquerda", -4.06, 1.6, 0, 0.12, 3.2, 6, parede, true);
  caixa("parede-direita", 4.06, 1.6, 0, 0.12, 3.2, 6, parede, true);
  caixa("rodape", 0, 0.08, -2.97, 8, 0.16, 0.07, escura);
  for (const x of [-2.29, 2.29])
    caixa("rodape", x, 0.08, 2.97, 3.42, 0.16, 0.07, escura);
  for (const x of [-3.97, 3.97])
    caixa("rodape", x, 0.08, 0, 0.07, 0.16, 6, escura);
  caixa("porta-saida", 0, 1.086, 2.93, 1.02, 2.188, 0.12, madeira);
  for (const x of [-0.58, 0.58])
    caixa("batente", x, 1.13, 2.83, 0.12, 2.26, 0.14, escura);
  caixa("batente-superior", 0, 2.26, 2.83, 1.28, 0.12, 0.14, escura);
  for(const x of [-.537,.537])
    caixa('ressalto-porta-escritorio',x,1.13,3.015,.1,2.26,.05,escura);
  caixa('ressalto-superior-escritorio',0,2.2,3.015,1.18,.1,.05,escura);
  for(const y of [.28,1.92]) cilindro('dobradica-porta-escritorio',-.51,y,2.85,.022,.135,latão);
  for (const y of [0.55, 1.57])
    caixa("painel-porta", 0, y, 2.85, 0.76, 0.75, 0.05, escura);
  caixa("macaneta", 0.38, 1.03, 2.77, 0.15, 0.045, 0.12, latão);
  janela(h, 1.68, .93, -2.97, 1.59, 1.93);
  caixa('mesa-tampo', 0, .82, -1.15, 2, .12, .88, m.carvalho, true);
  for (const x of [-.88, .88]) for (const z of [-1.5, -.8]) pe(h, x, 0, z, .78, .096);
  caixa('mesa-frente', 0, .67, -1.58, 1.8, .2, .06, madeira);
  const frente = h.sub('frente entalhada da mesa', 0, .64, -.677);
  frente.caixa('filete de latão da escrivaninha',0,.089,.044,1.73,.017,.017,latão);
  for (const x of [-.56, 0, .56]) {
    painel(frente, x, 0, 0, .49, .205);
    frente.tubo([[x-.075,.021,.092],[x,-.018,.113],[x+.075,.021,.092]], .013, latão);
  }
  h.modelo('dining_chair_02', 0, 0, -2.15, 1.14);
  fisica.registrar(0, -2.15, .51, .68);
  const documentoMat = new THREE.MeshStandardMaterial({ map: texturaDocumento(), roughness: 1 });
  for (let i = 0; i < 5; i++) {
    const folha = i===4?criarDocumentoInicial():caixa('documento-' + i, -.55+i*.09, .89+i*.003, -1.1+i*.035, .28, .006, .2, documentoMat);
    if(i===4){folha.position.set(-.55+i*.09,.89+i*.003,-1.1+i*.035);grupo.add(folha);}
    folha.rotation.y = i*.17;
  }
  h.torno(.7,.883,-1.35,[[0,0],[.165,0],[.155,.033],[.07,.052],[.025,.1],[.021,.36],[.055,.385]],latão);
  const verde = new THREE.MeshPhysicalMaterial({ color: 0x4c7337, emissive: 0x406c12,
    emissiveIntensity: .55, roughness: .27, metalness: .15, side: THREE.DoubleSide });
  h.torno(.7,1.239,-1.35,[[.247,0],[.22,.04],[.166,.154],[.107,.183],[.057,.186]],verde);
  h.torus(.7,1.24,-1.35,.24,.012,latão).rotation.x=Math.PI/2;
  h.linha([.899,1.27,-1.35],[.899,1.043,-1.35],.008,latão);
  h.bola(.899,1.034,-1.35,.018,latão);
  estante(h, -2.79, -2.64, 0, 1.77, 2.53);
  estante(h, 3.62, 1.09, -Math.PI/2, 1.92, 2.48);
  // Arquivo e cofre.
  fisica.registrar(-3.55, 0.1, 0.7, 1.1);
  caixa("armario-fundo", -3.87, 0.65, 0.1, 0.06, 1.3, 1.1, madeira);
  for (const z of [-0.43, 0.63])
    caixa("armario-lateral", -3.55, 0.65, z, 0.7, 1.3, 0.05, madeira);
  for (const y of [0.025, 1.275])
    caixa("armario-tampo", -3.55, y, 0.1, 0.7, 0.05, 1.1, madeira);
  for (let i = 0; i < 4; i++) {
    const y = 0.18 + i * 0.31;
    caixa("gaveta-" + i, -3.16, y, 0.1, 0.06, 0.27, 0.97, escura);
    caixa("puxador-gaveta-" + i, -3.1, y, 0.1, 0.08, 0.04, 0.23, latão);
  }
  fisica.registrar(3.32, -2.37, 0.86, 0.82);
  caixa("cofre-fundo", 3.32, 0.48, -2.75, 0.86, 0.96, 0.06, metal);
  for (const x of [2.92, 3.72])
    caixa("cofre-lateral", x, 0.48, -2.37, 0.06, 0.96, 0.82, metal);
  for (const y of [0.04, 0.92])
    caixa("cofre-tampo", 3.32, y, -2.37, 0.86, 0.08, 0.82, metal);
  caixa(
    "porta-cofre",
    3.32,
    0.48,
    -1.93,
    0.72,
    0.82,
    0.06,
    material(0x343a3c, 0.6, 0.5)
  );
  const disco = cilindro("disco-cofre", 3.32, 0.55, -1.86, 0.13, 0.05, latão);
  disco.rotation.x = Math.PI / 2;
  caixa("alavanca-cofre", 3.55, 0.35, -1.85, 0.045, 0.19, 0.06, latão);
  caixa('tapete', .08, .017, .77, 3.2, .026, 3.25, tapete);
  h.modelo('antique_ceramic_vase_01', -3.55, 1.3, -.18, .28);
  planta(h, 3.49, 0, 2.48, .8);
  // Relógio com ponteiros e quadros.
  const relogio = cilindro("relogio", -0.1, 2.36, -2.91, 0.29, 0.08, escura);
  relogio.rotation.x = Math.PI / 2;
  const face = cilindro("face-relogio", -0.1, 2.36, -2.85, 0.24, 0.025, papel);
  face.rotation.x = Math.PI / 2;
  caixa("ponteiro-hora", -0.18, 2.36, -2.82, 0.16, 0.025, 0.014, escura);
  caixa("ponteiro-minuto", -0.1, 2.45, -2.82, 0.018, 0.18, 0.014, escura);
  for (let i = 0; i < 12; i++) {
    const ang = (i * Math.PI) / 6;
    caixa(
      "marca-relogio",
      -0.1 + Math.sin(ang) * 0.2,
      2.36 + Math.cos(ang) * 0.2,
      -2.82,
      0.014,
      0.014,
      0.014,
      escura
    );
  }
  for (let i = 0; i < 3; i++) {
    if (i === 1) continue;
    caixa("quadro-" + i, -1.2 + i * 1.2, 1.95, 2.91, 0.45, 0.56, 0.06, escura);
    caixa(
      "fotografia-" + i,
      -1.2 + i * 1.2,
      1.95,
      2.87,
      0.35,
      0.45,
      0.015,
      new THREE.MeshStandardMaterial({map:texturaTerreo('retrato-0'+(i+1)+'.jpg'),roughness:.9})
    );
  }
  caixa("luminaria-teto", 0, 3.08, 0, 0.55, 0.12, 0.55, latão);
  // Molduras arquitetônicas, painéis baixos e detalhes sem ampliar colisores.
  for (const z of [-2.94, 2.94]) {
    caixa("cornija", 0, 3.09, z, 8, 0.12, 0.13, escura);
    if (z < 0) caixa("friso", 0, 0.98, z, 8, 0.045, 0.055, escura);
    else
      for (const x of [-2.32, 2.32])
        caixa("friso", x, 0.98, z, 3.3, 0.045, 0.055, escura);
  }
  for (const x of [-3.94, 3.94]) {
    caixa("cornija", x, 3.09, 0, 0.13, 0.12, 6, escura);
    caixa("friso", x, 0.98, 0, 0.055, 0.045, 6, escura);
  }
  // Revestimento baixo segmentado; evitar a abertura da porta.
  for (const z of [-2.96, 2.96])
    for (let x = -3.6; x < 3.9; x += 0.8) {
      if (z > 0 && Math.abs(x) < 0.85) continue;
      caixa("lambril", x, 0.54, z, 0.76, 0.77, 0.035, madeira);
    }
  for (const x of [-3.96, 3.96])
    for (let z = -2.6; z < 2.8; z += 0.8)
      caixa("lambril", x, 0.54, z, 0.035, 0.77, 0.76, madeira);
  for (const x of [-0.39, 0.39])
    for (const y of [0.55, 1.57])
      caixa("moldura-porta", x, y, 2.81, 0.035, 0.78, 0.035, madeira);
  for (const x of [-3.21, 3.21]) h.caixa('viga de teto', x, 3.106, 0, .15, .188, 6, escura, .022);
  h.quadro(-3.93, 2.02, 1.7, .65, .83, Math.PI/2, 2);
  vela(h, -.66, .888, -.78, .12);
  // Telefone cenográfico e pasta de investigação sobre a mesa.
  caixa("telefone-base", -0.73, 0.92, -1.37, 0.31, 0.08, 0.22, escura);
  caixa("telefone-monofone", -0.73, 1.0, -1.37, 0.32, 0.055, 0.075, metal);
  cilindro(
    "telefone-disco",
    -0.73,
    0.973,
    -1.3,
    0.065,
    0.012,
    latão
  );
  caixa(
    "pasta-investigacao",
    0.25,
    0.895,
    -0.92,
    0.28,
    0.018,
    0.34,
    material(0x70603c)
  );
  for (let i = 0; i < 3; i++) {
    const capa = [m.vinho, m.verde, m.couro][i];
    const livro = h.sub('livro de consulta', .23-i*.025, .88+i*.048, -1.41, -.10+i*.14);
    livro.caixa('miolo', 0, .023, 0, .293, .038, .174, papel, .004);
    for (const y of [.004,.045]) livro.caixa('capa',0,y,0,.32,.008,.194,capa,.003);
    livro.caixa('lombada',0,.024,.088,.32,.047,.024,capa,.008);
    for(const x of [-.108,.108]) livro.caixa('filete da lombada',x,.025,.102,.009,.032,.004,latão);
  }
  for (let i = 0; i < 4; i++) {
    const y = 0.18 + i * 0.31;
    caixa(
      "fundo-gaveta-" + i,
      -3.48,
      y - 0.105,
      0.1,
      0.57,
      0.035,
      0.92,
      madeira
    );
    for (const z of [-0.34, 0.54])
      caixa(
        "lateral-gaveta-" + i + "-" + z,
        -3.48,
        y - 0.015,
        z,
        0.57,
        0.17,
        0.035,
        madeira
      );
    caixa(
      "traseira-gaveta-" + i,
      -3.76,
      y - 0.015,
      0.1,
      0.035,
      0.17,
      0.92,
      madeira
    );
  }
  estante(h, -3.62, -1.93, Math.PI/2, 1.53, 2.69);
  volumeDeitado(h,2.97,.966,-2.58,1);
  envelhecerSala(h,{x:0,z:0,l:8,p:6,h:3.2});
  compactarCenario(decoracao);
  return grupo;
}
