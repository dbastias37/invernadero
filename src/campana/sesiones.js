import {diaDeCompost} from '../obras/practica.js'
import {diaDePoda} from '../aereas/practica.js'
import {almacenamiento,crearCampana} from './index.js'
import {claveAmiga,claveMarcadores,clavePartida,clavePlano,claveRetorno,claveVisita,espacios} from './espacios.js'
import {claves as sedes} from './caja.js'
import {borrarOriginales} from './originales.js'
import {diaDeFeria} from '../feria/practica.js'
import {esDemo} from '../demo/edicion.js'

const fallo=mensaje=>({ok:false,mensaje})
const salir='Sal de la campaña antes de elegir otra.'
const cambio='Este espacio cambió. Vuelve a elegir una campaña.'

// Solo una sesión puede recibir acciones. La selección se vuelve a leer al
// confirmar para detectar otra pestaña que haya ocupado el espacio entretanto.
export function sesiones(almacen=almacenamiento(),firma=()=>null){
 const oyentes=new Set(),temporales=new Map(),lecturas=new WeakMap()
 let actual=null,espacio=null,desconectar
 const emitir=e=>{for(const fn of oyentes)fn(e)}
 const consultar=n=>temporales.get(n)??crearCampana({almacen,espacio:n,firma})
 function listar(){
  return espacios.map(n=>{
   const juego=consultar(n),e=juego.leer()
   const ficha={n,ocupado:juego.ocupado,temporal:!juego.persistente,
    partida:e&&{id:e.id,nombre:e.nombre,dia:e.dia,saldo:e.saldo}}
   // Solo se admite la ficha que se mostró, incluso si el archivo era ilegible.
   if(ficha.ocupado)lecturas.set(ficha,{n,id:e?.id,texto:juego.textoGuardado,temporal:temporales.get(n)?.leer()})
   return ficha
  })
 }
 function comparteId(n,id){
  return espacios.some(otro=>{
   if(otro===n)return false
   if(temporales.get(otro)?.leer()?.id===id)return true
   const texto=almacen?.getItem(clavePartida(otro))
   try{return JSON.parse(texto)?.campana?.id===id}catch{return false}
  })
 }
 function borrar(ficha){
  if(actual)return fallo(salir)
  const vista=lecturas.get(ficha)
  if(!vista)return fallo(cambio)
  const {n,id,texto,temporal}=vista,clave=clavePartida(n)
  if(temporales.get(n)?.leer()!==temporal)return fallo(cambio)
  const error='No se pudo borrar la partida. Revisa el almacenamiento del dispositivo.'
  // Primero comprobar y quitar el guardado. Si falla, conservar sus anexos.
  if(texto!==null)try{
   if(almacen.getItem(clave)!==texto)return fallo(cambio)
   almacen.removeItem(clave)
   if(almacen.getItem(clave)!==null)return fallo(error)
  }catch{return fallo(error)}
  temporales.delete(n)
  lecturas.delete(ficha)
  const r={ok:true}
  try{
   if(texto!==null)almacen.removeItem(claveVisita(n))
   if(typeof id==='string'&&/^[\w-]{1,88}$/.test(id)&&!comparteId(n,id)){
    if(almacen){
     for(const sede of Object.keys(sedes))almacen.removeItem(clavePlano(id,sede))
     for(const llave of [claveAmiga,claveMarcadores,claveRetorno])almacen.removeItem(llave(id))
    }
    r.originales=borrarOriginales(id,texto!==null).then(()=>true,()=>false)
   }
  }catch{r.mensaje='Espacio '+n+' libre. No se pudieron quitar todos los datos asociados.'}
  return r
 }
 function activar(j,n){
  actual=j;espacio=n
  desconectar=j.suscribir(emitir)
  emitir(j.leer())
  return {ok:true}
 }
 function abrir(n,id){
  if(actual)return fallo(salir)
  if(!espacios.includes(n))return fallo(cambio)
  const j=consultar(n)
  if(!j.leer()||j.leer().id!==id)return fallo(cambio)
  if(esDemo()&&j.leer().sede!=='hoja'){
   // El viaje ordinario conserva la otra sede y comprueba los cobros pendientes.
   const regreso=j.accion('viajar',{destino:'hoja'})
   if(!regreso.ok)return fallo('Esta partida se conserva en '+j.destino(j.leer().sede).nombre+'. Para volver a la demo, regresa al primer local desde la edición completa. '+regreso.mensaje)
  }
  return activar(j,n)
 }
 function accion(tipo,datos={}){
  if(tipo!=='nueva')return actual?.accion(tipo,datos)??fallo('Elige una campaña.')
  if(actual)return fallo(salir)
  const n=datos.espacio
  if(!espacios.includes(n))return fallo('Elige un espacio libre.')
  const j=consultar(n)
  if(j.ocupado)return fallo(cambio)
  const r=j.accion(tipo,datos)
  if(r.ok)activar(j,n)
  return r
 }
 function practicar(tipo){
  if(actual)throw new Error(salir)
  let dato=JSON.stringify(tipo==='compost'?diaDeCompost():tipo==='aereas'?diaDePoda():diaDeFeria())
  const j=crearCampana({almacen:{getItem:()=>dato,setItem:(_,v)=>{dato=v}}})
  if(tipo!=='compost'){
   const r=j.accion('abrir')
   if(!r.ok)throw Error(r.mensaje)
  }
  activar(j,null)
  return j.leer()
 }
 function cerrar(){
  if(espacio&&!actual.persistente)temporales.set(espacio,actual)
  desconectar?.();desconectar=null;actual=null;espacio=null
 }
 return {listar,abrir,borrar,accion,practicar,cerrar,leer:()=>actual?.leer()??null,
  destino:(...a)=>actual?.destino(...a),
  get espacio(){return espacio},get persistente(){return !!actual?.persistente},
  get ensayo(){return !!actual&&espacio===null},
  suscribir(fn){oyentes.add(fn);return ()=>oyentes.delete(fn)}}
}
