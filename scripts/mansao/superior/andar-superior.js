import * as THREE from 'three';
import {marcarArquitetura,separarDecoracao,definirVisibilidade} from '../visibilidade.js';
import {bancada,compactarCenario} from '../terreo/cenografia.js';
import {criarMateriais} from '../terreo/materiais.js';
import {envelhecerSala} from '../terreo/desgaste.js';
import {ambientesSuperiores,alturaSuperior,alturaComodos} from './planta.js';
import {arquiteturaComodo,arquiteturaCorredor} from './arquitetura.js';
import {quartoPrincipal,quartoInfantil,quartoHospedes,quartoInterditado} from './quartos.js';
import {banheiroAntigo,escritorioParticular,salaCostura,corredorQuartos} from './ambientes.js';
import {iluminarSuperior} from './iluminacao.js';

const decorar={principal:quartoPrincipal,infantil:quartoInfantil,hospedes:quartoHospedes,interditado:quartoInterditado,banheiro:banheiroAntigo,particular:escritorioParticular,costura:salaCostura,corredor:corredorQuartos};
export function construirAndarSuperior(cena,fisica,grupo,mecanismos,acessos,energia){
 const materiais=criarMateriais();materiais.cortina=materiais.veludo.clone();materiais.infantil=materiais.veludo.clone();materiais.infantil.color.setHex(0x756280);
 const andar=new THREE.Group();andar.name='Nível 04 · Andar superior';grupo.add(andar);
 const ambientes=[];
 for(const sala of ambientesSuperiores){
  const comodo=new THREE.Group();comodo.name=sala.numero+'. '+sala.nome;comodo.position.set(sala.x,alturaSuperior,sala.z);andar.add(comodo);
  const h=bancada(comodo,fisica,materiais,mecanismos,0,acessos,true);
  if(sala.id==='corredor')arquiteturaCorredor(h,ambientesSuperiores);else arquiteturaComodo(h,sala);
  marcarArquitetura(comodo);
  decorar[sala.id](h);envelhecerSala(h,{...sala,x:0,z:0,h:alturaComodos});
  fisica.registrarPiso(sala.x,sala.z,sala.l,sala.p,alturaSuperior);
  fisica.areas.push({x:sala.x,z:sala.z,l:sala.l,p:sala.p,minY:alturaSuperior,maxY:alturaSuperior+alturaComodos,permite:()=>acessos.permite(sala.id)});
  ambientes.push({sala,h,grupo:comodo});
 }
 const iluminar=iluminarSuperior(cena,ambientes,energia);
 for(const {grupo} of ambientes){compactarCenario(grupo);separarDecoracao(grupo);}
 return {ambientes,atualizar(posicao,animacao=false){
  iluminar(posicao,animacao);
  for(const {grupo,sala} of ambientes){
   const anterior=grupo.decoracaoCenario.visible;
   const limite=anterior?13:11;
   definirVisibilidade(grupo,posicao.y>alturaSuperior+.4&&posicao.y<alturaSuperior+4.2&&(sala.id==='corredor'||Math.hypot(posicao.x-sala.x,posicao.z-sala.z)<limite));
  }
 }};
}
