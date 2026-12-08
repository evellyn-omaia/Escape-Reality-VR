import * as THREE from "three";
import { materialParede } from "./materiais.js";
import { Mecanismo } from "../../objetos/mecanismo.js";

export const salas = [
  {
    id: "hall",
    nome: "Hall de entrada",
    x: 0,
    z: 10,
    l: 8,
    p: 14,
    h: 6.35,
    piso: "pedra",
    cor: 0x786755,
  },
  { id: "estar", nome: "Sala de estar", x: -7.5, z: 6.5, cor: 0x8a7665 },
  { id: "jantar", nome: "Sala de jantar", x: 7.5, z: 6.5, cor: 0x857b6d },
  {
    id: "cozinha",
    nome: "Cozinha",
    x: 14.5,
    z: 6.5,
    // Vão da escada do porão, entre a bancada sul e a passagem para a despensa.
    vao: { x0: 15.9, x1: 17.3, z0: 3.95, z1: 6.3 },
    cor: 0x92908a,
    piso: "pedra",
  },
  {
    id: "despensa",
    nome: "Despensa",
    x: 21.5,
    z: 6.5,
    cor: 0x786c5e,
    piso: "pedra",
  },
  { id: "biblioteca", nome: "Biblioteca", x: -7.5, z: 13.5, cor: 0x695a4e },
  { id: "musica", nome: "Sala de música", x: 14.5, z: 13.5, cor: 0x69424c },
  { id: "jogos", nome: "Sala de jogos", x: -14.5, z: 6.5, cor: 0x6a6b54 },
  {
    id: "lavabo",
    nome: "Lavabo",
    x: -21.5,
    z: 6.5,
    cor: 0x8d9497,
    piso: "pedra",
  },
  {
    id: "jardim",
    nome: "Jardim de inverno",
    x: 7.5,
    z: 13.5,
    h: 4.15,
    cor: 0x5c6658,
    piso: "pedra",
  },
];

// O primeiro cômodo de cada par monta a única folha do vão compartilhado.
const portas = new Map([
  ["4,6.5", ["hall", "jantar"]],
  ["-4,6.5", ["hall", "estar"]],
  ["-4,13.5", ["hall", "biblioteca"]],
  ["4,13.5", ["hall", "jardim"]],
  ["-11,6.5", ["estar", "jogos"]],
  ["11,6.5", ["jantar", "cozinha"]],
  ["18,6.5", ["cozinha", "despensa"]],
  ["-18,6.5", ["jogos", "lavabo"]],
  ["14.5,10", ["cozinha", "musica"]],
]);
const aviso =
  "O Jardim de Inverno está trancado. O mecanismo será revelado durante a investigação.";
export const ligacoesTerreo = [...portas.values(), ["hall", "escritorio"]];
const noite = new THREE.MeshBasicMaterial({
  color: 0x12263c,
  side: THREE.DoubleSide,
});
const lua = new THREE.MeshBasicMaterial({ color: 0xa3b9ce });
const silhueta = new THREE.MeshBasicMaterial({ color: 0x0e1923 });

export function painel(h, x, y, z, l, a, material = h.m.madeira) {
  const { caixa, m } = h;
  caixa("painel em relevo", x, y, z, l, a, 0.045, material, 0.015);
  for (const lado of [-1, 1]) {
    caixa(
      "filete horizontal",
      x,
      y + lado * a * 0.42,
      z + 0.033,
      l * 0.88,
      0.025,
      0.022,
      m.moldura,
      0.009
    );
    caixa(
      "filete vertical",
      x + lado * l * 0.436,
      y,
      z + 0.033,
      0.025,
      a * 0.84,
      0.022,
      m.moldura,
      0.009
    );
  }
}

