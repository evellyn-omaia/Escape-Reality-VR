import * as THREE from 'three';

export function vela(h, x, y, z, altura = .25) {
 const {m} = h;
 h.torno(x,y,z,[[0,0],[.11,0],[.11,.018],[.064,.035],[.04,.06],[.028,.12],[.058,.155],[.058,.171]],m.ouro);
 h.cil(x,y+.165+altura/2,z,.032,.038,altura,m.marfim);
 const fogo = h.bola(x,y+.194+altura,z,.037,m.chama,.49,1.43,.49);
 fogo.castShadow = false;
 for(let i=0;i<3;i++){
  const a=i*2.4;
  h.linha([x+Math.cos(a)*.031,y+.16+altura,z+Math.sin(a)*.031],
   [x+Math.cos(a)*.034,y+.14+altura-(i%2)*.034,z+Math.sin(a)*.034],.006,m.marfim);
 }
}

export function candelabro(h,x,y,z){
 const {m}=h;
 h.torno(x,y,z,[[0,0],[.13,0],[.14,.025],[.08,.06],[.037,.11],[.03,.25],[.07,.28],[.035,.31]],m.ouro);
 for(const lado of [-1,1]){
  h.tubo([[x,y+.19,z],[x+lado*.12,y+.15,z],[x+lado*.24,y+.27,z]],.018,m.ouro);
  vela(h,x+lado*.24,y+.26,z,.19);
 }
 vela(h,x,y+.3,z,.24);
}

