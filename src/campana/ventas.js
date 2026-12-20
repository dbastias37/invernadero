import {nombrePareja} from '../bancales/rosetas.js'
// Una única transacción para la conversación, el ejemplar y el libro de caja.
// Las decisiones sobreviven a guardar/cargar. Ni la cámara ni el render cobran.
import {asiento,exigir,idNuevo,local} from '../logistica/base.js'
import {operar} from '../vivero/motor.js'
import {catalogo,porClave} from '../vivero/catalogo.js'
import {iniciar,abrir,continuar,tendencias,etapa,siguienteDia,agregar,anotar,despedir,ofrecer,compatible,clp} from '../barrio/jornada.js'
import {vecino} from '../barrio/retratos.js'
import {perfil,evaluar,precioValido,pensamiento,porCodigo} from '../precios/mercado.js'
import {fichaMercado} from '../ventas/fichas.js'
import {trabajarCosecha,restringida} from '../cosechas/motor.js'
import {gestionar} from './vivero.js'

export function apta(p){
 const f=p&&porClave.get(p.clave)
 if(p?.acompanante&&!apta({...p.acompanante,agua:p.agua}))return false
 return !!f&&!/^(?:celda|sector)-/.test(p.lugar)&&p.edad>=(p.cortes?6:5)&&!restringida(p)&&!p.recogida&&p.agua>=f.humedad[0]&&p.agua<=f.humedad[1]
}
const firma=p=>({id:p.id,lugar:p.lugar,clave:p.clave,precio:p.precio,...(p.acompanante?{acompanante:p.acompanante.id}:{})})
const misma=(p,f)=>p&&p.id===f.id&&p.lugar===f.lugar&&p.clave===f.clave&&p.precio===f.precio&&p.acompanante?.id===f.acompanante
export const referencia=p=>fichaMercado(p.clave).precio+(p.variante?700:0)+(p.acompanante?referencia(p.acompanante):0)
export function evaluarLote(q,lote){
 const p=lote[0],f=fichaMercado(p.clave),total=lote.reduce((s,p)=>s+p.precio,0)
 const persona={...perfil(q.npc),presupuesto:q.tope}
 const ref=lote.reduce((s,p)=>s+referencia(p),0)
 // Un lote puede superar el límite de seis dígitos de una tarjeta.
 // Para decidir se respeta cada peso del total, incluso en la queja.
 const d=evaluar(persona,porCodigo.get(p.clave).i,total,ref,lote.length)
 const adecuada=compatible(f,q)
 const precio=Math.max(0,1-Math.max(0,total/ref-1)*2)
 const puntos=100*(.30*Number(adecuada)+.20*Number(lote.every(apta))+.15*precio+.15*(q.id?1:.8)+.10+.10*(q.retiro?1:.7))
 return {adecuada,puntos,acepta:adecuada&&d.compra&&puntos>=75,limite:d.limite,
  texto:pensamiento(persona,d),total}
}

function stockFisico(s,vivero,ids){
 s.stock=[]
 for(const p of Object.values(vivero.plantas)){
  if(ids?.includes(p.id)&&apta(p)&&precioValido(p.precio))agregar(s,fichaMercado(p.clave).id,1,100)
 }
}
function reprogramar(s){
 // Una cita sin resolver vuelve íntegra. Nunca añadir visitas espontáneas.
 const anteriores=[...(s.actual?.retiro&&!s.fin?[s.actual]:[]),...s.retiros]
 s.encargos=[...anteriores,...s.encargos]
 s.acuerdo=null
}
export function clientesLocal(e){
 const a=e.campana,s=a.mercado
 if(s.jornada!==a.dia&&s.jornada!=null){
  reprogramar(s)
  s.foco=tendencias(s)
  s.jornada=null
  s.actual=null
  s.retiros=[]
 }
 if(!a.abierta)return null
 if(!s.actual){
  stockFisico(s,e.vivero,s.expuestas)
  abrir(s)
  if(s.soloRetiros)s.cupo=s.citas
  s.jornada=a.dia
  s.stock=[]
 }
 if(s.fin)return null
 const q=s.actual,nombre=vecino(q.npc).nombre
 return {id:'barrio-'+s.dia+'-'+s.numero+'-'+q.npc,npc:q.npc,nombre,texto:q.inicio,retira:!!q.retiro}
}
function siguiente(s,e,ids){
 const fin=s.fin
 s.acuerdo=null
 s.anterior=fin
 if(!siguienteDia(s)){
  stockFisico(s,e.vivero,ids)
  continuar(s)
 }
 s.stock=[]
 return fin.mensaje
}

