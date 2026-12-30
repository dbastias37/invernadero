import {eventoEn} from './fechas.js'
import {disponibles,espacioParaCita,requisitos} from '../barrio/jornada.js'
import {vecino} from '../barrio/retratos.js'
import {exigir} from '../logistica/base.js'

// La pizarra es una vista de la misma cola que el mostrador. Así un abono
// sigue unido a su cliente aunque se cambie la fecha o se visite otra sede.
const tipoCita=q=>q.tipoCita||'retiro'
const idCita=q=>q.idCita||'vecino-'+q.npc
const pendiente=s=>!!(s.actual?.retiro||s.actual?.tipoCita)&&!s.fin
const fecha=(a,q)=>Math.max(a.dia,q.diaCita??(a.mercado.jornada==null?a.dia:a.mercado.jornada+1))
const cancelable=q=>!!q.pizarra&&!q.anticipo
export function citas(a){
 const s=a?.mercado
 if(!s)return []
 function fila(q,editable){
  const dia=editable?fecha(a,q):a.dia
  return {id:idCita(q),dia,tipo:tipoCita(q),nombre:vecino(q.npc).nombre,
   detalle:requisitos(q)+' × '+q.n,anticipo:q.anticipo||0,editable,cancelable:editable&&cancelable(q)}
 }
 return [...(pendiente(s)?[fila(s.actual,false)]:[]),...s.retiros.map(q=>fila(q,false)),
  ...s.encargos.map(q=>fila(q,true))].sort((x,y)=>x.dia-y.dia)
}
export function hayRetiros(a){
 const s=a?.mercado
 if(!s)return false
 return s.jornada==null?s.encargos.some(q=>tipoCita(q)==='retiro'&&fecha(a,q)===a.dia):
   !!(s.actual?.retiro&&!s.fin)
}
export const especiesAgenda=a=>disponibles(a?.mercado||{xp:0},a?.pegatinas).map(({id,nombre})=>({id,nombre}))
const buscar=(a,id)=>{
 const q=a.mercado?.encargos.find(q=>idCita(q)===id)
 exigir(q,'ETAPA','Esa cita ya no está pendiente.')
 return q
}
export function cancelarCita(a,id){
 const q=buscar(a,id)
 exigir(cancelable(q),'ETAPA','Cambia la fecha o resuelve el encargo en el mostrador.')
 a.mercado.encargos.splice(a.mercado.encargos.indexOf(q),1)
 return 'Cita cancelada.'
}
export function agendarCita(a,{id,dia,tipo,especie,n=1},pegatinas=a.pegatinas){
 const s=a.mercado
 exigir(s&&Number.isSafeInteger(dia)&&dia>=a.dia,'ETAPA','Elige hoy o una fecha futura.')
 exigir(dia>a.dia||(!a.abierta&&s.jornada!==a.dia),'ETAPA','La atención de hoy ya comenzó. Elige otra fecha.')
 let q
 if(id!=null){
  q=buscar(a,id)
 }else{
  exigir(['retiro','pedido'].includes(tipo)&&Number.isInteger(n)&&n>=1&&n<=6,'ETAPA','Elige un pedido o retiro de 1 a 6 macetas.')
  const f=disponibles(s,pegatinas).find(p=>p.id===especie)
  exigir(f,'ETAPA','Elige una especie disponible en tu nivel.')
  const ocupados=new Set([s.actual?.npc,...s.recientes,...s.retiros.map(q=>q.npc),...s.encargos.map(q=>q.npc)])
  const serie=(s.serieCitas||0)+1
  const npc=Array.from({length:96},(_,i)=>(s.semilla+dia+serie*7+i)%96).find(i=>!ocupados.has(i))
  exigir(npc!=null,'ETAPA','Todos los vecinos tienen cita. Atiende una antes de agendar otra.')
  const texto=n+(n===1?' maceta de ':' macetas de ')+f.nombre
  const resumen=tipo==='pedido'?'Agendé una visita para comprar '+texto+'. ¿Tienes?':'Me reservaste '+texto+'.'
  q={idCita:'agenda-'+serie,pizarra:true,tipoCita:tipo,npc,n,id:f.id,rasgos:[],salud:60,
   tope:Math.ceil(f.precio*n*1.1),intentos:0,inicio:resumen,resumen}
 }
 exigir(espacioParaCita(s,dia,q),'ETAPA','Ya hay tres citas en esa fecha. Elige otro día.')
 if(id==null){
  s.serieCitas=(s.serieCitas||0)+1
  s.encargos.push(q)
 }
 q.diaCita=dia
 s.encargos.sort((u,v)=>fecha(a,u)-fecha(a,v))
 return vecino(q.npc).nombre+' · '+(id!=null?'Cita reprogramada':tipo==='pedido'?'Pedido agendado':'Retiro agendado')
}

export const precioVenta=(precio,rebaja)=>rebaja&&precio>0?Math.max(1,Math.round(precio*.8)):precio
export function enRebaja(a){
 const evento=eventoEn(a,a.dia)
 return evento?.tipo==='rebajas'&&!!evento.iniciado&&!evento.terminado
}
// Tras agotar el turno diurno se conserva su fin hasta la primera actualización
// a partir de las 19 h. El cupo ampliado y el inicio se guardan juntos.
export function actualizarVenta(a){
 const s=a.mercado,evento=eventoEn(a,a.dia)
 if(s.soloRetiros){
  s.cupo=s.cupoRetiros??s.citas
  return
 }
 s.cupo=s.cupoCompleto??s.cupo
 if(!evento||evento.terminado||!['nocturna','rebajas'].includes(evento.tipo))return
 if(!evento.iniciado){
  const visita=a.mundo?.visita
  const hora=visita?.dia!=null&&visita.dia!==a.dia?8:(visita?.hora??8)
  if(evento.tipo==='nocturna'&&hora<19&&!a.cambioPendiente)return
  evento.iniciado=true
  s.cupo+=evento.tipo==='nocturna'?3:2
  s.cupoCompleto=s.cupo
 }
 if(s.fin&&s.numero===s.cupo)evento.terminado=true
}
