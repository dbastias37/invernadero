import {rotular} from '../idioma/impresion.js'
import {group,box,pi,sign,batch,copper,ivory,green,ball} from '../art.js'
import {disponible} from './carta.js'

const x=5.25,y=1.39,z=9.04
const tinta='#173e39',lacre='#993e2a',papel='#fff3d3'
const mensaje=['¡Hola! Tu escritorio sigue junto a','la ventana. Queremos darle vida','a la recepción. ¿Nos cotizas dos','Echeveria elegans por un máximo','de $15.000? También podemos ir','a elegir una planta compacta.']
function sobre(b,w,h){
 b.fillStyle=papel;b.fillRect(0,0,w,h)
 b.lineWidth=6;b.strokeStyle='#d7b182'
 b.beginPath();b.moveTo(0,0);b.lineTo(w/2,h*.54);b.lineTo(w,0);b.stroke()
 b.fillStyle=lacre;b.beginPath();b.arc(w/2,h*.5,h*.089,0,pi*2);b.fill()
 b.fillStyle=tinta;b.textAlign='center';b.font='bold 62px JardinHoja, Georgia'
 b.fillText(rotular('De tu antigua oficina'),w*.5,h*.827,w*.89)
}
function correo(b,w,h){
 b.fillStyle=papel;b.fillRect(0,0,w,h)
 b.strokeStyle='#b98750';b.lineWidth=4;b.strokeRect(22,22,w-44,h-44)
 b.fillStyle=lacre;b.font='bold 65px JardinHoja, Georgia';b.fillText(rotular('Re · Fuera de oficina'),67,118,w-130)
 b.fillStyle=tinta;b.font='49px JardinHoja, Georgia'
 mensaje.forEach((linea,i)=>b.fillText(rotular(linea),67,208+69*i,w-134))
 b.fillStyle=lacre;b.font='italic 49px JardinHoja, Georgia'
 b.fillText(rotular('Un abrazo, el equipo'),67,677,w-130)
}
function buzon(raiz){
 const g=group(raiz,x,y,z);g.rotation.y=pi
 const base=group(g)
 box(base,green,0,-.893,0,.08,1.45,.069)
 box(base,green,0,-.345,.02,.838,.372,.116,.046)
 for(const lado of [-1,1])ball(base,copper,.353*lado,-.338,.089,.025)
 box(base,copper,0,-.176,.024,.859,.048,.136,.015)
 batch(base)
 const carta=group(g),funda=group(g)
 box(carta,ivory,0,0,.098,.733,.566,.006)
 sign(carta,0,0,.104,.731,.562,0,correo)
 box(funda,ivory,0,0,.119,.778,.414,.014,.009)
 sign(funda,0,0,.128,.77,.408,0,sobre)
 return {g,carta,funda}
}
function apuntando({origin:o,direction:d}){
 if(o.x<0||o.x>8.4||d.z<=0)return false
 const t=(z-.117-o.z)/d.z
 return t>.02&&t<3.1&&Math.abs(o.x+d.x*t-x)<.433&&Math.abs(o.y+d.y*t-y)<.527
}
export function crearCorreo(ctx,raiz){
 let modelo,abierto=false,hecho=false,pendiente=false,anuncio=false
 let dx=0,dy=0,progreso=0
 function animar(){
  if(!modelo)return
  const subir=abierto?1:progreso
  modelo.funda.position.y=-.366*subir
  modelo.carta.position.set(abierto?dx*.13:0,-.08+subir*.238-(abierto?dy*.24:0),0)
  modelo.carta.rotation.z=abierto?-.2*dx:0
  modelo.carta.visible=subir>0
 }
 function soltar(){
  dx=dy=progreso=0;hecho=false;animar()
 }
 function iniciar(){
  abierto=anuncio=false
  soltar();paso()
 }
 function paso(){
  const e=ctx.juego.leer()
  pendiente=disponible(e.sede,e.dia,e.mercado,e.hitos||ctx.hitos?.())
  if(pendiente&&!modelo)modelo=buzon(raiz)
  if(modelo)modelo.g.visible=!!pendiente
  if(!pendiente)return
  if(!anuncio&&!e.abierta&&!ctx.enModal&&!ctx.util&&!ctx.ctrl.moving){
   anuncio=true
   ctx.avisar('Llegó una carta de tu antigua oficina. Está en el atril junto al taller.')
  }
 }
 function foco(){
  if(!pendiente||!apuntando(ctx.ray.ray))return
  const ocupado=ctx.util||ctx.ctrl.moving
  const texto=ocupado?'Q · Deja libre la mano para leer el sobre':abierto?
   'Arrastra la carta · ← Invitar a elegir   → Aceptar dos   ↓ Mañana':
   'Tu antigua oficina · Desliza el sobre hacia arriba para leer'
  return {id:'correo-oficina',prioridad:109,fijar:true,texto,progreso,
   movimiento:ocupado?null:abierto?'libre':'arriba',
   usar:()=>ctx.avisar(abierto?mensaje.join(' '):texto),
   gesto(g){
    if(hecho||ocupado)return
    dx=Math.min(1,Math.max(-1,dx+g.dx/100))
    dy=Math.min(1,Math.max(-1,dy+g.dy/100))
    progreso=abierto?Math.max(Math.abs(dx),dy):Math.max(0,-dy)
    animar()
    if(progreso<1)return
    hecho=true
    if(!abierto){
     abierto=true;dx=dy=0;animar()
     ctx.sonido?.('hoja')
     return
    }
    const respuesta=dy>=1?'despues':dx>0?'encargo':'visita'
    const r=ctx.juego.accion('carta',{respuesta})
    ctx.sonido?.(r.ok?'hoja':'error')
    if(r.ok){abierto=false;paso()}
    ctx.avisar(r.mensaje)
   },soltar}
 }
 return {iniciar,paso,foco,get pendiente(){return pendiente}}
}
