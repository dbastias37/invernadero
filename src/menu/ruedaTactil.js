// El panel captura el contacto, incluso si al cambiar de sección se reconstruyen los botones.
export function gestosRueda(panel,{girar,cambiar,cerrar}){
 panel.querySelector('.seccionRueda').onclick=()=>cambiar(1)
 panel.querySelector('.cerrarRueda').onclick=cerrar
 panel.querySelector('.anteriorRueda').onclick=()=>girar(-1)
 panel.querySelector('.siguienteRueda').onclick=()=>girar(1)
 const tactil=()=>!panel.hidden&&panel.classList.contains('tactil')
 const mantener=320
 let dedo,espera
 function restablecer(){
  clearTimeout(espera)
  dedo=null
  panel.classList.remove('bajando')
  panel.style.removeProperty('--bajar')
 }
 function mover(e){
  const dx=e.clientX-dedo.x,dy=e.clientY-dedo.y
  if(!dedo.eje){
   if(Math.hypot(dx,dy)<10)return
   clearTimeout(espera)
   // El render puede retrasar la entrega de los eventos. Clasificar por el
   // instante real del primer movimiento, nunca por el temporizador visual.
   const bajar=dy>Math.abs(dx)&&e.timeStamp-dedo.inicio>=mantener
   dedo.eje=bajar?'salir':Math.abs(dx)>Math.abs(dy)?'x':'y'
   panel.classList.toggle('bajando',bajar)
  }
  if(dedo.eje==='salir'){
   dedo.bajar=Math.max(0,dy)
   panel.style.setProperty('--bajar',Math.min(50,dedo.bajar)+'px')
   return
  }
  // Un primer paso corto y otros más espaciados permiten navegar sin saltos por el temblor del dedo.
  const horizontal=dedo.eje==='x',d=horizontal?dx:dy
  const paso=horizontal?65:104,umbral=dedo.avance?paso:32
  if(Math.abs(d)<umbral)return
  const pasos=Math.sign(d)*(1+Math.floor((Math.abs(d)-umbral)/paso))
  if(horizontal)girar(-pasos)
  else cambiar(-pasos)
  dedo.avance=true
  dedo.x=e.clientX;dedo.y=e.clientY
 }
 panel.addEventListener('pointerdown',e=>{
  if(!tactil())return
  e.preventDefault();e.stopPropagation()
  if(dedo||e.button!==0)return
  panel.setPointerCapture(e.pointerId)
  dedo={id:e.pointerId,inicio:e.timeStamp,x:e.clientX,y:e.clientY,boton:e.target.closest('button'),fondo:e.target===panel}
  espera=setTimeout(()=>panel.classList.add('bajando'),mantener)
 })
 panel.addEventListener('pointermove',e=>{
  if(e.pointerId!==dedo?.id)return
  e.preventDefault();e.stopPropagation()
  mover(e)
 })
 function terminar(e){
  if(e.pointerId!==dedo?.id)return
  e.preventDefault();e.stopPropagation()
  const accion=dedo
  if(e.type==='pointerup')mover(e)
  restablecer()
  if(e.type!=='pointerup')return
  if(accion.eje==='salir'&&accion.bajar>=32)cerrar()
  if(accion.eje||e.timeStamp-accion.inicio>=mantener)return
  if(accion.fondo)cerrar()
  else if(accion.boton?.isConnected)accion.boton.click()
 }
 for(const tipo of ['pointerup','pointercancel','lostpointercapture'])panel.addEventListener(tipo,terminar)
 // Un toque solo activa su botón al soltar. Suprimir el clic de compatibilidad del navegador.
 panel.addEventListener('touchstart',e=>{if(tactil())e.preventDefault()},{passive:false})
 panel.addEventListener('contextmenu',e=>{if(tactil())e.preventDefault()})
 return restablecer
}
