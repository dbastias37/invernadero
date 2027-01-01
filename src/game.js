import mapasHojas from './estudio/mapasHojas.json' with {type:'json'}
import {traducir} from './idioma/texto.js'
import {esperarCuadro} from './menu/primerCuadro.js'
import {crearPuntero} from './menu/puntero.js'
import {archivoLocal} from './respaldo.js'
import {crearCliente,codigo} from './amigos/cliente.js'
import {crearPanel} from './amigos/panel.js'
import {recibirPase,teclaEdicion} from './demo/edicion.js'
import {circuitosTecho} from './fotones/filas.js'
import {sombrasCultivo} from './fotones/sombraCopa.js'
import {crearOclusion} from './oclusion.js'
import {enSala} from './obras/recinto.js'
import {medidor} from './amiga/medicion.js'
import {enCasa} from './amiga/encuentro.js'
import {crearAmiga} from './amiga/tienda.js'
import {brisaVivero} from './vivero/brisa.js'
import {crearVivero} from './vivero/partida.js'
import {crearTurno} from './turno.js'
import {crearPersonas} from './personas/index.js'
import atlas from './estudio/estampas.json' with {type:'json'}
import {instalarBanco} from './banco.js'
import {instalarMeson} from './meson.js'
import {T} from './art.js'
import {makeBuilding} from './building.js'
import {street} from './street.js'
import {objects as assemble} from './objects.js'
import {precipitacion} from './lluvia.js'
import {controlSombras} from './sombras.js'
import {lighting} from './light.js'
import {clocks} from './time.js'
import {controls} from './interact.js'
import {dt,makePlayer,leafRect} from './physics.js'
import {createFrameLimiter} from './qx/reloj.js'
import {crearFachada} from './fachada/index.js'
import {crearVitrina} from './vitrina/index.js'
import {crearBarrio} from './barrio/index.js'
import {sesiones} from './campana/sesiones.js'
import {claveVisita} from './campana/espacios.js'
import {pistasBonsai} from './bonsai/musica.js'
import primeraClienta from '../assets/amiga/primera-clienta.mp3'
import {crearMusica} from './musica.js'
import {opciones} from './menu/opciones.js'
import {escala3D,medirFluidez} from './menu/pantalla.js'
import {crearFiltros} from './filtros.js'
import {brazosJugador} from './qx/transparencia.js'
import {crearMenu} from './menu/index.js'
import {crearHUD} from './menu/hud.js'

