import {T,group,tube,ball,batch} from '../art.js'
import {panes} from '../level.js'

export const nombres=[
 'Ramas clásicas','Margaritas','Arco de luna','Helecho','Estrella del alba','Campanillas','Abanico','Olivo','Rombo de ámbar','Loto',
 'Lavanda','Cosmos','Creciente','Acacia','Constelación','Dalias','Concha marina','Laurel','Vidriera','Flor de agua',
 'Espigas','Caléndula','Eclipse','Mimosa','Sol andino','Azucenas','Palmetas','Eucalipto','Mosaico','Nenúfar',
 'Sauce','Amapolas','Órbita','Jacarandá','Rosa de los vientos','Crisantemos','Pavo real','Arrayán','Diamante','Magnolia',
 'Glicina','Girasoles','Observatorio','Araucaria','Solsticio','Camelias','Aurora','Bosque de plata','Catedral','Jardín imperial'
]
export const libre=nombres.length
export const requisito=i=>i===libre?1:1+Math.ceil(Math.max(0,i-9)/8)
const tintas=['#ffe1a0','#fff8de','#abebd6','#ffbea6','#dcd2ff']

function motivo(c,i){
 const n=Math.floor(i/10),tipo=i%10
 const oro=tintas[0],tinta=tintas[n]
 function linea(d,color=oro,g=2.4){
  c.strokeStyle=color;c.lineWidth=g;c.stroke(new Path2D(d))
 }
 function gota(x,y,a,l,w,color=tinta){
  c.save();c.translate(x,y);c.rotate(a)
  c.beginPath();c.moveTo(0,0)
  c.bezierCurveTo(-w,l*.3,-w,l*.68,0,l)
  c.bezierCurveTo(w,l*.68,w,l*.3,0,0)
  c.fillStyle=color;c.fill();c.restore()
 }
 function circulo(x,y,r,color=oro){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 function flor(x,y,r,k){
  for(let j=0;j<k;j++)gota(x,y,j*2*Math.PI/k,r,r*1.63/k,j%2?tinta:'#fff4cf')
  circulo(x,y,r*.27);circulo(x,y,r*.12,'#ae6535')
 }
 c.translate(12,12)
 if([0,3,7].includes(tipo)){
  const largo=tipo===3?157:tipo===7?222:267,alto=tipo===7?41:tipo===3?124:76
  for(let rama=0;rama<2;rama++){
   c.save()
   if(rama)c.transform(0,.58,.84,0,0,0)
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(largo*.32,alto,largo,alto)
   c.strokeStyle=oro;c.lineWidth=2.3;c.stroke()
   const k=5+n*2+(tipo===3?4:0)
   for(let j=1;j<=k;j++){
    const t=j/(k+1),x=largo*t*(.64+.36*t),y=alto*t*(2-t)
    for(const s of [-1,1]){
     const l=(tipo===3?49:32)*(1.1-t*.56)
     if(tipo===0)flor(x,y+10*s,6+3*(1-t),5)
     else gota(x,y,-1.14+s*(tipo===3?.95:.68)-t*.38,l,tipo===3?4:7,s===1?tinta:oro)
    }
   }
   c.restore()
  }
 }else if(tipo===1||tipo===5){
  linea('M4 144 Q-8 10 161 8 M9 6 Q82 34 85 121 M10 6 Q52 71 232 51')
  for(const [x,y,a] of [[21,71,-.4],[55,20,-2],[97,51,-.9],[165,53,-2.3],[79,87,.6]])gota(x,y,a,34,9)
  for(const [x,y,r] of [[85,110,24],[157,19,15],[205,53,21],[49,42,33]].slice(0,2+Math.min(n,2)))
   flor(x,y,r,(tipo===1?6:11)+n*2)
  if(tipo===5)for(let k=0;k<=n;k++)flor(20+30*k,142,12,5)
 }else if(tipo===2||tipo===4){
  for(let j=0;j<=n;j++){
   const r=75+j*17
   linea('M0 '+r+' A'+r+' '+r+' 0 0 0 '+r+' 0',j%2?tinta:oro,1.7)
   circulo(r*.866,r*.5,4)
  }
  c.translate(39,39)
  if(tipo===2){
   c.fillStyle=tinta;c.fill(new Path2D('M12 -24 A27 27 0 1 0 23 16 Q-14 18 12 -24'))
  }else for(let j=0;j<8+4*n;j++)gota(0,0,j*Math.PI/(4+2*n),j%2?17:34,4)
  for(let j=0;j<5+n;j++){
   const x=54+j*22,y=65+18*Math.sin(j*1.2)
   for(let a=0;a<4;a++)gota(x,y,a*Math.PI/2,j%2?5:10,2)
  }
 }else if(tipo===8){
  for(let j=0;j<=n+1;j++){
   const r=38+j*19
   linea('M0 '+r+' L'+r+' 0 M0 '+(r+48)+' L'+(r+48)+' 0',tinta)
  }
  for(let j=0;j<4+n;j++){
   c.save();c.translate(22+j*32,18);c.rotate(Math.PI/4)
   c.fillStyle=oro;c.fillRect(-7,-7,14,14);c.restore()
  }
 }else{
  const k=5+2*n
  for(let j=0;j<k;j++){
   const a=(j+.5)*Math.PI/(2*k),l=longitud(a)
   if(tipo===6){
    linea('M0 0 L'+Math.sin(a)*l+' '+Math.cos(a)*l)
    circulo(Math.sin(a)*l,Math.cos(a)*l,4,tinta)
   }else gota(0,0,-a,l,15-n*1.8,j%2?oro:tinta)
  }
  function longitud(a){return 72+Math.sin(a*2)*(tipo===6?36+n*8:64)+32*Math.sin(a)}
  linea('M0 150 Q85 79 232 0',oro,2)
  flor(21,21,19,7+n)
 }
}

export function pintar(canvas,i,trazos=[]){
 const c=canvas.getContext('2d')
 c.clearRect(0,0,canvas.width,canvas.height)
 c.save();c.scale(canvas.width/800,canvas.height/400)
 c.lineJoin=c.lineCap='round'
 for(const x of [0,800])for(const y of [0,400]){
  c.save();c.translate(x,y);c.scale(x?-1:1,y?-1:1)
  if(i===libre){
   for(const {p,g,color} of trazos){
    c.strokeStyle=tintas[color];c.lineWidth=g
    c.beginPath();c.moveTo(p[0],p[1])
    for(let j=2;j<p.length-2;j+=2)c.quadraticCurveTo(p[j],p[j+1],(p[j]+p[j+2])/2,(p[j+1]+p[j+3])/2)
    c.lineTo(p.at(-2),p.at(-1));c.stroke()
   }
  }else if(i)motivo(c,i)
  c.restore()
 }
 c.restore()
}

export function crearEsmalte(scene){
 const g=group(scene),original=group(g),planos=group(g)
 const canvas=document.createElement('canvas')
 canvas.width=1600;canvas.height=800
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false})
 const gold=0xf7db9c
 for(const {desdeZ:a,hastaZ:b} of panes.filter(p=>p.x===0)){
  const m=new T.Mesh(new T.PlaneGeometry(b-a-.30,1.36),mat)
  m.rotation.y=-Math.PI/2;m.position.set(-.016,1.30,(a+b)/2);m.renderOrder=2;planos.add(m)
  for(const s of [-1,1]){
   const h=group(original,-.014,.663,(s===1?a:b)+.201*s)
   tube(h,gold,[[0,0,0],[0,.07,.12*s],[0,.257,.18*s],[0,.426,.25*s]],.0046)
   for(let k=0;k<7;k++){
    const f=k%2?1:-1
    ball(h,gold,0,.091+k*.049,(.098+k*.022+.043*f)*s,.005,.021,.058,10).rotation.x=-f*s*(.58+.08*k)
   }
   for(let j=0;j<3;j++)ball(h,gold,0,.448+.012*j,(.22+j*.032)*s,.007,.016,.014)
  }
 }
 batch(original);g.updateWorldMatrix(true,true)
 let ultimo
 function aplicar(i,trazos){
  original.visible=!i;planos.visible=!!i
  if(i&&(i!==ultimo||i===libre)){pintar(canvas,i,trazos);map.needsUpdate=true}
  ultimo=i
 }
 return {planos,aplicar}
}
