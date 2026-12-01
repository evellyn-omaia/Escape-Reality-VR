import * as THREE from 'three';

const papeis = new Map();
let tapete;

function gerador(semente){
 return ()=>{semente=(Math.imul(semente,1664525)+1013904223)>>>0;return semente/4294967296;};
}

function textura(canvas){
 const mapa=new THREE.CanvasTexture(canvas);
 mapa.colorSpace=THREE.SRGBColorSpace;
 mapa.wrapS=mapa.wrapT=THREE.RepeatWrapping;
 mapa.anisotropy=8;
 return mapa;
}

export function papelEnvelhecido(padrao=true){
 if(papeis.has(padrao))return papeis.get(padrao);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
 const g=canvas.getContext('2d'), aleatorio=gerador(137);
 g.fillStyle='#b6a48a';g.fillRect(0,0,1024,1024);
 if(padrao)for(let y=-64;y<1100;y+=128)for(let x=-64;x<1100;x+=128){
  g.save();g.translate(x+(y%256===64?64:0),y);
  g.strokeStyle='#79694e';g.lineWidth=2;
  g.beginPath();g.moveTo(0,-52);
  g.bezierCurveTo(38,-27,32,7,0,45);
  g.bezierCurveTo(-32,7,-38,-27,0,-52);g.stroke();
  for(const lado of [-1,1]){
   g.beginPath();g.moveTo(0,25);g.bezierCurveTo(lado*42,10,lado*38,-23,lado*12,-16);
   g.bezierCurveTo(lado*4,-12,lado*14,0,lado*25,-1);g.stroke();
  }
  g.restore();
 }
 for(let i=0;i<60;i++){
  const x=aleatorio()*1024,y=aleatorio()*1024,r=12+aleatorio()*65;
  const mancha=g.createRadialGradient(x,y,0,x,y,r);
  mancha.addColorStop(0,'rgba(35,30,23,.17)');mancha.addColorStop(1,'rgba(35,30,23,0)');
  g.fillStyle=mancha;g.fillRect(x-r,y-r,r*2,r*2);
 }
 for(let i=0;i<23;i++){
  const x=aleatorio()*1024,y=aleatorio()*1024,r=10+aleatorio()*54;
  g.fillStyle=i%3?'#938c7a':'#c6b99e';g.beginPath();
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6,rr=r*(.4+aleatorio()*.6);
   g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*2.7);
  }
  g.closePath();g.fill();
 }
 const pixels=g.getImageData(0,0,1024,1024);
 for(let i=0;i<pixels.data.length;i+=4){
  const ruido=(aleatorio()-.5)*17;
  for(let canal=0;canal<3;canal++)pixels.data[i+canal]+=ruido;
 }
 g.putImageData(pixels,0,0);
 const papel=textura(canvas);
 papeis.set(padrao,papel);
 return papel;
}

