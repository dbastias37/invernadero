// La captura pertenece al lienzo durante toda la partida. En las interfaces
// sólo usamos los deltas del ratón. clientX/Y físicos siguen anclados al
// punto donde el navegador concedió la captura.
const limitar=(v,max)=>Math.max(0,Math.min(max-1,v))
const controles='button,input,select,textarea,a[href],[tabindex],[data-elige]'
const emitir=(el,tipo)=>el.dispatchEvent(new Event(tipo,{bubbles:true}))

function desplazar(el,e){
 for(let n=el;n;n=n.parentElement){
  if(n.scrollHeight<=n.clientHeight||!/(auto|scroll)/.test(getComputedStyle(n).overflowY))continue
  const antes=n.scrollTop
  n.scrollTop+=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?n.clientHeight:1)
  if(antes!==n.scrollTop)return
 }
}

function ajustar(barra,x){
 const r=barra.getBoundingClientRect(),min=Number(barra.min||0),max=Number(barra.max||100)
 const previo=barra.value
 barra.value=min+(max-min)*Math.max(0,Math.min(1,(x-r.left-7)/Math.max(1,r.width-14)))
 if(barra.value!==previo)emitir(barra,'input')
}

// Un desplegable nativo vive fuera del documento y no recibe el cursor
// interno. Conservamos el select real para el formulario y el teclado.
function desplegar(campo,cerrar){
 const doc=campo.ownerDocument,lista=doc.createElement('div'),r=campo.getBoundingClientRect()
 lista.popover='manual'
 lista.style.cssText='position:fixed;inset:auto;margin:0;padding:4px;overflow:auto;max-height:40vh;max-width:92vw;border:1px solid #aa9566;border-radius:6px;background:#fff8e5;color:#163c31;box-shadow:0 4px 16px #102b2566;z-index:2147483646'
 lista.style.minWidth=r.width+'px'
 for(const o of campo.options){
  const fila=doc.createElement('button')
  fila.type='button';fila.disabled=o.disabled;fila.textContent=o.text
  fila.style.cssText='display:block;width:100%;text-align:left;padding:6px 10px;border:0;font:15px var(--iv-texto, sans-serif);background:'+(o.selected?'#f6d598':'transparent')+';color:inherit'
  fila.onclick=ev=>{
   ev.stopPropagation();cerrar()
   if(!o.selected){campo.selectedIndex=o.index;emitir(campo,'input');emitir(campo,'change')}
  }
  lista.append(fila)
 }
 const padre=campo.closest('dialog')||doc.body
 padre.append(lista);lista.showPopover?.()
 lista.style.left=Math.max(0,Math.min(r.left,doc.documentElement.clientWidth-lista.offsetWidth))+'px'
 lista.style.top=Math.max(0,Math.min(r.bottom,doc.documentElement.clientHeight-lista.offsetHeight))+'px'
 lista.scrollTop=(lista.children[campo.selectedIndex]?.offsetTop||0)-lista.clientHeight/2
 return {lista,campo}
}