export function portal(h, x, z, rot, fechado, l = 1.45, a = 2.43, rotulo, ambiente) {
  const p = h.sub("portal de madeira entalhada", x, 0, z, rot);
  const { caixa, m } = p;
  for (const lado of [-1, 1]) {
    const dx = lado * (l / 2 + 0.055);
    caixa("jamba", dx, a / 2, 0, 0.18, a, 0.28, m.nogueira, 0.025);
    caixa(
      "friso dourado vertical",
      dx,
      a / 2,
      0.153,
      0.035,
      a - 0.19,
      0.034,
      m.moldura
    );
    for (const y of [0.13, a - 0.06])
      caixa("capitel", dx + lado * (rotulo || ambiente ? .045 : 0), y, 0, 0.26, 0.17, 0.37, m.moldura, 0.022);
  }
  for (const [y, largura, altura, prof] of [
    [a + 0.04, l + 0.29, 0.15, 0.3],
    [a + 0.16, l + 0.5, 0.11, 0.37],
    [a + 0.25, l + 0.6, 0.07, 0.42],
  ])
    caixa(
      "cornija da porta",
      0,
      y,
      0,
      largura,
      altura,
      prof,
      m.nogueira,
      0.018
    );
  if (fechado || rotulo) {
    const refinar = !!(rotulo || ambiente);
    const largura = l - (refinar ? 0.09 : 0.16);
    const altura = refinar ? a - 0.042 : a - 0.025;
    if(refinar){
      for(const lado of [-1,1])
        caixa('ressalto de fechamento lateral',lado*(l/2-.025),a/2,.0775,.1,a,.05,m.nogueira);
      caixa('ressalto de fechamento superior',0,a-.035,.0775,l+.05,.1,.05,m.nogueira);
      for(const y of [.28,a-.31]){
        p.cil(-largura/2,y,-.08,.022,.022,.135,m.ouro);
      }
    }
    const folha = p.sub("folha da porta", 0, 0, 0);
    folha.caixa(
      "painel maciço",
      0,
      refinar ? (a-.058)/2 : a/2,
      0,
      largura,
      altura,
      0.105,
      m.nogueira,
      0
    );
    for (const lado of [-1, 1]) {
      const face = folha.sub(
        "face da porta",
        0,
        0,
        0,
        lado === 1 ? 0 : Math.PI
      );
      for (const y of [a * 0.26, a * 0.72])
        painel(face, 0, y, 0.057, largura * 0.79, a * 0.36);
      face.caixa(
        "espelho da maçaneta",
        lado * largura * 0.38,
        1.04,
        0.072,
        0.09,
        0.22,
        0.038,
        m.ouro,
        0.015
      );
      face.bola(lado * largura * 0.38, 1.06, 0.119, 0.046, m.ouro, 1, 0.78, 1);
    }
    if (fechado && !ambiente) folha.grupo.userData.avisoMansao = fechado;
    else {
      const mecanismo = new Mecanismo(
        p.grupo,
        [folha.grupo.name],
        [-largura / 2, 0, -0.08],
        h.fisica,
        (pivo, t) => {
          pivo.rotation.y = (t * Math.PI) / 2;
        },
        rotulo
      );
      mecanismo.usarColisaoDaFolha(largura, a-.05, .08);
      mecanismo.acessos=h.acessos;
      mecanismo.ambiente=ambiente;
      h.mecanismos.push(mecanismo);
    }
  }
}

function lambril(h, a, b, altura, material) {
  const l = b - a,
    x = (a + b) / 2;
  h.caixa(
    "parede",
    x,
    altura / 2,
    -0.045,
    l,
    altura,
    0.09,
    material(l, altura)
  );
  h.caixa("rodapé", x, 0.1, 0.048, l, 0.2, 0.105, h.m.nogueira);
  h.caixa("cimalha baixa", x, 1.02, 0.045, l, 0.1, 0.12, h.m.moldura, 0.016);
  h.caixa(
    "cornija de teto",
    x,
    altura - 0.12,
    0.067,
    l,
    0.15,
    0.16,
    h.m.nogueira,
    0.02
  );
  const n = Math.max(1, Math.round(l / 0.82));
  for (let i = 0; i < n; i++)
    painel(h, a + (l / n) * (i + 0.5), 0.57, 0.045, l / n - 0.075, 0.73);
}

