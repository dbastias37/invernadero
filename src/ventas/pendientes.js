import {rotuloFecha} from '../agenda/fechas.js'
import {estadoEnvio,proximo} from '../proveedor/reparto.js'
import {requisitos,clp} from '../barrio/jornada.js'
import {vecino} from '../barrio/retratos.js'
import {fichaMercado} from './fichas.js'

// Derivar el contenido del turno actual. No mantener otra cola de pedidos.
export function pendientes(e){
 const s=e.mercado,lista=[]
 function pedido(q,estado){
  lista.push([vecino(q.npc).nombre,requisitos(q),q.n,estado,q.anticipo?'Abono '+clp(q.anticipo):q.diaCita?rotuloFecha(Math.max(q.diaCita,e.dia),true):''])
 }
 if(s?.actual&&!s.fin&&(s.actual.retiro||s.actual.tipoCita||e.cliente||s.acuerdo))
  pedido(s.actual,s.acuerdo?'Por cobrar':s.actual.retiro?'Retiro':s.actual.tipoCita?'Pedido':'En tienda')
 for(const q of s?.retiros||[])pedido(q,q.tipoCita==='pedido'?'Pedido hoy':'Retiro hoy')
 for(const q of s?.encargos||[])pedido(q,q.tipoCita==='pedido'?'Pedido':'Agendado')
 for(const p of e.pedidos||[])lista.push([p.cliente||'Vitrina',fichaMercado(p.especie)?.nombre||p.especie,1,p.fase,''])
 for(const p of e.vivero?.cosecha||[])if(p.feria)
  lista.push(['Rosa · Feria',p.nombre,1,p.feria.acordado?'Por cobrar':'Oferta',clp(p.feria.oferta)])
 const fin=proximo(e)
 for(const q of e.envios||[])if(!q.recibido){
  const min=Math.ceil((fin-e.tiempo)/60),estado=estadoEnvio(e,q)
  for(const item of q.items)lista.push(['Q-Express',item.nombre,1,estado,q.cata?(q.ubicacion==='meson'?'Abrir caja':q.ubicacion?'Mesón negro':'Retirar en la vereda'):q.suelo?'Abrir caja':estado==='En preparación'&&min>0?min+' min':'Vereda'])
 }
 return lista
}
export function posicionPizarra({y,z}={}){
 const limitar=(n,a,b,base)=>Number.isFinite(n)?Math.max(a,Math.min(b,n)):base
 return {y:limitar(y,1.08,1.72,1.62),z:limitar(z,1.08,8.52,3.6)}
}
