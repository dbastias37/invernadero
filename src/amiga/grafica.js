import {traducir} from '../idioma/texto.js'
// Bigotes trabaja en unidades visibles. Los clics vuelven a la cuadrícula del notebook.
import {escalaY,fuente} from '../prologo/ventana.js'
import mascota from '../../assets/amiga/retrato.webp'
import portada from '../../assets/amiga/bigotes.webp'
import fraunces from '../../web/fuentes/Fraunces_700Bold.woff2'

export const tinta='#17382f',verde='#174e40',suave='#50645c',papel='#fffdf7',rojo='#ab4029'
const rutas={
 Comida:'M2 12h20l-2.6 7q-.4 1-1.6 1H6.2q-1.2 0-1.6-1zM4 12a4 4 0 0 1 4-5 4.4 4.4 0 0 1 8 0 4 4 0 0 1 4 5M10 9h.1M15 10h.1',
 Camas:'M3 12V8q0-3 3-3h12q3 0 3 3v4M6 11V9h5v3M13 12V9h5v2M2 18v-4q0-2 2-2h16q2 0 2 2v4ZM4 18v2M20 18v2',
 Pelotas:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M4.8 5.1Q12 14 21 8M3 16Q12 10 19 19',
 Accesorios:'M9.5 10Q1 2 1.7 10v4q0 7 7.8 0M14.5 10Q23 2 22.3 10v4q0 7-7.8 0M10 9h4q1 0 1 3t-1 3h-4q-1 0-1-3t1-3M5.5 12l3.5.2M15 12.2l3.5-.2',
 saldo:'M21 10V7H5a2 2 0 0 1 0-4h13v4M3 5v13q0 2 2 2h16v-5M22 10h-5a2.5 2.5 0 0 0 0 5h5zM17.6 12.5h.1',
 bolsa:'M4 7h16l1 13q0 1-2 1H5q-2 0-2-1zM8 10V6a4 4 0 0 1 8 0v4',
 envio:'M2 17V5h13v12H8M15 9h4l3 4v4h-1.5M15 17h1.5M4 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0M16.5 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0M2 17h2',
 caja:'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4',
 listo:'M4 13l5 5L20 6',atras:'M20 12H4l7-7M4 12l7 7',siguiente:'M4 12h16l-7-7M20 12l-7 7',
 aviso:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 7v.1M12 11v6'
}
const trazos=Object.fromEntries(Object.entries(rutas).map(([k,d])=>[k,new Path2D(d)]))
let lamina,preparacion,retrato
export const fichaAmiga=()=>retrato
function preparar(){
 if(!preparacion){
  const gato=new Image()
  gato.src=mascota
  lamina=new Image()
  lamina.src=portada
  const cara=new FontFace('FrauncesBigotes','url('+fraunces+')',{weight:'700'})
  preparacion=Promise.allSettled([gato.decode(),lamina.decode(),cara.load().then(f=>document.fonts.add(f))]).then(()=>{retrato=gato})
 }
 return preparacion
}

export function grafica({b,caja,zona,sobre,activa,refrescar}){
 function iniciar(){
  preparar().then(()=>{if(activa())refrescar()})
 }
 function texto(s,x,y,n,color=tinta,peso=500,w=1200,lado='left',serif=false){
  const tipo=t=>serif?'700 '+t+'px FrauncesBigotes, Georgia, serif':fuente(t,peso>=600?700:400)
  b.font=tipo(n)
  s=traducir(s)
  const ancho=b.measureText(s).width
  if(ancho>w)b.font=tipo(n*w/ancho)
  b.textBaseline='middle';b.textAlign=lado;b.fillStyle=color
  b.fillText(s,x,y)
 }
 function icono(k,x,y,t,color=verde){
  b.save();b.translate(x-t/2,y-t/2);b.scale(t/24,t/24)
  b.strokeStyle=color;b.lineWidth=1.85;b.lineJoin=b.lineCap='round'
  b.stroke(trazos[k]);b.restore()
 }
 function accion(id,s,x,y,w,h,fn,{simbolo,fondo=verde,letra=papel,hover='#0c342c',n=20,radio=h/2}={}){
  const encima=fn&&sobre()===id
  caja(x,y,w,h,encima?hover:fondo,radio)
  if(simbolo){
   b.font=fuente(n,700)
   const tam=n+3,espacio=tam+9,ancho=Math.min(w-18-espacio,b.measureText(traducir(s)).width)
   const inicio=x+(w-espacio-ancho)/2
   icono(simbolo,inicio+tam/2,y+h/2,tam,letra)
   texto(s,inicio+espacio,y+h/2+1,n,letra,650,ancho)
  }else texto(s,x+w/2,y+h/2+1,n,letra,650,w-16,'center')
  if(fn)zona(id,x,y*escalaY,w,h*escalaY,fn)
 }
 function marca(){
  b.save();b.translate(33,15)
  b.fillStyle=verde
  b.fill(new Path2D('M4 20Q1 -4 7 1L19 9Q25 8 31 9L43 1Q49 -3 46 20C59 53-8 53 4 20'))
  b.strokeStyle=papel;b.lineCap='round';b.lineWidth=2.7
  b.stroke(new Path2D('M12 23q3-5 6 0M32 23q3-5 6 0M21 31q2 2 4-1 2 3 4 1'))
  b.fillStyle='#ffd28d';b.fill(new Path2D('M21 26q4-2 8 0l-4 5z'))
  b.strokeStyle=verde;b.lineWidth=2
  b.stroke(new Path2D('M6 29l-10-2M7 32l-10 3M44 29l10-2M43 32l10 3'))
  b.restore()
  texto('Bigotes',96,39,40,verde,700,161,'left',true)
 }
 function cabecera(titulo,nota){
  b.save()
  caja(30,76,1200,170,'#ffd28b',20);b.clip()
  if(lamina?.complete&&lamina.naturalWidth){
   b.drawImage(lamina,720,76,510,170)
   const union=b.createLinearGradient(720,0,792,0)
   union.addColorStop(0,'#ffd28b');union.addColorStop(1,'#ffd28b00')
   caja(720,76,72,170,union)
  }
  // Dos corazones, como trazados a lápiz junto al ovillo.
  b.translate(642,132);b.rotate(-.22)
  b.fillStyle='#ce5635'
  const corazon=new Path2D('M0 6C-13-10-26 3 0 22C25 1 12-9 0 6')
  b.fill(corazon);b.translate(32,-9);b.rotate(.62);b.scale(.59,.59);b.fill(corazon)
  b.restore()
  texto(titulo,69,145,53,tinta,700,537,'left',true)
  texto(nota,71,201,22,'#493e25',500,643)
 }
 function pintar(fn){
  b.save();b.scale(1,escalaY)
  b.imageSmoothingQuality='high'
  caja(0,0,1260,650,papel)
  marca()
  fn()
  b.restore()
 }
 return {iniciar,pintar,texto,icono,accion,cabecera}
}
