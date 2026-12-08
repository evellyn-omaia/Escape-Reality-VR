// Estado de partida separado das ferramentas temporárias de inspeção.
export class Energia {
 constructor(){this.ambientes=new Map();this.materiais=new Map();this.disponivel=false;this.iluminacaoTotal=false;}
 registrar(id){if(!this.ambientes.has(id))this.ambientes.set(id,false);}
 acesa(id){return this.iluminacaoTotal || this.disponivel && this.ambientes.get(id)===true;}
 alternar(id){
  if(!this.disponivel)return {sucesso:false,mensagem:'Não há energia elétrica.'};
  if(this.iluminacaoTotal)return {sucesso:false,mensagem:'Iluminação de inspeção ativa.'};
  this.registrar(id);this.ambientes.set(id,!this.ambientes.get(id));this.atualizarMateriais();return {sucesso:true};
 }
 // acender: ambientes ligados automaticamente na restauração (ex.: corredor dos quartos).
 restaurar(acender=[]){this.disponivel=true;for(const id of acender){this.registrar(id);this.ambientes.set(id,true);}this.atualizarMateriais();}
 definirInspecao(ativa){this.iluminacaoTotal=!!ativa;this.atualizarMateriais();}
 registrarMaterial(id,material){this.registrar(id);if(!this.materiais.has(material))this.materiais.set(material,{id,intensidade:material.emissiveIntensity});this.atualizarMateriais();}
 atualizarMateriais(){for(const [material,{id,intensidade}] of this.materiais)material.emissiveIntensity=this.acesa(id)?intensidade:0;}
 serializar(){return {disponivel:this.disponivel,interruptores:Object.fromEntries(this.ambientes)};}
 carregar(dados){this.disponivel=dados?.disponivel===true;for(const id of this.ambientes.keys())this.ambientes.set(id,dados?.interruptores?.[id]===true);this.atualizarMateriais();}
 reiniciar(){this.carregar(null);}
}
