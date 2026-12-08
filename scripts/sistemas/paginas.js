// Desenho procedural das páginas de documentos e livros (canvas 2D).
// O envelhecimento é discreto: manchas de baixo contraste fora da área do texto principal.
export const LARGURA_PAGINA=768,ALTURA_PAGINA=1024;
const FONTES={
 manuscrito:{fonte:'italic 38px Georgia, "Times New Roman", serif',cor:'#2b2118',passo:52},
 datilografado:{fonte:'30px "Courier New", Courier, monospace',cor:'#1d1d1f',passo:44},
 impresso:{fonte:'34px Georgia, "Times New Roman", serif',cor:'#231c15',passo:48},
 infantil:{fonte:'bold 36px "Comic Sans MS", "Segoe Print", Georgia, sans-serif',cor:'#2c2a6a',passo:54}
};
const PAPEIS={antigo:'#e6d7b5',claro:'#efe6cf',oficial:'#ebe8dc',foto:'#d9ceb4',bilhete:'#e9dcc0',escuro:'#d7c39b',caderno:'#ece3cc'};

function semente(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>((h=Math.imul(h^h>>>15,2246822507)^Math.imul(h^h>>>13,3266489909))>>>0)/4294967296;}

export function quebrarLinhas(ctx,texto,largura){
 const saida=[];
 for(const paragrafo of String(texto).split('\n')){
  let linha='';
  for(const palavra of paragrafo.split(/\s+/).filter(Boolean)){
   const teste=linha?linha+' '+palavra:palavra;
   if(linha&&ctx.measureText(teste).width>largura){saida.push(linha);linha=palavra;}else linha=teste;
  }
  saida.push(linha);
 }
 return saida;
}

