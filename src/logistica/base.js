export function exigir(condicion, codigo = 'INCOMPATIBLE', detalle = '') {
  if (!condicion) throw Object.assign(new Error(detalle || codigo), {codigo})
}
export const natural = n => Number.isSafeInteger(n) && n >= 0
export const positivo = n => natural(n) && n > 0
export const clave = s => typeof s === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$/.test(s) && !(s in Object.prototype)
export const valores = Object.values
export function congelar(v) {
  if (v && typeof v === 'object' && !Object.isFrozen(v)) {
    Object.freeze(v)
    for (const hijo of valores(v)) congelar(hijo)
  }
  return v
}
export function idNuevo(l, clase) {
  let id
  do {
    l.series[clase] = (l.series[clase] || 0) + 1
    id = clase + '-' + String(l.series[clase]).padStart(2,'0')
  } while (Object.hasOwn(l.objetos,id))
  return id
}
export const local = e => e.logistica.sedes[e.sede]
export const lugar = (e, soporte, campos = {}) => ({sede:e.sede, soporte, ...campos})
export const emitir = (ctx, tipo, datos = {}) => ctx.eventos.push({
  version:1, opId:ctx.c.opId, tipo, sede:ctx.e.sede, datos:structuredClone(datos)
})
export function asiento(ctx, concepto, montoCLP, referencia) {
  const {e,c} = ctx, l = e.logistica
  exigir(Number.isSafeInteger(montoCLP) && Number.isSafeInteger(l.saldoCLP + montoCLP))
  exigir(l.saldoCLP + montoCLP >= l.reservadoCLP + l.anticiposCLP, 'SIN_SALDO')
  l.saldoCLP += montoCLP
  l.caja.push({opId:c.opId,sede:e.sede,concepto,montoCLP,referencia,saldoCLP:l.saldoCLP})
}
export const disponible = l => l.saldoCLP - l.reservadoCLP - l.anticiposCLP
export function registro(tabla,id,codigo='ETAPA') {
  exigir(clave(id) && Object.hasOwn(tabla,id),codigo)
  return tabla[id]
}
