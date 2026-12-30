import {exigir} from '../logistica/base.js'
import {referido} from './cata.js'
import {agendarCita,cancelarCita} from './comercio.js'
import {iniciarLlamado,tieneCarro,faltaCarro} from './vecinos.js'
import {diaValido,eventoEn,llamadosDelMes,maxLlamados,nombreEvento,rotuloFecha} from './fechas.js'

export function agendar({campana:a,vivero:v,pegatinas},orden){
 const {accion,dia,tipo,id}=orden
 if(accion==='cancelarCita'){
  exigir(a.mercado,'ETAPA','Entra en la tienda antes de cambiar los pedidos.')
  return cancelarCita(a,id)
 }
 exigir(diaValido(dia)&&dia>=a.dia,'FECHA','Elige hoy o una fecha futura.')
 if(accion==='referido'){
  const cita=referido(a,v,orden.clave)
  exigir(cita&&dia===cita.dia&&orden.nivel===cita.nivel,'ETAPA','La disponibilidad cambió. Revisa la agenda.')
  const mensaje=agendarCita(a,cita,pegatinas)
  const s=a.mercado
  ;(s.referidosCata??={})[cita.nivel]='agenda-'+s.serieCitas
  return mensaje
 }
 if(accion==='cita'){
  exigir(a.mercado,'ETAPA','Entra en la tienda antes de agendar pedidos.')
  return agendarCita(a,orden,pegatinas)
 }
 const actual=eventoEn(a,dia)
 if(accion==='borrar'){
  exigir(actual&&actual.tipo===tipo&&!actual.iniciado,'ETAPA','Solo puedes borrar un evento que aún no comienza.')
  delete a.agenda.eventos[dia]
  return 'Se liberó la fecha.'
 }
 exigir(accion==='evento'&&['vecinal','nocturna','rebajas'].includes(tipo),'ETAPA','Elige un evento del calendario.')
 exigir(!actual,'ETAPA','Ya hay un evento especial ese día.')
 if(tipo==='vecinal'){
  exigir(tieneCarro(a),'CARRO',faltaCarro)
  exigir(llamadosDelMes(a,dia)<maxLlamados,'CUPO','Ya hay cuatro rescates en ese mes. Elige otro mes o libera una fecha.')
 }
 if(tipo==='rebajas'&&dia===a.dia)exigir(!a.mercado?.acuerdo,'ETAPA','Termina el cobro antes de aplicar rebajas.')
 const agenda=a.agenda??={eventos:{}}
 agenda.eventos[dia]={tipo}
 return nombreEvento[tipo]+' · '+rotuloFecha(dia)
}

// También se llega a una fecha al dormir, volver de una sucursal o cerrar
// pasada la medianoche. El llamado y sus pacientes se guardan juntos.
export function actualizarAgenda({campana:a,vivero:v},anterior){
 if(!a.agenda)return
 if(anterior&&anterior.campana.dia<a.dia){
  const pasado=eventoEn(a,anterior.campana.dia)
  if(pasado&&pasado.tipo!=='vecinal')pasado.terminado=true
 }
 // La última devolución cierra el llamado de su fecha, aunque fuera anterior.
 const previo=anterior?.campana.sede===a.sede&&anterior.vivero?.vecinal
 if(previo&&v.vecinal?.indice>previo.indice){
  const atendido=eventoEn(a,previo.dias[previo.indice])
  if(atendido)atendido.terminado=true
 }
 const hoy=eventoEn(a,a.dia)
 if(hoy?.tipo==='vecinal'&&!hoy.iniciado&&tieneCarro(a)){
  iniciarLlamado(v,a.dia)
  hoy.iniciado=true
 }
}