export function tapetePersa(){
 if(tapete)return tapete;
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=1024;
 const g=canvas.getContext('2d'), aleatorio=gerador(907);
 g.fillStyle='#612d32';g.fillRect(0,0,768,1024);
 for(const [margem,largura,cor] of [[14,14,'#c3a77a'],[33,6,'#292d2c'],[54,35,'#a48a60'],[82,8,'#292d2c'],[98,4,'#b9a07b']]){
  g.strokeStyle=cor;g.lineWidth=largura;g.strokeRect(margem,margem,768-margem*2,1024-margem*2);
 }
 const flor=(x,y,tamanho)=>{
  g.save();g.translate(x,y);g.fillStyle='#a78b60';
  for(let i=0;i<8;i++){
   g.rotate(Math.PI/4);g.beginPath();g.ellipse(tamanho*.6,0,tamanho*.55,tamanho*.22,0,0,Math.PI*2);g.fill();
  }
  g.fillStyle='#323b36';g.beginPath();g.arc(0,0,tamanho*.24,0,Math.PI*2);g.fill();g.restore();
 };
 for(let y=144;y<900;y+=66)for(let x=144;x<650;x+=68){
  if(Math.hypot((x-384)*1.1,(y-512)*.74)>158)flor(x+(y%132===12?12:0),y,13);
 }
 for(let i=0;i<3;i++){
  const raio=154-i*23;
  g.beginPath();
  for(let j=0;j<32;j++){
   const a=j*Math.PI/16,r=raio*(j%2?.82:1);
   g.lineTo(384+Math.sin(a)*r,512+Math.cos(a)*r*1.58);
  }
  g.closePath();g.fillStyle=['#b29a70','#343a35','#783a3b'][i];g.fill();
 }
 flor(384,512,49);
 for(let x=68;x<730;x+=40){flor(x,66,10);flor(x,958,10);}
 for(let y=106;y<950;y+=40){flor(66,y,10);flor(702,y,10);}
 for(let i=0;i<24000;i++){
  g.fillStyle=i%3?'rgba(24,20,18,.12)':'rgba(210,187,147,.16)';
  g.fillRect(aleatorio()*768,aleatorio()*1024,1+aleatorio()*4,1);
 }
 tapete=textura(canvas);
 // A trama fotografada acrescenta fibras e desgaste irregular ao desenho plano.
 const fibras=new Image();
 fibras.onload=()=>{
  g.globalCompositeOperation='multiply';g.globalAlpha=.78;
  g.drawImage(fibras,0,0,768,1024);
  g.globalCompositeOperation='source-over';g.globalAlpha=1;
  g.fillStyle='rgba(36,31,27,.17)';g.fillRect(0,0,768,1024);
  tapete.needsUpdate=true;
 };
 fibras.src=new URL('../../../recursos/texturas/terreo/tapete.jpg',import.meta.url).href;
 return tapete;
}

const fios=new THREE.LineBasicMaterial({color:0xa79e89,transparent:true,opacity:.24,depthWrite:false});
const rachadura=new THREE.MeshStandardMaterial({color:0x29251f,roughness:1});

export function teia(h,x,y,z,rot,tamanho=.85){
 const canto=h.sub('teia nos cantos antigos',x,y,z,rot);
 const pontos=[];
 const fio=(inicio,fim)=>pontos.push(...inicio,...fim);
 for(let raio=0;raio<7;raio++){
  const a=raio*Math.PI/12;
  fio([0,0,0],[Math.sin(a)*tamanho,-Math.cos(a)*tamanho,.02]);
 }
 for(let camada=1;camada<7;camada++){
  const r=tamanho*camada/7;
  for(let i=0;i<6;i++){
   const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
   const meio=[Math.sin((a+b)/2)*r*.91,-Math.cos((a+b)/2)*r*.91,.032];
   fio([Math.sin(a)*r,-Math.cos(a)*r,.015],meio);
   fio(meio,[Math.sin(b)*r,-Math.cos(b)*r,.015]);
  }
 }
 const geometria=new THREE.BufferGeometry();
 geometria.setAttribute('position',new THREE.Float32BufferAttribute(pontos,3));
 const objeto=new THREE.LineSegments(geometria,fios);
 objeto.name='fios da teia';
 canto.grupo.add(objeto);
}

export function envelhecerSala(h,sala){
 const {x,z,l=7,p=7,h:altura=3.42}=sala;
 teia(h,x-l/2+.19,altura-.22,z-p/2+.18,0,sala.id==='hall'?1.13:.75);
 teia(h,x+l/2-.18,altura-.19,z+p/2-.18,Math.PI,.62);
 const canto=h.sub('fissuras no reboco',x+l/2-.135,altura-.54,z-p/2+.57,-Math.PI/2);
 for(let i=0;i<8;i++){
  const yy=-i*.075,xx=.025*Math.sin(i*2.3);
  canto.linha([xx,yy,.006],[.025*Math.sin((i+1)*2.3),yy-.075,.006],.0022,rachadura);
 }
}