function fundo(ctx,w,h,papel,aleatorio,linhasCaderno=false){
 ctx.fillStyle=PAPEIS[papel]??papel;ctx.fillRect(0,0,w,h);
 // Manchas leves nas bordas: não reduzem o contraste do texto central.
 for(let i=0;i<7;i++){
  const x=aleatorio()<.5?aleatorio()*w*.18:w-aleatorio()*w*.18,y=aleatorio()*h,r=40+aleatorio()*120;
  const g=ctx.createRadialGradient(x,y,4,x,y,r);g.addColorStop(0,'rgba(120,86,40,0.16)');g.addColorStop(1,'rgba(120,86,40,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
 }
 const borda=ctx.createLinearGradient(0,0,w,0);borda.addColorStop(0,'rgba(90,60,20,0.18)');borda.addColorStop(.06,'rgba(90,60,20,0)');borda.addColorStop(.94,'rgba(90,60,20,0)');borda.addColorStop(1,'rgba(90,60,20,0.18)');
 ctx.fillStyle=borda;ctx.fillRect(0,0,w,h);
 if(linhasCaderno){ctx.strokeStyle='rgba(70,100,150,0.22)';ctx.lineWidth=2;for(let y=150;y<h-40;y+=52){ctx.beginPath();ctx.moveTo(40,y+8);ctx.lineTo(w-40,y+8);ctx.stroke();}ctx.strokeStyle='rgba(170,60,60,0.3)';ctx.beginPath();ctx.moveTo(96,0);ctx.lineTo(96,h);ctx.stroke();}
}

function dobra(ctx,w,h,vertical=false){
 ctx.strokeStyle='rgba(80,60,30,0.18)';ctx.lineWidth=3;ctx.beginPath();
 if(vertical){ctx.moveTo(w/2,0);ctx.lineTo(w/2,h);}else{ctx.moveTo(0,h/2);ctx.lineTo(w,h/2);}ctx.stroke();
}

export function carimbo(ctx,texto,x,y,cor='rgba(150,30,30,0.75)',angulo=-.18){
 ctx.save();ctx.translate(x,y);ctx.rotate(angulo);ctx.font='bold 34px "Courier New", monospace';
 const w=ctx.measureText(texto).width+36;ctx.strokeStyle=cor;ctx.lineWidth=5;ctx.strokeRect(-w/2,-34,w,58);ctx.lineWidth=2;ctx.strokeRect(-w/2+7,-27,w-14,44);
 ctx.fillStyle=cor;ctx.textAlign='center';ctx.fillText(texto,0,6);ctx.restore();
}

/** Símbolos usados em mecanismos e documentos (desenhados, sem depender de fontes). */
export function desenharSimbolo(ctx,nome,x,y,r,cor='#2b2118'){
 ctx.save();ctx.translate(x,y);ctx.strokeStyle=cor;ctx.fillStyle=cor;ctx.lineWidth=Math.max(2,r*.12);ctx.lineCap='round';
 const circulo=(cx,cy,rr,cheio=false)=>{ctx.beginPath();ctx.arc(cx,cy,rr,0,Math.PI*2);cheio?ctx.fill():ctx.stroke();};
 switch(nome){
  case 'lua':ctx.beginPath();ctx.arc(0,0,r,Math.PI*.25,Math.PI*1.75,false);ctx.arc(r*.42,0,r*.78,Math.PI*1.62,Math.PI*.38,true);ctx.closePath();ctx.fill();break;
  case 'sol':circulo(0,0,r*.45,true);for(let i=0;i<12;i++){const a=i*Math.PI/6;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.62,Math.sin(a)*r*.62);ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);ctx.stroke();}break;
  case 'olho':ctx.beginPath();ctx.moveTo(-r,0);ctx.quadraticCurveTo(0,-r*.95,r,0);ctx.quadraticCurveTo(0,r*.95,-r,0);ctx.stroke();circulo(0,0,r*.32,true);break;
  case 'chave':circulo(-r*.55,0,r*.35);ctx.beginPath();ctx.moveTo(-r*.2,0);ctx.lineTo(r,0);ctx.moveTo(r*.6,0);ctx.lineTo(r*.6,r*.35);ctx.moveTo(r*.85,0);ctx.lineTo(r*.85,r*.3);ctx.stroke();break;
  case 'ampulheta':ctx.beginPath();ctx.moveTo(-r*.6,-r);ctx.lineTo(r*.6,-r);ctx.lineTo(-r*.6,r);ctx.lineTo(r*.6,r);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.moveTo(-r*.3,r*.75);ctx.lineTo(r*.3,r*.75);ctx.lineTo(0,r*.3);ctx.fill();break;
  case 'estrela':ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.42:r;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.closePath();ctx.fill();break;
  case 'folha':ctx.beginPath();ctx.moveTo(0,r);ctx.quadraticCurveTo(-r*.9,0,0,-r);ctx.quadraticCurveTo(r*.9,0,0,r);ctx.fill();ctx.strokeStyle='#efe6cf';ctx.lineWidth=Math.max(1.5,r*.06);ctx.beginPath();ctx.moveTo(0,r*.9);ctx.lineTo(0,-r*.8);ctx.stroke();break;
  case 'mesa':ctx.fillRect(-r,-r*.25,r*2,r*.2);ctx.fillRect(-r*.85,-r*.1,r*.15,r);ctx.fillRect(r*.7,-r*.1,r*.15,r);circulo(-r*.4,-r*.45,r*.18);circulo(r*.4,-r*.45,r*.18);break;
  case 'raios':for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/6;ctx.beginPath();ctx.moveTo(0,r*.4);ctx.lineTo(Math.cos(a)*r,r*.4+Math.sin(a)*r);ctx.stroke();}break;
  case 'xadrez':for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)ctx.fillRect(-r+i*r/2,-r+j*r/2,r/2,r/2);ctx.strokeRect(-r,-r,r*2,r*2);break;
  case 'rosa':ctx.fillStyle='#9b1e2c';for(let i=0;i<6;i++){const a=i*Math.PI/3;circulo(Math.cos(a)*r*.38,Math.sin(a)*r*.38,r*.42,true);}ctx.fillStyle='#6b0f1a';circulo(0,0,r*.35,true);break;
  default:circulo(0,0,r);
 }
 ctx.restore();
}

