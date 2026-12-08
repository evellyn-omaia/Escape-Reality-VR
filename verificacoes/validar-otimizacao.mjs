import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {abrirSessao} from './sessao-cdp.mjs';
const s=await abrirSessao();
try{
 const resultados=await s.avaliar(`(async()=>{
  const a=__qa;await a.pronto;a.renderizador.webgl.setAnimationLoop(null);
  const {perfis}=await import('/scripts/motor/qualidade.js'),r=a.renderizador,webgl=r.webgl;
  const resultados=[],t=(nome,ok)=>resultados.push([nome,!!ok]);
  t('recursos prontos',a.carregado);t('inicio liberado',!document.querySelector('#iniciar').disabled);
  t('cinco perfis',document.querySelector('#qualidade').options.length===5);
  t('adaptacao disponivel',!!document.querySelector('#adaptacao'));
  const estadoEletrico=JSON.stringify(a.energia.serializar()),cameraSalva=a.camera.position.clone(),rotacaoSalva=a.camera.quaternion.clone(),lanternaSalva=a.lanterna.luz.visible;
  await a.alterarQualidade('media');
  t('preparacao de perfil preserva energia',JSON.stringify(a.energia.serializar())===estadoEletrico);
  t('preparacao de perfil preserva camera',a.camera.position.distanceToSquared(cameraSalva)<1e-12&&a.camera.quaternion.angleTo(rotacaoSalva)<1e-6);
  t('preparacao de perfil preserva lanterna',a.lanterna.luz.visible===lanternaSalva);
  t('preparacao de perfil preserva renderer',a.renderizador.webgl===webgl);
  t('preparacao de perfil libera cena',a.carregado);
  const dimensionar=webgl.setSize;let dimensionamentos=0;
  webgl.setSize=function(...args){dimensionamentos++;return dimensionar.apply(this,args);};
  try{r.definirRatio(.7);}finally{webgl.setSize=dimensionar;}
  t('uma unica atualizacao de buffer por ratio',dimensionamentos===1);
  r.qualidade('media');
  const colisores=a.fisica.colisores.length,mecanismos=a.interacao.mecanismos.length;
  for(const nivel of ['baixa','media','alta','ultra','automatica']){
   r.qualidade(nivel);t(nivel+': mesmo renderer',r.webgl===webgl);
   const texturas=new Set(),geometrias=new Set(),luzes=[];
   a.cena.traverse(o=>{if(o.isLight&&o.castShadow)luzes.push(o);if(o.geometry)geometrias.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)for(const v of Object.values(m))if(v?.isTexture&&!v.isRenderTargetTexture)texturas.add(v);});
   t(nivel+': todas imagens prontas',[...texturas].every(v=>v.image?.width>0&&v.image?.height>0));
   t(nivel+': sem imagens provisorias',[...texturas].every(v=>v.isDataTexture||v.image?.width>1));
   t(nivel+': limites para raycast',[...geometrias].every(g=>g.boundingBox!==null));
   t(nivel+': orcamento de sombras',luzes.length<=r.perfil.sombras);
   t(nivel+': colisores preservados',a.fisica.colisores.length===colisores);
   t(nivel+': mecanismos preservados',a.interacao.mecanismos.length===mecanismos);
   t(nivel+': limites de anisotropia',[...texturas].every(v=>v.anisotropy<=r.perfil.anisotropia));
   for(const espelho of r.espelhos){const alvo=espelho.getRenderTarget();t(nivel+': alvo '+espelho.uuid,alvo.width===(r.perfil.reflexo||128));t(nivel+': material '+espelho.uuid,!!espelho.material.isMeshStandardMaterial===(nivel==='baixa'));}
   const vaga=[];a.cena.traverse(o=>{if(o.isLight&&o.userData.vagaSombra)vaga.push(o);});
   t(nivel+': vaga compartilhada com uma luz por andar',vaga.length===2&&vaga.every(l=>l.isSpotLight)&&new Set(vaga.map(l=>l.userData.andar)).size===2);
   const yCamera=a.camera.position.y;
   for(const [y,andar] of [[1.7,'terreo'],[5.34,'superior'],[1.7,'terreo']]){
    a.camera.position.y=y;r.ajustarVagas(a.camera);const projetam=vaga.filter(l=>l.castShadow);
    t(nivel+': vaga de sombra no '+andar,r.perfil.sombras>=3?projetam.length===1&&projetam[0].userData.andar===andar:projetam.length===0);
   }
   a.camera.position.y=yCamera;r.ajustarVagas(a.camera);
  }
  r.qualidade('media');
  const vistaAndar=(x,y,z)=>{a.camera.position.set(x,y,z);a.camera.rotation.set(0,0,0);a.camera.updateMatrixWorld();a.iluminar(a.camera.position,performance.now(),true);a.superior.atualizar(a.camera.position,true);webgl.render(a.cena,a.camera);return webgl.info.programs.length;};
  const programasTerreo=vistaAndar(0,1.7,9);vistaAndar(0,5.34,1.5);
  t('troca de andar nao compila shaders',vistaAndar(0,1.7,9)===programasTerreo);
  const corredor=a.superior.ambientes.find(o=>o.sala.id==='corredor').grupo;
  const clones=[];corredor.traverse(o=>{for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)for(const key of ['map','normalMap','roughnessMap','aoMap'])if(m[key]?.repeat.x===25)clones.push(m[key]);});
  t('quatro mapas clonados do assoalho',new Set(clones).size===4);
  t('clones com imagens reais',clones.every(v=>v.image?.width>=256&&v.version>0));
  a.camera.position.set(0,1.7,9);a.iluminar(a.camera.position,performance.now());a.superior.atualizar(a.camera.position);
  for(const {sala,grupo} of a.superior.ambientes){
   t('estrutura visivel: '+sala.id,grupo.visible);
   const estruturais=[];grupo.traverse(o=>{if(o.isMesh&&o.userData.arquitetura)estruturais.push(o);});
   t('estrutura independente da decoracao: '+sala.id,estruturais.length>0&&estruturais.every(o=>{for(let p=o;p&&p!==a.cena;p=p.parent)if(!p.visible)return false;return true;}));
   t('decoracao separada: '+sala.id,!!grupo.decoracaoCenario);
  }
  r.qualidade('automatica');r.adaptacao=true;
  for(let tempo=1000;tempo<100000;tempo+=50)r.atualizar(50,tempo,true);
  t('automatico reduz custo sustentado',r.efetivo==='baixa'&&webgl.getPixelRatio()<=.75);
  const parado=webgl.getPixelRatio();for(let tempo=100000;tempo<140000;tempo+=50)r.atualizar(50,tempo,false);
  t('pausa nao adapta',webgl.getPixelRatio()===parado);
  r.qualidade('media');r.adaptacao=false;
  const camposAntes=a.fisica.colisores.length;a.reiniciar();a.reiniciar();
  t('reinicio nao acumula colisores',a.fisica.colisores.length===camposAntes);
  t('reinicio preserva energia desligada',!a.energia.disponivel);
  return resultados;
 })()`);
 const falhas=resultados.filter(([,ok])=>!ok);
 await fs.mkdir('capturas/desempenho',{recursive:true});await fs.writeFile('capturas/desempenho/validacao-otimizacao.json',JSON.stringify({resultados,falhas},null,2));
 console.log(resultados.length+' verificações; falhas:',falhas);assert.deepEqual(falhas,[]);
}finally{s.fechar();}