export function luminaria(h,x,y,z){
 const {m}=h;
 h.torno(x,y,z,[[0,0],[.16,0],[.18,.025],[.12,.06],[.04,.09],[.035,.26],[.09,.29],[.035,.36]],m.ouro);
 const tecido=m.pano.clone();tecido.side=THREE.DoubleSide;
 tecido.emissive=new THREE.Color(0xad6a27);tecido.emissiveIntensity=.27;
 const pos=[],uv=[],indices=[];
 for(let i=0;i<=48;i++){
  const a=i*Math.PI/24,dobra=1+(i%2)*.026;
  for(const [r,yy] of [[.24,.35],[.115,.65]]){
   pos.push(x+Math.cos(a)*r*dobra,y+yy,z+Math.sin(a)*r*dobra);uv.push(i/48,yy);
  }
  if(i){const k=i*2;indices.push(k-2,k-1,k,k-1,k+1,k);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
 h.malha('cúpula de linho pregueado',g,tecido,0,0,0);
 for(const [r,yy] of [[.24,.35],[.115,.65]]) h.torus(x,y+yy,z,r,.009,m.ouro).rotation.x=Math.PI/2;
}

export function volumeDeitado(h,x,y,z,indice=0){
 const capa=[h.m.couro,h.m.vinho,h.m.verde][indice%3];
 h.caixa('páginas amareladas',x,y+.032,z,.3,.047,.22,h.m.papel,.008);
 for(const yy of [y+.006,y+.061])h.caixa('capa desgastada',x,yy,z,.33,.012,.24,capa,.007);
 h.caixa('lombada de couro',x-.16,y+.033,z,.024,.06,.24,capa,.008);
}

export function lustre(h, x, y, z, r = .6, queda = .74) {
 const {m} = h, centro = y-queda;
 h.linha([x,y-.07,z],[x,y+.14,z],.023,m.ferro);
 h.cil(x,y-.05,z,.19,.25,.1,m.ouro);
 for (let i = 0; i < Math.floor(queda/.086); i++) {
  const elo = h.torus(x,y-.112-i*.079,z,.041,.012,m.ferro);
  elo.rotation.y = i * Math.PI / 2;
 }
 h.torno(x,centro-.25,z,[[0,0],[.078,.07],[.16,.13],[.156,.195],[.095,.26],[.06,.33]],m.ouro);
 for (let i = 0; i < 8; i++) {
  const a = i*Math.PI/4, dx = Math.cos(a)*r, dz = Math.sin(a)*r;
  h.tubo([[x,centro,z],[x+dx*.38,centro-.17,z+dz*.38],[x+dx*.78,centro-.16,z+dz*.78],
   [x+dx,centro+.055,z+dz]],.026,m.ouro);
  h.bola(x+dx*.72,centro-.24,z+dz*.72,.047,m.ouro,.59,1.4,.59);
  vela(h,x+dx,centro+.03,z+dz,.17+(i%3)*.018);
 }
}

export function arandela(h, x, y, z, rot) {
 const a = h.sub('arandela de latão',x,y,z,rot);
 a.bola(0,0,0,.15,h.m.ouro,.77,1.55,.24);
 a.tubo([[0,-.135,.024],[0,-.19,.18],[0,-.095,.28],[0,0,.29]],.022,h.m.ouro);
 vela(a,0,-.06,.29,.17);
}

export function pe(h,x,y,z,altura,r=.072,material=h.m.moldura) {
 h.torno(x,y,z,[[.54,0],[.63,.035],[.54,.14],[.38,.25],[.54,.45],[.82,.58],[1,.68],
  [.85,.76],[.72,.82],[.78,.94],[1,1]].map(([a,b])=>[a*r,b*altura]),material,16);
}

export function mesa(h,x,z,l,p,rot=0,altura=.8) {
 h.colisor(x,z,l,p,altura,rot);
 const t=h.sub('mesa vitoriana',x,0,z,rot), {m}=t;
 t.caixa('tampo chanfrado',0,altura-.055,0,l,.11,p,m.carvalho,.063);
 t.caixa('moldura da saia',0,altura-.13,0,l-.08,.09,p-.08,m.moldura,.027);
 t.caixa('saia entalhada',0,altura-.21,0,l-.15,.14,p-.14,m.nogueira,.036);
 for(const dx of [-1,1]) for(const dz of [-1,1]) pe(t,dx*(l/2-.18),0,dz*(p/2-.15),altura-.17);
 return t;
}

export function assento(h,x,z,l=1,rot=0,material=h.m.veludo) {
 const p=.87, t=h.sub(l>1.2?'sofá capitonê':'poltrona capitonê',x,0,z,rot), {m}=t;
 h.colisor(x,z,l,p,1.2,rot);
 t.caixa('base do estofado',0,.32,0,l,.31,p,m.nogueira,.08);
 t.caixa('encosto arredondado',0,.94,-.32,l,.87,.23,material,.10);
 t.tubo([[-l/2+.04,1.22,-.33],[-l*.24,1.39,-.33],[0,1.42,-.33],[l*.24,1.39,-.33],[l/2-.04,1.22,-.33]],.036,m.nogueira);
 for(const lado of [-1,1])t.bola(lado*(l/2-.04),1.27,-.33,.058,m.moldura,.72,1,.72);
 t.caixa('rodameio entalhado',0,.29,.417,l-.14,.055,.051,m.moldura,.015);
 const n=l>1.2?3:1;
 for(let i=0;i<n;i++) {
  const w=(l-.34)/n, dx=(i-(n-1)/2)*w;
  t.caixa('almofada',dx,.535,.054,w-.012,.21,.64,material,.095);
  t.caixa('vivo do estofado',dx,.554,.367,w-.04,.014,.028,m.couro,.006);
 }
 for(const dx of [-l/2+.115,l/2-.115]){
  t.caixa('braço estofado',dx,.69,.002,.23,.39,.83,material,.111);
  const rolo=t.cil(dx,.865,.04,.108,.108,.716,material);rolo.rotation.x=Math.PI/2;
  t.bola(dx,.865,.401,.107,material,1,1,.38);
  for(const dz of [-.3,.3])pe(t,dx,.018,dz,.23,.064);
 }
 const botoes=Math.floor(l/.147);
 for(let i=0;i<botoes;i++) for(let j=0;j<3;j++){
  const xx=l*((i+.42+(j%2)*.29)/botoes-.5);
  t.bola(xx,.722+j*.205,-.198,.02,m.couro,1,1,.48);
 }
}

export function cadeira(h,x,z,rot,altura=.99) {
 h.colisor(x,z,.51,.56,altura,rot);
 h.modelo('dining_chair_02',x,0,z,altura,rot);
}

export function livro(h,x,y,z,l,a,p,i=0) {
 const m=h.m, capa=[m.veludo,m.verde,m.couro,m.nogueira,m.carvalho][i%5];
 h.caixa('páginas',x,y,z-.015,l*.86,a*.92,p,m.papel,.008);
 h.caixa('lombada',x,y,z+p*.485,l,a,.027,capa,.012);
 for(const dx of [-l*.46,l*.46]) h.caixa('capa do livro',x+dx,y,z,.016,a,p,capa,.006);
 for(const dy of [-a*.34,a*.28,a*.35]) h.caixa('douração',x,y+dy,z+p*.51,l*.78,.008,.009,m.ouro);
}

export function estante(h,x,z,rot,l=2.5,altura=2.73) {
 const s=h.sub('estante com volumes encadernados',x,0,z,rot),{m}=s;
 h.colisor(x,z,l,.49,altura,rot);
 s.caixa('fundo da estante',0,altura/2,-.21,l,altura,.085,m.nogueira);
 for(const dx of [-l/2,l/2]){
  s.caixa('montante da estante',dx,altura/2,0,.13,altura,.5,m.madeira,.019);
  s.caixa('coluna estriada',dx,altura*.51,.23,.098,altura*.79,.12,m.moldura,.024);
  for(const y of [.14,altura-.15]) s.caixa('capitel',dx,y,.15,.19,.19,.32,m.moldura,.022);
 }
 for(let k=0;k<5;k++) {
  const y=.18+k*(altura-.32)/4;
  s.caixa('prateleira de carvalho',0,y,0,l,.075,.5,m.madeira,.014);
  if(k===4)continue;
  for(let i=0;i<Math.floor((l-.23)/.145);i++){
   if((i+2*k)%11===7)continue;
   const a=.26+((i*7+k*11)%14)*.012;
   livro(s,-l/2+.17+.145*i,y+.048+a/2,.022,.09+((i+3*k)%4)*.01,a,.35,i+k);
  }
 }
 s.caixa('coroamento da estante',0,altura+.04,.01,l+.19,.13,.6,m.moldura,.028);
 return s;
}

export function armario(h,x,z,l,p,altura,rot=0,n=2) {
 const a=h.sub('armário apainelado',x,0,z,rot), {m}=a;
 h.colisor(x,z,l,p,altura,rot);
 a.caixa('corpo do armário',0,altura/2,0,l,altura-.11,p,m.nogueira,.023);
 a.caixa('tampo',0,altura-.045,0,l+.105,.09,p+.09,m.carvalho,.023);
 for(let i=0;i<n;i++){
  const w=(l-.07)/n, dx=-l/2+.035+w*(i+.5), y=altura*.46;
  a.caixa('moldura da folha',dx,y,p/2+.026,w-.04,altura*.72,.058,m.moldura,.018);
  a.caixa('chapa rebaixada',dx,y,p/2+.056,w*.72,altura*.52,.026,m.madeira,.013);
  a.bola(dx+w*.21,altura*.59,p/2+.09,.038,m.ouro,.88,.88,1);
 }
 return a;
}

export function jarra(h,x,y,z,r=.12,altura=.28,mat=h.m.ceramica) {
 h.torno(x,y,z,[[0,0],[.6,0],[.77,.06],[1,.3],[.95,.6],[.68,.81],[.51,.88],[.64,.91],
  [.66,1],[.55,1],[.52,.92]].map(([a,b])=>[a*r,b*altura]),mat);
 h.tubo([[x+r*.57,y+altura*.86,z],[x+r*1.13,y+altura*.82,z],[x+r*1.22,y+altura*.53,z],[x+r*.9,y+altura*.4,z]],r*.14,mat);
}

export function planta(h,x,y,z,altura=.8,flor=false) {
 const {m}=h, r=altura*.17, vaso=altura*.3;
 h.torno(x,y,z,[[0,0],[r*.67,0],[r*.83,vaso*.16],[r,vaso*.84],[r*1.08,vaso*.86],
  [r*1.08,vaso],[r*.9,vaso]],m.barro);
 h.cil(x,y+vaso*.91,z,r*.89,r*.87,vaso*.1,m.escuro);
 const folha=new THREE.Shape();
 folha.moveTo(0,0);folha.bezierCurveTo(-.28,.24,-.21,.72,0,1);
 folha.bezierCurveTo(.22,.68,.25,.22,0,0);
 const geometria=new THREE.ShapeGeometry(folha,8);
 const vertices=geometria.attributes.position;
 for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),y=vertices.getY(i);
  vertices.setZ(i,Math.sin(y*Math.PI)*.11*(1-Math.min(1,Math.abs(x)*3)));
 }
 geometria.computeVertexNormals();
 for(let i=0;i<11;i++){
  const a=i*2.39996, dx=Math.cos(a), dz=Math.sin(a);
  const comprimento=altura*(.24+(i%4)*.038);
  const yy=y+vaso+altura*(.19+(i*7%9)*.043);
  const xx=x+dx*comprimento*.7,zz=z+dz*comprimento*.7;
  h.tubo([[x,y+vaso,z],[x+dx*comprimento*.36,yy-.11, z+dz*comprimento*.36],[xx,yy,zz]],altura*.007,m.folhas[0]);
  for(const lado of [-1,1]){
   const material=m.folhas[(i+(lado+1)/2)%3];
   material.side=THREE.DoubleSide;
   const o=h.malha('folha lanceolada',geometria.clone(),material,xx,yy,zz);
   o.rotation.set(-.75-lado*.28,-a+lado*.5, lado*.48);
   o.scale.setScalar(comprimento*(flor?.8:1.3));
  }
  if(flor && i%3===0)for(let j=0;j<5;j++){
   const b=j*Math.PI*.4;
   h.bola(xx+Math.cos(b)*.033,yy+.017,zz+Math.sin(b)*.033,.037,m.vinho,1,.37,.67);
  }
 }
 geometria.dispose();
}

export function globo(h,x,y,z,r=.24) {
 const {m}=h, yy=y+r*1.35;
 pe(h,x,y,z,r*.43,r*.47);
 const aro=h.torus(x,yy,z,r*1.12,r*.045,m.ouro); aro.rotation.z=.39;
 h.bola(x,yy,z,r,m.papel);
 for(const deslocamento of [-.65,-.34,0,.34,.65]){
  const t=h.torus(x,yy+r*deslocamento,z,r*Math.sqrt(1-deslocamento**2),.0035,m.nogueira);t.rotation.x=Math.PI/2;
 }
 for(let i=0;i<5;i++) h.torus(x,yy,z,r,.0035,m.nogueira).rotation.y=i*Math.PI/5;
}
