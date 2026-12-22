// Guardado de la partida en primera persona. Las compras de equipo, el
// progreso de obra y el saldo se publican en la misma revisión.
import {asiento,exigir,clave,positivo} from '../logistica/base.js'
import {buscarPunto,frente,recoger,escurrir} from '../techo/motor.js'
import {nuevoMedio} from '../huerto/medio.js'
import {clima} from '../meteorologia.js'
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
// Avanzar la gotera sin dibujar lluvia ni guardar por cada gota.
function avanzarTecho(e,entorno,segundos,hora){
 const a=e.campana,t=a.mundo?.techo
 if(!t||!entorno)return
 const {balde,bultos,lavadero}=entorno
 for(let i=0;i<segundos;i++){
  const h=Math.min(23.99999,hora+i/120),c=clima(a.id,a.dia,h)
  if(c.gotea&&!t.punto)t.punto=buscarPunto(a.id+'/'+a.dia+'/'+Math.floor(h),bultos,lavadero)
  let suelo=0
  if(frente(t,c.gotea)){
   t.fase+=c.tormenta?1.52:1
   const gotas=Math.floor(t.fase)
   t.fase-=gotas
   const centrado=balde&&Math.hypot(balde.x-t.punto.x,balde.z-t.punto.z)<=.13
   const r=recoger(gotas*(c.tormenta?165:125),e.vivero.medio?.agua.balde||0,centrado)
   if(r.captado)(e.vivero.medio??=nuevoMedio()).agua.balde+=r.captado
   suelo=r.suelo
  }
  escurrir(t,suelo,1)
 }
}
// El reloj natural ya cambió de fecha si se cerró pasada la medianoche.
export function terminarDia(ctx,{posiciones,entrada,lluvia}){
 const a=ctx.e.campana,hora=a.mundo?.visita?.hora??20
 exigir(Number.isFinite(hora)&&hora>=0&&hora<24,'INTERVALO')
 function avanzar(segundos,hora){
  avanzarTecho(ctx.e,lluvia,segundos,hora)
  transcurrir(ctx,{segundos,hora,posiciones})
 }
 if(hora>=8){
  const medianoche=Math.round((24-hora)*120)
  if(medianoche)avanzar(medianoche,hora)
  a.dia++
  avanzar(960,0)
 }else avanzar(Math.max(1,Math.round((8-hora)*120)),hora)
 if(a.mundo){
  a.mundo.apagado=true
  a.mundo.visita={...(entrada||a.mundo.visita),hora:8,dia:a.dia}
 }
 return 'Día '+a.dia+' · Buenos días.'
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