// Conservar las plantas de partidas anteriores. Las ofertas antiguas se
// convierten en cultivos con la misma especie, sin compra ni abono.
function migrarVitrina(e,ubicaciones){
 const a=e.campana,v=e.vivero,l=e.logistica
 for(const art of [...a.stock]){
  const f=catalogo.find(f=>f.id===art.especie)
  const lugar=ubicaciones?.[art.id]
  if(!f||!lugar||v.plantas[lugar])continue
  const oferta=l.ofertas[art.id]
  v.plantas[lugar]={id:++v.serie,lugar,clave:f.clave,variante:0,edad:7,agua:f.humedad[1]-2,
   plaga:false,revisada:true,semillaVisual:l.objetos[art.id]?.semillaVisual??v.serie,
   precio:oferta.precioCLP,angulo:Math.PI/2}
  // Son recursos trasladados al vivero, no una salida por venta.
  delete l.objetos[oferta.raiz]
  delete l.objetos[art.id]
  delete l.ofertas[art.id]
  delete e.cultivo.plantas[art.id]
  a.stock=a.stock.filter(x=>x.id!==art.id)
  v.revision++
 }
}
function liquidar(ctx,s,lote,total,cliente){
 const {e}=ctx,l=e.logistica,tienda=local(e)
 const id=idNuevo(l,'venta'),productos=[]
 let resto=total
 for(const [i,p] of lote.entries()){
  // El motor libera el recipiente y su tierra sólo al confirmar el cobro.
  const r=operar(e.vivero,{tipo:'vender',lugar:p.lugar,id:p.id},[])
  exigir(r.ok,'VIVERO',r.mensaje)
  const precioCLP=i===lote.length-1?resto:Math.floor(total/lote.length)
  resto-=precioCLP
  r.s.ventas[0].monto=precioCLP
  e.vivero=r.s
  const integrantes=p.acompanante?[p,p.acompanante]:[p]
  const costoCLP=integrantes.reduce((sum,ejemplar)=>sum+(ejemplar.costoCLP||0),0)
  productos.push({id:'vivero-'+p.id,sku:'planta.'+porClave.get(p.clave).id,lote:null,precioCLP,costoCLP,
   ...(p.acompanante?{ejemplares:integrantes.map(({id,clave,variante})=>({id,clave,variante}))}:{}),
   margenCLP:precioCLP,cantidad:1,unidad:'u',variante:p.variante,exposicionSeg:0})
 }
 l.ventas[id]={id,sede:e.sede,cliente,reserva:null,origen:'vivero',productos,totalCLP:total,
  abonoCLP:total-(s.actual.anticipo||0),costoCLP:0,margenCLP:total,seg:e.reloj.cultivoSeg}
 const previo=s.actual.anticipo||0
 if(previo){
  l.anticiposCLP-=previo
  l.ventas[id].anticipoCLP=previo
  if(previo>total)asiento(ctx,'reintegro',total-previo,id)
 }
 if(total>=previo)asiento(ctx,'venta',total-previo,id)
 e.campana.ventas++
 tienda.hitos.primera_venta=true
 const dia=e.campana.dia-1
 tienda.margenes[dia]=(tienda.margenes[dia]||0)+total
 s.entrega={...firma(lote[0]),semillaVisual:lote[0].semillaVisual,variante:lote[0].variante,cliente,
  especie:porClave.get(lote[0].clave).id,cantidad:lote.length}
}
export function atenderLocal(ctx,d){
 const {e}=ctx,a=e.campana,v=e.vivero
 if(d.tipo==='preparar'){
  if(!a.mercado){
   a.mercado=iniciar(Date.now(),true)
   migrarVitrina(e,d.ubicaciones)
   a.mercado.xp=a.ventas*18
  }
  return ''
 }
 const s=a.mercado
 exigir(s,'ETAPA')
 if(d.tipo==='huerta')return trabajarCosecha(ctx,d)
 if(d.tipo==='exponer'){
  s.expuestas=[...new Set(d.expuestas)]
  return ''
 }
 if(d.tipo==='etiquetar'){
  const p=v.plantas[d.lugar]
  exigir(apta(p)&&p.id===d.id,'VIVERO','Espera el arraigo y revisa la salud y humedad de la planta.')
  exigir(precioValido(d.precio)&&Number.isFinite(d.angulo),'PRECIO','Revisa el precio de la etiqueta.')
  exigir(!s.acuerdo?.lote.some(x=>x.id===p.id),'RESERVA','Ya acordaste el precio de este ejemplar.')
  p.precio=d.precio;p.angulo=d.angulo;v.revision++
  return (p.acompanante?nombrePareja(p):fichaMercado(p.clave).nombre)+' · '+clp(p.precio)
 }
 if(d.tipo==='cosecha'||d.tipo==='feria'){
  exigir(a.restaurada,'ETAPA','Primero habilita la caja del local.')
  const lote=v.cosecha[0]
  exigir(lote&&lote.id===d.id,'VIVERO','El canasto cambió. Vuelve a tomarlo.')
  if(lote.origen!=null){
   exigir(a.ventas>0,'ETAPA','Primero vende una planta viva.')
   exigir(!s.acuerdo,'RESERVA','Termina el acuerdo pendiente antes de usar la caja.')
   exigir(lote.apta&&(!lote.alimento||v.preparacion?.lavable&&v.preparacion.balanza&&lote.limpio&&lote.pesado===lote.gramos&&lote.cerrado),'VIVERO','Prepara, pesa y envuelve el lote antes de cobrar.')
  }
  if(d.tipo==='feria'){
   exigir(lote.origen!=null,'VIVERO','El pedido de la feria requiere un lote identificado.')
   const feria=lote.feria??={cliente:'feria-la-placita',oferta:lote.monto}
   exigir(!feria.acordado,'RESERVA','Ya se reservó este lote. Retira la boleta.')
   v.revision++
   if(d.respuesta==='rechazar'){
    delete lote.feria
    return 'Rosa · Sin compromiso. Me avisas si decides vender.'
   }
   if(d.respuesta==='negociar'){
    exigir(!feria.negociado,'RESERVA','Ya tienes la oferta final.')
    feria.negociado=true
    if(lote.calidad>=90)feria.oferta+=Math.max(50,Math.round(lote.monto/1000)*100)
    return feria.oferta>lote.monto?'Rosa · Te pago un poco más por la calidad.':'Rosa · Ese es mi tope de hoy.'
   }
   exigir(d.respuesta==='aceptar','ETAPA','Responde al pedido de la feria.')
   feria.acordado=true
   lote.monto=feria.oferta
   return 'Rosa · Trato hecho. Emite la boleta para La Placita.'
  }
  exigir(lote.origen==null||lote.feria?.acordado,'RESERVA','Responde al pedido de la feria antes de cobrar.')
  const mensaje=gestionar(ctx,{orden:{tipo:'cobrar',id:d.id}},null,null,true)
  s.ingresos+=lote.monto
  s.xp+=6
  return mensaje+'  +6 XP'
 }
 exigir(a.abierta&&a.cliente&&d.cliente===a.cliente.id&&!s.fin,'CLIENTE','Esa visita terminó.')
 const q=s.actual
 if(d.tipo==='encargar'||d.tipo==='pasar'){
  let nota=''
  if(d.tipo==='encargar'){
   exigir(s.encargos.length<3,'ETAPA','Ya hay tres retiros agendados para mañana.')
   if(q.id&&!q.retiro){
    // El anticipo es una obligación de la sede y queda fuera del efectivo
    // disponible hasta entregar una planta sana en el mostrador.
    q.anticipo=Math.floor(Math.min(q.tope,fichaMercado(q.id).precio*q.n)/4)
    asiento(ctx,'anticipo',q.anticipo,a.cliente.id)
    e.logistica.anticiposCLP+=q.anticipo
   }
   if(q.anticipo)nota=' · Abono reservado '+clp(q.anticipo)
   exigir(anotar(s),'ETAPA','La visita ya terminó.')
  }else{
   if(q.anticipo){
    e.logistica.anticiposCLP-=q.anticipo
    asiento(ctx,'reintegro',-q.anticipo,a.cliente.id)
    nota=' · Abono devuelto '+clp(q.anticipo)
   }
   despedir(s)
  }
  return siguiente(s,e,d.expuestas)+nota
 }
 if(d.tipo==='revisar'){
  s.acuerdo=null
  return 'Volvamos a mirar las plantas.'
 }
 if(d.tipo==='acordar'){
  exigir(!s.acuerdo&&Array.isArray(d.lote)&&d.lote.length===q.n&&new Set(d.lote).size===q.n,'RESERVA','Revisa la cantidad del pedido.')
  const lote=d.lote.map(id=>Object.values(v.plantas).find(x=>x.id===id))
  exigir(lote.every(p=>apta(p)&&precioValido(p.precio)&&p.clave===lote[0].clave),'VIVERO','Las macetas deben ser de la misma especie, sanas y con precio.')
  const decision=evaluarLote(q,lote)
  exigir(decision.adecuada,'INCOMPATIBLE','No es lo que buscaba.')
  exigir(precioValido(d.total)&&d.total<=decision.limite&&d.total<=decision.total,'PRECIO','Ese total supera mi presupuesto.')
  s.acuerdo={lote:lote.map(firma),total:d.total,anticipo:q.anticipo||0}
  return 'Trato hecho. ¿La dejamos en el mostrador?'
 }
 if(d.tipo==='cobrar'){
  const r=s.acuerdo
  exigir(r&&r.lote.every(x=>d.mostrador?.includes(x.id)),'RESERVA','Lleva las macetas acordadas al mostrador.')
  const lote=r.lote.map(x=>v.plantas[x.lugar])
  exigir(lote.every((p,i)=>misma(p,r.lote[i])&&apta(p)),'VIVERO','La planta cambió. Revisa su salud o vuelve a conversar.')
  const f=fichaMercado(lote[0].clave)
  const antes=etapa(s)
  s.stock=[]
  agregar(s,f.id,lote.length,100)
  // El precio negociado es por lote. La división se usa sólo para
  // el cálculo de puntuación, la boleta conserva cada peso del acuerdo.
  s.precios[f.id]=Math.floor(r.total/lote.length)
  exigir(ofrecer(s,f.id),'CLIENTE',s.respuesta?.mensaje||'Verifica las condiciones de la visita.')
  s.ingresos+=r.total-s.fin.total
  s.fin.total=r.total
  delete s.precios[f.id]
  liquidar(ctx,s,lote,r.total,d.cliente)
  const xp=s.fin.xp,desbloqueo=etapa(s)!==antes?' · Nivel '+etapa(s).nivel+' · '+etapa(s).nombre:''
  return siguiente(s,e,d.expuestas)+'  +'+clp(r.total)+' · +'+xp+' XP'+desbloqueo
 }
 exigir(false,'DESCONOCIDA')
}