export function crearPuntero(canvas,interfaz,enPartida){
 const cursor=document.createElement('div')
 cursor.id='cursorJuego';cursor.popover='manual';cursor.setAttribute('aria-hidden','true')
 cursor.style.cssText='position:fixed;inset:0 auto auto 0;margin:0;padding:0;border:0;background:none;width:22px;height:27px;pointer-events:none;z-index:2147483647;overflow:visible;line-height:0;will-change:transform;filter:drop-shadow(0 1px 2px #12251e99)'
 // El vértice (2,2) de la flecha original coincide con el punto activo.
 cursor.innerHTML='<svg style="display:block;overflow:visible" width="22" height="27" viewBox="2 2 22 27"><path d="M2 2L20 15L12 16L16 24L12 26L8 18L2 24Z" fill="#fff5d9" stroke="#163e34" stroke-width="2" stroke-linejoin="round"/></svg>'
 const estilo=document.createElement('style')
 estilo.textContent='[data-puntero-juego]{outline:2px solid #dca64c!important;outline-offset:-2px}'
 document.head.append(estilo)
 let x=0,y=0,modo='',encima,pulsado,menu,pendiente=false,raton=false
 let movimiento=null,revisar=false
 const bloqueado=()=>document.pointerLockElement===canvas
 function solicitar(){
  if(!raton||pendiente||document.pointerLockElement||!canvas.requestPointerLock||!document.hasFocus())return
  pendiente=true
  try{canvas.requestPointerLock()?.catch(()=>{pendiente=false})}
  catch{pendiente=false} // Sin permiso sigue disponible la mirada por arrastre.
 }
 function cerrarLista(){menu?.lista.remove();menu=null}
 function resaltar(el,e={}){
  const nuevo=el?.closest('button:enabled,input:enabled,select:enabled,textarea:enabled,[data-elige],a[href]')
  if(nuevo===encima)return
  if(encima){
   encima.removeAttribute('data-puntero-juego')
   if(encima.isConnected)despachar(encima,'pointerout',e)
  }
  encima=nuevo
  if(encima){
   encima.setAttribute('data-puntero-juego','')
   despachar(encima,'pointerover',e)
  }
 }
 function situar(){
  cursor.style.transform='translate3d('+x+'px,'+y+'px,0)'
 }
 function mostrar(){
  // La capa superior también queda por encima de los dialog y sus fondos.
  if(!cursor.isConnected)document.body.append(cursor)
  if(cursor.hidePopover&&cursor.matches(':popover-open'))cursor.hidePopover()
  cursor.showPopover?.()
 }
 function cancelar(){
  movimiento=null;revisar=false
  if(pulsado){
   const {el,id}=pulsado
   pulsado=null
   el.dispatchEvent(new PointerEvent('pointercancel',{pointerId:id,bubbles:true}))
   el.dispatchEvent(new PointerEvent('lostpointercapture',{pointerId:id,bubbles:true}))
  }
  cerrarLista();resaltar(null)
 }
 function sincronizar(){
  const actual=bloqueado()?interfaz():''
  if(actual===modo)return modo
  cancelar();modo=actual
  if(modo&&modo!=='transicion'){
   if(!cursor.isConnected){
    x=Math.floor(innerWidth/2);y=Math.floor(innerHeight/2)
   }
   situar();mostrar();revisar=true
  }else cursor.remove()
  return modo
 }
 function destino(){
  let el=document.elementFromPoint(x,y)||canvas,cx=x,cy=y
  if(el.tagName==='IFRAME'&&el.contentDocument){
   const r=el.getBoundingClientRect()
   cx-=r.left+el.clientLeft;cy-=r.top+el.clientTop
   el=el.contentDocument.elementFromPoint(cx,cy)||el
  }
  return {el,cx,cy}
 }
 function despachar(el,tipo,e){
  // x e y ya son locales al juego, aunque la portada lo aloje en un iframe.
  // Sólo se descuenta el marco de un documento hijo, como el banco de práctica.
  const marco=el.ownerDocument===document?null:el.ownerDocument.defaultView?.frameElement
  const r=marco?.getBoundingClientRect()
  const Evento=tipo==='wheel'?WheelEvent:tipo.startsWith('mouse')?MouseEvent:PointerEvent
  return el.dispatchEvent(new Evento(tipo,{
   bubbles:true,cancelable:true,view:el.ownerDocument.defaultView,
   clientX:marco?x-r.left-marco.clientLeft:x,clientY:marco?y-r.top-marco.clientTop:y,
   movementX:e.movementX,movementY:e.movementY,buttons:e.buttons,button:e.button,
   pointerId:e.pointerId,pointerType:'mouse',isPrimary:true,detail:tipo==='click'?1:e.detail,
   shiftKey:e.shiftKey,ctrlKey:e.ctrlKey,altKey:e.altKey,metaKey:e.metaKey,
   deltaX:e.deltaX,deltaY:e.deltaY,deltaMode:e.deltaMode
  }))
 }
 // Agrupar sólo los movimientos libres. Se conserva cada delta y se
 // resuelve la posición final una vez antes del dibujo, incluso en pausa.
 // El arrastre y los botones se procesan en orden, sin esperar otro cuadro.
 function mover(e,el){
  const objetivo=pulsado?.el||el
  resaltar(el,e)
  if(pulsado?.barra)ajustar(objetivo,x-pulsado.origen)
  despachar(objetivo,'pointermove',e)
  if(modo==='rueda'&&e.buttons)despachar(canvas,'mousemove',e)
  situar()
 }
 function cuadro(){
  if(!sincronizar()||modo==='transicion')return
  if(!movimiento&&!revisar&&(!encima||encima.isConnected))return
  const e=movimiento
  movimiento=null;revisar=false
  const {el}=destino()
  if(e)mover(e,el)
  else if(modo==='pc'&&!pulsado)mover({pointerId:1,buttons:0},el)
  else resaltar(el)
 }
 function revisarPosicion(){if(modo)revisar=true}
 const frenar=e=>{e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()}
 function procesar(e){
  if(!e.isTrusted||e.pointerType&&e.pointerType!=='mouse'||e.sourceCapabilities?.firesTouchEvents)return
  if(e.type==='pointerdown')raton=true
  if(!bloqueado()){
   if(e.type==='click'&&e.detail&&enPartida())solicitar()
   return
  }
  if(!sincronizar())return
  if(e.type==='click'&&!e.detail)return // activación por teclado
  frenar(e)
  // Ignorar la segunda serie de eventos de compatibilidad del mismo gesto.
  if(modo==='transicion'||e.type.startsWith('mouse')||e.type==='click'||e.type==='auxclick')return
  if(e.type==='pointermove'){
   if(!e.movementX&&!e.movementY)return
   x=limitar(x+e.movementX,innerWidth);y=limitar(y+e.movementY,innerHeight)
   if(!pulsado&&!e.buttons){movimiento=e;return}
  }
  const {el,cx}=destino()
  if(movimiento){
   mover(movimiento,el)
   movimiento=null
  }
  if(e.type==='pointermove'){mover(e,el);return}
  resaltar(el,e)
  if(menu&&!menu.campo.isConnected)cerrarLista()
  if(e.type==='wheel'){
   if(despachar(el,'wheel',e)&&!e.ctrlKey&&!e.metaKey)desplazar(el,e)
   revisar=true
   return
  }
  if(e.type==='contextmenu'){despachar(el,e.type,e);return}
  revisar=true
  if(e.type==='pointerdown'){
   if(menu&&!menu.lista.contains(el)){cerrarLista();return}
   const barra=el.matches('input[type=range]:enabled')
   pulsado={el,id:e.pointerId,barra,valor:el.value,origen:x-cx}
   if(despachar(el,e.type,e)&&!e.button){
    el.closest(controles)?.focus?.({preventScroll:true})
    if(barra)ajustar(el,cx)
   }
   if(modo==='rueda'&&e.button!==2)despachar(el,'mousedown',e)
   sincronizar()
  }else if(e.type==='pointerup'){
   const inicio=pulsado
   pulsado=null
   if(modo==='rueda')despachar(el,'mouseup',e)
   if(!inicio)return
   const objetivo=inicio.el
   despachar(objetivo,e.type,e)
   despachar(objetivo,'lostpointercapture',e)
   if(inicio.barra&&objetivo.value!==inicio.valor)emitir(objetivo,'change')
   if(!e.button&&objetivo.isConnected&&sincronizar()&&
    (el===objetivo||el.closest(controles)&&el.closest(controles)===objetivo.closest(controles))){
    if(objetivo.matches('select:enabled')){menu=desplegar(objetivo,cerrarLista);mostrar()}
    else if(!objetivo.closest(':disabled'))despachar(objetivo,'click',e)
   }
   sincronizar()
  }
 }
 for(const tipo of ['pointerdown','pointermove','pointerup','wheel','contextmenu','click','auxclick','mousedown','mousemove','mouseup']){
  window.addEventListener(tipo,procesar,{capture:true,passive:false})
 }
 window.addEventListener('keydown',e=>{
  if(menu){cerrarLista();if(e.code==='Escape')frenar(e)}
  // Tras salir con Esc o cambiar de ventana, usar el siguiente gesto de
  // juego. Nunca pedir la captura por temporizador ni al recuperar el foco.
  if(e.isTrusted&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&
   ['KeyW','KeyA','KeyS','KeyD','KeyE','KeyP','Enter'].includes(e.code)&&
   !e.target.closest?.('input,textarea,select,[contenteditable]')&&enPartida())solicitar()
 },true)
 window.addEventListener('blur',cancelar)
 window.addEventListener('resize',()=>{
  cerrarLista()
  if(!modo)return
  x=limitar(x,innerWidth);y=limitar(y,innerHeight);situar();revisar=true
 })
 window.addEventListener('scroll',revisarPosicion,true)
 window.addEventListener('animationend',revisarPosicion,true)
 document.addEventListener('pointerlockchange',()=>{pendiente=false;sincronizar()})
 document.addEventListener('pointerlockerror',()=>{pendiente=false})
 document.addEventListener('toggle',e=>{if(modo&&e.target.matches('dialog[open]'))mostrar()},true)
 return {solicitar,cuadro,salir(){if(bloqueado())document.exitPointerLock()}}
}
