import {instalarVivero} from './vivero/notebook.js'
import atlas from './estudio/estampas.json' with {type:'json'}
import {instalarBanco} from './banco.js'
import {instalarMeson} from './meson.js'
import {T} from './art.js'
import {makeBuilding} from './building.js'
import {street} from './street.js'
import {objects as assemble} from './objects.js'
import {lighting} from './light.js'
import {clocks} from './time.js'
import {controls} from './interact.js'
import {dt,makePlayer,leafRect} from './physics.js'
import {createFrameLimiter} from './qx/reloj.js'
import {crearFachada} from './fachada/index.js'
import {crearVitrina} from './vitrina/index.js'
import {crearBarrio} from './barrio/index.js'
import {crearCampana} from './campana/index.js'
import {crearLibro} from './libro/index.js'
import {crearMusica} from './musica.js'
import {opciones} from './menu/opciones.js'
import {crearMenu} from './menu/index.js'
import {crearHUD} from './menu/hud.js'

const canvas=document.querySelector('canvas'),carga=document.querySelector('#germinando')
const frases=['Regando los almácigos…','Sacudiendo el polvo de las repisas…','Abriendo las cortinas…','Preparando los pedidos…','Acomodando las macetas…','Afilando las tijeras…']
const esperar=ms=>new Promise(r=>setTimeout(r,ms))
const siguiente=()=>new Promise(r=>requestAnimationFrame(r))
const inicial={nombre:'',fuente:'romance',abierta:false,restaurada:false}
const ensayo={nombre:'Segunda Hoja',fuente:'jardin',abierta:false,restaurada:true}
function start(){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.025,115),exterior=new T.PerspectiveCamera(41,1,.04,115)
 const config=opciones(),{prefs}=config, musica=crearMusica(),sonido=musica.efecto
 const juego=crearCampana()
 let estado=juego.leer(),modo='inicio',pausa=false,ocupado=false,guia=false,indice=0,anterior=0,acc=0,tiempo=0
 const resize=()=>{
  const escala=Math.min(devicePixelRatio,1.5)*prefs.calidad/100
  if(renderer.getPixelRatio()!==escala)renderer.setPixelRatio(escala)
  if(canvas.width!==Math.floor(innerWidth*escala)||canvas.height!==Math.floor(innerHeight*escala))renderer.setSize(innerWidth,innerHeight)
  for(const cam of [camera,exterior]){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
 }
 resize();window.addEventListener('resize',resize)
 const building=makeBuilding(scene),objects=assemble(scene)
 street(scene,building.lamps)
 const fachada=crearFachada(scene,building),vitrina=crearVitrina(scene,objects)
 const light=lighting(scene,renderer,building.lamps),clock=clocks()
 scene.updateMatrixWorld(true)
 const ctrl=controls(canvas,scene,camera,building,objects,clock)
 const barrio=crearBarrio(scene,building,objects,ctrl)
 const pasoLibre=()=>modo==='libre'
 const atender=()=>modo==='campana'&&!!estado?.abierta&&estado.cliente?.id===barrio.clienteId&&barrio.cerca(ctrl.player)
 const hud=crearHUD({accion,camera,opciones:config,ctrl,objects,barrio,atender}),{avisar}=hud
 function actualizar(){
  config.guardar()
  ctrl.ajustes.sensibilidad=prefs.sensibilidad/100;ctrl.ajustes.teclas=config.mapa()
  document.body.classList.toggle('quieto',prefs.quieto)
  musica.ajustar({musica:prefs.silencio?0:prefs.musica/100,efectos:prefs.efectos/100,ambiente:prefs.ambiente/100})
  resize()
 }
 actualizar()
 const verFachada=e=>fachada.actualizar(e??inicial)
 const menu=crearMenu({juego,sonido,opciones:config,actualizar,verFachada,ir,avisar})
 const libro=crearLibro({juego,renderer,atender,avisar,sonido:()=>sonido('hoja'),
  cerrar:()=>{if(!ocupado)retomar()},avanzar:dormir,abrirTienda:()=>operar('abrir')})
 // Esta fase precede a los atajos del mesón y del banco. En una búsqueda
 // escrita las letras pertenecen solo al libro, incluso F y B.
 window.addEventListener('keydown',teclado,true)
 const meson=instalarMeson(renderer,ctrl,objects),banco=instalarBanco(ctrl,meson,canvas)
 globalThis.segundaHojaGrabados=atlas
 const vivero=instalarVivero({ctrl,objects,meson,banco,canvas,clock,scene,renderer,juego,sonido})
 const practica=document.querySelector('#practica')
 const despertar=e=>{
  musica.iniciar()
  if(!e.target.closest?.('[data-id=musica]'))menu.activar()
 }
 window.addEventListener('pointerdown',despertar,true)

 function suspender(){
  ctrl.suspender(true)
  if(document.pointerLockElement)document.exitPointerLock()
  hud.visible(false)
  acc=0
 }
 function retomar(){
  pausa=false;menu.ocultar();ctrl.suspender(false)
  practica.hidden=false;canvas.focus()
  musica.modo('juego');anterior=performance.now()
 }
 function pausar(){
  suspender();avisar('');pausa=true;musica.modo('pausa')
  menu.abrir('pausa',!pasoLibre())
 }
 function mostrarPortada(){
  guardarPosicion();ctrl.cancel();suspender()
  modo='inicio';pausa=false;practica.hidden=true
  distribuir(estado);musica.modo('menu');menu.abrir()
 }
 function distribuir(e){
  vitrina.actualizar(null)
  ctrl.seleccionar(e?.id||'')
  vitrina.actualizar(e);vivero.seleccionar(e?.id?e:null);verFachada(e)
  for(const a of Object.values(ctrl.actuators))a.target=0
  // La entrada de cada copia se reconstruye con las hojas cerradas.
  for(const l of building.leaves){
   ctrl.actuators[l.door].t=0;l.rect=leafRect(l,0);l.pivot.rotation.y=0
  }
  escenaActualizada()
 }
 function escenaActualizada(){scene.updateMatrixWorld(true)}
 let guardado=0
 function guardarPosicion(){
  if(modo!=='campana'||!estado||ctrl.moving)return
  const {x,z,yaw,pitch}=ctrl.player
  const sesion={id:estado.id,dia:estado.dia,x,z,yaw,pitch,hora:clock.natural}
  try{localStorage.setItem('invernadero.visita',JSON.stringify(sesion))}catch{}
 }
 window.addEventListener('pagehide',guardarPosicion)
 function iniciarMundo(libre,practicar=false){
  ctrl.cancel();modo=libre?'libre':'campana'
  distribuir(libre?ensayo:estado)
  Object.assign(ctrl.player,makePlayer());Object.assign(clock,{natural:8,preview:null,playing:false})
  if(!libre){
   try{
    const v=JSON.parse(localStorage.getItem('invernadero.visita'))
    if(v?.id===estado.id&&v.dia===estado.dia&&[v.x,v.z,v.yaw,v.pitch,v.hora].every(Number.isFinite)
     &&v.x>=-4.65&&v.x<20.4&&v.z>=-.25&&v.z<=9.85&&v.hora>=0&&v.hora<24){
     const {x,z,yaw,pitch}=v;Object.assign(ctrl.player,{x,z,yaw,pitch});clock.natural=v.hora
    }
   }catch{}
  }
  hud.reiniciar();retomar()
  if(practicar)meson.abrir()
 }
 const due=createFrameLimiter()
 async function transicion(frase,hacer){
  if(ocupado)return
  ocupado=true;suspender()
  const inicio=performance.now()
  carga.hidden=false;carga.classList.remove('sale')
  carga.querySelector('strong').textContent=frase||frases[indice++%frases.length]
  const t=setInterval(()=>carga.querySelector('strong').textContent=frases[indice++%frases.length],2350)
  try{
   await siguiente();await siguiente()
   hacer()
   await siguiente()
   await esperar(Math.max(0,(prefs.quieto?160:1080)-(performance.now()-inicio)))
  }finally{
   clearInterval(t);carga.classList.add('sale');ocupado=false;anterior=performance.now()
   setTimeout(()=>{if(!ocupado)carga.hidden=true},390)
  }
 }
 function ir(id,mensaje){
  if(ocupado)return
  if(id==='seguir'){retomar();return}
  if(id==='renovada'){retomar();sonido('monedas');avisar(mensaje);return}
  if(id==='inicio'){mostrarPortada();return}
  if(pausa&&(id==='practicar'||id==='guiar')){
   if(id==='guiar'){
    guia=true;prefs.ayudas=true;actualizar()
    avisar(pasoLibre()?'Sigue las pistas de la guía.':'Usa el libro para consultar las plantas y atender los encargos.')
   }
   retomar();if(id==='practicar')meson.abrir();return
  }
  guia=id==='guiar'
  const libre=['libre','guiar','practicar'].includes(id)
  transicion(id==='nueva'?'Recogiendo las llaves de '+estado.nombre+'…':null,()=>iniciarMundo(libre,id==='practicar')).then(()=>{
   if(!libre&&!juego.persistente)avisar('Este navegador solo conservará la partida durante esta sesión.')
  })
 }
 juego.suscribir(e=>{
  const previo=estado;estado=e
  if(e.id!==previo?.id)return
  if(e.ventas>previo.ventas&&previo.cliente&&previo.cliente.id!==e.cliente?.id){
   const vendido=previo.stock.find(x=>!e.stock.some(y=>y.id===x.id))||previo.pedidos.find(x=>x.id===previo.cliente?.pedido)
   barrio.venta(vendido?.especie,vendido?.origen==='vivero'?vendido:vendido?.planta||vendido?.id)
   sonido('monedas')
  }else if(e.pedidos.some(p=>p.regada&&!previo.pedidos.find(q=>p.id===q.id)?.regada))sonido('agua')
  else if(e.abierta!==previo.abierta)sonido('puerta')
  verFachada(e);vitrina.actualizar(e);vivero.seleccionar(e)
  if(!juego.persistente)avisar('Sin acceso al guardado. Se conserva solo esta sesión.')
 })
 function operar(tipo){
  const r=juego.accion(tipo)
  if(!r.ok)sonido('error')
  avisar(r.mensaje);return r
 }
 function dormir(){
  if(ocupado||!estado.restaurada){avisar('Restaura la florería antes de terminar la jornada.');return}
  if(libro.abierto)libro.cerrar()
  transicion('Dejando descansar el jardín…',()=>{
   if(operar('dormir').ok){
    clock.natural=8;clock.preview=null;clock.playing=false;guardarPosicion()
   }
   retomar()
  })
 }
 function accion(k){
  if(ocupado)return
  if(k==='Escape'||k==='KeyP'){pausar();return}
  if(k==='KeyB'){banco.abrir();return}
  if(k==='KeyF'){meson.abrir();return}
  if(k==='KeyN'){vivero.abrir();return}
  if(pasoLibre())return
  if(ctrl.turning||ctrl.moving?.kind==='large'){avisar('Termina de mover el mueble antes de continuar.');return}
  if(k==='KeyO'){
   if(!estado.restaurada)transicion('Lijando los marcos y recuperando las flores…',()=>{operar('restaurar');retomar()})
   else operar(estado.abierta?'cerrar':'abrir')
   return
  }
  if(k==='KeyZ'){dormir();return}
  if(k==='KeyC'&&!atender()){
   avisar(!estado.abierta?'Primero abre la florería.':barrio.listo?'Acércate a la persona en el mostrador.':'Espera a que llegue al mostrador.')
   return
  }
  const seccion={KeyC:'clientes',KeyL:'catalogo',KeyJ:'pedidos',KeyG:'cultivos'}[k]
  if(seccion){
   suspender();sonido('hoja');musica.modo('pausa')
   const objetivo=ctrl.moving||objects.get(ctrl.hover)
   const ejemplar=Object.values(estado.vivero.plantas).find(p=>vivero.lugares.espacios.get(p.lugar)?.o===objetivo)
   libro.abrir(seccion,seccion==='catalogo'?(objetivo?.cultivo?.especie||ejemplar?.clave):null)
  }
 }
 function teclado(e){
  despertar(e)
  const bloquear=()=>{e.preventDefault();e.stopImmediatePropagation()}
  if(ocupado){bloquear();return}
  if(libro.abierto){
   if(e.code==='Escape'){bloquear();libro.cerrar();return}
   // El libro captura la escritura en su propio nodo.
   if(['KeyF','KeyB','KeyN'].includes(e.code))e.stopImmediatePropagation()
   return
  }
  if(menu.abierto){e.stopImmediatePropagation();menu.teclado(e);return}
  if(meson.abierto||banco.abierto||vivero.abierto)return
  const k=ctrl.ajustes.teclas[e.code]||e.code
  if(k==='Escape'&&ctrl.moving){bloquear();ctrl.cancel();return}
  if(k==='KeyE'&&!ctrl.moving&&atender()&&['caja','mostrador'].includes(ctrl.hover)){
   bloquear();if(!e.repeat)accion('KeyC');return
  }
  if(k==='KeyP'||k==='Escape'||(!pasoLibre()&&['KeyC','KeyO','KeyZ','KeyL','KeyJ','KeyG'].includes(k))){
   bloquear();if(!e.repeat)accion(k)
  }
 }
 document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement){capturado=true;return}
  if(capturado&&modo!=='inicio'&&!pausa&&!ocupado&&!meson.abierto&&!banco.abierto&&!vivero.abierto&&!libro.abierto)pausar()
  capturado=false
 })
 let capturado=false
 function draw(){
  if(__TEST__&&window.lab?.paused)renderer.shadowMap.needsUpdate=true
  ctrl.update();light(clock.hour,camera);renderer.render(scene,camera)
  if(ctrl.inHand){
   renderer.autoClear=false;renderer.clearDepth()
   renderer.render(ctrl.arms.scene,ctrl.arms.eye);renderer.autoClear=true
  }
 }
 function portada(delta){
  const mov=prefs.quieto?0:Math.sin(tiempo*.21)
  const a=exterior.aspect
  const distancia=a<1?10.3:Math.max(8.1,11.75*1.65/a)
  exterior.position.set(-distancia,1.54+mov*.04,2.34+mov*.23)
  exterior.lookAt(0,1.98+mov*.045,a<1?4.8:2.19+mov*.075)
  const visita=!menu.previa&&estado?.abierta
  barrio.paso(delta,{abierta:visita,cliente:visita?estado.cliente:null,portada:true})
  light(18.85,exterior);renderer.render(scene,exterior)
 }
 let ultimoPaso=0,ultimaPuerta=false
 // Limitar el coste del mapa de sombras, en especial mientras el sol está fijo.
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=true
 let sombra=0
 function frame(now){
  requestAnimationFrame(frame)
  if(__TEST__&&window.lab.paused){anterior=now;return}
  if(banco.abierto||libro.abierto||vivero.abierto||pausa&&!menu.previa&&!ocupado){anterior=now;acc=0;hud.visible(false);return}
  if(!due(now,60))return
  const delta=anterior?Math.min(.4,Math.max(0,(now-anterior)/1000)):0;anterior=now
  if(meson.dibujar(now)){hud.visible(false);acc=0;return}
  tiempo+=delta
  if(now-sombra>(modo==='inicio'?90:45)){renderer.shadowMap.needsUpdate=true;sombra=now}
  fachada.paso(prefs.quieto?0:delta);vitrina.paso(prefs.quieto?0:delta)
  if(modo==='inicio'||menu.previa){portada(delta);return}
  if(ocupado){draw();return}
  const e=pasoLibre()?null:estado
  if(!ctrl.turning){
   const h=clock.natural;clock.step(delta)
   if(e?.restaurada&&clock.natural<h){dormir();return}
   barrio.paso(delta,e||{});vivero.paso(delta)
  }
  acc+=delta
  while(acc>=dt){ctrl.step();acc-=dt}
  draw()
  hud.paso(e,clock,guia);hud.visible(true)
  const p=ctrl.player
  musica.zona(p.x<0?'calle':p.x<8.4?'salon':'invernadero')
  if(p.gait>.5&&now-ultimoPaso>290&&!ctrl.turning){ultimoPaso=now;sonido('pasos')}
  const d=ctrl.actuators.calle.target
  if(d!==ultimaPuerta&&d)sonido('puerta')
  ultimaPuerta=d
  if(now-guardado>2600){guardarPosicion();guardado=now}
 }
 if(__TEST__)window.lab={vivero,meson,banco,juego,barrio,libro,menu,hud,T,building,scene,objects,ctrl,camera,clock,renderer,draw,paused:false,ir,accion,libre:()=>iniciarMundo(true)}
 mostrarPortada()
 requestAnimationFrame(frame)
 if(__TEST__&&location.hash==='#recorrido'){iniciarMundo(true);carga.hidden=true}
 else transicion('Abriendo el invernadero…',()=>{})
}
try{start()}catch(e){document.body.textContent='No se pudo iniciar el recorrido 3D. Prueba con Chrome o Edge y la aceleración gráfica activa. '+e.message;throw e}
