import {rotular} from '../idioma/impresion.js'
import {fuenteRotulo} from '../rotulos.js'
import {anchoSobre,pliego} from './pliegos.js'
import {lienzoImpreso} from '../impresion.js'
import {marbete,laminaImpresa} from './marbetes.js'
import {componer} from './laminas.js'
import {envolver} from './envoltorio.js'
import {azar,tau,cos,sin} from './malla.js'
import {perfil} from './cultivos.js'
export function artePlano(e,variante,serie,rev=false,ancho=anchoSobre){
 const key=['raiz',e.clave??e.i,variante,serie,rev,ancho].join(':')
 return pliego(key,()=>imprimirSobre(e,variante,serie,rev,ancho))
}
function imprimirSobre(e,variante,serie,rev,ancho){
 const titulo=e.j===12&&variante?"Ají":e.nombre
 const {i}=e,a=lienzoImpreso(640,880,ancho)
 const c=a.getContext('2d'),p=serie===1,bg=p?'#52213f':'#ffcc30',paper='#fff7df',ink='#164435',red='#a22e20'
 const {r,l,c:color}=perfil(e,variante),col='#'+color.toString(16).padStart(6,'0')
 function rect(x,y,w,h,co){c.fillStyle=co;c.fillRect(x,y,w,h)}
 function txt(s,y,n,co=ink,font='bold'){c.font=fuenteRotulo(n,font);c.fillStyle=co;c.textAlign='center';c.fillText(rotular(s),320,y,p&&!rev?473:534)}
 function line(x,y,a,b,w,co){c.beginPath();c.strokeStyle=co;c.lineWidth=w;c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
 function leaf(x,y,w,h,ang,co){c.beginPath();c.ellipse(x,y,w,h,ang,0,tau);c.fillStyle=co;c.fill()}
 rect(0,0,640,880,bg)
 if(!rev){
  const top=p?57:186
  rect(21,top-4,598,811-top,paper);rect(26,top,588,802-top,ink)
  c.save();c.beginPath();c.rect(26,top,588,802-top);c.clip()
  for(let j=0;j<95;j++)leaf(azar(j,2)*640,top+azar(j,6)*646,23+j%5*9,123,2.4*j,['#536e38','#2f5834','#779942'][j%3])
  if(e.familia!==undefined)laminaImpresa(c,e,variante,top);else if(e.j!==undefined)componer(c,e,variante,top,{leaf,line,rect,col});else for(let j of [-1,1,0]){
   c.save();c.translate(320+213*j,top+135+58*j);c.rotate(j*.36+.22)
   for(let n=-3;n<=3;n++){
    let x=n*47,y=-236+13*Math.abs(n)
    line(0,0,x,y,i===4?13:7,i===4?'#b3324a':'#83ad45')
    for(let k=0;k<7;k++)leaf(x*(.47+k*.091),y*(.47+k*.091),i===3?4:i===0?9:28,47,n*.27+(k%2?1:-1)*.66,k%2?'#84ad45':'#adca59')
   }
   const H=Math.min(419,244*l/(r*2)),W=Math.min(139,H*r/l*1.27),round=(i===1&&!variante)||i>3
   c.beginPath();c.moveTo(0,-9)
   for(let s of [1,-1]){
    for(let k=0;k<=60;k++){
     let u=s===1?k/60:1-k/60
     c.lineTo(s*W*(round?sin(Math.PI*u)**.57:Math.min(1,.2+u*12)*(1-u**1.12)),u*H)
    }
   }
   c.closePath();c.fillStyle=col;c.fill()
   c.save();c.clip()
   if(i===5&&!variante)rect(-170,0,340,H*.38,'#925176')
   if(i===1&&!variante)rect(-170,H*.78,340,H*.3,'#fff4d6')
   for(let n=0;n<24;n++)rect((azar(6,n)-.6)*W*2,azar(8,n)*H,W*.39,3,'#5e301535')
   leaf(-W*.59,H*.31,W*.113,H*.18,.07,'#ffffff38')
   c.restore()
   line(0,H-2,14,H+92,4,round&&i!==4?paper:col)
   c.restore()
  }
  c.restore()
  if(p){
   rect(60,593,520,163,paper);rect(65,598,510,153,bg);txt(titulo.toUpperCase(),668,58,paper);txt(variante?e.variante:e.normal,722,36,paper,'italic')
   rect(125,69,390,54,ink);txt('INVERNADERO',108,31,paper)
  }else{
   txt('S E G U N D A   H O J A',68,23);txt(titulo.toUpperCase(),127,62,red);txt(variante?e.variante:e.normal,167,34,ink,'italic')
  }
 }else{
  rect(20,45,600,757,paper)
  txt('INVERNADERO',117,32);txt(titulo,215,65,red)
  txt(variante?e.variante:e.normal,280,37);txt(e.latin,345,29,ink,'italic')
  line(65,410,575,410,2,ink)
  if(e.familia!==undefined){
   txt(e.inicio.toUpperCase()+'   /   '+e.grupo,476,31,red)
   txt(e.ubicacion,556,29)
   txt(e.sustratoRiego,614,28,ink,'italic')
  }else{
  txt([1,7,8,10,11,12,13,14,15].includes(e.j)?'ALMÁCIGO':'SIEMBRA DIRECTA',486,30,red);txt(e.j!==undefined?e.grupo:'Suelo suelto y profundo',547,35)
  txt('Mantener humedad uniforme',604,33)}
  txt('LOTE '+e.clave+'   /   ESTUDIO',739,29)
 }
 txt((p?'SELECCIÓN':'TEMPORADA')+'   •   '+(e.sembrar===false?e.inicio.toUpperCase():'20 SEMILLAS'),838,26,p?paper:ink)
 if(e.sembrar!==false)for(let j=0;j<75;j++)for(let y of [2,860])rect(8*j+22,y,3,17,'#ffffff44')
 for(let j=0;j<8400;j++)rect(azar(j,12)*640,azar(j,22)*880,1.6,1.5,'#ffeab82c')
 return a
}
export function papelRaiz(g,e,f){
 const arte=rev=>artePlano(e,f.variante??0,f.serie??0,rev)
 if(e.sembrar===false)marbete(g,arte)
 else envolver(g,arte,f.apertura||0)
}
