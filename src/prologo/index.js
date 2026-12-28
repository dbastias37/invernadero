import {T} from '../art.js'
import {planoMeson} from './meson.js'
import {escritorio} from './mesa.js'
import {tienda} from './pantalla.js'
import {paquete} from './caja.js'
import {insigniaCata} from './aviso.js'
import {telefono} from './cata.js'
import {envioCata} from './envio.js'
import {listo} from './pedido.js'

export function crearPrologo(ctx){
 const {ctrl,camera,canvas,objects,avisar,sonido}=ctx
 const pc=escritorio(objects.get('pc')),mesa=objects.get('meson'),tel=telefono(ctx,alResponder)
 const caja=paquete(ctx,terminar),catalogo=tienda(ctx,pc,{llamar:tel.llamar,cerrar,recibir})
 const insignia=insigniaCata(ctx,pc)
 const plano=planoMeson(ctx,mesa,instalar)
 const p=()=>ctx.datos.prologo,c=()=>ctx.datos.compras
 const entregada=()=>ctx.juego.leer().vivero.regalo
 let modal='',activo=false
 const envio=()=>envioCata(ctx.juego.leer())
 const paquetes=['meson','almaciguero','saco','pala','regadera','vivero-0','vivero-1','vivero-2','vivero-3','martillo']
 function sincronizar(){
  const a=c(),recibida=entregada()
  const instalado=a.meson&&p().instalado
  const visible={meson:instalado,almaciguero:a.bandeja&&instalado,saco:a.tierra||ctx.juego.leer().vivero.medio?.mezcla,martillo:a.kit||ctx.juego.leer().vivero.medio?.martillo}
  for(const id of paquetes)objects.get(id).node.visible=id in visible?!!visible[id]:recibida
  mesa.node.updateWorldMatrix(true,true)
 }
 function recibir(){
  sincronizar()
  if(!listo(c())&&!plano.pendiente())return
  if(listo(c())&&!p().llamada&&!entregada())tel.llamar()
  if(plano.pendiente())avisar('Entra al invernadero para colocar el mesón.')
  else if(ctx.ultimoPedido)avisar(ctx.ultimoPedido)
  ctx.ultimoPedido=''
 }
 function terminar(){
  cerrar();caja.ocultar();sincronizar()
  sonido('elegir')
  avisar('Regalo de Cata · Pala, regadera y seis sobres en la repisa del fondo.')
 }
 function cerrar(){
  if(!modal)return
  const correo=modal==='pc'&&catalogo.correo
  if(modal==='caja')caja.cerrar()
  if(modal==='pc'){pc.retirar();catalogo.ocultar();catalogo.escritorio.reposo()}
  modal='';canvas.style.cursor='';ctx.modal(false);ctrl.look();ctx.guardar()
  if(correo)avisar('Vuelve al notebook con E y abre Tienda para pedir tus insumos.')
 }
 function abrirPC(correo=false){
  insignia.ocultar()
  ctx.datos.apagado=false;pc.cerrarTapa(0)
  modal='pc';ctx.modal(true)
  catalogo.abrir(correo);pc.acercar(camera,tel.visible)
 }
 function abrirCaja(){
  if(!caja.abrir())return
  if(!tel.enLlamada)tel.ocultar()
  modal='caja';ctx.modal(true);sonido('hoja')
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)canvas.animate([{opacity:0},{opacity:1}],{duration:400,easing:'ease-out'})
 }
 function iniciar(){
  activo=true;modal='';catalogo.reiniciar()
  if(entregada())Object.assign(p(),{correo:true,llamada:3,paso:7,instalado:true,avisada:true})
  plano.iniciar()
  pc.cerrarTapa(ctx.datos.apagado?1:0);pc.mostrar(true);catalogo.escritorio.reposo();sincronizar();tel.iniciar()
  if(!p().correo){
   const punto=pc.pantalla.localToWorld(new T.Vector3())
   const lugar=pc.pantalla.localToWorld(new T.Vector3(0,0,.99))
   ctrl.player.x=lugar.x;ctrl.player.z=lugar.z
   ctx.mirar(punto.x,punto.y,punto.z)
   abrirPC(true)
  }
  if(listo(c())&&!entregada()&&!p().llamada)tel.llamar()
 }
 function salir(){
  insignia.ocultar();plano.salir();cerrar();activo=false;pc.mostrar(false);tel.ocultar();caja.ocultar()
  for(const id of paquetes)objects.get(id).node.visible=true
 }
 function instalar(){
  sincronizar();ctx.guardar()
  if(caja.llevando)avisar('Apunta al mesón negro y deja la caja de Cata con E.')
 }
 function mover(accion,numero){
  if(ctx.guardar()===false)return
  const r=ctx.juego.accion('paqueteCata',{accion,numero})
  if(r.ok){ctx.reparto.actualizar();sonido('hoja')}
  avisar(r.mensaje)
 }
 function recoger(numero){
  const falta=!listo(c())?'Primero abre el pedido de Casa&Jardín.':p().llamada!==3?'Termina la llamada con Cata.':''
  return {id:'recoger-cata',prioridad:140,texto:falta?'Cata · Concepción · '+falta:'E · Tomar la caja de Cata · Desde Concepción',
   usar:()=>falta?avisar(falta):mover('tomar',numero)}
 }
 function foco(){
  if(!activo||modal||ctx.util&&!caja.llevando)return null
  if(plano.pendiente())return plano.foco()
  if(ctrl.moving)return null
  const o=ctx.hit()?.o,id=o?.id||ctrl.hover
  if(caja.llevando){
   const puerta=ctx.hit()?.door
   if(puerta)return {id:'pasar-cata',texto:'E · '+(ctrl.actuators[puerta].target?'Cerrar':'Abrir')+' puerta',usar:()=>ctrl.dispatch({door:puerta})}
   if(o===mesa||o?.parent===mesa||id==='meson')return {id:'apoyar-cata',texto:'E · Dejar la caja de Cata en el mesón negro',usar:()=>mover('apoyar',envio().numero)}
   return {id:'llevar-cata',texto:'Lleva la caja de Cata al mesón negro del invernadero.'}
  }
  if(id==='pc'||id==='escritorio'&&ctrl.hover==='pc')return {
   id:'notebook',prioridad:100,texto:'E   Notebook   ·   Escritorio',usar:()=>abrirPC()
  }
  if(!c().meson||!(o===mesa||o?.parent===mesa||ctrl.hover==='meson'))return null
  if(caja.visible)return {id:'cata',prioridad:111,texto:'E   Abrir la caja de Cata',usar:abrirCaja}
  return null
 }
 const enTienda=()=>modal==='pc'&&!catalogo.correo&&catalogo.escritorio.app==='Insumos'
 function fondoTienda(){
  if(!enTienda()){pc.retirar();return false}
  return pc.proyectar(camera,canvas)
 }
 function paso(dt){
  tel.paso(dt)
  if(tel.visible||modal||caja.llevando||plano.pendiente())insignia.ocultar()
  else insignia.paso()
  if(modal==='pc'){pc.acercar(camera,tel.visible);catalogo.paso?.(dt)}
  caja.paso(dt)
  if(!p().avisada&&!modal&&p().llamada===3&&!ctrl.moving&&!caja.llevando&&envio()?.suelo)tel.entrega()
 }
 function objetivo(){
  if(plano.pendiente())return 'Entra al invernadero y apunta el plano del mesón al piso.'
  if(entregada())return null
  if(tel.enLlamada)return 'Cata está en línea. Responde con 1 o 2.'
  if(!listo(c()))return 'Notebook del invernadero · Pide mesón y bandeja con saco o discos de turba.'
  if(caja.llevando)return 'Lleva la caja de Cata al mesón negro del invernadero.'
  if(caja.visible)return 'Abre la caja de Cata sobre el mesón negro con E.'
  return envio()?.suelo?'Recoge la caja de Cata en la vereda.':'Espera la caja de Cata en la vereda.'
 }
 function alResponder(){
  if(p().llamada===3&&!entregada())sincronizar()
 }
 function tecla(k){
  if(tel.tecla(k))return true
  if(plano.pendiente()&&k==='KeyR'){plano.girar();return true}
  return k==='KeyM'&&tel.fotoVenta()
 }
 const capturar=e=>{e.preventDefault();e.stopImmediatePropagation()}
 window.addEventListener('keydown',e=>{
  if(!activo||!modal||e.target.closest?.('#pruebaPortada'))return
  if(modal==='pc'&&catalogo.campoWiki(e)&&!['Escape','Enter','Tab'].includes(e.code)){
   e.stopImmediatePropagation()
   return
  }
  if(e.altKey||e.metaKey||e.ctrlKey)return
  capturar(e)
  if(e.repeat&&!catalogo.buscando)return
  const k=e.code
  if(modal==='caja'){
   if(k==='Escape')cerrar()
   else caja.tecla(k)
   return
  }
  if(!catalogo.buscando&&tecla(k))return
  catalogo.tecla(e)
 },true)
 window.addEventListener('keyup',e=>{
  if(!modal||e.target.closest?.('#pruebaPortada'))return
  if(modal==='caja'&&e.code.startsWith('Arrow'))caja.tecla('')
  capturar(e)
 },true)
 for(const tipo of ['pointerdown','pointermove','pointerup','pointercancel'])window.addEventListener(tipo,e=>{
  if(!activo||!modal||e.target.closest?.('.cata-tel, #pruebaPortada'))return
  if(modal==='caja')caja.puntero(e)
  else if(tipo==='pointermove'||tipo==='pointerdown'&&e.button===0)catalogo.apuntar(e,tipo==='pointerdown')
  capturar(e)
 },true)
 window.addEventListener('wheel',e=>{
  if(!modal||e.target.closest?.('#pruebaPortada'))return
  if(modal==='pc')catalogo.mover(Math.sign(e.deltaY),e)
  capturar(e)
 },{capture:true,passive:false})
 window.addEventListener('blur',()=>{
  if(modal==='caja'){caja.tecla('');caja.puntero({type:'pointercancel'})}
 })
 return {enTienda,fondoTienda,refrescarTienda:()=>catalogo.paso(0),recoger,mostrarPaquete:caja.mostrar,get llevando(){return caja.llevando},cerrarTapa:pc.cerrarTapa,...(__TEST__?{pc,catalogo}:{}),iniciar,salir,foco,paso,tecla,objetivo,recibir,cerrar,pausa(v){if(v)insignia.ocultar();tel.pausa(v)},get respondiendo(){return activo&&tel.respondiendo},get ubicando(){return activo&&plano.pendiente()},get modal(){return modal}}
}
