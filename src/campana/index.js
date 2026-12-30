import {patronNombre} from './nombre.js'
import {registrarCultivo,migrar} from '../amigos/pasaporte.js'
import {intercambio} from '../amigos/envios.js'
import {actualizarPrensa,colaborar} from '../revistas/motor.js'
import {migrarLlamado} from '../agenda/vecinos.js'
import {agendar,actualizarAgenda} from '../agenda/motor.js'
import {hayRetiros} from '../agenda/comercio.js'
import {envioCata,moverCata,prepararCata} from '../prologo/envio.js'
import {repartir} from '../proveedor/reparto.js'
import {tiendaAmiga} from '../amiga/catalogo.js'
import {clavePartida} from './espacios.js'
import {operarFeria,validarFeria} from '../feria/motor.js'
import {terminarDia} from './jornada.js'
import {resolverFeria} from '../feria/venta.js'
import {activarDelegacion,balanceCampana} from './delegacion.js'
import {encargar,devolverEnvio,retirar as recibirEnvio,compostar} from '../proveedor/motor.js'
import {actualizarSellos,devolver} from '../auxilio/devolver.js'
import {observar,fotografiar,albumValido} from './herbario.js'
import {recibirCarta} from '../barrios/carta.js'
import {atenderLocal,apta} from './ventas.js'
import {hitos,destino,viajar,registrar,ventasRed,sedeActual} from './red.js'
import {bitacora,reanudar} from './jornada.js'
import {nuevaPartida,verificar} from '../logistica/persistencia.js'
import {asiento,congelar,exigir,local,idNuevo} from '../logistica/base.js'
import {cambiarCartel} from '../logistica/ventas.js'
import {porId,coincide,proximaVisita} from './catalogo.js'
import {crecer,hidratar} from './ciclo.js'
import {variedades,reabrir,pedir,recibir,sembrar,ponerEnVitrina,cobrar} from './comercio.js'
import {sincronizar,existencias,gestionar} from './vivero.js'

export {catalogo,porId,coincide} from './catalogo.js'
export const LICENCIA=69000
const dinero=n=>'$'+n.toLocaleString('es-CL')
const venta=(nombre,f)=>nombre+' · ¡Muchas gracias!  +'+dinero(f.precio)
const mismaFase=(p,f)=>exigir(p?.fase===f,'ETAPA','Ese paso ya se completó o todavía no está disponible.')

