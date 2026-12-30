import {registrarVivero} from '../album/progreso.js'
import {avanzarBonsais} from '../bonsai/motor.js'
import {envejecer} from '../feria/producto.js'
import {clima} from '../meteorologia.js'
import {cuidarLocal,turnoDelegado,intervalo} from './delegacion.js'
import {avanzarLuz} from '../fotones/motor.js'
import {avanzarCuidados} from '../cuidados/motor.js'
import {porClave} from '../vivero/catalogo.js'
import {adelantar} from '../vivero/motor.js'
import {asiento,disponible} from '../logistica/base.js'
import {esDemo} from '../demo/edicion.js'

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
function simular({campana:a,vivero:s},segundos,hora,protegida,ausente,transporte,delegado=false){
 if(s.bonsai)avanzarBonsais(s,segundos,protegida)
 envejecer(s,segundos,transporte)
 const antes=Object.values(s.plantas).map(p=>({p,agua:Math.min(p.agua,porClave.get(p.clave).humedad[0]+1),plaga:p.plaga,edad:p.edad}))
 let costo=0
 if(antes.length||Object.keys(a.mundo?.fotones?.lamparas||{}).length){
  for(let n=0;n<segundos;n+=60){
   const dt=Math.min(segundos-n,60),h=(hora+n/120)%24
   if(a.fisica&&a.mundo){
    const medidor=ausente?{...s.energia,kWh:s.energia?.kWh||0,costoCLP:s.energia?.costoCLP||0}:null
    const luz=clima(a.id,a.dia,(h+dt/240)%24)
    costo+=avanzarLuz(s,a.mundo,dt,h,luz.sol)
    if(ausente)s.energia=medidor
    avanzarCuidados(s,a.mundo,dt,h,protegida,delegado)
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
export function transcurrir(ctx,{segundos,hora,posiciones,transporte},ausente=false){
 const {e}=ctx
 const inicio=Number.isFinite(hora)?hora:e.campana.mundo?.visita?.hora??(8+e.reloj.cultivoSeg/120)%24
 for(const [k,pos] of Object.entries(posiciones||{}))if(e.vivero.plantas[k])e.vivero.plantas[k].pos=pos
 let {costo,cambios}=simular(e,segundos,inicio,ausente,ausente,transporte)
 // Las sucursales ya compradas se conservan como estaban mientras se juega la demo.
 for(const [k,sucursal] of Object.entries(esDemo()?{}:e.red?.reposo||{})){
  const d=sucursal.campana.delegacion
  if(ausente||!d||d.modo==='cerrar'){
   const r=simular(sucursal,segundos,inicio,true,ausente)
   costo+=r.costo;cambios+=r.cambios
   continue
  }
  // Aun con pasos largos, se calcula la siguiente visita antes de avanzar
  // la planta. Un ejemplar vendido deja de consumir agua a partir de entonces.
  let n=0
  while(n<segundos){
   const h=(inicio+n/120)%24
   const siguiente=d.modo==='vender'?intervalo-(d.transcurrido||0):60
   const dt=Math.min(60,segundos-n,Math.max(1,siguiente))
   cuidarLocal(sucursal)
   const r=simular(sucursal,dt,h,true,false,null,true)
   costo+=r.costo;cambios+=r.cambios
   // Sellar antes de que la encargada retire una planta recién madura.
   if(r.cambios)registrarVivero(e,sucursal.vivero)
   turnoDelegado(ctx,k,sucursal,dt,h,e.reloj.cultivoSeg+n)
   n+=dt
  }
 }
 if(!ausente&&costo>0)pagar(ctx,costo)
 if(e.campana.fisica||ausente)e.reloj.cultivoSeg+=segundos
 return cambios
}
