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
const tactilCSS=`
#mandosHoja{pointer-events:none;position:fixed;inset:0;z-index:24;color:#fff9dd;--d:clamp(36px,min(7.6vh,9vw),55px);font:600 calc(var(--d)*.4) Arial,JardinHoja,sans-serif;user-select:none;-webkit-user-select:none}
#mandosHoja[hidden]{display:none}
#mandosHoja button,#mandosHoja .palanca{pointer-events:auto;touch-action:none;padding:0;color:inherit;font:inherit;border:1.5px solid #ffe1a7ac;background:#153c33ac;border-radius:50%;width:var(--d);height:var(--d);box-shadow:0 2px 6px #112f2455;-webkit-tap-highlight-color:transparent}
#mandosHoja button.activo,#mandosHoja .palanca.activo i{background:#f3ce87;color:#173c2f}
#mandosHoja .palanca{position:absolute;left:max(3vw,env(safe-area-inset-left));bottom:24%;width:calc(var(--d)*2.9);height:calc(var(--d)*2.9);background:#153c3359}
#mandosHoja .palanca i{position:absolute;inset:32%;background:#fff2cfa8;border:1px solid #fff2cf;border-radius:50%}
#mandosHoja nav{position:absolute;display:flex;gap:5px}
#mandosHoja .mano{right:max(2vw,env(safe-area-inset-right));bottom:24%;flex-direction:column;align-items:end}
#mandosHoja .mano div{display:flex;gap:5px}
#mandosHoja .mano [data-accion="arrastre"]{background:#985b30d9;border-radius:2em;width:calc(2 * var(--d) + 5px);font-size:.9em}
#mandosHoja .mano [data-accion="arrastre"].activo{background:#e7c892}
#mandosHoja .atajos{left:max(2vw,env(safe-area-inset-left));bottom:calc(24% + 3 * var(--d) + 6px)}
#mandosHoja .info{right:max(2vw,env(safe-area-inset-right));bottom:calc(24% + 3 * var(--d) + 17px)}
@media(max-height:510px){#mandosHoja{--d:34px}#mandosHoja .atajos,#mandosHoja .info{bottom:calc(24% + 3 * var(--d) + 16px)}}
`
function interfaz(){
 const g=document.createElement('div')
 g.id='mandosHoja';g.hidden=true
 const boton=(accion,signo,titulo)=>'<button type="button" tabindex="-1" data-accion="'+accion+'" aria-label="'+titulo+'">'+signo+'</button>'
 g.innerHTML='<style>'+tactilCSS+'</style>'+
  '<div class="palanca" data-accion="andar" aria-label="Caminar. Empuja hasta el borde para correr"><i></i></div>'+
  '<nav class="atajos">'+[1,2,3].map(i=>boton('Digit'+i,i,'Respuesta '+i)).join('')+'</nav>'+
  '<nav class="mano"><div>'+boton('retroceder','-','Rueda atrás')+boton('avanzar','+','Rueda adelante')+'</div>'+
  '<div>'+boton('KeyQ','Q','Devolver')+boton('KeyR','R','Girar')+boton('KeyE','E','Tomar o confirmar')+'</div>'+
  '<div>'+boton('KeyT','T','Precio o tomar una unidad')+boton('arrastre','Mano','Arrastra para trabajar o girar')+'</div></nav>'+
  '<nav class="info">'+boton('KeyM','M','Mensaje de Cata')+boton('KeyH','H','Guía')+boton('Escape','II','Volver o pausar')+'</nav>'
 document.body.append(g)
 return g
}
export function crearAcceso(ctx){
 const {canvas,ctrl}=ctx
 const tactil=!!navigator.maxTouchPoints||matchMedia('(any-pointer: coarse)').matches
 const panel=tactil?interfaz():null
 const contactos=new Map(),pulsadas=new Map(),flechas=new Set()
 let activo=false,suspendido=false,manos=null,indice=null,alternando=false,anterior=0,demora=0,esperar=false
 let restoX=0,restoY=0
 const disponible=()=>activo&&!suspendido&&!ctx.enModal&&!document.hidden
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
  terminar()
  for(const f of [...pulsadas.keys()])cambiar(f,new Set())
  for(const {el} of contactos.values())el?.classList.remove('activo')
  contactos.clear();flechas.clear()
  if(panel)panel.querySelector('i').style.transform=''
  indice=null;alternando=false;anterior=demora=0;esperar=true
 }
 function actualizar(){
  const ok=disponible()
  if(panel)panel.hidden=!ok
  if(!ok&&(contactos.size||pulsadas.size||manos!==null||indice!=null))limpiar()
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
  const r=Math.hypot(u,v),k=30/Math.max(1,r)
  c.el.querySelector('i').style.transform='translate('+u*k+'px,'+v*k+'px)'
  const t=new Set()
  if(u<-.27)t.add('KeyA')
  if(u>.27)t.add('KeyD')
  if(v<-.27)t.add('KeyW')
  if(v>.27)t.add('KeyS')
  if(r>.87)t.add('ShiftLeft')
  cambiar(c.id,t)
 }
 function tocar(e){
  if(e.pointerType!=='touch'||!disponible())return
  const id=e.pointerId,x=e.clientX,y=e.clientY,el=e.target.closest('[data-accion]')
  const k=el?.dataset.accion||'mirar'
  if(!el&&e.target!==canvas)return
  e.preventDefault()
  const c={id,el,k,x,y,distancia:0}
  contactos.set(id,c)
  el?.classList.add('activo')
  e.currentTarget.setPointerCapture?.(id)
  if(k==='andar')andar(c,x,y)
  else if(k==='arrastre'||k==='mirar'&&ctrl.turning)tomar(id)
  else if(k==='avanzar'||k==='retroceder')rueda(k==='avanzar'?1:-1)
  else if(k!=='mirar')cambiar(id,new Set([k]))
  actualizar()
 }
 function deslizar(e){
  const c=contactos.get(e.pointerId)
  if(!c||!disponible())return
  e.preventDefault()
  const x=e.clientX,y=e.clientY
  c.distancia+=Math.hypot(x-c.x,y-c.y)
  if(c.k==='andar')andar(c,x,y)
  else if(c.k==='mirar'||manos===c.id)mover((x-c.x)*2.3,(y-c.y)*2.3)
  c.x=x;c.y=y
 }
 function levantar(e){
  const c=contactos.get(e.pointerId)
  if(!c)return
  contactos.delete(c.id)
  if(c.k==='mirar'&&c.distancia<=5&&e.type==='pointerup'&&!contactos.size&&disponible())ctx.tocarPlanta?.(c.x,c.y)
  if(manos===c.id)terminar()
  if(c.k==='andar')c.el.querySelector('i').style.transform=''
  c.el?.classList.remove('activo')
  cambiar(c.id,new Set())
 }
 if(tactil)for(const superficie of [panel,canvas]){
  superficie.addEventListener('pointerdown',tocar)
  superficie.addEventListener('pointermove',deslizar)
  for(const tipo of ['pointerup','pointercancel','lostpointercapture'])superficie.addEventListener(tipo,levantar)
 }
 return {iniciar(){activo=true;suspendido=false;esperar=false;actualizar()},salir(){activo=false;limpiar();actualizar()},
  pausa(b){suspendido=!!b;if(b)limpiar();actualizar()},paso}
}