function identidad({nombre,fuente}){
 const limpio=typeof nombre==='string'?nombre.normalize('NFC').trim().replace(/ +/g,' '):''
 exigir(patronNombre.test(limpio)&&/[\p{L}\d]/u.test(limpio),'NOMBRE','Escribe un nombre de hasta 26 caracteres.')
 exigir(['jardin','romance','tinta'].includes(fuente),'FUENTE','Elige una de las tres tipografías.')
 return {nombre:limpio,fuente}
}
function comenzar(datos){
 const e=nuevaPartida()
 const id=globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
 e.campana={...identidad(datos),id,dia:1,abierta:false,restaurada:false,ventas:0,
  cliente:null,visita:null,turno:0,apertura:0,stock:[],pedidos:[]}
 // Fondo de caja de la florería luego de adquirir el local.
 const l=e.logistica
 if(datos.fisica){e.campana.fisica=true;return e}
 l.inicialCLP=l.saldoCLP=l.disponibleCLP=35000
 l.sugerencia={operacionCLP:l.saldoCLP,obrasCLP:0}
 return e
}
function comprobar(e,cargar=false){
 if(cargar){
  registrar(e)
  migrar(e)
  migrarLlamado(e.vivero)
  if(e.album)exigir(albumValido(e.album),'FOTO')
 }
 verificar(e)
 sincronizar(e)
 validarFeria(e.vivero)
 observar(e)
 actualizarPrensa(e,cargar)
 const a=e.campana
 identidad(a)
 exigir(a.id&&a.dia>0&&a.stock.length<=6&&a.pedidos.length<=6&&a.abierta===(local(e).cartel!=='cerrado'),'VERSION')
 exigir(ventasRed(e)===Object.keys(e.logistica.ventas).length,'CAJA')
 for(const item of a.stock)exigir(porId.has(item.especie)&&e.logistica.ofertas[item.id]?.especie===item.especie,'SIN_STOCK')
 for(const p of a.pedidos){
  exigir(porId.has(p.especie)&&['en camino','recibido','cultivo','listo'].includes(p.fase),'VERSION')
  if(p.cliente)exigir(e.logistica.encargos[p.encargo]?.estado==='pendiente','ETAPA')
  if(p.fase==='cultivo'||p.fase==='listo')exigir(p.ciclo?.cultivo.plantas[p.planta],'VERSION')
 }
 return e
}
function publicar(e){
 if(!e)return null
 const {id,nombre,fuente,cliente,dia,abierta,restaurada,ventas,pedidos}=e.campana
 return congelar(structuredClone({id,nombre,fuente,cliente,dia,abierta,restaurada,stock:existencias(e),ventas,vivero:e.vivero,
  correspondencia:e.correspondencia,agenda:e.campana.agenda,mascotas:e.campana.mascotas,mundo:e.campana.mundo,mercado:e.campana.mercado,fisica:e.campana.fisica,ausente:e.campana.ausente,
  tiempo:e.reloj.cultivoSeg,reparto:e.campana.reparto,envios:e.campana.envios||[],balance:balanceCampana(e),sede:sedeActual(e),hitos:hitos(e),herbario:e.herbario,pegatinas:e.pegatinas,pegadas:e.pegadas,album:e.album,prensa:e.prensa,saldo:e.logistica.disponibleCLP,revision:e.revision,
  pedidos:pedidos.map(({ciclo,...resto})=>({...resto,etapa:ciclo?.cultivo.plantas[ciclo.id]?.fase??null}))}))
}
function actuar(ctx,tipo,datos){
 const {e}=ctx,a=e.campana,cliente=a.cliente
 const pedido=a.pedidos.find(p=>datos.id===p.id)
 const f=porId.get(datos.especie)
 const cambiarFecha=()=>{
  if(a.cambioPendiente){a.dia++;delete a.cambioPendiente}
 }
 const terminar=()=>{a.ultimaVisita=cliente.nombre;a.turno++;a.visita=null}
 const retirar=()=>{a.pedidos=a.pedidos.filter(p=>p!==pedido)}
 if(tipo==='nueva')return 'Bienvenido a '+a.nombre+'.'
 if(tipo==='pegar'){
  const k=datos.clave
  exigir(a.fisica&&typeof k==='string'&&Object.hasOwn(e.pegatinas,k)&&!e.pegadas?.[k],'ETAPA','Revisa las pegatinas pendientes.')
  ;(e.pegadas??={})[k]=true
  return 'Pegatina colocada'
 }
 if(tipo==='correspondencia')return intercambio(e,datos)
 if(tipo==='revista')return colaborar(ctx,datos)
 if(tipo==='agenda')return agendar(e,datos)
 if(tipo==='fotografiar')return fotografiar(e,datos)
 if(tipo==='delegar')return activarDelegacion(ctx,datos)
 if(tipo==='paqueteCata')return moverCata(e,datos)
 if(tipo==='reparto')return repartir(ctx,datos)
 if(tipo==='encargarInsumos')return encargar(ctx,datos,publicar(e))
 if(tipo==='devolverEnvio')return devolverEnvio(ctx,datos)
 if(tipo==='recibirEnvio')return recibirEnvio(ctx,datos)
 if(tipo==='puesto'){
  if(['cobrar','pasar'].includes(datos.accion))return resolverFeria(ctx,datos)
  return operarFeria(ctx,datos)
 }
 if(tipo==='mascotas')return tiendaAmiga(ctx,datos)
 if(tipo==='compostar')return compostar(ctx,datos)
 if(tipo==='carta')return recibirCarta(ctx,datos)
 if(tipo==='viajar'){
  const mensaje=viajar(ctx,datos)
  migrarLlamado(e.vivero)
  return mensaje
 }
 if(tipo==='devolverSobre')return devolver(ctx,datos)
 if(tipo==='vivero'){
  const caja=datos.orden?.tipo==='regalo'&&envioCata(a)
  if(caja)exigir(caja.ubicacion==='meson'&&a.mundo.prologo?.instalado&&a.mundo.prologo.paso===6,'ENTREGA','Abre el regalo de Cata sobre el mesón negro.')
  const mensaje=gestionar(ctx,datos)
  if(caja)caja.recibido=true
  if(a.fisica&&['comprar','plantar'].includes(datos.orden.tipo))actualizarSellos(ctx,datos.orden)
  return mensaje
 }
 if(tipo==='local')return atenderLocal(ctx,datos)
 if(tipo==='bitacora'||tipo==='equipo'){
  const msg=bitacora(ctx,datos,tipo==='equipo')
  // Equipo recibido por el buzón o antes de existir el reparto del regalo.
  if(a.mundo.prologo?.llamada===3&&!e.vivero.regalo)prepararCata(e)
  if(datos.salir){
   a.ausente??=Math.max(a.ultimoUTC||0,Date.now())
   if(a.abierta&&!a.mercado?.acuerdo){
    cambiarCartel(ctx,{estado:'cerrado'})
    a.abierta=false
    cambiarFecha()
   }
  }
  return msg
 }
 if(tipo==='reanudar')return reanudar(ctx,datos.ahora)
 if(tipo==='amanecer'){
  if(a.abierta){a.cambioPendiente=true;return ''}
  a.dia++;return 'Día '+a.dia
 }
 if(tipo==='licencia'){
  const nuevo=identidad(datos)
  exigir(nuevo.nombre!==a.nombre||nuevo.fuente!==a.fuente,'IGUAL','El letrero ya está registrado así.')
  asiento(ctx,'licencia',-LICENCIA,nuevo.nombre)
  Object.assign(a,nuevo)
  // Evitar una partida sin salida si se invirtió hasta el último peso.
  if(!a.mercado&&a.restaurada&&!existencias(e).length&&!a.pedidos.length&&e.logistica.saldoCLP<porId.get('lactuca_sativa_hoja').costo){
   ponerEnVitrina(ctx,{planta:idNuevo(e.logistica,'planta'),especie:'lactuca_sativa_hoja',costo:0})
   return 'Licencia registrada. Cata dejó una lechuga para reponer la vitrina.'
  }
  return 'Licencia registrada · '+a.nombre
 }
 if(tipo==='restaurar'){
  exigir(!a.restaurada,'ETAPA','El local ya está restaurado.')
  reabrir(ctx,!!datos.fisica)
  return '¡La florería está lista! Ya puedes abrir.'
 }
 if(tipo==='dormir'){
  exigir(!a.abierta&&!cliente&&!a.mercado?.acuerdo,'ETAPA','Cierra la tienda y termina la atención antes de irte.')
  if(a.fisica)return terminarDia(ctx,datos)
 }
 exigir(a.restaurada,'ETAPA','Primero restaura la tienda.')
 if(tipo==='abrir'||tipo==='cerrar'||tipo==='dormir'){
  const abrir=tipo==='abrir'
  exigir(tipo==='dormir'||a.abierta!==abrir,'ETAPA','El cartel ya está en esa posición.')
  const fisica=abrir&&a.mercado&&Object.values(e.vivero.plantas).some(p=>apta(p)&&p.precio>0&&a.mercado.expuestas?.includes(p.id))
  const retiros=abrir&&!!datos.retiros
  if(retiros)exigir(hayRetiros(a),'ETAPA','No hay retiros para esta apertura.')
  if(a.mercado&&abrir)a.mercado.soloRetiros=retiros
  cambiarCartel(ctx,{estado:retiros?'retiros':abrir?'abierto':'cerrado'},fisica)
  a.abierta=abrir
  if(abrir)a.apertura++
  else cambiarFecha()
  if(tipo!=='dormir')return retiros?'Abierto solo para retiros.':abrir?'¡Abrimos!':'La tienda está cerrada.'
  a.dia++
  e.reloj.cultivoSeg+=2880
  const regados=a.pedidos.filter(p=>p.regada)
  for(const p of regados)crecer(p)
  const listos=regados.filter(p=>p.fase==='listo').length
  return 'Día '+a.dia+(listos?' · '+(listos===1?'Una planta lista':listos+' plantas listas'):' · Buenos días.')
 }
 if(['vender','encargar','pasar'].includes(tipo)){
  exigir(a.abierta&&cliente&&!cliente.rescate&&datos.cliente===cliente.id,'CLIENTE','Espera al siguiente cliente.')
  if(tipo==='pasar'){
   if(cliente.pedido)a.pedidos.find(p=>p.id===cliente.pedido).pospuesto=a.apertura
   else terminar()
   return cliente.nombre+' · '+(cliente.pedido?'Volveré cuando abras otra vez.':'Gracias, vuelvo otro día.')
  }
  exigir(!cliente.pedido,'RETIRO','Busca el pedido en la página de encargos.')
  exigir(coincide(f,cliente),'INCOMPATIBLE',cliente.nombre+' · Busco otra cosa. ¿Qué más tienes?')
  const planta=existencias(e).find(x=>x.especie===f.id)
  if(tipo==='vender'){
   exigir(planta,'SIN_STOCK','No queda en vitrina. Puedes pedirla para más adelante.')
   if(planta.origen==='vivero')gestionar(ctx,{orden:{tipo:'vender',lugar:planta.lugar,id:planta.ejemplar}},cliente,f.precio)
   else cobrar(ctx,planta.id,cliente.id)
   terminar()
   return venta(cliente.nombre,f)
  }
  exigir(!planta,'EN_VITRINA','Ya tienes ese ejemplar en vitrina.')
  pedir(ctx,f,cliente)
  terminar()
  return cliente.nombre+' · ¡Gracias! Volveré cuando esté lista.'
 }
 if(tipo==='comprar'){
  exigir(f,'INCOMPATIBLE','Selecciona una ficha del libro.')
  pedir(ctx,f,null)
  return 'Pedido para vitrina · '+f.nombre
 }
 if(tipo==='recibir'){
  mismaFase(pedido,'en camino')
  recibir(ctx,pedido)
  return 'Llegó el pedido de '+porId.get(pedido.especie).nombre+'.'
 }
 if(tipo==='sembrar'){
  mismaFase(pedido,'recibido')
  sembrar(ctx,pedido)
  return 'Ya está en tierra. Dale su primer riego.'
 }
 if(tipo==='regar'){
  mismaFase(pedido,'cultivo')
  exigir(!pedido.regada,'ETAPA','El riego de hoy ya está hecho.')
  hidratar(pedido)
  return 'Riego listo. Crecerá al terminar la jornada.'
 }
 if(tipo==='entregar'||tipo==='exhibir'){
  mismaFase(pedido,'listo')
  const ficha=porId.get(pedido.especie)
  if(tipo==='entregar'){
   exigir(pedido.cliente&&a.abierta&&cliente?.pedido===pedido.id,'RETIRO','Espera a que venga a retirarla quien hizo el encargo.')
   ponerEnVitrina(ctx,pedido)
   cobrar(ctx,pedido.planta,pedido.comprador,pedido.encargo)
   retirar()
   return venta(pedido.cliente,ficha)
  }
  exigir(!pedido.cliente,'RETIRO','Hay un cliente esperando ese encargo.')
  ponerEnVitrina(ctx,pedido)
  retirar()
  return ficha.nombre+' ya está en vitrina.'
 }
 exigir(false,'DESCONOCIDA','Acción no disponible.')
}