const canvas=document.querySelector('canvas')
const esperar=ms=>new Promise(r=>setTimeout(r,ms))
const siguiente=()=>new Promise(r=>requestAnimationFrame(r))
const inicial={nombre:'',fuente:'romance',abierta:false,restaurada:false}
const ensayo={nombre:'Florería',fuente:'jardin',abierta:false,restaurada:true}
export async function start(carga){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.025,115),exterior=new T.PerspectiveCamera(41,1,.04,115)
 const config=opciones(),{prefs}=config, musica=crearMusica(primeraClienta,pistasBonsai),sonido=musica.efecto
 // Instalar antes que los oyentes de captura del notebook, la rueda y el mundo.
 const puntero=crearPuntero(canvas,()=>{
  if(ocupado||mundo.llegada.cine)return 'transicion'
  if(personas.abierto)return 'vestidor'
  if(menu.abierto||amigos.abierto)return 'menu'
  if(mundo.prologo.modal==='pc')return 'pc'
  if(meson.abierto||banco.abierto||mundo.enModal)return 'panel'
  if(mundo.rueda.abierta)return 'rueda'
  if(mundo.prologo.respondiendo||hud.guiaAbierta)return 'consulta'
  return ''
 },()=>modo!=='inicio'||personas.abierto)
 const correo=crearCliente(),juego=sesiones(undefined,correo.firma)
 const amigos=crearPanel(juego,correo,sonido,{
  jugar:()=>ir('continuar'),
  respaldo:mensaje=>archivoLocal(mundo.ctx,mensaje).usar('exportar')
 })
 let estado=juego.leer(),modo='inicio',pausa=false,ocupado=true,guia=false,anterior=0,acc=0,tiempo=0
 const filtros=crearFiltros(renderer,prefs),fluidez=medirFluidez()
 const contador=document.createElement('div')
 contador.id='fpsJuego';contador.hidden=true;document.body.append(contador)
 let vistaPendiente=false,tomaPausa=false
 const resize=()=>{
  const escala=escala3D(prefs.calidad,devicePixelRatio)
  if(!innerWidth||!innerHeight)return
  if(renderer.getPixelRatio()===escala&&canvas.width===Math.floor(innerWidth*escala)&&canvas.height===Math.floor(innerHeight*escala))return
  renderer.setDrawingBufferSize(innerWidth,innerHeight,escala)
  // Three.js redondea el viewport y trunca el lienzo. Alinear ambos evita
  // interpolar medio píxel al leer los detalles con una escala fraccionaria.
  renderer.setViewport(0,0,canvas.width/escala,canvas.height/escala)
  for(const cam of [camera,exterior]){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
  tomaPausa=false;vistaPendiente=pausa
  fluidez.reiniciar()
 }
 resize();window.addEventListener('resize',resize)
 const pantalla={
  resolucion:()=>canvas.width+' x '+canvas.height+' px',
  previsualizar(){vistaPendiente=pausa},
  ajustar(id){
   config.guardar()
   if(id==='mostrarFPS')return
   fluidez.reiniciar()
   if(id==='calidad')resize()
   filtros.ajustar()
   if(!filtros.activos)tomaPausa=false
   vistaPendiente=pausa
  }
 }
 function suspenderMedicion(){
  fluidez.cortar()
  if(!contador.hidden)contador.hidden=true
 }
 function registrarFPS(now){
  const proteger=prefs.protegerFPS&&filtros.activos
  if(!prefs.mostrarFPS&&!proteger)return
  const antes=fluidez.pausados
  const fps=fluidez.cuadro(now,prefs.fps,proteger)
  if(fps===undefined)return
  if(prefs.mostrarFPS){
   contador.textContent=fps+' FPS'+(fluidez.pausados?' · Filtros en pausa':'')
   contador.hidden=false
  }else if(!antes&&fluidez.pausados)avisar('Filtros en pausa para mantener la fluidez.')
 }
 await carga.etapa(27,'Montando la tienda y el invernadero…')
 const building=makeBuilding(scene)
 carga.avance(36);await carga.pintar()
 const objects=assemble(scene)
 carga.avance(46);await carga.pintar()
 const jardin=street(scene,building.lamps)
 const fachada=crearFachada(scene,building,jardin),vitrina=crearVitrina(scene,objects)
 const light=lighting(scene,renderer,building.lamps),clock=clocks(),lluvia=precipitacion(scene,objects,clock)
 scene.updateMatrixWorld(true)
 await carga.etapa(53,'Preparando el barrio y sus habitantes…')
 const ctrl=controls(canvas,scene,camera,building,objects,clock)
 ctrl.suspender(true)
 const barrio=crearBarrio(scene,building,objects,ctrl)
 carga.avance(60);await carga.pintar()
 const pasoLibre=()=>modo==='libre'
 const vivero=crearVivero(objects,juego,clock,ctrl)
 const hud=crearHUD({accion,camera,opciones:config,ctrl,objects,vivero}),{avisar}=hud
 const amiga=crearAmiga({juego,scene,ctrl,objects,barrio,avisar,sonido,
  plantas:()=>estado?.vivero?.plantas}),rendimiento=medidor()
 ctrl.ajustes.amiga=amiga
 function actualizar(){
  config.guardar()
  brazosJugador.ajustar(prefs.transparenciaBrazos)
  ctrl.ajustes.giroGuiado=prefs.ayudas
  ctrl.ajustes.quieto=prefs.quieto
  ctrl.ajustes.sensibilidad=prefs.sensibilidad/100;ctrl.ajustes.teclas=config.mapa()
  document.body.classList.toggle('quieto',prefs.quieto)
  musica.ajustar({banda:prefs.banda,musica:prefs.silencio?0:prefs.musica/100,efectos:prefs.efectos/100,ambiente:prefs.ambiente/100})
  resize()
 }
 actualizar()
 const verFachada=e=>{fachada.actualizar(e??inicial);renderer.shadowMap.needsUpdate=true}
 carga.avance(68);await carga.pintar()
 const menu=crearMenu({juego,amigos,sonido,musica,opciones:config,actualizar,pantalla,verFachada,ir,avisar})
 const personas=crearPersonas({renderer,ctrl,sonido})
 await carga.etapa(73,'Preparando las herramientas y el notebook…')
 const mundo=await crearTurno({musica,pistasBonsai,abrirGuia:hud.abrirGuia,lluvia,prefs,amiga,puedeElegir:()=>modo!=='inicio'&&!pausa&&!ocupado&&!personas.abierto&&!meson.abierto&&!banco.abierto,scene,renderer,ctrl,camera,canvas,building,fachada,objects,clock,juego,vivero,barrio,sonido,avisar,dormir,vestirse,viajar},
  n=>{carga.avance(n);return carga.pintar()})
 window.addEventListener('keydown',teclado,true)
 const meson=instalarMeson(renderer,ctrl,objects,prefs),banco=instalarBanco(ctrl,meson,canvas)
 globalThis.segundaHojaGrabados=atlas
 globalThis.mapasHojas=mapasHojas
 const practica=document.querySelector('#practica')
 const despertar=e=>{
  musica.iniciar()
  if(!e.target.closest?.('[data-id=musica]'))menu.activar()
 }
 window.addEventListener('pointerdown',despertar,true)

 function suspender(){
  suspenderMedicion()
  tomaPausa=vistaPendiente=false
  mundo.rueda.cerrar();ctrl.suspender(true)
  hud.visible(false)
  acc=0
 }
 function retomar(){
  tomaPausa=vistaPendiente=false
  pausa=false;menu.ocultar();mundo.pausa(false);ctrl.suspender(mundo.enModal)
  practica.hidden=false;canvas.focus()
  musica.modo('juego');anterior=performance.now()
 }
 function vestirse(){
  mundo.pausa(true);suspender()
  personas.elegir(mundo.ctx.datos.perfil,perfil=>{
   mundo.ctx.datos.perfil=perfil;mundo.guardar();retomar()
  })
 }
 function pausar(){
  mundo.pausa(true);suspender();avisar('');pausa=true;musica.modo('pausa')
  menu.abrir('pausa',!pasoLibre())
 }
 function mostrarPortada(){
  const seleccion=!!juego.espacio
  ctrl.cancel()
  if(mundo.salir()===false)return
  guardarPosicion();suspender()
  modo='inicio';pausa=false;practica.hidden=true;puntero.salir()
  amigos.album.ocultarAviso();juego.cerrar();estado=null;avisar('')
  rendimiento.ocultar();amiga.cerrar()
  distribuir(null);musica.modo('menu');menu.abrir(seleccion?'campanas':'inicio')
 }
 function distribuir(e){
  vitrina.actualizar(null)
  ctrl.seleccionar(e?.sede&&e.sede!=='hoja'?e.id+'.'+e.sede:e?.id||'')
  vitrina.actualizar(e);vivero.seleccionar(e?.id?e:null);verFachada(e)
  cerrarPuertas()
 }
 function cerrarPuertas(){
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
  if(juego.ensayo||modo!=='campana'||!estado||ctrl.moving)return
  const {x,z,yaw,pitch}=mundo.techo.visita
  const sesion={id:estado.id,sede:estado.sede,dia:estado.dia,x,z,yaw,pitch,hora:clock.natural}
  try{localStorage.setItem(claveVisita(juego.espacio),JSON.stringify(sesion))}catch{}
 }
 window.addEventListener('pagehide',()=>{amiga.guardar();guardarPosicion();mundo.visibilidad(true)})
 document.addEventListener('visibilitychange',()=>{
  suspenderMedicion()
  if(pausa)return
  if(document.hidden)mundo.inspeccion.salir()
  mundo.visibilidad(document.hidden);anterior=performance.now();acc=0
 })
 window.addEventListener('pageshow',e=>{if(e.persisted)mundo.visibilidad(false)})
 function ubicar(libre){
  ctrl.cancel();modo=libre?'libre':'campana'
  distribuir(libre?ensayo:estado)
  Object.assign(ctrl.player,makePlayer());Object.assign(clock,{natural:8,preview:null,playing:false})
  if(!libre&&!juego.ensayo){
   try{
    const v=JSON.parse(localStorage.getItem(claveVisita(juego.espacio)))
    if(v?.id===estado.id&&(v.sede||'hoja')===estado.sede&&v.dia===estado.dia&&[v.x,v.z,v.yaw,v.pitch,v.hora].every(Number.isFinite)
     &&v.x>=-4.65&&v.x<8.4+2.4*(estado.mundo?.expansion?.modulos||5)&&((v.z>=-.25&&v.z<=9.85)||enSala(v.x,v.z))&&v.hora>=0&&v.hora<24){
     const {x,z,yaw,pitch}=v;Object.assign(ctrl.player,{x,z,yaw,pitch});clock.natural=v.hora
    }
   }catch{}
  }
 }
 function iniciarMundo(libre,practicar=false,perfil=null){
  hud.reiniciar();personas.aplicar(perfil)
  retomar()
  if(libre)mundo.iniciarLibre()
  if(!libre){
   mundo.iniciar(perfil)
   if(Object.keys(estado.vivero.plantas).length)mundo.inspeccion.precargar()
  }
  amiga.iniciar(libre||juego.ensayo?null:estado.id)
  amiga.grupo.visible=libre||(!juego.ensayo&&enCasa(estado))
  if(practicar)meson.abrir()
 }
 const due=createFrameLimiter()
 async function primeraVista(dibujar){
  instante=performance.now()
  renderer.shadowMap.needsUpdate=true
  dibujar(0)
  carga.avance(94)
  await esperarCuadro(renderer.getContext())
  await carga.terminar()
  ocupado=false;anterior=performance.now();acc=0
 }
 async function transicion({nombre,libre=false,practicar=false,perfil,espacio,viaje}){
  if(ocupado)return
  ocupado=true;suspender()
  carga.abrir(libre?traducir(nombre):nombre.replace(/ · Día (\d+)$/,(_,n)=>' · '+traducir('Día '+n)),espacio?'Recuperando tu partida…':'Preparando el local y sus muebles…')
  try{
   await carga.pintar()
   if(espacio){
    const r=juego.abrir(espacio.n,espacio.partida.id)
    if(!r.ok||!estado.mundo?.perfil){
     carga.ocultar();ocupado=false
     if(!r.ok){menu.abrir('campanas');avisar(r.mensaje)}
     else ir('continuar')
     return false
    }
    perfil=estado.mundo.perfil
   }
   if(viaje){ctrl.cancel();mundo.salir(true)}
   carga.avance(14);await carga.pintar()
   // Los módulos de la tienda añaden ubicaciones de cultivo al iniciar.
   // Esperar a tenerlas todas antes de generar los modelos de esta partida.
   await vivero.mundo.precargar(async()=>{
    ubicar(libre)
    const tienePlantas=!libre&&Object.keys(estado.vivero.plantas).length
    await carga.etapa(32,tienePlantas?'Cargando tus plantas y macetas…':'Preparando el invernadero y las herramientas…')
    iniciarMundo(libre,practicar,perfil)
    ctrl.suspender(true)
    carga.avance(48)
    return libre?{plantas:{}}:estado.vivero
   },async(listas,total)=>{
    carga.avance(48+28*listas/total)
    await siguiente()
   })
   if(!libre)mundo.cosechas.paso(0)
   if(viaje)guardarPosicion()
   await carga.etapa(78,'Ajustando la luz y las sombras…')
   barrio.paso(0,libre?{}:estado)
   await primeraVista(draw)
   ctrl.suspender(mundo.enModal||meson.abierto)
   if(libre&&!practicar)avisar(mundo.ctx.tactil?'Toca Útiles y elige Amiga.':'Clic central y luego K para abrir las acciones de Amiga.')
   return true
  }catch(e){carga.error(e);return false}
 }
 function ir(id,mensaje){
  if(ocupado)return
  if(id!=='inicio')puntero.solicitar()
  if(id==='abrir'){
   const {nombre,dia}=mensaje.partida
   transicion({nombre:nombre+' · Día '+dia,espacio:mensaje}).then(ok=>{
    if(ok&&!juego.persistente)avisar('Este navegador solo conservará la partida durante esta sesión.')
   })
   return
  }
  if(id==='seguir'){retomar();return}
  if(id==='renovada'){retomar();sonido('monedas');avisar(mensaje);return}
  if(id==='inicio'){mostrarPortada();return}
  if(id==='guardar'&&pausa&&juego.espacio){
   if(ctrl.moving){avisar('Deja el objeto antes de guardar.');return}
   if(!mundo.guardar(false,true))return
   guardarPosicion()
   if(!juego.persistente)avisar('Partida guardada solo durante esta sesión.')
   else if(ctrl.guardarDistribucion()===false)avisar('No se pudo guardar la distribución de los muebles.')
   else avisar('Partida guardada · '+estado.nombre+' · Espacio '+juego.espacio)
   return
  }
  if(pausa&&(id==='practicar'||id==='guiar')){
   if(id==='guiar'){
    guia=true;prefs.ayudas=true;actualizar()
    if(mundo.ctx.tactil)hud.abrirGuia()
    else avisar(pasoLibre()?'Sigue las pistas de la guía.':'Mira los objetos para ver qué puedes hacer con ellos. Mantén H para orientarte.')
   }
   retomar();if(id==='practicar')meson.abrir();return
  }
  if(id==='feria'||id==='aereas'||id==='compost')estado=juego.practicar(id)
  guia=id==='guiar'
  const libre=['libre','guiar','practicar'].includes(id)
  const nombre=libre?'Recorrido libre':estado.nombre+' · Día '+estado.dia
  const entrar=perfil=>transicion({nombre,libre,practicar:id==='practicar',perfil}).then(ok=>{
   if(!ok)return
   if(id==='aereas'){
    mundo.aereas.herramientas()[0][3]()
    avisar('Tijeras en mano · Apunta al potus y pulsa E para podar. Esta práctica no cambia la campaña.')
   }
   if(id==='compost')avisar('Tutorial de compost · Tienes restos de cosecha listos. Esta práctica no cambia tu campaña.')
   if(id==='feria')avisar('Práctica de la feria · Sigue el pedido de arriba. Tu campaña está guardada aparte.')
   if(!libre&&!juego.persistente)avisar('Este navegador solo conservará la partida durante esta sesión.')
  })
  if(!libre&&!estado.mundo?.perfil){
   suspender();menu.ocultar();personas.elegir(null,entrar)
  }else entrar(libre?null:estado.mundo.perfil)
 }
 juego.suscribir(e=>{
  const previo=estado;estado=e
  if(e.id!==previo?.id||e.sede!==previo.sede)return
  if(e.vivero.serie!==previo.vivero.serie)mundo.inspeccion.preparar()
  if(e.ventas>previo.ventas&&previo.cliente&&previo.cliente.id!==e.cliente?.id){
   const vendido=e.mercado?.entrega?.cliente===previo.cliente.id?e.mercado.entrega:previo.stock.find(x=>!e.stock.some(y=>y.id===x.id))||previo.pedidos.find(x=>x.id===previo.cliente?.pedido)
   barrio.venta(vendido?.especie,vendido?.aerea||vendido?.feria||vendido?.semillaVisual!=null?vendido:vendido?.planta||vendido?.id)
   sonido('monedas')
  }else if(e.pedidos.some(p=>p.regada&&!previo.pedidos.find(q=>p.id===q.id)?.regada))sonido('agua')
  else if(e.abierta!==previo.abierta)sonido('puerta')
  if(e.nombre!==previo.nombre||e.fuente!==previo.fuente||e.abierta!==previo.abierta||e.restaurada!==previo.restaurada)verFachada(e)
  if(!e.mercado||previo.stock.some(p=>p.origen!=='vivero')||e.pedidos.length||previo.pedidos.length)vitrina.actualizar(e)
  if(previo.vivero.revision!==e.vivero.revision||e.saldo!==previo.saldo||!!Object.keys(previo.mundo?.fotones?.lamparas||{}).length!==!!Object.keys(e.mundo?.fotones?.lamparas||{}).length)vivero.seleccionar(e)
  if(!juego.persistente)avisar('Sin acceso al guardado. Se conserva solo esta sesión.')
 })
 function viajar(destino,lugar){
  if(ocupado||pausa||!mundo.activo)return {ok:false,mensaje:'Termina el viaje actual.'}
  mundo.guardar()
  const d=juego.destino(destino,lugar)
  const r=juego.accion('viajar',{destino,lugar,hora:clock.natural})
  if(!r.ok)return r
  mundo.prologo.cerrar()
  transicion({nombre:d.nombre,viaje:true,perfil:estado.mundo.perfil}).then(ok=>{if(ok)avisar(r.mensaje)})
  return r
 }
 let cerrando=false
 async function dormir(){
  if(ocupado||pausa||juego.ensayo||mundo.prologo.modal!=='pc')return
  const velo=document.createElement('div')
  velo.style.cssText='position:fixed;inset:0;background:black;opacity:0;z-index:2147483647'
  document.body.append(velo)
  ocupado=cerrando=true
  camera.userData.inicioPC=camera.position.clone()
  camera.userData.giroPC=camera.quaternion.clone()
  mundo.prologo.cerrar()
  mundo.pausa(true);suspender()
  const animar=async(ms,fn)=>{
   const inicio=performance.now()
   for(;;){
    const t=Math.min(1,(performance.now()-inicio)/ms)
    fn(t)
    if(t===1)return
    await siguiente()
   }
  }
  try{
   await animar(3000,t=>{
    mundo.prologo.cerrarTapa(Math.min(1,t*1.67),camera)
    velo.style.opacity=T.MathUtils.smoothstep(t,.37,1)
   })
   const entrada=makePlayer(),posiciones={}
   for(const k of Object.keys(estado.vivero.plantas)){
    const pos=vivero.posicion(k)
    if(pos)posiciones[k]=pos
   }
   if(mundo.guardar(false,true)===false)return
   const r=juego.accion('dormir',{entrada,posiciones,lluvia:lluvia.entorno()})
   if(!r.ok){avisar(r.mensaje);return}
   Object.assign(clock,{natural:8,preview:null,playing:false})
   Object.assign(ctrl.player,entrada)
   mundo.ctx.datos.apagado=true
   Object.assign(mundo.ctx.datos.techo,estado.mundo.techo)
   barrio.despedir();cerrarPuertas();ctrl.look()
   mundo.fotones.paso(1);guardarPosicion();mundo.guardar()
   cerrando=false
   renderer.shadowMap.needsUpdate=true
   draw()
   await esperar(450)
   await animar(1900,t=>velo.style.opacity=1-T.MathUtils.smoothstep(t,0,1))
   avisar('Día '+estado.dia+' · 08:00 · '+(mundo.agenda.recordatorio()||'Buenos días'))
  }finally{
   mundo.prologo.cerrarTapa(mundo.ctx.datos.apagado?1:0)
   delete camera.userData.inicioPC
   delete camera.userData.giroPC
   velo.remove();ocupado=cerrando=false;retomar()
  }
 }
 function accion(k){
  if(ocupado||mundo.enModal||personas.abierto)return
  if(k==='Tab'&&mundo.activo){mundo.tecla(k,{});return}
  if(k==='Escape'||k==='KeyP'){pausar();return}
  if(pasoLibre()&&k==='KeyB')banco.abrir()
  if(pasoLibre()&&k==='KeyF')meson.abrir()
 }
 function guardarParaCambiarEdicion(siguienteDemo){
  if(ocupado||personas.abierto||ctrl.moving||mundo.enModal||meson.abierto||banco.abierto){
   avisar('Termina la acción actual antes de cambiar de edición.');return false
  }
  if(juego.espacio){
   const guardada=mundo.guardar(false,true)
   if(!guardada||!juego.persistente||ctrl.guardarDistribucion()===false){
    avisar('No se pudo guardar la campaña. Se mantiene la edición actual.');return false
   }
  }
  guardarPosicion();amiga.guardar()
  if(juego.ensayo||(siguienteDemo&&juego.espacio&&estado.sede!=='hoja')){
   mostrarPortada()
   return modo==='inicio'
  }
  return true
 }
 function actualizarMenuEdicion(){
  if(modo==='inicio'&&['inicio','campanas'].includes(menu.pagina))menu.abrir(menu.pagina)
 }
 function teclado(e){
  if(amigos.abierto){amigos.album.teclado(e);e.stopImmediatePropagation();return}
  if(e.target?.closest?.('#pasePrivadoMovil'))return
  if(teclaEdicion(e,guardarParaCambiarEdicion,actualizarMenuEdicion,avisar))return
  despertar(e)
  const bloquear=()=>{e.preventDefault();e.stopImmediatePropagation()}
  if(ocupado){bloquear();return}
  if(personas.abierto){e.stopImmediatePropagation();return}
  if(mundo.llegada.cine){bloquear();return}
  if(mundo.enModal)return
  if(menu.abierto){e.stopImmediatePropagation();menu.teclado(e);return}
  if(meson.abierto||banco.abierto)return
  const k=ctrl.ajustes.teclas[e.code]||e.code
  if(k==='F6'&&amiga.grupo.visible){bloquear();if(!e.repeat)rendimiento.activar();return}
  if(amiga.grupo.visible&&!mundo.rueda.abierta&&(k==='KeyK'||k==='F7')){
   bloquear()
   if(!e.repeat)(k==='KeyK'?amiga.llamar:amiga.servir)()
   return
  }
  if(mundo.rueda.tecla(k,e.repeat)){bloquear();return}
  if((!mundo.prologo.ubicando&&!mundo.prologo.llevando&&mundo.techo.tecla(k,e))||(mundo.activo&&mundo.tecla(k,e))){
   // Los mandos y el panel táctil disparan directamente sobre window.
   // Una E contextual consumida no debe levantar otro objeto al soltarla.
   if(k==='KeyE')ctrl.consumirE()
   bloquear();return
  }
  if((k==='Escape'||pasoLibre()&&k==='KeyQ')&&ctrl.moving){bloquear();ctrl.cancel();return}
  if(k==='KeyP'||k==='Escape'){bloquear();if(!e.repeat)accion(k);return}
  if(mundo.activo&&['KeyN','KeyB','KeyF','KeyO','KeyG','KeyJ','KeyL','KeyZ'].includes(k)){
   bloquear()
   if(!e.repeat)avisar(k==='KeyO'||k==='KeyZ'?'Mira el letrero de la vitrina junto a la entrada.':'Mira el objeto para trabajar con él. Mantén H para ver la guía.')
  }
 }
 document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement===canvas){capturado=true;return}
  if(mundo.rueda.abierta){mundo.rueda.cerrar();capturado=false;return}
  if(capturado&&mundo.activo&&!mundo.enModal&&!personas.abierto&&!pausa&&!mundo.prologo.llevando&&(ctrl.devuelto||mundo.ctx.util)){
   if(mundo.ctx.util)mundo.ctx.equipar(null)
   capturado=false;return
  }
  if(capturado&&modo!=='inicio'&&!pausa&&!ocupado&&!meson.abierto&&!banco.abierto&&!mundo.enModal&&!personas.abierto)pausar()
  capturado=false
 })
 let capturado=false
 const oclusion=crearOclusion(mundo.ctx)
 const viento=brisaVivero()
 const sombrearCultivos=sombrasCultivo(vivero.mundo.vistos,mundo.fotones.fuentes,circuitosTecho(building.lamps))
 const sombras=controlSombras(renderer.shadowMap)
 let instante=0
 function dibujarEscena(cam,modo,hora,delta){
  sombrearCultivos(cam,hora,delta,clock.clima)
  oclusion()
  jardin.portada(modo==='portada')
  viento.paso(delta,ctrl,prefs.quieto||modo==='portada')
  vivero.mundo.detalle(cam,viento);vitrina.detalle(cam,viento)
  viento.resolver(cam)
  const fijas=modo==='portada'||modo==='notebook'
  sombras(instante,modo,hora,ctrl.actuators.calle.t,ctrl.moving||barrio.posicion||modo==='caja')
  if(cam===camera&&mundo.camara.activa)mundo.camara.dibujar()
  else if(fijas&&renderer.shadowMap.needsUpdate)barrio.sombrasFijas(()=>renderer.render(scene,cam))
  else renderer.render(scene,cam)
 }
 function draw(delta=0){
  if(__TEST__&&window.lab?.paused)renderer.shadowMap.needsUpdate=true
  if(!cerrando&&!mundo.enModal)ctrl.update()
  if(!ocupado)mundo.paso(delta)
  if(!mundo.activo)mundo.huerto.aguaLibre(delta,mundo.techo.aguaLibre)
  const vista=mundo.llegada.camara||mundo.fotones.vista||camera
  if(modo!=='inicio'&&!ocupado&&!mundo.enModal){
   amiga.grupo.visible=pasoLibre()||(!juego.ensayo&&enCasa(estado))
   const inicio=rendimiento.activo?performance.now():0
   amiga.paso(delta)
   amiga.prepararVista(vista,renderer.domElement.height)
   if(inicio)rendimiento.registrar(performance.now()-inicio)
  }else amiga.prepararVista(vista,renderer.domElement.height)
  const frente=lluvia.paso(pasoLibre()?null:estado,delta)
  if(!ocupado)mundo.techo.paso(delta)
  // La cámara del notebook es fija. Conservar el último fondo hasta que
  // cambie el encuadre (llamada o resolución). El mundo sigue simulándose.
  if(!ocupado&&mundo.prologo.fondoPC())return
  jardin.paso(delta,clock.hour,frente,prefs.quieto)
  light(clock.hour,vista,frente)
  const modal=mundo.prologo.modal
  const reponer=mundo.fotones.aislar()
  try{dibujarEscena(vista,modal==='pc'?'notebook':modal||'recorrido',clock.hour,delta)}
  finally{reponer?.()}
  dibujarManos()
  if(filtros.activos&&!fluidez.pausados&&!mundo.enModal&&!mundo.camara.activa)filtros.aplicar(instante)
 }
 function dibujarManos(){
  if(ctrl.inHand&&!mundo.enModal){
   renderer.autoClear=false;renderer.clearDepth()
   renderer.render(ctrl.arms.scene,ctrl.arms.eye);renderer.autoClear=true
  }
  mundo.dibujar()
 }
 // En pausa basta una toma limpia al entrar o cambiar la resolución. Al
 // mover un filtro se reutiliza esa toma sin avanzar el turno ni el reloj.
 function mostrarAjustes(){
  if(!tomaPausa){
   renderer.render(scene,camera)
   dibujarManos()
  }
  filtros.aplicar(0,true,tomaPausa)
  tomaPausa=filtros.activos;vistaPendiente=false
 }
 function portada(delta){
  const mov=prefs.quieto?0:Math.sin(tiempo*.21)
  const a=exterior.aspect
  const distancia=a<1?10.3:Math.max(8.1,11.75*1.65/a)
  exterior.position.set(-distancia,1.54+mov*.04,2.34+mov*.23)
  exterior.lookAt(0,1.98+mov*.045,a<1?4.8:2.19+mov*.075)
  const visita=!menu.previa&&estado?.abierta
  barrio.paso(delta,{abierta:visita,cliente:visita?estado.cliente:null,vivero:estado?.vivero,portada:true})
  lluvia.paso(null,0,true);jardin.paso(delta,18.85,null,prefs.quieto)
  light(18.85,exterior);dibujarEscena(exterior,'portada',18.85,delta)
  if(filtros.activos)filtros.aplicar(instante)
 }
 let ultimoPaso=0,ultimaPuerta=false
 function frame(now){
  requestAnimationFrame(frame)
  puntero.cuadro()
  if(carga.activa)return
  if(__TEST__&&window.lab.paused){anterior=now;return}
  if(document.hidden||mundo.agenda.abierta||mundo.misiones.diario.abierta||banco.abierto||pausa&&!menu.previa&&!ocupado){
   anterior=now;acc=0;hud.visible(false)
   if(!document.hidden&&pausa&&vistaPendiente)mostrarAjustes()
   if(!pausa)suspenderMedicion()
   return
  }
  // El puntero, las fichas y la cesta siguen el refresco del monitor.
  // El reloj y la logística consumen el tiempo acumulado en el paso normal.
  const notebook=!ocupado&&mundo.prologo.enPC()
  if((notebook&&now-anterior<49)||!due(now,prefs.fps)){
   if(notebook)mundo.prologo.refrescarPC()
   return
  }
  const delta=anterior?Math.min(.4,Math.max(0,(now-anterior)/1000)):0;anterior=now
  if(mundo.ctx.bonsai.abierto||mundo.aereas.poda.dibujar()||mundo.inspeccion.dibujar(now)){suspenderMedicion();hud.visible(false);acc=0;return}
  if(personas.abierto){personas.paso(delta);return}
  if(meson.dibujar(now)){suspenderMedicion();hud.visible(false);acc=0;return}
  tiempo+=delta
  instante=now
  fachada.paso(prefs.quieto?0:delta);vitrina.paso(delta)
  if(modo==='inicio'||menu.previa){portada(delta);return}
  if(ocupado){draw();return}
  const e=pasoLibre()?null:estado
  if(mundo.selector.activa){
   suspenderMedicion();hud.visible(false);acc=0
   const vista=mundo.selector.vista||camera
   light(clock.hour,vista,clock.clima);renderer.render(scene,vista)
   return
  }
  if(!ctrl.turning&&!mundo.llegada.cine){
   const h=clock.natural;clock.step(delta)
   if(e&&clock.natural<h)juego.accion('amanecer')
   barrio.paso(delta,e||{});vivero.paso(delta)
  }
  acc+=delta
  while(acc>=dt){if(!mundo.enModal)ctrl.step();acc-=dt}
  draw(delta)
  if(mundo.enModal||mundo.camara.activa)suspenderMedicion()
  else registrarFPS(now)
  if(!mundo.enModal)hud.paso(pasoLibre()?null:estado,clock,guia,mundo.pista())
  hud.visible(!mundo.enModal)
  const p=ctrl.player
  musica.zona(p.x<0?'calle':p.x<8.4?'salon':'invernadero')
  musica.escena?.(clock.hour,e,mundo,ctrl.actuators.calle.t,clock.clima?.agua)
  if(p.gait>.5&&now-ultimoPaso>(ctrl.corriendo?213:290)&&!ctrl.turning){ultimoPaso=now;sonido('pasos')}
  const d=ctrl.actuators.calle.target
  if(d!==ultimaPuerta&&d)sonido('puerta')
  ultimaPuerta=d
  if(now-guardado>2600){guardarPosicion();guardado=now}
 }
 if(__TEST__)window.lab={amiga,musica,jardin,lluvia,vivero,meson,banco,juego,barrio,mundo,personas,menu,hud,T,building,scene,objects,ctrl,camera,clock,renderer,draw,filtros,pantalla,fluidez,paused:false,ir,accion,libre:()=>{ubicar(true);iniciarMundo(true)}}
 carga.avance(82)
 mostrarPortada()
 recibirPase(avisar)
 function enlaceJardinero(){
  if(ocupado||!menu.abierto||amigos.abierto)return
  if(location.hash==='#amigos'||correo.beta&&!location.hash)amigos.abrir()
  if(location.hash.startsWith('#jardinero=')&&codigo(location.hash))amigos.abrir(codigo(location.hash))
 }
 window.addEventListener('hashchange',enlaceJardinero)
 if(__TEST__&&location.hash==='#recorrido'){
  window.lab.libre();carga.ocultar();ocupado=false
 }else{
  await carga.etapa(86,'Iluminando la fachada y la vereda…')
  await primeraVista(portada)
  enlaceJardinero()
 }
 requestAnimationFrame(frame)
}
