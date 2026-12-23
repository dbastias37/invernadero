import {muestras,tramos,trazar,avance} from './fisura.js'
import {sellar} from './motor.js'

// Durante el trabajo se fija la vista del peldaño. Las coordenadas están
// en píxeles CSS, independientes de la resolución de render y de la GPU.
export function crearSellado(ctx,pistola){
 const {ctrl,canvas,camera,lluvia}=ctx
 const puntos=muestras.map(p=>p.clone())
 const boquilla={x:0,y:0,radio:0,cerca:false,aprieta:false}
 let techo=null,contacto=null,cambio=false,ancho,alto
 function soltar(){
  boquilla.aprieta=false;contacto=null
  if(cambio){cambio=false;ctx.guardar()}
 }
 function salir(){
  if(!techo)return
  soltar();techo=null
  ctrl.ajustes.sellando=false
  canvas.style.cursor=''
  pistola.apuntar()
 }
 function actualizar(t){
  if(!t||t.sello||!ctx.puedeElegir()||ctx.enModal){salir();return}
  if(!techo||ancho!==canvas.clientWidth||alto!==canvas.clientHeight){
   soltar()
   ancho=canvas.clientWidth;alto=canvas.clientHeight
   boquilla.x=ancho/2;boquilla.y=alto/2
   boquilla.radio=Math.min(24,Math.max(7,alto*.019))
   ctrl.ajustes.sellando=true;canvas.style.cursor='none'
  }
  techo=t
  lluvia.junta.updateWorldMatrix(true,false)
  for(let i=0;i<puntos.length;i++){
   const q=puntos[i].copy(muestras[i]).applyMatrix4(lluvia.junta.matrixWorld).project(camera)
   q.x=(q.x+1)*ancho/2;q.y=(1-q.y)*alto/2
  }
  boquilla.cerca=puntos.some(q=>Math.hypot(q.x-boquilla.x,q.y-boquilla.y)<=boquilla.radio)
  const fin=puntos[tramos],inicio=puntos[0]
  pistola.apuntar(boquilla,ancho,alto,Math.abs(fin.y-inicio.y)>Math.abs(fin.x-inicio.x))
 }
 function mover(e,inicio=false){
  if(!techo||!ctx.puedeElegir()||ctx.util!=='silicona')return
  const b=boquilla
  // Con el puntero capturado y con el mando se reciben desplazamientos.
  // Al arrastrar directamente en el lienzo se usa la posición del contacto.
  const relativo=document.pointerLockElement===canvas||!e.isTrusted
  const x=relativo?b.x+(e.movementX||0):e.clientX
  const y=relativo?b.y+(e.movementY||0):e.clientY
  const hasta={x:Math.max(0,Math.min(ancho,x)),y:Math.max(0,Math.min(alto,y))}
  if(!inicio&&b.aprieta&&trazar(techo,puntos,b,hasta,b.radio)){
   cambio=true
   if(avance(techo)===tramos){
    sellar(techo);salir();ctx.sonido('hoja')
    ctx.avisar('Grieta sellada · Protegida durante las próximas 6 lluvias')
   }
  }
  Object.assign(b,hasta)
 }
 function iniciar(e){
  if(!techo||!ctx.puedeElegir()||ctx.util!=='silicona'||e.button!==0)return
  e.preventDefault();e.stopImmediatePropagation()
  mover(e,true);boquilla.aprieta=true
 }
 canvas.addEventListener('mousedown',iniciar,true)
 window.addEventListener('mousemove',e=>{
  if(!techo||contacto!==null)return
  mover(e)
 },true)
 window.addEventListener('mouseup',e=>{if(techo&&e.button===0&&contacto===null)soltar()},true)
 // Usar el dedo directamente sobre el vidrio sin mover la cámara ni
 // iniciar al mismo tiempo la interacción de inspección del vivero.
 canvas.addEventListener('pointerdown',e=>{
  if(!techo||e.pointerType!=='touch'||contacto!==null||!ctx.puedeElegir())return
  iniciar(e);contacto=e.pointerId;canvas.setPointerCapture(e.pointerId)
 },true)
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerId!==contacto)return
  e.preventDefault();e.stopImmediatePropagation();mover(e)
 },true)
 for(const tipo of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(tipo,e=>{
  if(e.pointerId===contacto)soltar()
 },true)
 window.addEventListener('blur',soltar)
 return {actualizar,salir,get activo(){return !!techo},get boquilla(){return boquilla}}
}
