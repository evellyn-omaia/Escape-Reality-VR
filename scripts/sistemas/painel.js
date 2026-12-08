// Cabeçalho fixo e conteúdo rolável compartilhados por documentos e enigmas.
export function prepararPainel(painel,fechar){
 const secao=painel.querySelector('section');
 const titulo=secao.querySelector('h2');
 const cabecalho=document.createElement('header');cabecalho.className='cabecalho-painel';
 const voltar=document.createElement('button');voltar.type='button';voltar.className='voltar-painel';
 voltar.textContent='←';voltar.setAttribute('aria-label','Voltar à investigação');voltar.title='Voltar à investigação';voltar.onclick=fechar;
 cabecalho.append(voltar,titulo);
 const corpo=document.createElement('div');corpo.className='conteudo-painel';
 corpo.append(...secao.childNodes);secao.append(cabecalho,corpo);
 painel.classList.add('painel-acessivel');painel.setAttribute('role','dialog');painel.setAttribute('aria-modal','true');
 titulo.id ||= painel.id+'-titulo';painel.setAttribute('aria-labelledby',titulo.id);
 document.addEventListener('keydown',e=>{
  if(painel.hidden)return;
  if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();fechar();return;}
  if(e.code==='Tab'){
   const itens=[...painel.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled)')].filter(v=>v.getClientRects().length);
   const primeiro=itens[0],ultimo=itens.at(-1);
   if(e.shiftKey&&document.activeElement===primeiro){e.preventDefault();ultimo?.focus();}
   else if(!e.shiftKey&&document.activeElement===ultimo){e.preventDefault();primeiro?.focus();}
  }
 },true);
 return voltar;
}