// Ilustrações específicas, todas simples e legíveis.
const DESENHOS={
 'foto-jantar'(ctx,x,y,w,h){
  ctx.fillStyle='#3b342b';ctx.fillRect(x,y,w,h);const g=ctx.createRadialGradient(x+w/2,y+h/2,20,x+w/2,y+h/2,w*.7);g.addColorStop(0,'rgba(220,200,160,.55)');g.addColorStop(1,'rgba(30,25,20,.2)');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  ctx.fillStyle='#2a221b';ctx.fillRect(x+40,y+h*.62,w-80,26);
  const pessoas=[[.2,1],[.42,.95],[.62,.7],[.82,1.05]];
  for(const [fx,esc] of pessoas){const cx=x+w*fx,cy=y+h*.62;ctx.fillStyle='#1c1813';ctx.beginPath();ctx.arc(cx,cy-150*esc,34*esc,0,Math.PI*2);ctx.fill();ctx.fillRect(cx-46*esc,cy-112*esc,92*esc,112*esc);}
  // Lia (terceira figura, menor) segura uma rosa.
  desenharSimbolo(ctx,'rosa',x+w*.62+46,y+h*.62-80,22);ctx.strokeStyle='#2f5a2a';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+w*.62+46,y+h*.62-58);ctx.lineTo(x+w*.62+40,y+h*.62-10);ctx.stroke();
 },
 'foto-retrato'(ctx,x,y,w,h,{rosto=true}={}){
  ctx.fillStyle='#3a332a';ctx.fillRect(x,y,w,h);ctx.fillStyle='#211c16';ctx.beginPath();ctx.ellipse(x+w/2,y+h*.4,w*.18,h*.2,0,0,Math.PI*2);ctx.fill();ctx.fillRect(x+w*.25,y+h*.6,w*.5,h*.4);
  if(!rosto){ctx.strokeStyle='rgba(235,225,200,.8)';ctx.lineWidth=3;for(let i=0;i<14;i++){ctx.beginPath();ctx.moveTo(x+w*.33+i*6,y+h*.22);ctx.lineTo(x+w*.36+i*6,y+h*.58);ctx.stroke();}}
 },
 'pauta'(ctx,x,y,w){
  ctx.strokeStyle='#2b2118';ctx.lineWidth=2;for(let k=0;k<2;k++)for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(x,y+k*150+i*16);ctx.lineTo(x+w,y+k*150+i*16);ctx.stroke();}
  for(let i=0;i<9;i++){const nx=x+40+i*(w-80)/8,ny=y+8+((i*37)%5)*8;ctx.beginPath();ctx.ellipse(nx,ny,10,7,-.4,0,Math.PI*2);ctx.fillStyle='#2b2118';ctx.fill();ctx.beginPath();ctx.moveTo(nx+9,ny);ctx.lineTo(nx+9,ny-46);ctx.stroke();}
 },
 'legenda-simbolos'(ctx,x,y,w,_h,{simbolos=[]}={}){
  simbolos.forEach(([nome,rotulo],i)=>{const cx=x+40+i*(w-40)/simbolos.length;desenharSimbolo(ctx,nome,cx+20,y,26);ctx.font='26px Georgia, serif';ctx.fillStyle='#2b2118';ctx.fillText(rotulo,cx-10,y+60);});
 },
 'diagrama-gerador'(ctx,x,y,w){
  ctx.strokeStyle='#1d1d1f';ctx.lineWidth=3;ctx.strokeRect(x,y,w,230);
  for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(x+70+i*(w-140)/3,y+80,34,0,Math.PI*2);ctx.stroke();ctx.font='24px "Courier New", monospace';ctx.fillStyle='#1d1d1f';ctx.fillText('S'+(i+1),x+56+i*(w-140)/3,y+150);}
  ctx.strokeRect(x+30,y+175,110,40);ctx.fillText('BOBINA',x+38,y+203);ctx.beginPath();ctx.moveTo(x+w-60,y+200);ctx.lineTo(x+w-30,y+170);ctx.stroke();ctx.fillText('ALAVANCA',x+w-200,y+215);
 },
 'diagrama-camara'(ctx,x,y,w){
  ctx.strokeStyle='#1d1d1f';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x+w/2,y+110,100,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(x+w/2,y+110,46,0,Math.PI*2);ctx.stroke();
  for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(x+w/2+Math.cos(a)*100,y+110+Math.sin(a)*100);ctx.lineTo(x+w/2+Math.cos(a)*130,y+110+Math.sin(a)*130);ctx.stroke();}
  ctx.font='22px "Courier New", monospace';ctx.fillStyle='#1d1d1f';ctx.fillText('FIG. 2 — CÂMARA (ESQUEMA FICTÍCIO)',x,y+270);
 },
 'mapa'(ctx,x,y,w){
  ctx.strokeStyle='#4a3521';ctx.lineWidth=3;ctx.strokeRect(x,y,w,300);
  const comodos=[['Escritório',.4,.55,.2,.25],['Hall',.4,.2,.2,.35],['Biblioteca',.15,.05,.25,.25],['Jardim',.6,.05,.25,.25],['Estar',.15,.3,.25,.25],['Jantar',.6,.3,.25,.25]];
  ctx.font='20px Georgia, serif';ctx.fillStyle='#4a3521';
  for(const [n,fx,fy,fw,fh] of comodos){ctx.strokeRect(x+fx*w,y+fy*300,fw*w,fh*300);ctx.fillText(n,x+fx*w+8,y+fy*300+28);}
  ctx.strokeStyle='rgba(160,30,30,.8)';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(x+.725*w,y+.18*300,60,34,0,0,Math.PI*2);ctx.stroke();
  ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(x+.5*w,y+.8*300);ctx.lineTo(x+.5*w,y+.4*300);ctx.lineTo(x+.7*w,y+.3*300);ctx.stroke();ctx.setLineDash([]);
 },
 'flor-prensada'(ctx,x,y){desenharSimbolo(ctx,'rosa',x+60,y+60,40);ctx.strokeStyle='#3d5f33';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+60,y+100);ctx.quadraticCurveTo(x+40,y+200,x+70,y+280);ctx.stroke();},
 'simbolo'(ctx,x,y,w,_h,{nome='sol'}={}){desenharSimbolo(ctx,nome,x+w/2,y+110,95,'#2c2a6a');},
 'bilhetes'(ctx,x,y,w,_h,{trechos=[]}={}){
  trechos.forEach((t,i)=>{const yy=y+i*175;ctx.fillStyle=i%2?'#efe2c4':'#e8d6ae';ctx.fillRect(x,yy,w,150);ctx.strokeStyle='#6a4b2a';ctx.lineWidth=2;ctx.setLineDash([6,6]);ctx.strokeRect(x+6,yy+6,w-12,138);ctx.setLineDash([]);
   ctx.fillStyle='#2b2118';ctx.font='bold 26px "Courier New", monospace';ctx.fillText(t[0],x+22,yy+44);ctx.font='24px "Courier New", monospace';ctx.fillText(t[1],x+22,yy+84);ctx.font='italic 24px Georgia, serif';ctx.fillText(t[2]??'',x+22,yy+122);});
 },
 'tabela'(ctx,x,y,w,_h,{linhas=[]}={}){
  ctx.strokeStyle='#1d1d1f';ctx.lineWidth=2;ctx.font='24px "Courier New", monospace';ctx.fillStyle='#1d1d1f';
  linhas.forEach((l,i)=>{const yy=y+i*44;ctx.strokeRect(x,yy,w,44);l.forEach((c,j)=>{ctx.fillText(String(c),x+12+j*w/l.length,yy+30);if(j)ctx.beginPath(),ctx.moveTo(x+j*w/l.length,yy),ctx.lineTo(x+j*w/l.length,yy+44),ctx.stroke();});});
 },
 'texto-espelhado'(ctx,x,y,w,_h,{texto=''}={}){ctx.save();ctx.translate(x+w,y);ctx.scale(-1,1);ctx.font='bold 44px Georgia, serif';ctx.fillStyle='#3a2a1a';ctx.fillText(texto,0,40);ctx.restore();}
};

