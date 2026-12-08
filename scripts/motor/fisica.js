export class Fisica {
 constructor(){this.colisores=[];this.raio=.24;this.pisos=[];this.rampas=[];this.areas=[];this.vazios=[];this.nivel=0;}
 registrar(x,z,largura,profundidade,minY=0,maxY=3.2){const c={minX:x-largura/2,maxX:x+largura/2,minZ:z-profundidade/2,maxZ:z+profundidade/2,minY,maxY};this.colisores.push(c);return c;}
 registrarPiso(x,z,l,p,y){this.pisos.push({x,z,l,p,y});}
 // Rampa ao longo de z (padrão) ou x: altura base em "inicio" e base+h em "fim"; x/l são centro e largura no outro eixo.
 registrarRampa(x,l,inicio,fim,h,base=0,eixo='z'){this.rampas.push({x,l,inicio,fim,h,base,eixo});}
 // Vãos no chão padrão (y = 0), como a abertura da escada do porão.
 registrarVazio(x,z,l,p){this.vazios.push({x,z,l,p});}
 suporte(x,z,atual=this.nivel){
  // O chão padrão só vale perto do térreo e fora dos vãos; níveis abaixo dele usam pisos registrados.
  const op=Math.abs(atual)<=.32&&!this.vazios.some(v=>Math.abs(x-v.x)<=v.l/2&&Math.abs(z-v.z)<=v.p/2)?[0]:[];
  for(const p of this.pisos)if(Math.abs(x-p.x)<=p.l/2&&Math.abs(z-p.z)<=p.p/2&&Math.abs(p.y-atual)<=.32)op.push(p.y);
  for(const r of this.rampas){
   const s=r.eixo==='x'?x:z,c=r.eixo==='x'?z:x;
   if(Math.abs(c-r.x)>r.l/2||s<Math.min(r.inicio,r.fim)||s>Math.max(r.inicio,r.fim))continue;
   const y=r.base+r.h*(s-r.inicio)/(r.fim-r.inicio);if(Math.abs(y-atual)<=.32)op.push(y);
  }
  return op.length?Math.max(...op):-Infinity;
 }
 toca(colisor,x,z){
  const {folha}=colisor;
  if(folha){
   const dx=x-folha.x,dz=z-folha.z;
   const longitudinal=Math.max(0,Math.abs(dx*folha.c-dz*folha.s)-folha.largura/2);
   const lateral=Math.max(0,Math.abs(dx*folha.s+dz*folha.c)-.085);
   return longitudinal**2+lateral**2<this.raio**2;
  }
  const px=Math.max(colisor.minX,Math.min(x,colisor.maxX));
  const pz=Math.max(colisor.minZ,Math.min(z,colisor.maxZ));
  return (x-px)**2+(z-pz)**2<this.raio**2;
 }
 livre(x,z,y=this.nivel){
  if(this.areas.some(a=>!a.permite()&&y>=(a.minY??0)-.1&&y<(a.maxY??3.2)&&Math.abs(x-a.x)<a.l/2&&Math.abs(z-a.z)<a.p/2))return false;
  return !this.colisores.some(c=>c.ativo!==false&&y<c.maxY-.02&&y+1.65>c.minY&&this.toca(c,x,z));
 }
 mover(posicao,dx,dz){const passos=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.055));const tentar=(x,z)=>{const y=this.suporte(x,z);if(Math.abs(y-this.nivel)>.32||!this.livre(x,z,y))return;posicao.x=x;posicao.z=z;this.nivel=y;};for(let i=0;i<passos;i++){tentar(posicao.x+dx/passos,posicao.z);tentar(posicao.x,posicao.z+dz/passos);}}
}
