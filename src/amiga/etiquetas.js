import {rotular as traducirRotulo} from '../idioma/impresion.js'
import * as T from 'three'
import {fuente} from '../plantipedia/tipo.js'

const crema='#fff5d9',amarillo='#ffd164',tinta='#113d33'
const texturas=new Map()

// Los tres envases llevan la misma ilustración y tipografías que la tienda.
// Las letras y los motivos se imprimen sobre las UV, sin planos superpuestos.
function etiqueta(id,retrato){
 const tela=document.createElement('canvas')
 const [w,h]=id==='atun'?[2048,304]:id==='pollo'?[784,1024]:[256,1024]
 tela.width=w;tela.height=h
 const b=tela.getContext('2d')
 function texto(s,x,y,n,color,ancho,marca=false){
  b.fillStyle=color;b.textAlign='center';b.textBaseline='middle'
  b.font=marca?'700 '+n+'px FrauncesBigotes,Georgia,serif':fuente(n,850)
  b.fillText(traducirRotulo(s),x,y,ancho)
 }
 function figura(d,c){
  b.fillStyle=c;b.fill(new Path2D(d))
 }
 function base(c){b.fillStyle=c;b.fillRect(0,0,w,h)}
 function banda(y,alto,c){b.fillStyle=c;b.fillRect(0,y,w,alto)}
 function sol(x,y,r,c){
  b.fillStyle=c;b.beginPath();b.arc(x,y,r,0,2*Math.PI);b.fill()
 }
 function estrella(x,y,t,c){
  b.save();b.translate(x,y);b.scale(t,t)
  figura('M0 -1 Q.14 -.12 .88 0 Q.12 .11 0 1 Q-.11 .11 -.88 0 Q-.12 -.1 0 -1',c)
  b.restore()
 }
 function amiga(x,y,t){
  if(retrato.naturalWidth)b.drawImage(retrato,x-t/2,y-t/2,t,t)
 }
 function pescado(x,y,t,c){
  b.save();b.translate(x,y);b.rotate(-.28);b.scale(t,t)
  figura('M-66 0Q-5 -69 77 0Q1 68 -66 0L-99 33Q-85 0 -99 -33Z',c)
  figura('M-24 19Q-2 60 18 21M-26 -16Q-20 -63 13 -27',c)
  sol(42,-5,6,tinta)
  b.strokeStyle=tinta;b.lineWidth=5;b.beginPath();b.moveTo(28,-25);b.quadraticCurveTo(8,-5,28,23);b.stroke()
  b.restore()
 }
 if(id==='atun'){
  base('#075664')
  for(let i=0;i<16;i++){
   const x=i*128
   b.save();b.translate(x,0)
   figura('M0 226Q64 179 128 226V304H0Z','#188e97')
   figura('M0 245Q64 296 128 245V304H0Z','#79ccd0')
   b.restore()
  }
  banda(4,6,amarillo);banda(282,16,amarillo)
  sol(844,148,116,'#fdb84f')
  amiga(851,155,271)
  texto('Bigotes',1123,76,86,crema,326,true)
  texto('ATÚN',1124,164,88,amarillo,238)
  texto('EN TROCITOS   ·   85 g',1124,230,29,crema,301)
  pescado(1370,142,.82,'#f69760')
  pescado(540,138,.79,'#82d7d1')
  for(const x of [703,946,1305,1450])estrella(x,65,19,crema)
  for(const x of [255,1793]){
   texto('Bigotes',x,85,62,crema,236,true)
   texto('ATÚN EN TROCITOS',x,156,29,amarillo,290)
  }
 }else if(id==='pollo'){
  base('#ffba32');banda(0,56,'#f38b19');banda(57,11,crema)
  banda(75,10,'#c67920');banda(88,6,'#ffe386')
  sol(392,535,263,'#ffdf81')
  figura('M0 337Q113 428 60 582Q167 510 174 652Q24 697 0 640Z','#df7717')
  figura('M784 305Q643 397 720 577Q583 460 620 670L784 714Z','#ee8622')
  for(const [x,y,t] of [[110,312,32],[199,393,19],[667,455,36],[568,310,23],[103,521,18]])estrella(x,y,t,crema)
  texto('Bigotes',392,208,168,tinta,592,true)
  figura('M0 646Q168 591 365 654T784 630V1024H0Z',tinta)
  amiga(392,498,472)
  texto('C R O Q U E T A S',392,775,39,'#a4ded1',372)
  texto('POLLO',392,861,120,crema,440)
  texto('400 g',392,945,41,amarillo,207)
  for(const [x,y,t] of [[118,757,22],[149,801,12],[656,824,28],[620,884,13]])estrella(x,y,t,amarillo)
  banda(986,38,'#0f6753')
 }else{
  base('#e8483a')
  banda(0,62,'#ff9770');banda(66,12,amarillo)
  banda(950,12,amarillo);banda(967,57,'#ff9770')
  sol(128,223,101,'#ffb359')
  amiga(128,215,209)
  b.save();b.translate(128,535);b.rotate(-Math.PI/2)
  texto('Bigotes',0,0,126,crema,403,true)
  b.restore()
  figura('M0 749Q94 789 256 733V933H0Z','#a71e2b')
  pescado(135,802,.84,'#ffab68')
  texto('SALMÓN',128,875,44,crema,207)
  texto('14 g',128,914,27,amarillo,112)
  for(const [x,y] of [[42,362],[209,645],[62,707]])estrella(x,y,16,amarillo)
 }
 const textura=new T.CanvasTexture(tela)
 textura.name='Bigotes · '+id
 textura.colorSpace=T.SRGBColorSpace
 textura.anisotropy=4
 return textura
}

export function rotular(objeto,id,retrato){
 objeto.traverse(o=>{
  const m=o.material
  if(m?.name!=='envase.'+id||m.map)return
  if(!texturas.has(id))texturas.set(id,etiqueta(id,retrato))
  m.color.set(0xffffff);m.map=texturas.get(id);m.needsUpdate=true
 })
}
