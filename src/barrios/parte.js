import {alveolo,sector} from '../huerto/medio.js'
import {porClave} from '../vivero/catalogo.js'
import {tipoDe,restringida,limiteCosecha} from '../cosechas/motor.js'

const ejemplares=s=>Object.values(s.plantas).flatMap(p=>p.acompanante?[p,p.acompanante]:[p])
const flor=p=>!p.muerta&&p.edad>=7&&!p.recogida&&['flor','espigas'].includes(tipoDe(p))
export const floresAlSalir=s=>ejemplares(s).filter(flor).map(p=>p.id)

export function parte({campana:a,vivero:s}){
 const m=a.mercado,d=a.delegacion||{}
 const plantas=ejemplares(s)
 const vivas=plantas.filter(p=>!p.muerta)
 const sanas=vivas.filter(p=>!restringida(p))
 const listas=sanas.filter(p=>p.edad>=7&&!p.recogida&&limiteCosecha(p)===7)
 const flores=vivas.filter(flor)
 const anteriores=Array.isArray(a.floresSalida)?new Set(a.floresSalida):null
 const encargos=(m?.encargos?.length||0)+(m?.retiros?.length||0)+Number(!!((m?.actual?.retiro||m?.actual?.tipoCita)&&!m.fin))
 const ml=Math.max(0,(s.cuidados?.ml||0)-(a.mlSalida||0))
 return {
  delegadas:d.ventas||0,recaudado:d.ingresos||0,comision:d.comision||0,mlManual:d.ml||0,ultima:d.ultima||'',aviso:d.aviso||'',
  dia:a.dia,semillero:sanas.filter(p=>alveolo(p.lugar)&&p.edad>=3).length,
  macetas:sanas.filter(p=>sector(p.lugar)&&p.edad>=4).length,
  flores:flores.length,nuevas:anteriores?flores.filter(p=>!anteriores.has(p.id)).length:0,cosechas:listas.length,
  secas:vivas.filter(p=>p.agua<porClave.get(p.clave)?.humedad[0]).length,
  revision:plantas.length-sanas.length,encargos,ml,goteo:!!s.riego
 }
}
export const litros=ml=>(ml/1000).toLocaleString('es-CL',{maximumFractionDigits:3})+' L'
export const resumen=p=>p.macetas+' para enmacetar · '+p.nuevas+' '+(p.nuevas===1?'flor nueva':'flores nuevas')+
 ' · '+litros(p.ml)+' de goteo · '+p.encargos+(p.encargos===1?' encargo':' encargos')+
 (p.delegadas?' · '+p.delegadas+' por encargo de mostrador · $'+(p.recaudado-p.comision).toLocaleString('es-CL')+' netos':'')
