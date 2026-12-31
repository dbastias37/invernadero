import {T,pi,group,tube,ring,standard,texture} from '../art.js'
import {cafe,torno} from './modelos.js'
import {liquido,taza} from './liquido.js'

// El índice queda en la partida. Las muestras se fotografían con esta misma loza.
export const disenos=[
 ['Club de gatos','#fff9e9','#fff4dc','#324455'],
 ['El guiño','#fffcf5','#fffcf5','#202d3a'],
 ['Amiga','#ffe5bd','#c96542','#974530'],
 ['Siesta lunar','#213952','#51728d','#edc980'],
 ['Gres de río','#95b9ba','#98bcbf','#643e2e'],
 ['Tulipanes','#fff9ed','#fff9ed','#bd383b'],
 ['Prado silvestre','#fffcf0','#8da99a','#50786a'],
 ['Dalias de feria','#fff4dd','#375971','#e98b37'],
 ['Mimosas','#f8cfc6','#fdf3e0','#fef1cd'],
 ['Girasoles','#f6e3be','#de9a37','#58392c'],
 ['Rosas de té','#fceae7','#efaeb6','#efaeb6'],
 ['Peonías','#fff9f5','#f49eb4','#d77085'],
 ['Jardín en tinta','#faf6ee','#292f37','#292f37'],
 ['Amapolas','#e3ebe3','#bf4532','#bd3724'],
 ['Lavanda','#eeeafa','#9085ad','#665080'],
 ['Mariposas','#fff0d8','#eb996d','#2e736d'],
 ['Helechos','#163f3f','#27635a','#dfb979'],
 ['Margaritas','#597ba1','#fdf6e8','#f1b14f'],
 ['Azulejo','#fffefa','#254f99','#244984'],
 ['Cerezo','#fde4db','#a44c51','#823c45']
]
const tinta='#202834',verde='#426958',marfil='#fff7e6'
function estampa(b,id){
 const [nombre,fondo,,filete]=disenos[id]
 b.fillStyle=fondo;b.fillRect(0,0,1536,576)
 b.lineCap=b.lineJoin='round'
 let semilla=531+id
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
 function lugar(x,y,escala,a,pintar){
  b.save();b.translate(x,y);b.rotate(a);b.scale(escala,escala);pintar();b.restore()
 }
 function linea(d,c=tinta,w=4,f){
  const p=new Path2D(d)
  if(f){b.fillStyle=f;b.fill(p)}
  if(c){b.strokeStyle=c;b.lineWidth=w;b.stroke(p)}
 }
 function oval(x,y,w,h,c,a=0){
  b.beginPath();b.ellipse(x,y,w,h,a,0,2*pi);b.fillStyle=c;b.fill()
 }
 function gato(k){
  const color=[marfil,'#96b2c3','#e2a25d','#414755'][k%4],trazo=k%4===3?marfil:tinta
  linea('M-78 -18 Q-78 -84 -66 -89 Q-61 -94 -31 -57 Q0 -65 31 -57 L59 -89 Q76 -100 77 -20 C102 70 50 79 0 79 C-65 79 -94 50 -78 -18Z',tinta,5,color)
  if(k%4===0||k===2){
   linea('M-77 -26 Q-77 -70 -65 -87 L-30 -55 Q-45 -20 -77 -26 M30 -55 L62 -87 Q77 -83 76 -26 Q42 -20 30 -55',null,0,k===2?'#ae552d':tinta)
  }
  for(const s of [-1,1]){
   if(!k&&s<0||k===3)linea('M'+(31*s-12)+' 9q10 11 24 0',trazo,5)
   else {oval(s*30,6,6,9,trazo);oval(s*30+2,3,1.8,2,'#ffffff')}
   oval(43*s,24,11,6,'#ed999091')
   for(let j=-1;j<=1;j++)linea('M'+s*54+' '+(24+j*10)+'l'+s*44+' '+(j*9),trazo,3)
  }
  linea('M-6 18h12l-6 6Z M0 24v7m-13 3q7 6 13-3q7 9 14 2',trazo,3,trazo)
 }
 function estrella(x,y,r,c){
  lugar(x,y,r/12,0,()=>linea('M0 -17 Q2 -2 12 0 Q2 3 0 17 Q-3 2 -12 0 Q-3 -2 0 -17',null,0,c))
 }
 function hoja(x,y,r,a,c=verde){
  lugar(x,y,r/100,a,()=>{
   linea('M0 0Q-40 -52 0 -105 Q43 -52 0 0',id===12?tinta:null,2,id===12?fondo:c)
   linea('M0 -3 Q-4 -41 0 -91',id===12?tinta:'#fff4c486',1.8)
  })
 }
 function flor(x,y,r,c,n=9,centro='#eba939'){
  lugar(x,y,r/50,azar(),()=>{
   for(let j=0;j<n;j++)lugar(0,0,.9+azar()*.18,2*pi*j/n,()=>{
    linea('M0 -4 Q-31 -54 0 -49 Q31 -54 0 -4',id===12?tinta:null,1.55,id===12?fondo:c)
    linea('M0 -8 L0 -31',id===12?tinta:'#fff5d476',1.1)
   })
   oval(0,0,14,14,id===12?tinta:centro)
   for(let j=0;j<18;j++)oval(11*azar()*Math.sin(j),11*azar()*Math.cos(j),1.25,1.5,'#fff2bca1')
  })
 }
 function rosa(x,y,r){
  lugar(x,y,r/90,azar()*pi,()=>{
   for(let j=0;j<6;j++)hoja(0,0,100+azar()*70,2*pi*j/6,j%2?'#558069':'#8b9968')
   for(let j=0;j<24;j++)lugar(0,0,1-j*.038,j*2.41,()=>{
    b.globalAlpha=.75+azar()*.22
    const colores=id===11?['#e48395','#fcc9ca','#f5a7b5','#ffeeeb','#cb4e76']:['#f7bcb8','#ea9598','#fce0d8','#da7984','#efabb1']
    linea('M-61 -41 C-78 -71 -47 -95 -24 -86 C-6 -102 41 -81 52 -77 Q89 -36 20 4 Q-36 17 -61 -41Z','#fff6ebbc',3,colores[j%5])
   })
  })
 }
 function mariposa(x,y,r,a){
  lugar(x,y,r/40,a,()=>{
   for(const s of [-1,1]){
    b.save();b.scale(s,1)
    linea('M0 0 C10 -30 57 -53 44 -17 Q37 1 18 4 Q41 6 30 21 Q9 39 0 5Z',tinta,2,s<0?'#ffb850':'#e98553')
    linea('M0 1L36 -23M0 1L25 17M1 0 Q3 -20 13 -23',tinta,1.6)
    for(let j=0;j<3;j++)oval(37-4*j,-24+8*j,2,2,marfil)
    b.restore()
   }
   oval(0,1,2.2,13,tinta)
  })
 }
 const paleta=['#df433b','#df943d','#4778ae','#a94d78','#ecb148']
 if(id===0){
  for(let j=0;j<3;j++)for(let i=0;i<9;i++)lugar(i*171+75+j%2*72,111+j*172+azar()*28,.93,azar()*.32-.16,()=>gato((j*5+i)%4))
 }else if(id<4){
  for(const x of [0,768,1536]){
   if(id===3){oval(x,255,156,156,'#ffda89');oval(x+52,221,137,136,fondo)}
   lugar(x,288,id===3?1.03:1.55,id===1?-.08:.06,()=>gato(id===1?0:id))
   if(id===2){
    b.font='italic 68px JardinHoja,Georgia';b.fillStyle=tinta;b.textAlign='center';b.fillText(nombre,x,500)
    for(const s of [-1,1])hoja(x+s*155,419,95,.5*s)
   }
   if(id===3)for(let i=0;i<20;i++){
    const a=i*2.4
    estrella(x+Math.cos(a)*(205+azar()*100),268+Math.sin(a)*210,6+azar()*11,filete)
   }
  }
 }else if(id===4){
  for(let i=0;i<2900;i++)oval(azar()*1536,azar()*576,azar()*2.8,azar()*3.2,i%3?'#633a3080':'#fffbd08a')
 }else if(id===5){
  for(let j=0;j<3;j++)for(let i=0;i<8;i++)lugar(96+i*192+(j%2)*82,123+j*170,.89,azar()*.42-.21,()=>{
   linea('M0 0q7 31 -4 71',verde,4);hoja(1,52,33,1)
   linea('M0 6Q-35 5 -35 -42Q-30 -56 -12 -33 Q0 -74 13 -33 Q49 -69 32 -22 Q24 9 0 6',null,0,paleta[(i+2*j)%5])
  })
 }else if([6,9,12,13,14].includes(id)){
  const n=id===9?10:19
  for(let i=0;i<n;i++){
   const x=1536*(i+.5)/n,y=88+azar()*225,verdeT=id===12?tinta:verde
   lugar(x,585,1,azar()*.33-.165,()=>{
    const h=585-y
    linea('M0 0Q-40 -123 0 -'+h,verdeT,id===12?2:4)
    for(let j=1;j<5;j++)hoja(-12,-j*h/6,54+azar()*43,j%2?1:-1.13,j%2?verde:'#8b9b64')
    if(id===14){
     for(let j=0;j<11;j++)oval(j%2?7:-7,-h+j*10,9,18,j%3?'#8865ac':'#b790de',j%2?.65:-.65)
    }else flor(0,-h,id===9?89:38+azar()*32,id===9?'#edaa19':id===13?'#e14729':paleta[i%5],id===9?16:id===13?5:8,id===9||id===13?tinta:'#df9a37')
   })
  }
 }else if(id===10||id===11){
  if(id===10){
   for(let j=0;j<3;j++)for(let i=0;i<6;i++)rosa(92+i*256+(j%2)*137,92+j*197,54+azar()*38)
  }else for(const x of [0,768,1536]){
   rosa(x-63,276,106);rosa(x+99,222,74);rosa(x+66,353,90);mariposa(x+167,130,39,.5)
  }
 }else if(id===16){
  for(let i=0;i<11;i++)lugar(i*140,592,1,azar()*.7-.35,()=>{
   linea('M0 0 Q-82 -278 0 -510',filete,3)
   for(let j=0;j<12;j++)for(const s of [-1,1])hoja(-41*Math.sin(pi*j/12),-32-j*39,99-j*4,s*.95,'#78ad8c')
  })
 }else if(id===19){
  for(let i=0;i<4;i++)lugar(i*384,500,1,0,()=>{
   linea('M-25 76Q64 -135 415 -370 M132 -140L119 -337 M243 -239L341 -210','#694035',7)
   for(let j=0;j<18;j++)flor(104+azar()*279,-180-azar()*236,23+azar()*21,j%2?'#e88b97':'#fff4e5',5,'#c2555c')
  })
 }else{
  for(let j=0;j<4;j++)for(let i=0;i<10;i++){
   const x=i*154+(j%2)*73,y=67+j*145
   if(id===15&&(i+j)%2){mariposa(x,y,57,azar()-.5);continue}
   if(id===8&&i%2===j%2||id===7&&(i+j)%3===0){
    for(let k=-1;k<2;k++)hoja(x,y+40,100,k*.8+.35,k?'#34556a':'#648585')
   }else{
    const color=id===17?marfil:id===18?filete:id===8?'#fce783':paleta[(i+j)%5]
    flor(x,y,id===7?69:48+azar()*17,color,id===7?15:id===18?6:10)
    if(id===18)for(const s of [-1,1])hoja(x+60*s,y+54,45,.9*s,filete)
    if(id===7)flor(x,y,32,marfil,9,'#9c5939')
   }
  }
 }
}
export function tazon(g){
 const base=group(g),asa=standard(0xffffff,{roughness:.19}),borde=asa.clone()
 const dibujo=texture(1536,576,()=>{})
 const exterior=standard(0xffffff,{map:dibujo,roughness:.23})
 const cuerpo=torno(base,exterior,[[0,.003],[.037,.003],[.043,.006],[.045,.014],[.051,.11],[.05,.112]])
 const {uv,position}=cuerpo.geometry.attributes
 for(let i=0;i<uv.count;i++)uv.setY(i,position.getY(i)/.112)
 torno(base,asa,[[.05,.112],...taza.slice().reverse(),[0,.008]])
 ring(base,borde,0,.1117,0,.049,.002,72)
 ring(base,asa,0,.003,0,.037,.0028,64)
 tube(base,asa,[[.048,.094,0],[.067,.094,0],[.086,.084,0],[.091,.057,0],[.084,.03,0],[.064,.018,0],[.045,.018,0]],.008,40)
 const llenar=liquido(base,taza,cafe())
 let actual
 function vestir(id){
  if(id===actual)return
  actual=id
  asa.color.set(disenos[id][2]);borde.color.set(disenos[id][3])
  estampa(dibujo.image.getContext('2d'),id)
  dibujo.needsUpdate=true
 }
 return {base,vestir,llenar}
}