/**
 * Desenha uma página: {estilo,papel,titulo,data,linhas[],margem,carimbo,assinatura,rasuras[],desenho:{tipo,...},numero}.
 * Retorna o canvas (reutilizado se informado).
 */
export function desenharPagina(pagina,canvas=document.createElement('canvas'),{escala=1}={}){
 // A proporção do canvas acompanha a do papel (retrato ou paisagem): o texto não é esticado.
 const prop=pagina.proporcao??LARGURA_PAGINA/ALTURA_PAGINA,[w,h]=prop>=1?[1024,Math.round(1024/prop)]:[Math.round(1024*prop),1024];
 canvas.width=w*escala;canvas.height=h*escala;
 const ctx=canvas.getContext('2d');ctx.setTransform?.(escala,0,0,escala,0,0);
 const aleatorio=semente((pagina.titulo??'')+(pagina.linhas?.[0]??'')+(pagina.numero??''));
 const estilo=FONTES[pagina.estilo]??FONTES.manuscrito;
 fundo(ctx,w,h,pagina.papel??(pagina.estilo==='datilografado'?'oficial':'antigo'),aleatorio,pagina.pautado);
 if(pagina.dobra)dobra(ctx,w,h,pagina.dobra==='vertical');
 let y=96;
 ctx.textBaseline='alphabetic';
 if(pagina.cabecalho){ctx.font='bold 24px "Courier New", monospace';ctx.fillStyle='#5a1d1d';ctx.fillText(pagina.cabecalho,60,64);ctx.strokeStyle='#5a1d1d';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(60,76);ctx.lineTo(w-60,76);ctx.stroke();y=124;}
 if(pagina.data){ctx.font=pagina.estilo==='datilografado'?'26px "Courier New", monospace':'italic 30px Georgia, serif';ctx.fillStyle='#4a3a28';ctx.textAlign='right';ctx.fillText(pagina.data,w-60,y);ctx.textAlign='left';y+=44;}
 if(pagina.titulo){ctx.font=pagina.estilo==='datilografado'?'bold 34px "Courier New", monospace':'bold 40px Georgia, serif';ctx.fillStyle=estilo.cor;for(const l of quebrarLinhas(ctx,pagina.titulo,w-120)){ctx.fillText(l,60,y);y+=50;}y+=14;}
 const desenho=pagina.desenho,area={x:60,w:w-120};
 if(desenho&&desenho.posicao!=='fim'){DESENHOS[desenho.tipo]?.(ctx,area.x,y,area.w,desenho.altura??360,desenho);y+=(desenho.altura??360)+30;}
 ctx.font=estilo.fonte;ctx.fillStyle=estilo.cor;
 const larguraTexto=w-120-(pagina.margem?120:0);
 const linhas=[];(pagina.linhas??[]).forEach((t,i)=>{for(const l of quebrarLinhas(ctx,t,larguraTexto))linhas.push({l,i});});
 for(const {l,i} of linhas){
  if(y>h-70)break;
  ctx.fillText(l,60+(pagina.estilo==='manuscrito'?(aleatorio()-.5)*4:0),y);
  if(pagina.rasuras?.includes(i)){ctx.save();ctx.strokeStyle='rgba(30,22,15,.9)';ctx.lineWidth=16;const lw=ctx.measureText(l).width;ctx.beginPath();ctx.moveTo(56,y-12);for(let k=0;k<6;k++)ctx.lineTo(60+lw*(k+1)/6,y-12+(k%2?5:-5));ctx.stroke();ctx.restore();}
  y+=estilo.passo;
 }
 if(desenho?.posicao==='fim'&&y<h-120){DESENHOS[desenho.tipo]?.(ctx,area.x,y+10,area.w,desenho.altura??300,desenho);}
 if(pagina.margem){ctx.save();ctx.translate(w-66,pagina.margemY??260);ctx.rotate(Math.PI/2);ctx.font='italic 28px Georgia, serif';ctx.fillStyle='#5b2f22';let yy=0;for(const l of quebrarLinhas(ctx,pagina.margem,560)){ctx.fillText(l,0,yy);yy-=34;}ctx.restore();}
 if(pagina.assinatura){ctx.font='italic 40px Georgia, serif';ctx.fillStyle='#2b2118';ctx.textAlign='right';ctx.fillText(pagina.assinatura,w-70,h-90);ctx.textAlign='left';}
 if(pagina.carimbo)carimbo(ctx,pagina.carimbo,w-220,h-180);
 if(pagina.numero){ctx.font='22px Georgia, serif';ctx.fillStyle='#6b5a44';ctx.textAlign='center';ctx.fillText('— '+pagina.numero+' —',w/2,h-36);ctx.textAlign='left';}
 return canvas;
}

