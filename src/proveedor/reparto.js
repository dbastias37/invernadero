import {prepararCata} from '../prologo/envio.js'
import {exteriores} from '../jardineras/espacio.js'
import {exigir} from '../logistica/base.js'
import {cabe,cajas,huellaCaja} from './vereda.js'
import {huella} from '../feria/espacio.js'

export const pendientes=e=>(e.envios||[]).filter(q=>!q.recibido&&!q.suelo&&!q.ubicacion)
export const enCurso=e=>!!e.reparto&&!e.reparto.fin
export const proximo=e=>pendientes(e).reduce((t,q)=>Math.max(t,q.llega),0)
export function estadoEnvio(e,q){
 if(q.devuelto)return 'Devuelto'
 if(q.recibido)return 'Recibido'
 if(q.ubicacion==='manos')return 'En tus manos'
 if(q.ubicacion==='meson')return 'En el mesón'
 if(q.suelo)return 'En la vereda'
 if(e.reparto?.carga.includes(q.numero))return 'En reparto'
 if(e.reparto&&e.reparto.dia===e.dia)return 'Mañana'
 return 'En preparación'
}
// La lista queda cerrada al salir. Cada entrega se confirma una sola vez,
// antes de pasar a otra caja. Viajar o recargar conserva las que ya bajaron.
export function repartir({e},{accion,numero,punto,sitios}){
 const a=e.campana,r=a.reparto
 if(accion==='salir'){
  const lote=pendientes(a)
  exigir(!enCurso(a)&&r?.dia!==a.dia&&lote.length&&proximo(a)<=e.reloj.cultivoSeg,'REPARTO')
  prepararCata(e,lote)
  a.reparto={dia:a.dia,carga:pendientes(a).map(q=>q.numero)}
  return 'Q-Express · El camión viene en camino.'
 }
 exigir(enCurso(a),'REPARTO')
 if(accion==='cerrar'){
  exigir(!r.carga.length,'REPARTO')
  r.fin=true
  return 'Q-Express · Reparto completo.'
 }
 const q=a.envios.find(q=>q.numero===r.carga[0])
 exigir(q&&!q.recibido&&!q.suelo&&!q.ubicacion&&q.numero===numero,'REPARTO')
 const bases=[...cajas(a),...exteriores(e.vivero),...Object.values(e.vivero.feria?.puestos||{}).map(huella)]
 if(accion==='destino'){
  exigir(Array.isArray(sitios)&&sitios.length===r.carga.length,'ESPACIO')
  const destinos=[]
  for(const [i,p] of sitios.entries()){
   const envio=a.envios.find(q=>q.numero===r.carga[i])
   exigir(p&&envio&&cabe(huellaCaja(envio,p),bases),'ESPACIO')
   bases.push({...huellaCaja(envio,p),baja:true})
   destinos.push({x:p.x,z:p.z,a:p.a})
  }
  r.destinos=destinos
  return 'Aquí mismo. ¡Gracias!'
 }
 exigir(accion==='dejar'&&punto&&cabe(huellaCaja(q,punto),bases),'ESPACIO','Despeja un espacio en la vereda.')
 q.suelo={x:punto.x,z:punto.z,a:punto.a}
 r.carga.shift();r.destinos?.shift()
 return 'Q-Express · '+q.items[0].nombre+' en la vereda.'
}
