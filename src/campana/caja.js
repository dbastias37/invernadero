import {hueco,decodificar,macetas} from '../aereas/catalogo.js'
// Reglas aplicadas tanto por la caja atendida como por la vecina.
import {asiento,exigir,idNuevo,local} from '../logistica/base.js'
import {operar} from '../vivero/motor.js'
import {catalogo,porClave,comercial} from '../vivero/catalogo.js'
import {fichaMercado} from '../ventas/fichas.js'
import {restringida} from '../cosechas/motor.js'
import {porId as recipientes} from '../bancales/catalogo.js'

export const claves={hoja:'segunda-hoja',placita:'la-placita',pasaje:'pasaje-claro'}
export const nombres={hoja:'Local principal',placita:'La Placita',pasaje:'Pasaje Claro'}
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
export const costoBase=f=>costos[f.clave]??comercial(f)?.costo??0
export const sedeActual=e=>Object.keys(claves).find(k=>claves[k]===e.sede)

export function apta(p){
 const f=p&&porClave.get(p.clave)
 if(p?.arreglo&&!p.arreglo.otras.every(apta))return false
 if(p?.acompanante&&!apta({...p.acompanante,agua:p.agua}))return false
 return !!f&&!/^(?:celda|sector)-/.test(p.lugar)&&p.edad>=(p.cortes?6:5)&&!restringida(p)&&!p.recogida&&p.agua>=f.humedad[0]&&p.agua<=f.humedad[1]
}
const idsArreglo=p=>p.arreglo?.otras.map(q=>q.id).join('/')
export const firma=p=>({...(p.arreglo?{conjunto:idsArreglo(p)}:{}),id:p.id,lugar:p.lugar,clave:p.clave,precio:p.precio,...(p.acompanante?{acompanante:p.acompanante.id}:{})})
export const misma=(p,f)=>p&&p.id===f.id&&p.lugar===f.lugar&&p.clave===f.clave&&p.precio===f.precio&&p.acompanante?.id===f.acompanante&&idsArreglo(p)===f.conjunto
export const referencia=p=>fichaMercado(p.clave).precio+(p.variante?700:0)+(p.acompanante?referencia(p.acompanante):0)+
 (p.arreglo?p.arreglo.extra+p.arreglo.otras.reduce((s,q)=>s+referencia(q),0):0)

export function costoPresentacion(p){
 const integrantes=p.arreglo?[p,...p.arreglo.otras]:p.acompanante?[p,p.acompanante]:[p]
 const recipiente=p.arreglo?.costo??recipientes.get(p.lugar)?.precio??1000
 return Math.max(0,recipiente+integrantes.reduce((sum,q)=>sum+(q.costoCLP??costoBase(porClave.get(q.clave)))-1000,0))
}
export function anotar(l,v,actualizar=false){
 let costo=0
 for(const p of v.productos){
  const f=fichas.get(p.sku.replace(/^(planta|cosecha)\./,''))||porClave.get(p.clave)
  if(!f)continue
  l.hitos[f.clave[0]==='F'?'comestible':'ornamental']=true
  l.subgrupos[categoria(f)]=true
  // Coste de referencia, no un segundo egreso de caja.
  const valor=p.costoCLP||Math.max(0,costoBase(f)-(p.lote&&p.sku.startsWith('cosecha.')?1000:0))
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

export function liquidar(ctx,s,lote,total,cliente){
 const {e}=ctx,l=e.logistica,tienda=local(e)
 const id=idNuevo(l,'venta'),productos=[]
 const especial=lote.find(p=>hueco(e.vivero,p.lugar))
 const h=especial&&hueco(e.vivero,especial.lugar)
 const aerea=h&&{sku:h.f.sku,i:h.i,p:structuredClone(especial)}
 let resto=total
 for(const [i,p] of lote.entries()){
  // El motor libera el recipiente y su tierra sólo al confirmar el cobro.
  const r=operar(e.vivero,{tipo:'vender',lugar:p.lugar,id:p.id},[])
  exigir(r.ok,'VIVERO',r.mensaje)
  const precioCLP=i===lote.length-1?resto:Math.floor(total/lote.length)
  resto-=precioCLP
  r.s.ventas[0].monto=precioCLP
  e.vivero=r.s
  const integrantes=p.arreglo?[p,...p.arreglo.otras]:p.acompanante?[p,p.acompanante]:[p]
  // Solo una maceta sale en la composición. La referencia por planta
  // ya incluye una de mil pesos. Las líneas de diseño sustituyen esa base.
  const costoCLP=costoPresentacion(p)+(p===especial?
   Math.round(decodificar(aerea.sku).precio/h.f.vasos.length)+(decodificar(aerea.sku).u===1?macetas[h.i].precio:0)-1000:0)
  productos.push({id:'vivero-'+p.id,sku:'planta.'+porClave.get(p.clave).id,lote:null,precioCLP,costoCLP,
   ...(p.acompanante||p.arreglo?{ejemplares:integrantes.map(({id,clave,variante})=>({id,clave,variante}))}:{}),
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
 s.entrega={...(aerea?{aerea}:{}),...firma(lote[0]),semillaVisual:lote[0].semillaVisual,variante:lote[0].variante,cliente,
  especie:porClave.get(lote[0].clave).id,cantidad:lote.length}
 return l.ventas[id]
}
