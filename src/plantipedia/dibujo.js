import {traducir} from '../idioma/texto.js'
import {fuente,escalaY} from './tipo.js'
// Coordenadas del escritorio. El panel conserva la escala 2× de la tapa.
const trazos={
 buscar:'M18 18l7 7 M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12',
 filtros:'M3 6h6m5 0h11M3 14h13m5 0h4M3 22h3m5 0h14 M9 6a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M16 14a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M6 22a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
 cliente:'M2 5Q2 3 4 3H24Q26 3 26 5V18Q26 20 24 20H13L6 25V20H4Q2 20 2 18ZM8 9H20M8 14H16',
 cerrar:'M6 6L22 22M22 6L6 22',
 mas:'M15 18a8 8 0 1 1 3-3L25 23M8 11h8M12 7v8',
 sol:'M8 14a6 6 0 1 0 12 0a6 6 0 1 0-12 0M14 1v3M14 24v3M1 14h3M24 14h3M5 5l2 2M21 21l2 2M5 23l2-2M21 7l2-2',
 luna:'M24 18A11 11 0 0 1 10 3A11.5 11.5 0 1 0 24 18ZM21 3v6M18 6h6',
 gota:'M14 2C11 8 5 13 5 17A9 9 0 0 0 23 17C23 13 17 8 14 2ZM10 17Q10 20 13 21',
 atras:'M11 6l-8 8 8 8M4 14h21',adelante:'M17 6l8 8-8 8M24 14H3',
 subir:'M6 18l8-8 8 8',bajar:'M6 10l8 8 8-8',
 enlace:'M9 5H23V19M23 5L5 23',marca:'M5 14l6 6L24 6'
}
export const tinta='#192f2b',papel='#ffffff',musgo='#51655f',hoja='#116149',borde='#dbe4e0',teja='#a34b22',suave='#e4f1eb'
const formas=Object.fromEntries(Object.entries(trazos).map(([k,v])=>[k,new Path2D(v)]))
export function pincel({b,caja,zona,sobre},lamina){
 // Evita mostrar trozos de letras al desplazar la ficha bajo las pestañas.
 let arriba=-Infinity,abajo=Infinity
 function lectura(inicio,fin,dibujar){
  arriba=inicio+3;abajo=fin-3
  try{return dibujar()}finally{arriba=-Infinity;abajo=Infinity}
 }
 // Los párrafos, las selecciones de texto y los títulos usan las mismas métricas.
 function texto(t,x,y,n=21,color=tinta,peso=400,w=1200,alinear='left',literal=false){
  if(y-n*.62<arriba||y+n*.62>abajo)return
  b.save()
  b.translate(x,y);b.scale(1,escalaY)
  b.textAlign=alinear;b.textBaseline='middle';b.fillStyle=color
  b.font=fuente(n,peso)
  const s=literal?String(t):traducir(String(t)),ancho=b.measureText(s).width
  // En nombres largos reduce el cuerpo manteniendo las proporciones de las letras.
  if(ancho>w)b.font=fuente(n*w/ancho,peso)
  b.fillText(s,0,0)
  b.restore()
 }
 function simbolo(k,x,y,t,c=tinta){
  b.save();b.translate(x-t/2,y-t*escalaY/2);b.scale(t/28,t*escalaY/28)
  b.lineWidth=2;b.strokeStyle=c;b.lineJoin=b.lineCap='round';b.stroke(formas[k]);b.restore()
 }
 function marca(x,y){
  b.save();b.translate(x,y);b.scale(.92,.92*escalaY)
  b.lineWidth=2.6;b.lineCap='round';b.strokeStyle='#dae599'
  b.stroke(new Path2D('M0 26Q8 1-6-17M4 14Q7 3 20-5M3 21Q-4 8-16 7'))
  b.fillStyle='#c6db95';b.fill(new Path2D('M5 12Q5-6 24-10Q23 9 5 12M1 19Q-16 20-23 4Q-4 0 1 19'))
  b.translate(-6,-16)
  for(let i=0;i<7;i++){
   b.rotate(2*Math.PI/7);b.beginPath();b.ellipse(0,7,3.6,6,0,0,2*Math.PI);b.fillStyle='#ffb774';b.fill()
  }
  b.beginPath();b.arc(0,0,4.2,0,2*Math.PI);b.fillStyle='#873d1d';b.fill()
  b.restore()
 }
 function accion(id,label,x,y,w,h,fn,{icono,fondo,color=tinta,t=21,rad=4,peso=550}={}){
  const activo=sobre()===id&&fn
  if(fondo||activo)caja(x,y,w,h,activo?'#d6ebe1':fondo,rad)
  if(fn)zona(id,x,y,w,h,fn)
  const c=activo?tinta:color
  if(icono&&label){
   b.font=fuente(t,peso)
   const ancho=Math.min(w-51,b.measureText(traducir(label)).width)
   const izquierda=x+(w-ancho-35)/2
   simbolo(icono,izquierda+11,y+h/2,23,c)
   texto(label,izquierda+35,y+h/2+1,t,c,peso,w-51)
  }else if(icono)simbolo(icono,x+w/2,y+h/2,23,c)
  else if(label)texto(label,x+w/2,y+h/2+1,t,c,peso,w-12,'center')
 }
 function foto(k,x,y,w,h,r=4,completa=false){
  const img=lamina(k)
  caja(x,y,w,h,completa?'#142f29':'#dde7d5',r)
  if(!img)return
  const mult=(completa?Math.min:Math.max)(w/img.width,h/escalaY/img.height)
  const dx=img.width*mult,dy=img.height*mult*escalaY
  b.save();b.beginPath();b.roundRect(x,y,w,h,r);b.clip()
  b.imageSmoothingQuality='high';b.drawImage(img,x+(w-dx)/2,y+(h-dy)/2,dx,dy);b.restore()
 }
 function lineas(s,n,w,peso=''){
  b.font=fuente(n,peso)
  const partes=[]
  for(const palabra of traducir(String(s)).split(/\s+/)){
   const anterior=partes.at(-1)
   if(anterior&&b.measureText(anterior+' '+palabra).width<=w)partes[partes.length-1]+=' '+palabra
   else partes.push(palabra)
  }
  return partes
 }
 function parrafo(s,x,y,w,n=23,c=tinta,peso=''){
  const paso=Math.round(n*1.51)
  for(const fila of lineas(s,n,w,peso)){
   texto(fila,x,y+paso/2,n,c,peso,w);y+=paso
  }
  return y
 }
 return {texto,lectura,simbolo,marca,accion,foto,lineas,parrafo}
}
