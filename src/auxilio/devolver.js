import {asiento,exigir} from '../logistica/base.js'
import {porClave,peso,codigo} from '../vivero/catalogo.js'

// Se agota el sobre abierto o regalado antes de romper el sello del siguiente.
// Un número de compra solo sirve en el local que recibió el pedido.
export function actualizarSellos(ctx,orden){
 const s=ctx.e.vivero
 const k=codigo(orden.clave,orden.variante??0),f=porClave.get(orden.clave)
 if(orden.tipo==='comprar'){
  const recibo=ctx.e.logistica.caja.at(-1)
  if(recibo?.opId===ctx.c.opId&&recibo.concepto==='vivero.comprar'){
   const sellos=s.sellos??={}
   ;(sellos[k]??=[]).push(recibo.opId)
  }
 }else if(orden.tipo==='plantar'&&s.sellos?.[k]){
  const pendientes=s.sellos[k]
  while(pendientes.length*f.unidades>(s.lotes[k]||0))pendientes.shift()
  if(!pendientes.length)delete s.sellos[k]
 }
}
export function devolver(ctx,{k,numero}){
 const {e}=ctx,s=e.vivero
 const f=porClave.get(k?.split?.('-')[0])
 exigir(f&&numero&&s.sellos?.[k]?.at(-1)===numero&&s.lotes[k]>=f.unidades,'SELLO','Solo se reciben sobres completos con sello de compra.')
 const pago=e.logistica.caja.find(c=>c.opId===numero)
 exigir(pago?.referencia===f.clave&&pago.sede===e.sede&&pago.concepto==='vivero.comprar'&&pago.montoCLP<0
  &&!e.logistica.caja.some(c=>c.concepto==='devolucion.proveedor'&&c.referencia===numero),'SELLO','No queda un pago por devolver.')
 asiento(ctx,'devolucion.proveedor',-pago.montoCLP,numero)
 s.sellos[k].pop()
 if(!s.sellos[k].length)delete s.sellos[k]
 s.lotes[k]-=f.unidades
 if(!s.lotes[k])delete s.lotes[k]
 s.revision++
 return 'Rama y Clavo · '+f.nombre+' · Reintegro de '+peso(-pago.montoCLP)
}
