import {avanzarLuz} from '../fotones/motor.js'
import {avanzarCuidados} from '../cuidados/motor.js'
import {porClave} from '../vivero/catalogo.js'
import {adelantar} from '../vivero/motor.js'
import {asiento,disponible} from '../logistica/base.js'

// Consolidar fracciones de la misma cuenta de luz para que el guardado
// no crezca una fila por peso. Los contadores por edificio son independientes.
function pagar(ctx,costo){
 const l=ctx.e.logistica,ultimo=l.caja.at(-1),dia='día '+ctx.e.campana.dia
 const pago=Math.min(costo,disponible(l))
 if(!pago)return
 if(ultimo?.concepto==='electricidad'&&ultimo.referencia===dia&&ultimo.sede===ctx.e.sede){
  ultimo.montoCLP-=pago
  ultimo.saldoCLP=l.saldoCLP-=pago
 }else asiento(ctx,'electricidad',-pago,dia)
}
function simular({campana:a,vivero:s},segundos,hora,protegida,ausente){
 const antes=Object.values(s.plantas).map(p=>({p,agua:Math.min(p.agua,porClave.get(p.clave).humedad[0]+1),plaga:p.plaga,edad:p.edad}))
 let costo=0
 if(antes.length||Object.keys(a.mundo?.fotones?.lamparas||{}).length){
  for(let n=0;n<segundos;n+=60){
   const dt=Math.min(segundos-n,60),h=(hora+n/120)%24
   if(a.fisica&&a.mundo){
    const medidor=ausente?{...s.energia,kWh:s.energia?.kWh||0,costoCLP:s.energia?.costoCLP||0}:null
    costo+=avanzarLuz(s,a.mundo,dt,h)
    if(ausente)s.energia=medidor
    avanzarCuidados(s,a.mundo,dt,h,protegida)
   }
   adelantar(s,dt)
   if(protegida)for(const {p,agua,plaga} of antes){
    p.agua=Math.max(p.agua,agua)
    p.plaga=plaga
   }
  }
 }else s.segundos+=segundos
 s.revision++
 return {costo,cambios:antes.filter(({p,edad})=>Math.floor(p.edad)>Math.floor(edad)).length}
}
export function transcurrir(ctx,{segundos,hora,posiciones},ausente=false){
 const {e}=ctx
 const inicio=Number.isFinite(hora)?hora:e.campana.mundo?.visita?.hora??(8+e.reloj.cultivoSeg/120)%24
 for(const [k,pos] of Object.entries(posiciones||{}))if(e.vivero.plantas[k])e.vivero.plantas[k].pos=pos
 let {costo,cambios}=simular(e,segundos,inicio,ausente,ausente)
 for(const sucursal of Object.values(e.red?.reposo||{})){
  const r=simular(sucursal,segundos,inicio,true,ausente)
  costo+=r.costo;cambios+=r.cambios
 }
 if(!ausente&&costo>0)pagar(ctx,costo)
 if(e.campana.fisica||ausente)e.reloj.cultivoSeg+=segundos
 return cambios
}
