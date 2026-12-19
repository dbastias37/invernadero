import {icono,pesos,html} from './dibujo.js'
const hora=h=>[Math.floor(h),Math.floor(h*60)%60].map(n=>String(n).padStart(2,'0')).join(':')
export function crearHUD({accion,camera,opciones,ctrl,objects,barrio,atender}){
 const {tecla,prefs}=opciones
 const panel=document.createElement('section');panel.id='tablero';panel.hidden=true
 panel.innerHTML='<div class="cinta estado"></div><div class="cinta saldo"></div><div class="mira"></div><aside class="dialogo" hidden></aside><div class="meta"></div><nav class="cinta atajos"></nav>'
 const aviso=document.createElement('div');aviso.id='aviso';aviso.setAttribute('role','status');aviso.hidden=true
 document.body.append(panel,aviso)
 let demora,ultimo='',fase=0
 const $=k=>panel.querySelector('.'+k)
 const pintar=(k,s)=>{
  const el=$(k)
  if(el.dataset.valor===s)return
  el.innerHTML=s;el.hidden=!s;el.dataset.valor=s
 }
 function avisar(s){
  clearTimeout(demora)
  aviso.textContent=s;aviso.hidden=!s
  if(s)demora=setTimeout(()=>aviso.hidden=true,3700)
 }
 const teclaEn=k=>'<kbd>'+tecla(k)+'</kbd>'
 const boton=(k,t,i='')=>`<button data-tecla="${k}">${i?icono(i):''}${teclaEn(k)} ${t}</button>`
 panel.onclick=e=>{
  const a=e.target.closest('button')
  if(a){a.blur();accion(a.dataset.tecla)}
 }
 function meta(e,guia){
  const p=ctrl.player
  if(ctrl.moving)return ctrl.turning?'':teclaEn('KeyE')+' Dejar '+teclaEn('KeyR')+' Girar <kbd>Esc</kbd> Cancelar'
  if(guia&&!e){
   if(fase===0&&p.x> -2.6)fase=1
   if(fase===1&&ctrl.actuators.calle.target)fase=2
   if(fase===2&&p.x>.55)fase=3
   if(fase===3&&p.x>4)fase=4
   if(fase===4&&ctrl.actuators.servicio?.target)fase=5
   if(p.x>8.65&&fase<6)fase=6
   if(fase===6&&ctrl.hover==='meson')fase=7
   return [`Camina hacia la puerta con ${teclaEn('KeyW')}. Arrastra para mirar.`,`Apunta al centro de la puerta y pulsa ${teclaEn('KeyE')}.`,
    'Cruza la puerta de la florería.','Ve por la derecha del mostrador hasta el muro de vidrio.',
    `Abre con ${teclaEn('KeyE')} la puerta del fondo, al lado derecho.`,'Entra en el invernadero.',
    'Busca las macetas del mesón negro a la izquierda.',`Toma una maceta con ${teclaEn('KeyE')}. Con F puedes practicar y con Esc volver al menú.`][fase]
  }
  if(e&&!e.restaurada)return boton('KeyO','Restaurar la florería','tienda')
  if(e&&atender())return boton('KeyC',(e.cliente.pedido?'Entregar a ':'Atender a ')+html(e.cliente.nombre),'libro')
  if(!prefs.ayudas)return ''
  const id=ctrl.hover,art=objects.get(id)
  if(Object.hasOwn(ctrl.actuators,id))return teclaEn('KeyE')+(ctrl.actuators[id].target?' Cerrar puerta':' Abrir puerta')
  if(art?.kind==='small')return (art.cultivo?html(art.cultivo.nombre)+' · ':'')+teclaEn('KeyE')+' Tomar'
  if(e&&!e.abierta)return boton('KeyO',e.pedidos.some(p=>p.fase==='listo'&&p.cliente)?'Abrir para recibir a tus clientes':'Abrir la tienda','tienda')
  if(e?.cliente)return barrio.listo?'Acércate a '+html(e.cliente.nombre)+' en el mostrador.':html(e.cliente.nombre)+' viene a la tienda.'
  if(art?.kind==='large'&&!art.fixed)return 'Mantén '+teclaEn('KeyE')+' para mover el mueble.'
  return !e&&p.x<0?'Arrastra para mirar. Camina con '+['W','A','S','D'].map(k=>tecla('Key'+k)).join(' ')+'.':''
 }
 function paso(e,reloj,guia=false){
  const h=reloj.hour
  const sub=e?html(e.nombre)+' · '+(!e.restaurada?'En obras':e.abierta?'Abierta':'Cerrada'):guia?'Tutorial':'Recorrido libre'
  pintar('estado',icono(h>6&&h<20?'sol':'luna')+'<div><span>'+(e?'Día '+e.dia+' &nbsp;·&nbsp; ':'')+hora(h)+'</span><small>'+sub+(reloj.preview!=null?' · Ensayo solar':'')+'</small></div>')
  pintar('saldo',e?icono('caja')+'<span>'+pesos(e.saldo)+'</span>':'')
  pintar('meta',meta(e,guia))
  const vecino=atender()&&!ctrl.moving&&barrio.posicion
  const punto=vecino&&vecino.clone().setY(1.47).project(camera)
  const frente=punto&&Math.abs(punto.x)<.9&&Math.abs(punto.y)<.98&&Math.abs(punto.z)<1
  pintar('dialogo',frente?'<b>'+html(e.cliente.nombre)+'</b>'+html(e.cliente.texto):'')
  if(frente){
   const el=$('dialogo')
   el.classList.toggle('izquierda',punto.x>.15)
   el.style.top=Math.max(24,Math.min(57,38-50*punto.y))+'%'
  }
  const firma=[e?.revision,JSON.stringify(prefs.teclas),prefs.hud].join()
  if(ultimo!==firma){
   ultimo=firma;panel.style.setProperty('--escala',prefs.hud/100)
   pintar('atajos',boton('KeyN','Vivero','tienda')+(e?boton('KeyL','Libro','libro')+boton('KeyJ','Pedidos'+(e.pedidos.length?' · '+e.pedidos.length:''),'pedidos')+boton('KeyG','Cultivos','hoja')+
     (e.restaurada?boton('KeyO',e.abierta?'Cerrar':'Abrir','tienda')+boton('KeyZ','Dormir','luna'):''):
     boton('KeyB','Banco botánico','hoja')+boton('KeyF','Mesón de práctica','mano'))+
     '<button data-tecla="Escape">'+icono('pausa')+'<kbd>Esc</kbd> Pausa</button>')
  }
 }
 return {paso,avisar,visible(b){panel.hidden=!b},reiniciar(){ultimo='';fase=0}}
}
