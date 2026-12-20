// Guardado de la partida en primera persona. Las compras de equipo, el
// progreso de obra y el saldo se publican en la misma revisión.
import {asiento,exigir,clave,positivo} from '../logistica/base.js'
import {transcurrir} from './tiempo.js'
export function bitacora(ctx,d,compra=false){
 const a=ctx.e.campana
 exigir(d.id===a.id&&d.mundo?.compras,'VERSION','Esta jornada pertenece a otra florería.')
 const mundo=structuredClone(d.mundo)
 if(compra){
  const {sku,precio,cantidad}=d
  exigir(clave(sku)&&positivo(precio)&&positivo(cantidad)&&cantidad<=100,'PRECIO')
  const total=cantidad*precio
  exigir(positivo(total),'PRECIO')
  asiento(ctx,'equipo',-total,sku)
  mundo.compras[sku]=(mundo.compras[sku]||0)+cantidad
 }
 a.mundo=mundo
 return compra?'Pedido recibido.':''
}
export function reanudar(ctx,ahora){
 const {e}=ctx
 const a=e.campana,desde=a.ausente
 exigir(Number.isSafeInteger(ahora)&&ahora>0,'INTERVALO')
 if(!desde)return ''
 a.ausente=null
 a.ultimoUTC=Math.max(ahora,desde,a.ultimoUTC||0)
 const segundos=Math.min(28800,Math.max(0,Math.floor((ahora-desde)/1000)))
 if(!segundos)return desde>ahora?'El reloj retrocedió. Tus cultivos se conservaron.':''
 const cambios=transcurrir(ctx,{segundos},true)
 if(a.mundo?.visita)a.mundo.visita.hora=(a.mundo.visita.hora+segundos/120)%24
 return cambios?'Mientras no estabas, '+(cambios===1?'una planta cambió':cambios+' plantas cambiaron')+' de etapa.':''
}
