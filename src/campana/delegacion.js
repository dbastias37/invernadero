import {composicion} from '../jardineras/motor.js'
import {asiento,exigir} from '../logistica/base.js'
import {apta,firma,misma,referencia,liquidar,anotar,claves,sedeActual,costoPresentacion,costoBase} from './caja.js'
import {compatible,etapa} from '../barrio/jornada.js'
import {fichaMercado} from '../ventas/fichas.js'
import {evaluar,perfil,porCodigo,precioValido} from '../precios/mercado.js'
import {humedad,nombrePareja} from '../bancales/rosetas.js'
import {catalogo,porClave,peso} from '../vivero/catalogo.js'
import {reserva} from '../huerto/medio.js'

export const tarifa=8
export const intervalo=90
// El capítulo 16 define una muestra de cien perfiles, con intereses
// superpuestos. El límite personal de precio sigue siendo independiente.
export const comparador=catalogo.slice(0,6).map(f=>({
 clave:f.clave,nombre:porCodigo.get(f.clave).nombre,minutos:f.segundos/60,
 precio:f.venta,costo:costoBase(f),margen:f.venta-costoBase(f),interes:porCodigo.get(f.clave).demanda
}))
export const interesa=(clave,i)=>((i*23)%100)<porCodigo.get(clave).demanda
const modo=a=>a.delegacion?.modo||'cerrar'
const comision=monto=>Math.round(monto*tarifa/100)

// Proteger la cantidad convenida para cada cita, incluso si el vecino
// nunca pidió una maceta por su ID. El encargo lo entrega el jugador.
function escaparate({campana:a,vivero:v},ids=a.mercado?.expuestas||[]){
 const m=a.mercado
 if(!m)return []
 const candidatas=Object.values(v.plantas).map(p=>composicion(v,p)).filter(p=>ids.includes(p.id)&&precioValido(p.precio)&&apta(p)&&
  !p.reserva&&!p.acompanante?.reserva&&!m.acuerdo?.lote?.some(l=>l.id===p.id))
 const citas=[...(m.encargos||[]),...(m.retiros||[])]
 if((m.actual?.retiro||m.actual?.tipoCita)&&!m.fin)citas.push(m.actual)
 for(const cita of citas.sort((u,v)=>Number(!!v.id)-Number(!!u.id))){
  let n=cita.n
  for(let i=candidatas.length-1;i>=0&&n>0;i--){
   const f=fichaMercado(candidatas[i].clave)
   if(compatible(f,cita)){candidatas.splice(i,1);n--}
  }
 }
 return candidatas
}

export function activarDelegacion({e},d){
 const a=e.campana,l=e.logistica
 exigir(a.fisica,'ETAPA','Entra en la campaña para administrar tus locales.')
 if(d.operacion!=null){
  exigir(Number.isSafeInteger(d.operacion)&&d.operacion>=0&&d.operacion<=l.disponibleCLP,'FONDOS','Revisa el saldo disponible.')
  l.sugerencia={operacionCLP:d.operacion,obrasCLP:l.disponibleCLP-d.operacion,obrasPagadas:balanceCampana(e).obras}
  return 'Fondos distribuidos. Los dos quedan disponibles sin comisión.'
 }
 const {modo,descuento=0,reserva=0}=d
 exigir(['cerrar','cuidar','vender'].includes(modo)&&[0,5,10].includes(descuento)&&[0,1,2].includes(reserva),'REGLAS','Revisa el encargo de la tienda.')
 exigir(!a.abierta&&!a.mercado?.acuerdo,'ETAPA','Cierra el local antes de encargarlo.')
 exigir(modo==='cerrar'||a.restaurada&&a.mercado,'ETAPA','Termina de recuperar la florería.')
 const ids=d.expuestas??a.mercado?.expuestas??[]
 exigir(Array.isArray(ids),'ETAPA')
 const plantas=escaparate(e,ids)
 if(modo==='vender'){
  exigir(plantas.length>reserva,'STOCK','Deja más macetas sanas con precio en exhibición o baja la reserva.')
  a.mercado.expuestas=[...new Set(ids)]
 }
 a.delegacion={modo,descuento,reserva,permisos:modo==='vender'?plantas.map(firma):[]}
 return modo==='vender'?'Al viajar, tu vecina atenderá la vitrina por el '+tarifa+' % de lo vendido.':
  modo==='cuidar'?'Tu vecina regará durante tu viaje. La caja quedará cerrada.':'La tienda quedará cerrada y protegida.'
}

