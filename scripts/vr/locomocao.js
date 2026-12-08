// Varredura da caminhada: o teletransporte não atravessa paredes ou trancas.
export function validarTeletransporte(fisica,origem,destino,maximo=6){
 if(![origem.x,origem.z,destino.x,destino.y,destino.z].every(Number.isFinite)||Math.hypot(destino.x-origem.x,destino.z-origem.z)>maximo)return null;
 const nivel=fisica.nivel,pos={x:origem.x,z:origem.z};
 try{
  const passos=Math.ceil(Math.hypot(destino.x-pos.x,destino.z-pos.z)/.05);
  for(let n=passos;n>0;n--)fisica.mover(pos,(destino.x-pos.x)/n,(destino.z-pos.z)/n);
  return Math.hypot(pos.x-destino.x,pos.z-destino.z)<.08&&Math.abs(fisica.nivel-destino.y)<.2?{...pos,y:fisica.nivel}:null;
 }finally{fisica.nivel=nivel;}
}
