import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {construirAmbiente} from './ambiente-node.mjs';
import {salas} from '../scripts/mansao/terreo/planta.js';
import {ambientesSuperiores} from '../scripts/mansao/superior/planta.js';
import {salasPorao} from '../scripts/mansao/niveis/porao.js';
import {salasSotao} from '../scripts/mansao/niveis/sotao.js';
import {salasSub} from '../scripts/mansao/niveis/subterraneo.js';
import {desafios} from '../scripts/sistemas/enigmas.js';
import {desafiosMansao} from '../scripts/sistemas/desafios-mansao.js';
const env=await construirAmbiente(),{a,THREE}=env,resultados=[],ambientes=[];
const t=(nome,ok,detalhe)=>resultados.push([nome,!!ok,detalhe]);
try{
 // Inspeção geométrica; não constitui partida/vitória e não escreve saves do usuário.
 a.acessos.configurar(true);for(const estado of a.acessos.estados.values())estado.liberado=true;
 a.interacao.enigmas.resolvidos=new Set(desafios.map(d=>d.id));
 for(const m of a.interacao.mecanismos){m.valor=m.alvo=1;m.aplicar();}
 a.niveis.atualizar(new THREE.Vector3(0,1.7,1.5),1);
 a.cena.traverse(o=>{if(o.isGroup)o.visible=true;});a.cena.updateMatrixWorld(true);
 const malhas=[],arquitetura=[];a.cena.traverseVisible(o=>{if(o.isMesh){malhas.push(o);if(o.userData.arquitetura)arquitetura.push(o);}});
 let invalidos=0,triangulos=0;for(const o of malhas){const pos=o.geometry.attributes.position;for(const n of pos?.array??[])if(!Number.isFinite(n)){invalidos++;break;}triangulos+=(o.geometry.index?.count??pos?.count??0)/3;}
 t('todas as malhas têm coordenadas finitas',invalidos===0,{malhas:malhas.length,triangulos});
 const lista=[{id:'escritorio-inicial',nome:'Escritório inicial',x:0,z:0,l:7.5,p:6,y:0},...salas.map(s=>({...s,l:s.l??7,p:s.p??7,y:0})),
  ...ambientesSuperiores.map(s=>({...s,y:3.64})),...salasPorao.map(s=>({...s,y:-3.4})),...salasSotao.map(s=>({...s,y:7.1})),...salasSub.map(s=>({...s,y:-6.4})),
  {id:'tunel',nome:'Túnel de entrada',x:-12,z:.8,l:6,p:2.6,y:-4.9,rampa:true}];
 t('inventário dos 39 ambientes existentes',lista.length===39,lista.length);
 const raio=new THREE.Raycaster();
 const atingir=(origem,direcao,distancia,objetos=malhas)=>{raio.set(origem,direcao);raio.far=distancia;return raio.intersectObjects(objetos,false)[0];};
 for(const sala of lista){
  const livres=[];for(let x=sala.x-sala.l/2+.5;x<sala.x+sala.l/2-.4;x+=.55)for(let z=sala.z-sala.p/2+.5;z<sala.z+sala.p/2-.4;z+=.55){
   const y=a.fisica.suporte(x,z,sala.y);if(Math.abs(y-sala.y)>(sala.rampa?2:.05)||!a.fisica.livre(x,z,y))continue;livres.push({x,y,z});
  }
  const central=livres.sort((p,q)=>Math.hypot(p.x-sala.x,p.z-sala.z)-Math.hypot(q.x-sala.x,q.z-sala.z))[0];
  t(sala.nome+' · possui espaço de circulação',!!central,livres.length);
  let chao=null,teto=null;if(central){
   chao=atingir(new THREE.Vector3(central.x,central.y+.15,central.z),new THREE.Vector3(0,-1,0),.4);
   teto=atingir(new THREE.Vector3(central.x,central.y+1.7,central.z),new THREE.Vector3(0,1,0),(sala.h??sala.altura??4)+1,['escritorio-inicial','tunel'].includes(sala.id)?malhas:arquitetura);
  }
  t(sala.nome+' · chão geométrico sob a circulação',!!chao,chao?.distance);
  // construirSala não cria teto no jardim por projeto (ambiente aberto).
  if(sala.id==='jardim')t(sala.nome+' · abertura superior prevista no projeto',!teto);
  else t(sala.nome+' · cobertura geométrica',!!teto,teto?.distance);
  ambientes.push({id:sala.id,nome:sala.nome,posicaoLivre:central,amostrasLivres:livres.length,chao:chao?.distance,teto:teto?.distance,revisaoVisual:'pendente'});
 }
 for(const d of desafiosMansao){
  // Alcance por raycast e caminhada: ver validar-investigacao-node.mjs (partida completa).
  const nome=d.objeto??(d.id==='reflexo'?'mala de couro do visitante':d.mecanismo),alvo=a.cena.getObjectByName(nome);const acesso=!!alvo?.userData.acaoJogo,obstaculo=alvo?null:'ausente';
  t('mecanismo físico presente e interativo: '+d.id,!!acesso,{acesso,obstaculo});
 }
 let arquivosValidos=0;for(const url of new Set(env.texturas)){const b=await fs.readFile(fileURLToPath(url));if(b[0]===0xff&&b[1]===0xd8&&b.at(-2)===0xff&&b.at(-1)===0xd9)arquivosValidos++;}
 t('arquivos JPEG referenciados presentes e completos',arquivosValidos===new Set(env.texturas).size,{arquivosValidos,total:new Set(env.texturas).size});
 const falhas=resultados.filter(([,ok])=>!ok);for(const [nome,ok,detalhe] of resultados)if(!ok)console.log('FALHA '+nome,detalhe);
 await fs.mkdir('capturas/validacao-final',{recursive:true});await fs.writeFile('capturas/validacao-final/cenarios-cpu.json',JSON.stringify({data:new Date().toISOString(),metodo:'Geometria e física reais, GLB reais; sem renderização ou análise de cores/texturas',verificacoes:resultados.length,falhas:falhas.length,ambientes,resultados},null,2));
 console.log(`${resultados.length-falhas.length}/${resultados.length} verificações estruturais; ${ambientes.length} ambientes inventariados. Revisão visual pendente.`);if(falhas.length)process.exitCode=1;
}finally{env.fechar();}
