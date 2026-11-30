export function vela(h, x, y, z, altura = .25) {
 const {m} = h;
 h.torno(x,y,z,[[0,0],[.11,0],[.11,.018],[.064,.035],[.04,.06],[.028,.12],[.058,.155],[.058,.171]],m.ouro);
 h.cil(x,y+.165+altura/2,z,.032,.038,altura,m.marfim);
 const fogo = h.bola(x,y+.194+altura,z,.037,m.chama,.49,1.43,.49);
 fogo.castShadow = false;
}

export function lustre(h, x, y, z, r = .6, queda = .74) {
 const {m} = h, centro = y-queda;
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
 const {m}=h;
 const r=altura*.22, p=altura*.34;
 h.torno(x,y,z,[[0,0],[r*.67,0],[r*.83,p*.16],[r,p*.84],[r*1.08,p*.86],[r*1.08,p],[r*.9,p]],m.barro);
 h.cil(x,y+p*.9,z,r*.9,r*.87,p*.1,m.escuro);
 for(let i=0;i<13;i++){
  const a=i*2.39996, dx=Math.cos(a), dz=Math.sin(a);
  const yy=y+altura*(.61+(i*7%12)*.035), rr=altura*(.13+.023*(i*5%9));
  h.linha([x,y+p,z],[x+dx*rr,yy,z+dz*rr],altura*.008,m.folhas[0]);
  for(let j=0;j<4;j++){
   const t=.43+j*.16, d=j%2===0?1:-1;
   const folha=h.bola(x+dx*rr*t-d*dz*.028, y+p+(yy-y-p)*t,z+dz*rr*t+d*dx*.028,
    altura*.092,m.folhas[(i+j)%3],.53,.18,1);
   folha.rotation.set(.34*d,-a,.45);
  }
  if(flor)for(let j=0;j<5;j++){
   const b=j*Math.PI*.4;
   h.bola(x+dx*rr+Math.cos(b)*.025,yy,z+dz*rr+Math.sin(b)*.025,.035,i%2?m.veludo:m.marfim,1,.67,1);
  }
 }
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