export function janela(
  h,
  x,
  base,
  z,
  l,
  a,
  rot = 0,
  cortina = true,
  mostrarLua = false
) {
  const j = h.sub("janela arqueada", x, base, z, rot);
  const { m } = j,
    raio = l / 2,
    ombro = a - raio;
  const arco = Array.from({ length: 17 }, (_, i) => {
    const t = (Math.PI * i) / 16;
    return [Math.cos(t) * raio, ombro + Math.sin(t) * raio, 0.046];
  });
  const shape = new THREE.Shape();
  shape.moveTo(-raio, 0);
  shape.lineTo(raio, 0);
  shape.lineTo(raio, ombro);
  shape.absarc(0, ombro, raio, 0, Math.PI, false);
  shape.closePath();
  j.malha("céu noturno no vão", new THREE.ShapeGeometry(shape), noite, 0, 0, 0);
  j.malha("vidraça", new THREE.ShapeGeometry(shape), m.vidro, 0, 0, 0.029);
  if (mostrarLua)
    j.bola(l * 0.2, ombro * 0.78, 0.011, l * 0.093, lua, 1, 1, 0.015);
  for (let i = 0; i < 7; i++) {
    const xx = (i - 3) * l * 0.136;
    const yy = 0.24 + (Math.sin(i * 4.1) + 1) * 0.19;
    j.linha([xx, 0, 0.024], [xx + 0.09, yy, 0.024], 0.014, silhueta);
    j.linha(
      [xx + 0.05, yy * 0.5, 0.024],
      [xx - 0.09, yy * 0.91, 0.024],
      0.009,
      silhueta
    );
  }
  for (const lado of [-1, 1])
    j.caixa(
      "montante",
      lado * raio,
      ombro / 2,
      0.05,
      0.085,
      ombro,
      0.11,
      m.moldura,
      0.013
    );
  j.tubo(arco, 0.048, m.moldura);
  for (const dx of [-l / 4, 0, l / 4]) {
    const y = ombro + Math.sqrt(raio ** 2 - dx ** 2);
    j.caixa("pinázio vertical", dx, y / 2, 0.063, 0.033, y, 0.068, m.ferro);
  }
  for (const yy of [0, ombro * 0.5, ombro])
    j.caixa("pinázio horizontal", 0, yy, 0.065, l, 0.043, 0.07, m.ferro);
  j.caixa(
    "peitoril",
    0,
    -0.048,
    0.063,
    l + 0.25,
    0.105,
    0.26,
    m.moldura,
    0.022
  );
  if (!cortina) return;
  j.linha(
    [-raio - 0.32, a + 0.12, 0.2],
    [raio + 0.32, a + 0.12, 0.2],
    0.028,
    m.ouro
  );
  for (const lado of [-1, 1]) {
    const pos = [],
      uv = [],
      index = [];
    for (let r = 0; r <= 18; r++)
      for (let c = 0; c <= 24; c++) {
        const v = r / 18,
          u = c / 24,
          prender = Math.exp(-((v - 0.46) ** 2) / 0.021);
        const largura = 0.52 - 0.34 * prender;
        pos.push(
          lado * (raio + 0.285 - u * largura + 0.1 * prender),
          v * (a + 0.1) - 0.035,
          0.19 + Math.cos(u * Math.PI * 10) * (0.04 + 0.03 * (1 - prender))
        );
        uv.push(u, v);
        if (r && c) {
          const i = r * 25 + c;
          index.push(i - 26, i - 25, i, i - 26, i, i - 1);
        }
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(index);
    geo.computeVertexNormals();
    const o = j.malha("cortina pregueada", geo, m.cortina, 0, 0, 0);
    o.material.side = THREE.DoubleSide;
    j.linha(
      [lado * (raio + 0.13), a * 0.445, 0.25],
      [lado * (raio + 0.34), a * 0.475, 0.25],
      0.025,
      m.ouro
    );
    j.torno(
      lado * (raio + 0.24),
      a * 0.36,
      0.27,
      [
        [0, 0],
        [0.047, 0],
        [0.036, 0.095],
        [0.014, 0.14],
      ],
      m.ouro
    );
  }
}

function parede(h, sala, dx, dz) {
  const { l = 7, p = 7, h: altura = 3.42 } = sala,
    comprimento = dx ? p : l;
  const x = sala.x + (dx * l) / 2,
    z = sala.z + (dz * p) / 2;
  const rot = dx ? (-dx * Math.PI) / 2 : dz === 1 ? Math.PI : 0;
  const w = h.sub("parede e lambril", x - dx * 0.091, 0, z - dz * 0.091, rot);
  const entrada = portas.get(`${x},${z}`);
  const escritorio = sala.id === "hall" && dz === -1;
  const frente = sala.id === "hall" && dz === 1;
  const material = (l, a) =>
    materialParede(sala.cor, Math.max(0.5, l / 2), a / 2, !sala.piso);
  const trecho = (a, b) => lambril(w, a, b, altura, material);
  const colisao = (a, b) => {
    const meio = (a + b) / 2;
    h.colisor(
      x + Math.cos(rot) * meio,
      z - Math.sin(rot) * meio,
      b - a,
      0.2,
      altura,
      rot
    );
  };
  if(escritorio){
    h.caixa('soleira de fechamento do escritório',x,.012,z,1.16,.024,.4,h.m.nogueira);
    for(const [a,b] of [[-comprimento/2,-.58],[.58,comprimento/2]]){
      lambril(w,a,b,3.28,material);
      const meio=(a+b)/2;h.colisor(x+meio,z,b-a,.2,3.28);
    }
    w.caixa('verga do escritório',0,2.765,-.045,1.16,1.03,.09,material(1.16,1.03));
    for(const [a,b] of [[-4,-1.3],[1.3,4]]){
      w.caixa('parede superior do hall',(a+b)/2,4.85,-.045,b-a,3.15,.09,material(b-a,3.15));
      h.colisor(x+(a+b)/2,z,b-a,.2,6.35,0,3.28);
    }
    w.caixa('verga do acesso ao corredor',0,6.25,-.045,2.6,.2,.09,h.m.nogueira);
    portal(w,0,.13,0,'',1.16,2.25);
    return;
  }
  if (sala.id === "hall" && dx) {
    for (const [a, b] of [
      [-7, -4.23],
      [-2.77, 2.77],
      [4.23, 7],
    ]) {
      trecho(a, b);
      colisao(a, b);
    }
    for (const c of [-3.5, 3.5]) {
      w.caixa(
        "parede elevada sobre os arcos",
        c,
        (altura + 2.45) / 2,
        -0.045,
        1.46,
        altura - 2.45,
        0.09,
        material(1.46, altura - 2.45)
      );
      const [, destino] = portas.get(`${x},${z + dx * c}`);
      const trancada = destino === "jardim";
      portal(
        w,
        c,
        -0.091,
        0,
        trancada ? aviso : "",
        1.46,
        2.43,
        `porta da ${salas.find((s) => s.id === destino).nome.toLowerCase()}`,
        destino
      );
    }
    return;
  }
  if (entrada !== undefined || escritorio || frente) {
    const meia = escritorio ? 0.58 : frente ? 1.34 : 0.73;
    const topo = escritorio ? 2.25 : frente ? 3.02 : 2.43;
    for (const [a, b] of [
      [-comprimento / 2, -meia],
      [meia, comprimento / 2],
    ]) {
      trecho(a, b);
      colisao(a, b);
    }
    w.caixa(
      "verga",
      0,
      (topo + altura) / 2,
      -0.045,
      meia * 2,
      altura - topo,
      0.09,
      material(meia * 2, altura - topo)
    );
    if (frente) {
      portal(w, 0, -0.091, 0, "", meia * 2, topo, "porta de entrada", "exterior");
      h.caixa(
        "patamar de entrada em pedra",
        0,
        -0.085,
        z + 1.65,
        3.8,
        0.17,
        3.3,
        h.m.pedra
      );
      for (const lado of [-1, 1]) {
        h.caixa(
          "mureta lateral do patamar",
          lado * 1.9,
          0.36,
          z + 1.65,
          0.23,
          0.72,
          3.3,
          h.m.marmoreEscuro,
          0.045
        );
        h.colisor(lado * 1.9, z + 1.65, 0.24, 3.3, 1.15);
      }
      h.caixa(
        "parapeito do patamar",
        0,
        0.36,
        z + 3.3,
        4,
        0.72,
        0.23,
        h.m.marmoreEscuro,
        0.045
      );
      h.colisor(0, z + 3.3, 4, 0.24, 1.15);
    } else if (!escritorio) {
      if (entrada[0] === sala.id)
        portal(w, 0, -0.091, 0, "", meia * 2, topo, "porta", entrada[1]);
    } else portal(w, 0, 0.13, 0, "", 1.16, 2.25);
  } else if (sala.id === "jardim" && dz === 1) {
    w.caixa(
      "mureta do jardim",
      0,
      0.31,
      -0.1,
      comprimento,
      0.62,
      0.2,
      h.m.pedra
    );
    for (const i of [-2, -1, 0, 1, 2])
      janela(w, i * 1.38, 0.62, 0, 1.35, 2.85, 0, false);
    colisao(-comprimento / 2, comprimento / 2);
  } else {
    trecho(-comprimento / 2, comprimento / 2);
    colisao(-comprimento / 2, comprimento / 2);
  }
}

export function construirSala(h, sala) {
  const { x, z, l = 7, p = 7, h: altura = 3.42 } = sala;
  const { caixa, m } = h;
  if (sala.vao)
    h.caixaComVao("assoalho", x, -0.085, z, l + 0.04, 0.17, p + 0.04, m[sala.piso ?? "piso"], sala.vao);
  else
    caixa(
      "assoalho",
      x,
      -0.085,
      z,
      l + 0.04,
      0.17,
      p + 0.04,
      m[sala.piso ?? "piso"]
    );
  if (sala.id !== "jardim") {
    caixa("teto de gesso", x, altura + 0.06, z, l, 0.12, p, m.teto);
    for (let dz = -p / 2 + 0.66; dz < p / 2; dz += 1.67)
      caixa(
        "viga aparente",
        x,
        altura - 0.085,
        z + dz,
        l,
        0.17,
        0.19,
        m.nogueira,
        0.018
      );
  }
  for (const [dx, dz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    parede(h, sala, dx, dz);
}
