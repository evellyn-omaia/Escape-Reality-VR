export function criarDemonstracao(motor){
 if(!motor.acessos.local)return;
 const painel=document.querySelector('#configuracao-desenvolvimento');if(!painel)return;
 const destinos=[['Escritório',0,0,1.5],['Térreo',0,0,4.5],['Andar superior',0,3.64,1.5],['Porão',11,-3.4,.8],['Sótão',18,7.1,3],['Subterrâneo',-18.5,-6.4,.8]];
 const aviso=document.createElement('p');aviso.textContent='Visitas exigem o modo de inspeção. A demonstração não é salva.';painel.append(aviso);
 for(const [nome,x,y,z] of destinos){
  const b=document.createElement('button');b.type='button';b.textContent='Visitar '+nome;painel.append(b);
  b.onclick=()=>{
   if(!motor.acessos.desenvolvimento){aviso.textContent='Ative “Liberar acessos para inspeção” antes de visitar.';return;}
   if(motor.vr?.ativo){aviso.textContent='Saia de VR para visitar outro nível na demonstração.';return;}
   const f=motor.fisica;
   if(!f.livre(x,z,y)||Math.abs(f.suporte(x,z,y)-y)>.1){aviso.textContent='Destino indisponível: a posição está bloqueada.';return;}
   f.nivel=y;motor.camera.position.set(x,y+1.7,z);motor.camera.rotation.set(0,0,0);motor.niveis.atualizar(motor.camera.position,.05);
   aviso.textContent='Visitando '+nome+'. A conclusão continua exigindo todos os enigmas.';
  };
 }
}
