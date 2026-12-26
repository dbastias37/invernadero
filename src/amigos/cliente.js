import {identificador} from './pasaporte.js'
import {codigoValido,empaquetar} from './paquete.js'
import {impedimento} from './envios.js'

const predeterminado='http://127.0.0.1:8787'
const sesion='invernadero.correo.sesion.v1',perfilLocal='invernadero.jardinero.v1'
const beta=typeof __BETA__!=='undefined'&&__BETA__
const enServidor=()=>beta||location.protocol==='http:'&&location.hostname==='127.0.0.1'
export function codigo(valor){
 const s=valor.trim().split('#jardinero=').at(-1).toUpperCase().replace(/[ -]/g,'')
 return codigoValido(s)?s:null
}
export function crearCliente(){
 const base=enServidor()?location.origin:predeterminado
 let login,local,conexion
 try{
  local=JSON.parse(localStorage.getItem(perfilLocal))
  const datos=JSON.parse(sessionStorage.getItem(sesion))
  if(datos?.base===base&&codigoValido(datos.perfil?.id))login=datos
 }catch{}
 function sesionar(r){
  login=r?{base,perfil:r.perfil,token:r.token}:null
  try{
   if(login)sessionStorage.setItem(sesion,JSON.stringify(login))
   else sessionStorage.removeItem(sesion)
  }catch{}
 }
 async function pedir(accion,datos={}){
  const headers={'Content-Type':'application/json'}
  if(login?.token)headers.Authorization='Bearer '+login.token
  const control=new AbortController(),tope=setTimeout(()=>control.abort(),beta?45000:9000)
  let r,json
  try{
   r=await fetch(base+'/correo',{method:'POST',headers,credentials:beta?'same-origin':'omit',redirect:'error',signal:control.signal,
    body:JSON.stringify({...datos,accion})})
   json=await r.json()
  }catch{
   if(beta)throw Error('No se pudo contactar con el correo. Comprueba Internet y vuelve a abrir tu invitación.')
   throw Error('No se pudo conectar. Comprueba que el servidor de Amigos esté abierto en este PC.')
  }finally{clearTimeout(tope)}
  if(!r.ok){
   if(r.status===401)sesionar(null)
   throw Error(json.error||'No se pudo completar la operación.')
  }
  if(['registro','acceso','google'].includes(accion))sesionar(json)
  if(accion==='salir')sesionar(null)
  if(accion==='editar'||accion==='estado')sesionar({...login,perfil:json.perfil})
  return json
 }
 async function conectar(){
  const r=await pedir('conexion')
  if(r.servicio!=='invernadero.v1')throw Error('Este servidor no es compatible.')
  conexion=r
 }
 return {beta,pedir,conectar,base,iniciar:()=>!!login||enServidor(),firma:()=>login?.perfil||local,
  salir:()=>sesionar(null),get perfil(){return login?.perfil},get conexion(){return conexion},
  local(d){
   localStorage.setItem(perfilLocal,JSON.stringify(d))
   local=d
  }}
}

// La carta se presenta como borrador hasta que el ejemplar sale del guardado.
// Si se pierde la respuesta al publicar o retirar, se retoma la misma operación.
export function entregas(juego,api){
 function guardar(accion,d){
  if(!juego.espacio||!juego.persistente)throw Error('Abre una campaña guardada para intercambiar plantas.')
  const r=juego.accion('correspondencia',{...d,accion,yo:api.perfil.id})
  if(!r.ok)throw Error(r.mensaje)
  return r.mensaje
 }
 async function reanudar(){
  const m=juego.leer()?.correspondencia,r=m?.salida||m?.entrada
  if(!r||r.yo!==api.perfil?.id)throw Error('Entra con la cuenta que inició el envío.')
  const {id,recibo}=r
  if(m.salida){
   const {devuelta}=await api.pedir('despachar',{id})
   return guardar('confirmar',{id,devuelta})
  }
  const respuesta=await api.pedir('recibir',{id,recibo})
  return guardar(respuesta.ocupada?'liberar':'recibir',{id,recibo,planta:respuesta.planta})
 }
 async function escribir(d,lugar){
  const e=juego.leer(),p=e?.vivero.plantas[lugar]
  if(lugar){
   if(e?.correspondencia?.salida||e?.correspondencia?.entrada)throw Error('Termina primero la entrega pendiente en Amigos.')
   if(!juego.espacio||!juego.persistente)throw Error('Guarda la campaña antes de enviar una planta.')
   if(!p)throw Error('La planta cambió de sitio.')
   const motivo=impedimento(p,e,api.perfil.id)
   if(motivo)throw Error(motivo)
  }
  const {id}=await api.pedir('escribir',{...d,planta:lugar?empaquetar(p):null})
  if(!lugar)return 'Carta enviada.'
  guardar('enviar',{id,lugar,revision:e.revision,uid:p.pasaporte.uid})
  return reanudar()
 }
 function recibir(carta){
  guardar('reservar',{id:carta.id,recibo:identificador(),clave:carta.regalo.clave})
  return reanudar()
 }
 return {escribir,recibir,reanudar}
}
