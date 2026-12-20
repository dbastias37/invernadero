// La florería, el cultivo y la visita en curso cambian juntos en la misma
// revisión que el depósito. Solo la sede activa se publica al renderizador.
import {parte,floresAlSalir,resumen as resumenParte} from '../barrios/parte.js'
import {alveolo,sector} from '../huerto/medio.js'
import {asiento,exigir,local} from '../logistica/base.js'
import {nuevaSede} from '../logistica/sedes.js'
import {fundar} from '../logistica/espacio.js'
import {labores} from '../logistica/ventas.js'
import {catalogo,porClave,comercial} from '../vivero/catalogo.js'
import {nueva} from '../vivero/motor.js'
import {restringida} from '../cosechas/motor.js'
import {iniciar,tendencias} from '../barrio/jornada.js'

const claves={hoja:'segunda-hoja',placita:'la-placita',pasaje:'pasaje-claro'}
const nombres={hoja:'Segunda Hoja',placita:'La Placita',pasaje:'Pasaje Claro'}
const fichas=new Map(catalogo.map(f=>[f.id,f]))
const costos={F001:1557,O001:1557,F019:1897,F030:1680,X001:1940,O021:1794}
const categoria=f=>{
 if(f.clave[0]==='F'){
  if(f.clave==='F019'||/Raíces|Cebollas|Tubérculo/.test(f.grupo)||/tubérculo|rizoma|bulbo/i.test(f.producto))return 'Tubérculos'
  if(f.clave==='F030'||f.frutal||/Frut|Legumbre/i.test(f.grupo))return 'Frutos'
  return 'Hortalizas'
 }
 if(f.clave[0]==='X')return 'Suculentas'
 return f.clave==='O021'||/arbusto|arbolito|arbórea/i.test(f.rasgo||f.adulta||'')?'Arbustos':'Flores'
}
const costoBase=f=>costos[f.clave]??comercial(f)?.costo??0
export const sedeActual=e=>Object.keys(claves).find(k=>claves[k]===e.sede)
const dormidas=e=>Object.values(e.red?.reposo||{})
export const ventasRed=e=>dormidas(e).reduce((n,s)=>n+s.campana.ventas,e.campana.ventas)
const dias=e=>new Set(Object.values(e.logistica.sedes).flatMap(l=>Object.keys(l.cierres||{}).filter(k=>l.margenes[k]>0))).size
export function hitos(e){
 const l=local(e),s=e.vivero,m=s.medio,h=l.hitos
 return {grupos:Number(!!h.comestible)+Number(!!h.ornamental),cajon:m?.kit>=6||!!m?.bancales?.some(b=>b.paso>=6),
  cosecha:!!s.cosechado,floracion:!!h.floracion,encargoMultiple:!!h.encargo_multiple,
  aislamiento:!!s.aislamiento,subgrupos:Object.keys(l.subgrupos).length,riego:!!s.riego,
  vendidos:Object.keys(l.subgrupos),jornadas:dias(e),margen:l.margenes[e.campana.dia-1]||0,
  red:1+dormidas(e).length}
}
function anotar(l,v,actualizar=false){
 let costo=0
 for(const p of v.productos){
  const f=fichas.get(p.sku.replace(/^(planta|cosecha)\./,''))||porClave.get(p.clave)
  if(!f)continue
  l.hitos[f.clave[0]==='F'?'comestible':'ornamental']=true
  l.subgrupos[categoria(f)]=true
  // Coste de referencia, no un segundo egreso de caja.
  const valor=p.costoCLP||costoBase(f)
  if(actualizar){
   p.costoCLP=valor
   p.margenCLP=p.precioCLP-valor
  }
  costo+=valor
 }
 if(actualizar){v.costoCLP=costo;v.margenCLP=v.totalCLP-costo}
 if(v.productos.length>1)l.hitos.encargo_multiple=true
 return costo
}
export function registrar(e,antes,tipo){
 const a=e.campana,l=local(e)
 a.sede=sedeActual(e)
 if(a.mercado)a.mercado.sede=a.sede
 if(!a.fisica||!e.vivero)return
 for(const p of Object.values(e.vivero.plantas)){
  if(p.costoCLP==null&&porClave.has(p.clave))p.costoCLP=costoBase(porClave.get(p.clave))
 }
 if(!l.registroFisico){
  for(const v of Object.values(e.logistica.ventas))if(v.sede===e.sede)anotar(l,v)
  l.registroFisico=true
 }
 if(Object.values(e.vivero.plantas).some(p=>p.clave[0]==='O'&&p.edad>=7))l.hitos.floracion=true
 if(!antes||antes.sede!==e.sede||tipo==='nueva')return
 if(a.ventas>antes.campana.ventas){
  const venta=Object.values(e.logistica.ventas).at(-1)
  const pendiente=!venta.costoCLP
  const costo=anotar(l,venta,pendiente)
  if(pendiente)l.margenes[a.dia-1]=(l.margenes[a.dia-1]||0)-costo
 }
 if(tipo==='cerrar'||tipo==='dormir'||tipo==='amanecer'||(antes.campana.abierta&&!a.abierta)){
  const k=antes.campana.dia-1
  if(l.margenes[k]!=null)(l.cierres??={})[k]=true
 }
}
function espacio(s,lugar){
 // Intercambio con una maceta vacía de la misma línea. No se pisa una
 // siembra ni se deja tierra preparada debajo de un cepellón que viaja.
 const [linea]=lugar.split('-')
 const n={vivero:5,cacao:3,arcilla:3,marron:3}[linea]
 return [lugar,...(n&&!lugar.includes('extra-')?Array.from({length:n},(_,i)=>linea+'-'+i):[])].find(k=>!s?.plantas[k]&&!s?.medio?.suelos?.[k]?.ml)
}
export function destino(e,k,lugar){
 if(!e||!Object.hasOwn(claves,k))return {pendiente:'Dirección desconocida.'}
 const l=e.logistica,a=e.campana,s=e.red?.reposo[k]
 const actual=e.sede===claves[k],alquilada=!!l.sedes[claves[k]],precio=alquilada?0:2500000
 const p=e.vivero.plantas[lugar],j=dias(e)
 const riego=e.vivero.riego||dormidas(e).some(d=>d.vivero.riego)
 const faltas=[]
 if(!actual){
  if(!a.restaurada)faltas.push('Termina de restaurar la tienda.')
  if(a.mercado?.acuerdo)faltas.push('Finaliza el cobro pendiente.')
  if(a.abierta)faltas.push('Cierra el letrero de la tienda.')
  if(!alquilada&&j<3)faltas.push('Cierra 3 jornadas con margen positivo · '+j+'/3')
  if(!alquilada&&!riego)faltas.push('Instala el goteo en la estación de cuidados.')
  if(precio>l.disponibleCLP)faltas.push('Falta dinero para el depósito.')
  if(lugar){
   const protegida=q=>q.reserva||restringida(q)
   if(!p||alveolo(lugar)||sector(lugar)||protegida(p)||p.acompanante&&protegida(p.acompanante)){
    faltas.push('Solo se trasladan macetas sanas y sin reserva.')
   }else if(!espacio(s?.vivero,lugar))faltas.push('Libera una maceta igual en el destino.')
  }
 }
 const estado=actual?parte(e):s?parte(s):null
 const vecina=!actual&&!alquilada&&!dormidas(e).length?
  'Yo cuido la primera tienda. '+(lugar?'¡Esa maceta te acompaña!':'¿Te llevas la primera maceta o la dejo en su estante?'):''
 return {nombre:nombres[k],actual,alquilada,precio,faltas,pendiente:actual?'Estás aquí.':faltas[0]||'',
  resumen:estado?resumenParte(estado):k==='placita'?'Feria y pedidos por lote':'Balcones y regalos',
  jornadas:j,riego:!!riego,faltante:Math.max(0,precio-l.disponibleCLP),estado,vecina,
  informe:actual?a.regreso:null}
}
function instalar(e,k){
 const {id,nombre,fuente,dia,mundo,mercado}=e.campana
 const vivero=nueva()
 vivero.regalo=true
 vivero.lotes=k==='placita'?{'F001-0':6,'F030-0':3}:{'O001-0':6,'X001-0':3}
 const campana={id,nombre,fuente,dia,abierta:false,restaurada:true,fisica:true,ventas:0,
  cliente:null,visita:null,turno:0,apertura:0,stock:[],pedidos:[],mercado:iniciar(e.semilla+dia+(k==='placita'?900:1800),true),
  mundo:{perfil:mundo.perfil,compras:{meson:1,bandeja:1,tierra:1},prologo:{historial:[],correo:true,instalado:true,llamada:3,paso:7,foto:4},obras:{},huerto:{},ventas:{}}}
 campana.mercado.xp=mercado?.xp||0
 campana.mercado.sede=k;campana.mercado.foco=tendencias(campana.mercado)
 const sede=claves[k],l=e.logistica.sedes[sede]=nuevaSede(sede)
 for(const t of labores)l.restauracion[t]=1000
 fundar({...e,sede})
 return {campana,vivero}
}
export function viajar(ctx,{destino:k,lugar,hora}){
 const {e}=ctx,a=e.campana,s=e.vivero,d=destino(e,k,lugar)
 exigir(!d.pendiente&&a.fisica&&a.mundo,'ETAPA',d.pendiente||'Todavía no puedes viajar.')
 const red=e.red??={reposo:{}}
 if(d.precio)asiento(ctx,'deposito',-d.precio,claves[k])
 const siguiente=red.reposo[k]||instalar(e,k),b=siguiente.campana,t=siguiente.vivero
 // Se mide antes de descargar la maceta. Lo traído no creció durante la ausencia.
 const regreso=d.alquilada?{...d.estado,dia:a.dia}:null
 const resumen=regreso?resumenParte(regreso)+' · Parte junto a las llaves.':'El mesón y los primeros sobres ya están instalados.'
 let llegada=''
 if(lugar){
  const p=s.plantas[lugar],hasta=espacio(t,lugar)
  if(lugar.includes('-extra-')){
   const sku='maceta.'+lugar
   exigir(a.mundo.compras[sku],'ETAPA','No se pudo verificar la maceta.')
   if(!b.mundo.compras[sku]){
    delete a.mundo.compras[sku];b.mundo.compras[sku]=1
   }
  }
  delete s.plantas[lugar];p.lugar=hasta;delete p.pos;t.plantas[hasta]=p
  if(p.acompanante){
   p.acompanante.lugar=hasta
   delete p.acompanante.pos
  }
  if(a.mercado)a.mercado.expuestas=a.mercado.expuestas?.filter(id=>id!==p.id&&id!==p.acompanante?.id)||[]
  s.revision++;t.revision++
  llegada=' · '+porClave.get(p.clave).nombre+(p.acompanante?' y '+porClave.get(p.acompanante.clave).nombre:'')+' en '+hasta
 }
 t.serie=Math.max(t.serie,s.serie)
 a.floresSalida=floresAlSalir(s)
 a.mlSalida=s.cuidados?.ml||0
 b.regreso=regreso
 red.reposo[sedeActual(e)]={campana:a,vivero:s}
 delete red.reposo[k]
 local(e).protegida=true
 e.sede=claves[k];local(e).protegida=false
 b.dia=a.dia;b.nombre=a.nombre;b.fuente=a.fuente;b.mundo.perfil=a.mundo.perfil
 b.mercado.xp=Math.max(b.mercado.xp,a.mercado?.xp||0)
 b.mundo.visita={x:-2.5,z:5.1,pitch:-.06,yaw:-Math.PI/2,dia:a.dia,hora:hora??a.mundo.visita?.hora??8}
 e.campana=b;e.vivero=t
 return d.nombre+llegada+' · '+resumen
}