/** Capa e contracapa de livros. */
export function desenharCapa({titulo,subtitulo='',cor='#5a2a22',detalhe='#c9a76a',verso=false,textoVerso=''},canvas=document.createElement('canvas'),{escala=1}={}){
 canvas.width=LARGURA_PAGINA*escala;canvas.height=ALTURA_PAGINA*escala;const ctx=canvas.getContext('2d'),w=LARGURA_PAGINA,h=ALTURA_PAGINA;ctx.setTransform?.(escala,0,0,escala,0,0);
 ctx.fillStyle=cor;ctx.fillRect(0,0,w,h);
 const g=ctx.createRadialGradient(w/2,h/2,80,w/2,h/2,w);g.addColorStop(0,'rgba(255,255,255,0.08)');g.addColorStop(1,'rgba(0,0,0,0.45)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 ctx.strokeStyle=detalhe;ctx.lineWidth=6;ctx.strokeRect(40,40,w-80,h-80);ctx.lineWidth=2;ctx.strokeRect(58,58,w-116,h-116);
 ctx.fillStyle=detalhe;ctx.textAlign='center';
 if(!verso){ctx.font='bold 52px Georgia, serif';let y=h*.38;for(const l of quebrarLinhas(ctx,titulo,w-180)){ctx.fillText(l,w/2,y);y+=64;}ctx.font='italic 32px Georgia, serif';ctx.fillText(subtitulo,w/2,y+30);
  ctx.beginPath();ctx.arc(w/2,h*.78,36,0,Math.PI*2);ctx.stroke();}
 else{ctx.font='italic 30px Georgia, serif';let y=h*.45;for(const l of quebrarLinhas(ctx,textoVerso,w-200)){ctx.fillText(l,w/2,y);y+=42;}}
 ctx.textAlign='left';return canvas;
}