// El permiso firma la etiqueta y la ubicación. Se comprueban de nuevo al
// salir, después de los traslados, y al cobrar sobre el ejemplar existente.
function autorizadas(s){
 const d=s.campana.delegacion
 const escapar=escaparate(s)
 return escapar.filter(p=>d.permisos.some(f=>misma(p,f)))
}
export function iniciarGuardia(e){
 const d=e.campana.delegacion
 if(!d||d.modo==='cerrar')return
 if(d.modo==='vender'){
  d.permisos=autorizadas(e).map(firma)
  exigir(d.permisos.length>d.reserva,'STOCK','Esa maceta dejaría la vitrina sin stock. Ajusta el encargo antes de viajar.')
 }
 Object.assign(d,{visitas:0,ventas:0,transcurrido:0,comision:0,ingresos:0,ml:0})
}

// El cuidado manual es una alternativa al goteo, nunca aplica abono,
// curaciones ni cortes. Se contabiliza por separado del medidor de la llave.
export function cuidarLocal(s){
 const d=s.campana.delegacion
 if(!d||d.modo==='cerrar')return
 for(const p of Object.values(s.vivero.plantas)){
  if(p.muerta||p.cuarentena||p.tratada||porClave.get(p.clave).aerea)continue
  const [min,max]=humedad(p)
  if(p.agua>=min+3)continue
  const meta=(min+max)/2
  d.ml+=Math.max(0,Math.ceil((meta-p.agua)*reserva(p.lugar)/100))
  p.agua=meta
  if(p.acompanante)p.acompanante.agua=meta
 }
}
function atender(ctx,k,s,seg){
 const d=s.campana.delegacion,m=s.campana.mercado
 const candidatas=autorizadas(s)
 if(candidatas.length<=d.reserva){d.aviso='Queda la reserva de vitrina.';return}
 const turno=ctx.e.logistica.sedes[claves[k]]
 const dia=ctx.e.campana.dia
 if(turno.diaGuardia!==dia){turno.diaGuardia=dia;turno.intentos=0}
 if(turno.intentos>=etapa(m).visitas){d.aviso='Terminó la ronda de hoy.';return}
 turno.intentos++;d.visitas++
 const indice=(turno.intentos-1+3*(dia-1)+Object.keys(claves).indexOf(k)*5)%96
 const persona=perfil(indice)
 // La visita observa la misma etiqueta que el jugador. Si la oferta entra
 // en el umbral, se descuenta solo la diferencia mínima y se respeta costo.
 // Recorrer los perfiles sin sortear otra visita al restaurar una partida.
 const perfilBarrio=(turno.visitasBarrio||0)
 turno.visitasBarrio=perfilBarrio+1
 let seleccion=null,interes=false
 for(const p of candidatas){
  const ficha=porCodigo.get(p.clave)
  if(!interesa(p.clave,perfilBarrio))continue
  interes=true
  const limite=evaluar(persona,ficha.i,p.precio,referencia(p)).limite
  const precio=Math.min(p.precio,limite)
  if(precio<Math.ceil(p.precio*(100-d.descuento)/100)||precio-comision(precio)<costoPresentacion(p))continue
  const prioridad=ficha.demanda+(m.foco?.includes(fichaMercado(p.clave).id)?25:0)+
   (k==='placita'&&p.clave[0]==='F'||k==='pasaje'&&p.clave[0]!=='F'?25:0)
  if(!seleccion||prioridad>seleccion.prioridad)seleccion={p,precio,prioridad}
 }
 if(!seleccion){d.aviso=persona.nombre+(interes?' pasó de largo por el precio o el margen.':' buscaba otra variedad.');return}
 const {p,precio}=seleccion
 // El contexto local comparte el libro de caja, pero su visita no sustituye
 // a la persona, cita o boleta que espera en el mostrador del jugador.
 const e={...ctx.e,sede:claves[k],campana:s.campana,vivero:s.vivero,reloj:{...ctx.e.reloj,cultivoSeg:seg}}
 const sucursal={...ctx,e}
 e.campana.dia=dia
 const venta=liquidar(sucursal,{actual:{}},[p],precio,'vecina-'+indice)
 s.vivero=e.vivero
 const gasto=comision(precio)
 venta.delegada=true;venta.comisionCLP=gasto;venta.dia=dia
 const costo=anotar(turno,venta,true)
 asiento(sucursal,'comision',-gasto,venta.id)
 turno.margenes[dia-1]-=costo+gasto
 m.expuestas=m.expuestas.filter(id=>id!==p.id&&id!==p.acompanante?.id)
 m.ingresos+=precio;m.ventas++;m.unidades++
 const ficha=fichaMercado(p.clave)
 m.registro.push({dia:m.dia,venta:ficha.id,n:1})
 m.memoria[indice]=ficha.id
 d.ventas++;d.ingresos+=precio;d.comision+=gasto
 d.ultima=persona.nombre+' · '+nombrePareja(p)+' · '+peso(precio)
 d.aviso='Boleta '+venta.id+' · Comisión '+peso(gasto)
 const nota=(ctx.e.herbario??={})[p.clave]??={dia,variantes:[p.variante]}
 nota.venta??={dia,monto:precio}
}
export function turnoDelegado(ctx,k,s,segundos,hora,inicio){
 const d=s.campana.delegacion
 if(!d||d.modo!=='vender'||!d.permisos?.length)return
 // En la escala del simulador, de 8 a 20 son 1.440 segundos jugados.
 const desde=hora*120,hasta=desde+segundos
 const dt=Math.max(0,Math.min(2400,hasta)-Math.max(960,desde))
 if(!dt)return
 d.transcurrido+=dt
 while(d.transcurrido>=intervalo){
  d.transcurrido-=intervalo
  atender(ctx,k,s,inicio+Math.min(2400,hasta)-desde-d.transcurrido)
 }
}

