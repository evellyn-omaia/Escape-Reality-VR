const ambientes = {
 hall: {nome:'Hall de entrada', liberado:false},
 estar: {nome:'Sala de estar', liberado:true},
 jantar: {nome:'Sala de jantar', liberado:true},
 cozinha: {nome:'Cozinha', liberado:true},
 despensa: {nome:'Despensa', liberado:true},
 biblioteca: {nome:'Biblioteca', liberado:true},
 escritorio: {nome:'Escritório', liberado:true},
 musica: {nome:'Sala de música', liberado:true},
 jogos: {nome:'Sala de jogos', liberado:true},
 lavabo: {nome:'Lavabo', liberado:true},
 jardim: {nome:'Jardim de Inverno', liberado:false},
 corredor: {nome:'Corredor dos quartos',liberado:true},
 principal: {nome:'Quarto principal',liberado:true},
 infantil: {nome:'Quarto infantil',liberado:true},
 hospedes: {nome:'Quarto de hóspedes',liberado:true},
 banheiro: {nome:'Banheiro antigo',liberado:true},
 particular: {nome:'Escritório particular',liberado:true},
 costura: {nome:'Sala de costura',liberado:true},
 interditado: {nome:'Quarto interditado',liberado:false},
 exterior: {nome:'Saída da mansão', liberado:false},
 porao: {nome:'Porão',liberado:false},
 sotao: {nome:'Sótão',liberado:false},
 subterraneo: {nome:'Subterrâneo',liberado:false},
 camara: {nome:'Câmara de experimentos',liberado:false},
 final: {nome:'Sala final',liberado:false}
};

export class Acessos {
 constructor(local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname)) {
  this.local=local;
  this.desenvolvimento=local && new URLSearchParams(location.search).get('modo')==='desenvolvimento';
  this.trancasOriginais=false;
  this.reiniciar();
 }
 reiniciar(){this.estados=new Map(Object.entries(ambientes).map(([id,estado])=>[id,{...estado}]));}
 configurar(desenvolvimento,trancasOriginais=false){
  this.desenvolvimento=this.local && desenvolvimento;
  this.trancasOriginais=this.desenvolvimento && trancasOriginais;
 }
 permite(id){
  const estado=this.estados.get(id);
  return !!estado && (estado.liberado || this.desenvolvimento && !this.trancasOriginais);
 }
 liberar(id){
  const estado=this.estados.get(id);
  if(!estado) throw new Error(`Ambiente desconhecido: ${id}`);
  estado.liberado=true;
 }
 descricao(id){
  const estado=this.estados.get(id);
  const inicial=ambientes[id];
  return `${estado.nome} · inicial ${inicial.liberado?'liberado':'trancado'} · atual ${estado.liberado?'liberado':'trancado'}`;
 }
 criarConfiguracao(aoAlterar,energia){
  if(!this.local)return;
  const painel=document.createElement('fieldset');
  painel.id='configuracao-desenvolvimento';
  painel.innerHTML='<legend>Desenvolvimento local</legend><label><input type="checkbox" data-modo> Liberar acessos para inspeção</label><label><input type="checkbox" data-trancas> Aplicar trancas originais</label><label><input type="checkbox" data-iluminacao> Iluminação total da mansão</label><p>A troca de modo reinicia a investigação.</p><details><summary>Estado das trancas</summary><div data-estados></div></details>';
  (document.querySelector('#aba-desenvolvimento')??document.body).append(painel);document.querySelector('#aba-btn-desenvolvimento')?.removeAttribute('hidden');
  const modo=painel.querySelector('[data-modo]'),trancas=painel.querySelector('[data-trancas]');
  modo.checked=this.desenvolvimento;
  const iluminacao=painel.querySelector('[data-iluminacao]');
  const atualizar=()=>{
   iluminacao.disabled=!this.desenvolvimento;iluminacao.checked=energia.iluminacaoTotal;
   trancas.disabled=!this.desenvolvimento;
   painel.querySelector('[data-estados]').replaceChildren(...[...this.estados.keys()].map(id=>{
    const linha=document.createElement('p');linha.textContent=this.descricao(id);return linha;
   }));
  };
  painel.addEventListener('change',evento=>{
   if(evento.target===iluminacao){energia.definirInspecao(this.desenvolvimento && iluminacao.checked);return;}
   this.configurar(modo.checked,trancas.checked);
   trancas.checked=this.trancasOriginais;
   energia.definirInspecao(false);aoAlterar();atualizar();
  });
  painel.querySelector('details').addEventListener('toggle',atualizar);
  atualizar();
 }
}
