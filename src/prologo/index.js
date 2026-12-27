import {T} from '../art.js'
import {planoMeson} from './meson.js'
import {escritorio} from './mesa.js'
import {tienda} from './pantalla.js'
import {paquete} from './caja.js'
import {telefono} from './cata.js'
import {listo} from './pedido.js'

export function crearPrologo(ctx){
 const {ctrl,camera,canvas,objects,avisar,sonido}=ctx
 const pc=escritorio(objects.get('pc')),mesa=objects.get('meson'),tel=telefono(ctx,alResponder)
 const caja=paquete(ctx,terminar),catalogo=tienda(ctx,pc,{llamar:tel.llamar,cerrar,recibir,voz:tel.voz})
 const plano=planoMeson(ctx,mesa,instalar)
 const p=()=>ctx.datos.prologo,c=()=>ctx.datos.compras
 const entregada=()=>ctx.juego.leer().vivero.regalo
 let modal='',activo=false,pendiente=false
 const paquetes=['meson','almaciguero','saco','pala','regadera','vivero-0','vivero-1','vivero-2','vivero-3','martillo']
 function sincronizar(){
  const a=c(),recibida=entregada()
  const instalado=a.meson&&p().instalado
  const visible={meson:instalado,almaciguero:a.bandeja&&instalado,saco:a.tierra||ctx.juego.leer().vivero.medio?.mezcla,martillo:a.kit||ctx.juego.leer().vivero.medio?.martillo}
  for(const id of paquetes)objects.get(id).node.visible=id in visible?!!visible[id]:recibida
  const enMesa=!!(listo(a)&&p().instalado&&p().llamada===3&&!recibida)
  caja.mostrar(enMesa)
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
  cerrar();sincronizar()
  sonido('elegir')
  avisar('Regalo de Cata · Pala, regadera y seis sobres en la repisa del fondo.')
 }
 function cerrar(){
  if(!modal)return
  tel.voz.callar()
  const correo=modal==='pc'&&catalogo.correo
  if(modal==='caja')caja.cerrar()
  if(modal==='pc'){catalogo.ocultar();catalogo.escritorio.reposo()}
  modal='';canvas.style.cursor='';ctx.modal(false);ctrl.look();ctx.guardar()
  if(correo)avisar('Vuelve al notebook con E y abre Tienda para pedir tus insumos.')
 }
 function abrirPC(correo=false){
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
  activo=true;modal='';pendiente=false;catalogo.reiniciar()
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
  plano.salir();cerrar();activo=false;pc.mostrar(false);tel.ocultar();caja.mostrar(false)
  for(const id of paquetes)objects.get(id).node.visible=true
 }
 function instalar(){
  sincronizar();ctx.guardar()
  if(caja.visible)pendiente=true
 }
 function foco(){
  if(!activo||modal||ctx.util)return null
  if(plano.pendiente())return plano.foco()
  if(ctrl.moving)return null
  const o=ctx.hit()?.o,id=o?.id||ctrl.hover
  if(id==='pc'||id==='escritorio'&&ctrl.hover==='pc')return {
   id:'notebook',prioridad:100,texto:'E   Notebook   ·   Escritorio',usar:()=>abrirPC()
  }
  if(!c().meson||!(o===mesa||o?.parent===mesa||ctrl.hover==='meson'))return null
  if(caja.visible)return {id:'cata',prioridad:111,texto:'E   Abrir la caja de Cata',usar:abrirCaja}
  return null
 }
 function paso(dt){
  tel.paso(dt)
  if(modal==='pc'){pc.acercar(camera,tel.visible);catalogo.paso?.(dt)}
  if(modal==='caja')caja.paso(dt)
  if(pendiente&&!modal&&!ctrl.moving){pendiente=false;tel.entrega()}
 }
 function objetivo(){
  if(plano.pendiente())return 'Entra al invernadero y apunta el plano del mesón al piso.'
  if(entregada())return null
  if(tel.enLlamada)return 'Cata está en línea. Responde con 1 o 2.'
  if(!listo(c()))return 'Notebook del invernadero · Pide mesón y bandeja con saco o discos de turba.'
  return 'Hay un paquete de Cata sobre el mesón negro. Acércate y usa E.'
 }
 function alResponder(){
  if(p().llamada===3&&!entregada()){sincronizar();pendiente=caja.visible}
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
  tel.voz.callar()
  if(modal==='caja'){caja.tecla('');caja.puntero({type:'pointercancel'})}
 })
 return {cerrarTapa:pc.cerrarTapa,...(__TEST__?{pc,catalogo}:{}),iniciar,salir,foco,paso,tecla,objetivo,recibir,cerrar,pausa:tel.pausa,get respondiendo(){return activo&&tel.respondiendo},get ubicando(){return activo&&plano.pendiente()},get modal(){return modal}}
}