function resumenSede(s){
 const d=s.campana.delegacion||{}
 return {modo:modo(s.campana),descuento:d.descuento??0,reserva:d.reserva??0,
  ventas:0,ingresos:0,costos:0,margen:0,comision:0,delegadas:0,recaudado:0,
  stock:escaparate(s).length,ultima:d.ultima||s.campana.regreso?.ultima||'',aviso:d.aviso||'',retiros:(s.campana.mercado?.encargos||[]).length}
}

export function balanceCampana(e){
 const l=e.logistica,sedes={}
 for(const [k,v] of Object.entries({...e.red?.reposo,[sedeActual(e)]:e}))sedes[k]=resumenSede(v)
 const b={inversiones:[],ventas:0,ingresos:0,costos:0,margen:0,comision:0,egresos:0,obras:0,aportado:0,sedes,
  anticipos:l.anticiposCLP,disponible:l.disponibleCLP,inicial:l.inicialCLP}
 const porId=Object.fromEntries(Object.entries(claves).map(([k,id])=>[id,sedes[k]]))
 for(const v of Object.values(l.ventas)){
  const s=porId[v.sede]
  for(const t of [b,s].filter(Boolean)){
   t.ventas++;t.ingresos+=v.totalCLP;t.costos+=v.costoCLP;t.comision+=v.comisionCLP||0
   t.margen+=v.totalCLP-v.costoCLP-(v.comisionCLP||0)
  }
  if(s&&v.delegada){s.delegadas++;s.recaudado+=v.totalCLP}
 }
 // El costo de reposición se muestra en el margen estimado, no se resta
 // de nuevo del saldo. Los anticipos tampoco se cuentan como ventas.
 let utilidades=0
 const devueltos=new Set(l.caja.filter(a=>a.concepto==='devolucion.proveedor').map(a=>a.referencia))
 for(const a of l.caja){
  if(devueltos.has(a.opId)||a.concepto==='devolucion.proveedor')continue
  if(['anticipo','reintegro'].includes(a.concepto))continue
  if(a.concepto==='venta'){
   const v=l.ventas[a.referencia]
   if(v)utilidades=Math.max(0,utilidades+v.totalCLP-v.costoCLP-(v.comisionCLP||0))
   continue
  }
  if(a.concepto==='portada'){
   for(const t of [b,porId[a.sede]].filter(Boolean)){
    t.ingresos+=a.montoCLP;t.margen+=a.montoCLP
    t.portadas=(t.portadas||0)+a.montoCLP
   }
   utilidades+=a.montoCLP
   continue
  }
  b.egresos-=a.montoCLP
  if(a.concepto==='deposito'||/^(ampliacion|techo|mejora|bancal)\./.test(a.referencia||'')){
   b.obras-=a.montoCLP
   const aporte=Math.min(utilidades,-a.montoCLP)
   b.aportado+=aporte;utilidades-=aporte
   b.inversiones.push({concepto:a.concepto,referencia:a.referencia,sede:a.sede,precio:-a.montoCLP,aporte})
  }
 }
 b.inversiones=b.inversiones.slice(-6).reverse()
 const meta=l.sugerencia?.obrasCLP??0
 b.ahorro=Math.min(b.disponible,Math.max(0,meta-Math.max(0,b.obras-(l.sugerencia?.obrasPagadas||0))))
 b.operacion=b.disponible-b.ahorro
 return b
}
