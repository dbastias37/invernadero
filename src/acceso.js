import {panelMovil,pantallaTactil} from './tactil/panel.js'
// Los dispositivos comparten con la partida las pulsaciones y los gestos.
// Ningún control alternativo ejecuta directamente una acción comercial.
const botones={0:'KeyE',1:'KeyQ',2:'KeyR',3:'KeyT',6:'ShiftLeft',8:'KeyM',9:'Escape',10:'ShiftLeft',12:'Digit2',13:'KeyH',14:'Digit1',15:'Digit3'}
const eje=x=>Math.sign(x)*Math.min(1,Math.max(0,(Math.abs(x)-.16)/.84))
export function leerMando(pad){
 const pulsado=i=>!!pad.buttons[i]?.pressed||pad.buttons[i]?.value>.45
 const teclas=new Set()
 for(const i in botones)if(pulsado(i))teclas.add(botones[i])
 const [x,y,u,v]=[0,1,2,3].map(i=>eje(pad.axes[i]||0))
 if(x<-.32)teclas.add('KeyA')
 if(x>.32)teclas.add('KeyD')
 if(y<-.32)teclas.add('KeyW')
 if(y>.32)teclas.add('KeyS')
 return {teclas,u,v,mano:pulsado(7),rueda:Number(pulsado(5))-Number(pulsado(4)),alternar:pulsado(11)}
}
export function crearAcceso(ctx){
 const {canvas,ctrl}=ctx
 const tactil=ctx.tactil??pantallaTactil()
 const movil=tactil?panelMovil():null,panel=movil?.g
 const contactos=new Map(),pulsadas=new Map(),flechas=new Set()
 let activo=false,suspendido=false,manos=null,indice=null,alternando=false,anterior=0,demora=0,esperar=false
 let restoX=0,restoY=0,directo=null
 const disponible=()=>activo&&!suspendido&&!ctx.enModal&&!ctx.rueda?.tactil&&!document.hidden&&(ctx.puedeElegir?.()??true)
 const teclaFisica=k=>ctx.prefs?.teclas?.[k]||k
 function enviar(k,abajo){
  const code=teclaFisica(k)
  window.dispatchEvent(new KeyboardEvent(abajo?'keydown':'keyup',{code,key:code.replace(/^(Digit|Key)/,''),bubbles:true,cancelable:true}))
 }
 function cambiar(fuente,teclas){
  const viejas=pulsadas.get(fuente)||new Set()
  const tambien=k=>[...pulsadas].some(([f,ks])=>f!==fuente&&ks.has(k))
  pulsadas.delete(fuente)
  for(const k of viejas)if(!teclas.has(k)&&!tambien(k))enviar(k,false)
  if(!teclas.size)return
  const nuevas=new Set()
  pulsadas.set(fuente,nuevas)
  for(const k of teclas){
   if(!disponible())break
   nuevas.add(k)
   if(!viejas.has(k)&&!tambien(k))enviar(k,true)
  }
 }
 function raton(tipo,dx=0,dy=0){
  canvas.dispatchEvent(new MouseEvent(tipo,{button:0,buttons:tipo==='mouseup'?0:1,bubbles:true,cancelable:true,
   clientX:innerWidth/2,clientY:innerHeight/2,movementX:dx,movementY:dy}))
 }
 function terminar(){
  if(manos===null)return
  manos=null;flechas.clear();restoX=restoY=0
  raton('mouseup')
 }
 function tomar(fuente){
  if(manos!==null||ctrl.ajustes.gestoFijo||!disponible())return
  manos=fuente
  raton('mousedown')
 }
 function mover(x,y){
  if(!disponible()||(!x&&!y))return
  if(manos!==null||ctrl.ajustes.gestoFijo||ctrl.ajustes.sellando){
   // MouseEvent redondea movementX/Y y puede perder un movimiento fino.
   restoX+=x;restoY+=y
   const dx=Math.trunc(restoX),dy=Math.trunc(restoY)
   restoX-=dx;restoY-=dy
   if(dx||dy)raton('mousemove',dx,dy)
  }else if(!ctrl.turning){
   const s=.00245*(ctrl.ajustes.sensibilidad||1)
   ctrl.player.yaw-=s*x
   ctrl.player.pitch=Math.min(1.53,Math.max(-1.53,ctrl.player.pitch-s*y))
   ctrl.look()
  }
 }
 function rueda(sentido){
  canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:sentido*96,cancelable:true,bubbles:true}))
 }
 function alternar(){
  if(manos==='fijo'){terminar();ctx.avisar('Mano libre');return}
  tomar('fijo')
  if(manos==='fijo')ctx.avisar('Mano fija · Mueve las flechas o el ratón. Espacio o Insert para soltar.')
 }
 function limpiar(){
  movil?.desplegar(false)
  if([...contactos.values()].some(c=>c.k==='KeyE'))ctrl.consumirE?.()
  if(contactos.has(manos))ctx.cancelarGesto?.()
  terminar()
  for(const f of [...pulsadas.keys()])cambiar(f,new Set())
  for(const {el} of contactos.values())el?.classList.remove('activo')
  contactos.clear();flechas.clear()
  if(panel)panel.querySelector('i').style.transform=''
  indice=null;alternando=false;anterior=demora=0;esperar=true
 }
 function actualizar(){
  const ok=disponible()
  if(panel&&panel.hidden===ok)panel.hidden=!ok
  if(!ok&&(movil?.abierto||contactos.size||pulsadas.size||manos!==null||indice!=null))limpiar()
  return ok
 }
 function mando(dt){
  let lista
  try{lista=navigator.getGamepads?.()}catch{return}
  const pad=lista?.[indice]||Array.from(lista||[]).find(p=>p&&p.connected!==false)
  if(!pad||pad.connected===false){
   if(indice!=null){
    if(manos==='mando')terminar()
    cambiar('mando',new Set());indice=null;anterior=0;alternando=false
   }
   return
  }
  indice=pad.index
  const {teclas,u,v,mano,rueda:r,alternar:boton}=leerMando(pad)
  if(esperar){
   if(teclas.size||mano||r||boton)return
   esperar=false
  }
  cambiar('mando',teclas)
  if(!disponible())return
  if(boton&&!alternando)alternar()
  alternando=boton
  if(mano&&!ctrl.ajustes.gestoFijo)tomar('mando')
  if(!mano&&manos==='mando')terminar()
  if(r&&(r!==anterior||(demora-=dt)<=0)){rueda(r);demora=r===anterior?.17:.42}
  anterior=r
  const distancia=(manos!==null||ctrl.ajustes.gestoFijo?485:955)*dt
  mover(u*distancia,v*distancia)
 }
 function paso(dt){
  if(!actualizar())return
  dt=Math.min(.09,dt)
  mando(dt)
  if(manos==='fijo'&&flechas.size){
   const eje=(a,b)=>Number(flechas.has('Arrow'+a))-Number(flechas.has('Arrow'+b))
   mover(eje('Right','Left')*402*dt,eje('Down','Up')*402*dt)
  }
  actualizar()
 }
 // La rotación suspende los atajos del turno. Escuchar aquí permite
 // arrastrar un mueble con flechas y confirmar el ángulo con E.
 function teclado(e){
  if(!disponible()||e.ctrlKey||e.altKey||e.metaKey)return
  const k=e.code
  if(k==='Insert'||(k==='Space'&&!ctrl.ajustes.teclas?.Space)){
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat)alternar()
  }else if(manos==='fijo'){
   if(k.startsWith('Arrow')){
    e.preventDefault();e.stopImmediatePropagation();flechas.add(k)
   }else if(['Escape',teclaFisica('KeyE'),'KeyQ'].includes(k))terminar()
  }
 }
 window.addEventListener('keydown',teclado,true)
 window.addEventListener('keyup',e=>flechas.delete(e.code),true)
 window.addEventListener('blur',limpiar)
 document.addEventListener('visibilitychange',actualizar)
 canvas.addEventListener('mousedown',e=>{if(e.isTrusted)terminar()},true)
 function andar(c,x,y){
  const b=c.el.getBoundingClientRect()
  const u=(x-b.left)/b.width*2-1,v=(y-b.top)/b.height*2-1
  const r=Math.hypot(u,v),k=b.width*.29/Math.max(1,r)
  c.el.querySelector('i').style.transform='translate('+u*k+'px,'+v*k+'px)'
  const t=new Set()
  if(u<-.27)t.add('KeyA')
  if(u>.27)t.add('KeyD')
  if(v<-.27)t.add('KeyW')
  if(v>.27)t.add('KeyS')
  if(r>.87)t.add('ShiftLeft')
  cambiar(c.id,t)
 }
 // Los botones breves se confirman al soltar. La palanca, la mano
 // y Tomar conservan su duración real, incluso con otro dedo en pantalla.
 function pulsar(k){
  cambiar('toque',new Set([k]))
  cambiar('toque',new Set())
 }
 function tocar(e){
  if(e.pointerType!=='touch'||!disponible())return
  const id=e.pointerId,x=e.clientX,y=e.clientY,el=e.target.closest('[data-accion]')
  const k=el?.dataset.accion||'mirar'
  if(!el&&e.target!==canvas)return
  e.preventDefault()
  if(movil.abierto&&!el?.closest('.acciones')&&k!=='cerrar'){movil.desplegar(false);return}
  const otros=[...contactos.values()]
  // Dos dedos para caminar y mirar o trabajar. Un segundo dedo sobre
  // la escena invalida el toque, para no sembrar al soltar un gesto.
  for(const otro of otros)otro.multiple=true
  if(otros.some(c=>c.k===k))return
  const c={id,el,k,x,y,x0:x,y0:y,inicio:e.timeStamp,multiple:!!otros.length,arrastro:false}
  contactos.set(id,c)
  el?.classList.add('activo')
  e.currentTarget.setPointerCapture?.(id)
  if(k==='andar')andar(c,x,y)
  else if(k==='arrastre'&&(directo||ctx.util==='huerto-sobre'||ctx.util==='discos-turba')){
   c.breve=true;c.objetivo=directo
  }else if(k==='arrastre'||k==='mirar'&&ctrl.turning)tomar(id)
  else if(k==='KeyE')cambiar(id,new Set([k]))
  actualizar()
 }
 function deslizar(e){
  const c=contactos.get(e.pointerId)
  if(!c||!disponible())return
  e.preventDefault()
  const x=e.clientX,y=e.clientY
  const avanza=Math.hypot(x-c.x0,y-c.y0)>7
  if(c.k==='andar')andar(c,x,y)
  else if(c.k==='mirar'||manos===c.id){
   if(!c.arrastro&&!avanza)return
   if(c.k!=='mirar'||manos===null||manos===c.id)mover((x-c.x)*2.3,(y-c.y)*2.3)
  }
  if(avanza)c.arrastro=true
  c.x=x;c.y=y
 }
 function indicar(x,y){
  if(ctx.prefs?.quieto||panel.hidden)return
  const el=document.createElement('i')
  el.className='pulso';el.style.left=x+'px';el.style.top=y+'px';panel.append(el)
  el.animate([{opacity:1,scale:.7},{opacity:0,scale:1.45}],{duration:260}).onfinish=()=>el.remove()
 }
 function abrirUtiles(){
  if(manos!==null)return
  if(!ctx.rueda?.abrirTactil())ctx.avisar('Termina la acción actual para abrir los útiles.')
 }
 function levantar(e){
  const c=contactos.get(e.pointerId)
  if(!c)return
  contactos.delete(c.id)
  const dx=e.clientX-c.x0,dy=e.clientY-c.y0
  const arriba=dy<-22&&-dy>Math.abs(dx)
  const valido=e.type==='pointerup'&&disponible()
  const toque=valido&&!c.arrastro&&Math.hypot(dx,dy)<=9
  c.el?.classList.remove('activo')
  if(c.k==='andar')c.el.querySelector('i').style.transform=''
  if(manos===c.id){
   if(!valido)ctx.cancelarGesto?.()
   terminar()
  }
  if(!valido&&c.k==='KeyE')ctrl.consumirE?.()
  cambiar(c.id,new Set())
  if(!valido||!disponible())return
  if(c.breve){
   if(toque)ctx.aplicarEnMira(c.objetivo)
  }else if(c.k==='mirar'){
   if(toque&&!c.multiple&&e.timeStamp-c.inicio<460&&ctx.tocarEscena?.(c.x0,c.y0))indicar(c.x0,c.y0)
  }else if(c.k==='utiles'){
   if(toque||arriba)abrirUtiles()
  }else if(c.k==='opciones'){
   if(toque||arriba)movil.desplegar(true)
  }else if(c.k==='cerrar')movil.desplegar(false)
  else if(toque&&!['andar','KeyE','arrastre'].includes(c.k)){
   movil.desplegar(false)
   if(c.k==='menos'||c.k==='mas')ctx.ajustarTactil?.(c.k==='menos'?1:-1)
   else if(c.k==='guia'){limpiar();ctx.abrirGuia?.()}
   else pulsar(c.k)
  }
  actualizar()
 }
 if(tactil){
  ctx.pulsarTactil=k=>{if(disponible()&&!movil.abierto)pulsar(k)}
  window.addEventListener('resize',limpiar)
  for(const superficie of [panel,canvas]){
   superficie.addEventListener('pointerdown',tocar)
   superficie.addEventListener('pointermove',deslizar)
   for(const tipo of ['pointerup','pointercancel','lostpointercapture'])superficie.addEventListener(tipo,levantar)
   superficie.addEventListener('touchstart',e=>{
    if(activo&&!ctx.enModal&&e.cancelable)e.preventDefault()
   },{passive:false})
   superficie.addEventListener('contextmenu',e=>e.preventDefault())
  }
 }
 return {iniciar(){
   activo=true;suspendido=false;esperar=false;directo=null
   if(movil){document.body.classList.add('modoTactil');movil.actualizar({},ctx)}
   actualizar()
  },
  salir(){activo=false;limpiar();actualizar();if(movil)document.body.classList.remove('modoTactil')},
  contextual(pista){directo=pista.directo;movil?.actualizar(pista,ctx)},
  pausa(b){suspendido=!!b;if(b)limpiar();actualizar()},paso}
}
