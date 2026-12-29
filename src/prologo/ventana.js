import {traducir} from '../idioma/texto.js'
// Tamaño útil del panel, sin título ni barra de tareas. Los controles del
// catálogo y del libro siguen usando la cuadrícula original de 750 unidades.
export const ancho=1260,alto=650,escalaY=750/alto
export const verde='#134635',tinta='#1b332b',gris='#51655b',borde='#d5e1d9',suave='#e7f2e9',fondo='#f4f7f4',papel='#ffffff',teja='#a44121'
export const fuente=(n,peso=400,titulo=false)=>peso+' '+n+'px '+(titulo?'JardinHoja,Georgia,serif':'DMInvernadero,Arial,sans-serif')

// No usar fillText con maxWidth: estrecha los glifos sin ajustar el alto.
export function rotulo(b,s,x,y,n=20,c=tinta,peso=400,w=Infinity,lado='left',titulo=false,literal=false){
 if(!literal)s=traducir(s)
 b.font=fuente(n,peso,titulo)
 if(Number.isFinite(w)){
  const m=b.measureText(s).width
  if(m>w)b.font=fuente(n*w/m,peso,titulo)
 }
 b.textBaseline='middle';b.textAlign=lado;b.fillStyle=c;b.fillText(s,x,y)
}
const formas={
 correo:'M2 5h20v14H2zM2 6l10 8L22 6',
 entrar:'M3 14 6 4h12l3 10v6H3zM3 14h5l2 3h4l2-3h5',
 portada:'M4 2h16v20H4zM8 6h8M8 10h8v7H8z',
 foto:'M3 4h18v16H3zM4 17l5-6 4 4 3-3 5 5M16 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 estrella:'M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4L7 14.5l-5-5 7-1z',
 editar:'m4 15 12-12 5 5L9 20l-6 1zM13 6l5 5',
 enviar:'m2 10 20-8-8 20-3-9zM11 13 22 2',
 adjunto:'M9 14 17 6a2 2 0 0 1 3 3L10 19a4 4 0 0 1-6-6L14 3a6 6 0 0 1 8 8L12 21',
 listo:'m4 12 5 5 11-11',
 reloj:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
 mensaje:'M4 4h16q2 0 2 2v10q0 2-2 2H9l-6 4v-4q-1 0-1-2V6q0-2 2-2M7 9h10m-10 4h6',
 tareas:'M9 5h6m-6-2h6v4H9zM9 5H5v16h14V5h-4M8 14l3 3 5-6',
 planta:'M12 22v-8C5 14 2 11 2 5q10 0 10 9M12 15Q12 2 22 2q0 11-10 11',
 libro:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
 etiqueta:'M3 4v8l10 10 9-9L12 3H3zM9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 anterior:'m15 5-7 7 7 7',siguiente:'m9 5 7 7-7 7',atras:'M21 12H3m7-7-7 7 7 7',
 archivo:'M2 6h8l2 2h10v12H2zM2 11h20',
 exportar:'M12 2v13m-6-6 6 6 6-6M3 15v6h18v-6',
 importar:'M12 16V3m-6 6 6-6 6 6M3 15v6h18v-6',
 recuperar:'M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v5l3 2',
 muestra:'M3 5h18v16H3zM3 10h18M7 3v4m10-4v4M8 15h2m4 0h2',
 local:'M3 10l2-7h14l2 7q-2 6-6 1-3 5-6 0-4 5-6-1M5 13v8h14v-8M10 21v-5h4v5',
 sol:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 luz:'M3 4h18v7H3zM7 15l-3 5m8-5v6m5-6 3 5',
 apagar:'M12 3v9M6 6a9 9 0 1 0 12 0',
 cerrar:'M5 5l14 14M5 19 19 5',minimizar:'M3 12h18',ampliar:'M4 4h16v16H4z',
 restaurar:'M4 8h12v12H4zM8 8V4h12v12h-4',
 candado:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3'
}
const cache=new Map()
export function simbolo(b,k,x,y,n=22,c=verde,grueso=1.8){
 if(!cache.has(k))cache.set(k,new Path2D(formas[k]))
 b.save();b.translate(x-n/2,y-n/2);b.scale(n/24,n/24)
 b.lineWidth=grueso;b.strokeStyle=c;b.lineJoin=b.lineCap='round'
 b.stroke(cache.get(k));b.restore()
}
export function interfaz({b,caja,zona,sobre}){
 const icono=(...args)=>simbolo(b,...args)
 const txt=(...args)=>rotulo(b,...args)
 const zonaReal=(k,x,y,w,h,fn)=>zona(k,x,y*escalaY,w,h*escalaY,fn)
 function pintar(fn){
  b.save()
  try{b.scale(1,escalaY);b.imageSmoothingQuality='high';fn()}finally{b.restore()}
 }
 function tarjeta(x,y,w,h,r=12,c=papel,linea=borde){
  caja(x,y,w,h,linea,r)
  caja(x+1,y+1,w-2,h-2,c,r-1)
 }
 function lineas(s,w,n,peso=400){
  b.font=fuente(n,peso)
  const filas=[]
  for(const p of traducir(String(s||'')).trim().split(/\s+/)){
   const l=filas.at(-1)
   if(l&&b.measureText(l+' '+p).width<=w)filas[filas.length-1]+=' '+p
   else if(p)filas.push(p)
  }
  return filas
 }
 function parrafo(s,x,y,w,h,n=21,c=tinta,peso=400){
  let filas=lineas(s,w,n,peso)
  while(n>16&&filas.length*Math.ceil(n*1.3)>h)filas=lineas(s,w,--n,peso)
  if(!filas.length)return y
  const altoFila=Math.min(Math.ceil(n*1.3),h/filas.length)
  filas.forEach((t,i)=>txt(t,x,y+altoFila*(i+.5),n,c,peso,w))
  return y+filas.length*altoFila
 }
 function boton(id,s,x,y,w,h,fn,{fondo:base=verde,letra=papel,icono:k,n=20,radio=9}={}){
  const foco=fn&&sobre()===id
  const color=!fn?'#74867d':foco?papel:letra
  if(base===papel&&fn&&!foco)tarjeta(x,y,w,h,radio,papel,'#99b5a5')
  else caja(x,y,w,h,!fn?'#e8eeea':foco?(base===verde?'#24694f':'#0b3728'):base,radio)
  const tam=n+3,paso=k&&s?tam+10:0
  if(k){
   b.font=fuente(n,700)
   const ancho=s?Math.min(b.measureText(traducir(s)).width,w-paso-16):0
   icono(k,x+w/2-(s?(ancho+10)/2:0),y+h/2,tam,color)
  }
  if(s)txt(s,x+(w+paso)/2,y+h/2+1,n,color,700,w-paso-16,'center')
  if(fn)zonaReal(id,x,y,w,h,fn)
 }
 function cabecera(k,t,detalle){
  caja(0,0,1260,650,fondo);caja(0,0,1260,82,papel);caja(0,81,1260,1,borde)
  icono(k,51,41,35,verde)
  txt(t,83,42,34,verde,700,302,'left',true)
  if(detalle){
   caja(406,24,1,34,borde)
   txt(detalle,430,42,20,gris,400,520)
  }
 }
 function foto(im,x,y,w,h,r=9){
  b.save();b.beginPath();b.roundRect(x,y,w,h,r);b.clip()
  const escala=Math.max(w/im.naturalWidth,h/im.naturalHeight)
  const dx=im.naturalWidth*escala,dy=im.naturalHeight*escala
  b.drawImage(im,x+(w-dx)/2,y+(h-dy)/2,dx,dy);b.restore()
 }
 return {txt,icono,pintar,zonaReal,tarjeta,lineas,parrafo,boton,cabecera,foto}
}