export function almacenamiento(){
 try{return globalThis.localStorage}catch{return null}
}
export function crearCampana({almacen=almacenamiento(),espacio=1,firma=()=>null}={}){
 const clave=clavePartida(espacio)
 let actual=null, persistente=!!almacen, anterior=null
 const vistas=new Set()
 try{anterior=almacen?.getItem(clave)??null}
 catch{persistente=false}
 let vista=null
 if(anterior)try{
  actual=comprobar(JSON.parse(anterior),true)
  vista=publicar(actual)
 }catch{actual=null}
 function notificar(){
  vista=publicar(actual)
  for(const fn of vistas)try{fn(vista)}catch(err){console.error('Vista de la florería',err)}
 }
 function accion(tipo,datos={}){
  try{
   if(tipo==='nueva')exigir(!actual&&anterior===null,'OCUPADO','Elige un espacio libre para crear una campaña.')
   exigir(tipo==='nueva'||actual,'ETAPA','Inicia una campaña.')
   if(tipo==='correspondencia')exigir(persistente,'ESPACIO','Guarda la partida en el dispositivo antes de intercambiar plantas.')
   const e=tipo==='nueva'?comenzar(datos):structuredClone(actual)
   const c={opId:'jornada-'+(e.revision+1),tipo}
   const mensaje=actuar({e,c,eventos:[],variedades},tipo,datos)
   registrarCultivo(e,actual,tipo,datos,tipo==='vivero'&&(datos.orden?.tipo==='plantar'||datos.orden?.accion==='adoptar')?firma():null)
   actualizarAgenda(e,actual)
   registrar(e,actual,tipo)
   e.revision++
   comprobar(e)
   e.campana.cliente=proximaVisita(e,existencias(e))
   // Caja, encargos, nombre y cultivo se escriben juntos. Una pestaña
   // desactualizada no puede sobrescribir los cobros de la anterior.
   if(persistente){
    try{
     const ultima=almacen.getItem(clave)
     if(ultima!==anterior)return {ok:false,codigo:'REVISION',mensaje:'La partida cambió en otra pestaña. Vuelve a cargarla.',persistente,s:vista?.vivero}
     const texto=JSON.stringify(e)
     almacen.setItem(clave,texto)
     anterior=texto
    }catch(err){
     if(tipo==='correspondencia'||tipo==='revista'||err?.name==='QuotaExceededError'&&tipo!=='fotografiar')return {ok:false,codigo:'ESPACIO',mensaje:'No hay espacio para guardar. Libera espacio y vuelve a intentarlo.'}
     if(tipo==='fotografiar')return {ok:false,codigo:'ESPACIO',mensaje:'No hay espacio para esta foto. La partida sigue intacta.'}
     persistente=false
    }
   }
   actual=e
   notificar()
   return {ok:true,mensaje,persistente,s:vista.vivero}
  }catch(err){
   if(!err.codigo)throw err
   return {ok:false,codigo:err.codigo,mensaje:err.codigo==='SIN_SALDO'?'Falta dinero en caja.':err.message,persistente,s:vista?.vivero}
  }
 }
 return {accion,get ocupado(){return anterior!==null||!!actual},destino:(k,lugar)=>destino(actual,k,lugar),leer:()=>vista,get persistente(){return persistente},
  get textoGuardado(){return anterior},
  suscribir(fn){vistas.add(fn);return ()=>vistas.delete(fn)}}
}
