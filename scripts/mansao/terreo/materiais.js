import * as THREE from "three";
import {acompanharRecurso} from '../../motor/recursos.js';
import {papelEnvelhecido,tapetePersa} from './desgaste.js';

const base = new URL("../../../recursos/texturas/terreo/", import.meta.url);
const carregador = new THREE.TextureLoader();
const arquivos = new Map();
const mapas = new Map();

export function texturaTerreo(arquivo, cor = true, u = 1, v = 1) {
  const chave = JSON.stringify([arquivo, cor, u, v]);
  if (!mapas.has(chave)) {
    if (!arquivos.has(arquivo)) {
      const pendentes = [];
      let concluir, falhar;
      acompanharRecurso(new Promise((resolve,reject)=>{concluir=resolve;falhar=reject;}));
      const original = carregador.load(new URL(arquivo, base).href, () => {
        for (const textura of pendentes) textura.needsUpdate = true;
        pendentes.length = 0;
        concluir();
      }, undefined, falhar);
      arquivos.set(arquivo, {original, pendentes});
    }
    const {original, pendentes} = arquivos.get(arquivo);
    const textura = new THREE.Texture();
    textura.source = original.source;
    textura.colorSpace = cor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
    textura.repeat.set(u, v);
    textura.anisotropy = 8;
    if (original.image) textura.needsUpdate = true;
    else pendentes.push(textura);
    mapas.set(chave, textura);
  }
  return mapas.get(chave);
}

export function materialPBR(id, color = 0xffffff, u = 1, v = 1, metalness = 0) {
  const mapa = (tipo, cor = false) =>
    texturaTerreo(`pbr/${id}-${tipo}.jpg`, cor, u, v);
  return new THREE.MeshStandardMaterial({
    color,
    metalness,
    roughness: 1,
    map: mapa("cor", true),
    normalMap: mapa("normal"),
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: mapa("rugosidade"),
    aoMap: id === "WoodFloor055" || id === "Fabric030" ? mapa("oclusao") : null,
    metalnessMap: id === "Metal032" ? mapa("metal") : null,
  });
}

export function materialParede(color,u=1,v=1,padrao=true){
 const material=materialPBR('Plaster001',color,u,v);
 material.map=papelEnvelhecido(padrao).clone();
 material.map.repeat.set(u,v);
 material.map.needsUpdate=true;
 return material;
}

export function criarMateriais() {
  const cor = (color, roughness = 0.7, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  return {
    madeira: materialPBR("Wood051", 0xb08463),
    nogueira: materialPBR("Wood051", 0x76523d),
    moldura: materialPBR("Wood051", 0xc89b6d),
    carvalho: materialPBR("Wood051", 0xe4c9a4),
    piso: materialPBR("WoodFloor055", 0xa48462, 3, 3),
    pedra: materialPBR("Tiles001", 0xa1a39c, 3, 3),
    marmore: materialPBR("Marble018", 0xb3aa99),
    marmoreEscuro: materialPBR("Marble006", 0xc4bcaa),
    teto: materialPBR("Plaster001", 0x71685e, 3, 3),
    ouro: cor(0xaf793b, 0.34, 0.68),
    cobre: cor(0xa6633c, 0.36, 0.62),
    ferro: materialPBR("Metal032", 0x66676b, 1, 1, 0.5),
    veludo: materialPBR("Fabric030", 0x743039),
    verde: materialPBR("Fabric030", 0x386344),
    couro: materialPBR("Leather001", 0x804c40),
    pano: materialPBR("Fabric030", 0xb0a18b),
    marfim: cor(0xd3c3a2, 0.4),
    ceramica: cor(0x827a60, 0.45),
    barro: cor(0x66412e, .92),
    folhas: [cor(0x1d3824), cor(0x355339), cor(0x506a39)],
    escuro: cor(0x1a1715),
    vinho: cor(0x652d36),
    papel: cor(0xb9a382),
    jade: cor(0x405e54, 0.44),
    vidro: new THREE.MeshPhysicalMaterial({
      color: 0x254665,
      opacity: 0.3,
      transparent: true,
      roughness: 0.34,
      metalness: 0.18,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    chama: new THREE.MeshBasicMaterial({ color: 0xffcb77, toneMapped: false }),
    tapete: new THREE.MeshStandardMaterial({
      map: tapetePersa(),
      roughness: 0.98,
    }),
  };
}
