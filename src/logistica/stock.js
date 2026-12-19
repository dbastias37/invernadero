import {exigir,clave,natural,positivo,valores,idNuevo,emitir,lugar,registro} from './base.js'
import {catalogo,ficha} from './catalogo.js'
import {superficie,validarPiso,encajar} from './espacio.js'

export const hijos=(e,id)=>valores(e.logistica.objetos).filter(o=>o.ubicacion.soporte===id)
export const arbol=(e,o)=>[o,...hijos(e,o.id).flatMap(x=>arbol(e,x))]
export const objeto=(e,id)=>registro(e.logistica.objetos,id,'SIN_STOCK')
export const deSede=(e,o)=>o.ubicacion.sede===e.sede
const manos=['mano.izquierda','mano.derecha']
export const raices=[...manos,'piso','umbral','bolsillo','recuperacion','salida','envio','encargo','obra','instalado','devolucion']
export function cadena(e,o) {
  const lista=[]
  while(o) {
    exigir(!lista.includes(o),'INCOMPATIBLE','Ciclo de soportes')
    lista.push(o)
    if(raices.includes(o.ubicacion.soporte)) break
    o=objeto(e,o.ubicacion.soporte)
  }
  return lista
}
export function accesible(e,o,permitirReserva=false) {
  const ruta=cadena(e,o)
  exigir(ruta.every(x=>deSede(e,x)) && !['salida','envio','devolucion','encargo'].includes(ruta.at(-1).ubicacion.soporte),'SIN_STOCK')
  exigir(ruta.slice(1).every(x=>x.tipo!=='paquete'||x.abierto),'ETAPA','Abre la caja')
  exigir(!ruta.some(x=>x.retenido||x.gesto||(!permitirReserva&&x.reserva)),'OCUPADO')
  return o
}
export const existencias=(e,sku)=>valores(e.logistica.objetos).filter(o=>{
  if(o.sku!==sku||!o.cantidad||!deSede(e,o)) return false
  try {return !!accesible(e,o)} catch {return false}
})
// El árbol es el único inventario. El informe deriva también el contenido de los bultos.
export function inventario(e,sede=e.sede) {
  registro(e.logistica.sedes,sede)
  const filas={}
  for(const o of valores(e.logistica.objetos)) {
    if(o.ubicacion.sede!==sede||!o.cantidad||!o.lote) continue
    const ruta=cadena(e,o), soporte=ruta.at(-1).ubicacion.soporte
    if(['salida','devolucion'].includes(soporte)) continue
    const fila=filas[o.sku]??={sku:o.sku,unidad:o.unidad,disponible:0,reservado:0,embalado:0,
      enViaje:0,instalado:0,enCamino:0,costoCLP:0,ids:[]}
    const estado=soporte==='envio'?'enViaje':
      ruta.some(x=>x.gesto||x.reserva||x.retenido)?'reservado':
      ruta.slice(1).some(x=>x.tipo==='paquete'&&!x.abierto)?'embalado':
      o.instalado||o.tipo==='mueble'&&soporte==='piso'?'instalado':'disponible'
    fila[estado]+=o.cantidad
    fila.ids.push(o.id)
    fila.costoCLP+=o.costoCLP
  }
  for(const p of valores(e.logistica.pedidos)) {
    if(p.sede!==sede||!['confirmado','en_ruta','pendiente'].includes(p.estado)) continue
    for(const r of p.renglones) {
      const f=catalogo[r.sku],sku=f.contenido||r.sku
      const fila=filas[sku]??={sku,unidad:f.unidad,disponible:0,reservado:0,embalado:0,
        enViaje:0,instalado:0,enCamino:0,costoCLP:0,ids:[]}
      fila.enCamino+=(r.cantidad-(p.instalados||0))*f.cantidad
    }
  }
  return filas
}
export function alta(ctx,o) {
  const {e}=ctx
  exigir(clave(o.id)&&!raices.includes(o.id)&&!Object.hasOwn(e.logistica.objetos,o.id),'OCUPADO')
  e.logistica.objetos[o.id]=o
  emitir(ctx,'entrada',{id:o.id,sku:o.sku,lote:o.lote??null,cantidad:o.cantidad,unidad:o.unidad,ubicacion:o.ubicacion,costoCLP:o.costoCLP})
  return o
}
export function crearItem(ctx,sku,ubicacion,costoCLP=ficha(sku).precioCLP,extras={}) {
  const f=ficha(sku), l=ctx.e.logistica, id=idNuevo(l,f.familia), lote=idNuevo(l,'lote')
  const tipo=({macetero:'maceta',mueble:'mueble'})[f.familia]||f.familia
  const o={id,sku,tipo,lote,ubicacion,costoCLP,unidad:f.unidad,cantidad:f.cantidad,
    medidasMm:f.medidasMm,manos:f.manos||1,volumenUtilMl:f.volumenUtilMl,
    variante:{...f.variante},semillaVisual:l.series.lote*7919,abierto:false,...extras}
  l.lotes[lote]={id:lote,sku,procedencia:o.pedido||'local',inicial:o.cantidad,unidad:o.unidad}
  if(f.especie) Object.assign(l.lotes[lote],{especie:f.especie,linea:f.linea||'tuberculo',intentos:0})
  if(tipo==='mueble') o.baldas=superficie(sku==='mueble.meson'?'mesa':'repisa',...f.medidasMm.slice(0,2),true)
  if(tipo==='bandeja') Object.assign(o,{columnas:3,filas:4,celdas:{}})
  if(tipo==='maceta') Object.assign(o,{columnas:1,filas:1,celdas:{}})
  if(['regadera','cubeta','aspersor'].includes(tipo)) o.aguaMl=0
  return alta(ctx,o)
}
export function abrir(o) {
  o.abierto=true
  if(o.variante) o.variante.estadoEnvase='abierto'
}
export function consumir(ctx,o,n,unidad,uso) {
  accesible(ctx.e,o)
  exigir(positivo(n)&&o.unidad===unidad)
  exigir(o.cantidad>=n,'SIN_STOCK')
  const costoCLP=Math.round(o.costoCLP*n/o.cantidad)
  o.cantidad-=n
  o.costoCLP-=costoCLP
  abrir(o)
  emitir(ctx,'consumo',{id:o.id,lote:o.lote,cantidad:n,unidad,resto:o.cantidad,costoCLP,uso})
  if(!o.cantidad) o.ubicacion=lugar(ctx.e,'salida')
  return costoCLP
}
export function celda(e,p) {
  const padre=accesible(e,objeto(e,p.soporte))
  const {columna=0,fila=0}=p
  exigir(p.sede===e.sede&&padre.celdas&&natural(columna)&&natural(fila)&&columna<padre.columnas&&fila<padre.filas,'SIN_ESPACIO')
  const k=columna+','+fila
  return padre.celdas[k]??={capacidadMl:padre.tipo==='cajon'?40000:padre.tipo==='bandeja'?50:padre.volumenUtilMl,
    tierraMl:0,costoCLP:0,mezcla:{},aguaMl:0}
}
export const misma=(a,b)=>a?.sede===b?.sede&&a?.soporte===b?.soporte&&
  ['columna','fila','nivel','xMm','zMm','giroGrados'].every(k=>(a?.[k]??0)===(b?.[k]??0))
export function manosLibres(e,ignorar) {
  const libres=new Set(manos)
  for(const o of valores(e.logistica.objetos)) if(deSede(e,o)&&o.id!==ignorar&&manos.includes(o.ubicacion.soporte)) {
    if(o.manos===2) libres.clear()
    libres.delete(o.ubicacion.soporte)
  }
  return libres
}
function altura(e,o) {
  if(o.tipo==='paquete') return o.medidasMm[2]
  return o.medidasMm[2]+Math.max(0,...hijos(e,o.id).map(x=>altura(e,x)))
}
export function destino(e,o,p,interno=false) {
  exigir(p&&p.sede===e.sede&&clave(p.soporte)&&Number.isFinite(p.giroGrados??0))
  const s=p.soporte
  const vecinos=hijos(e,s).filter(v=>deSede(e,v)&&v.id!==o.id)
  // Durante un retiro, la balda conserva la huella para una posible devolución.
  for(const r of valores(e.logistica.reservas)) {
    if(r.estado!=='retirada'||r.sede!==e.sede) continue
    for(const [id,ubicacion] of Object.entries(r.origenes)) {
      if(ubicacion.soporte===s) vecinos.push({...objeto(e,id),ubicacion})
    }
  }
  if(s==='piso') {
    exigir(o.tipo==='mueble'||o.tipo==='cajon'||o.tipo==='maceta')
    validarPiso(e,o,p)
  } else if(manos.includes(s)) {
    const libres=manosLibres(e,o.id)
    exigir(libres.has(s)&&libres.size>=(o.manos||1),'OCUPADO')
  } else if(s==='bolsillo') {
    exigir(['semilla','herramienta'].includes(o.tipo)&&natural(p.nivel??0)&&(p.nivel??0)<9)
    exigir(!vecinos.some(x=>(x.ubicacion.nivel??0)===(p.nivel??0)),'SIN_ESPACIO')
  } else {
    const padre=accesible(e,objeto(e,s))
    exigir(!cadena(e,padre).includes(o),'INCOMPATIBLE','Ciclo de soportes')
    if(padre.baldas) {
      exigir(padre.ubicacion.soporte==='piso','ETAPA')
      exigir(!['mueble','planta','cajon'].includes(o.tipo))
      return encajar(e,o,p,padre,vecinos,altura(e,o))
    }
    if(padre.celdas) {
      exigir(interno&&o.tipo==='planta')
      celda(e,p)
      exigir(!vecinos.some(x=>(x.ubicacion.columna??0)===(p.columna??0)&&(x.ubicacion.fila??0)===(p.fila??0)),'OCUPADO')
    } else if(['plato','funda'].includes(padre.tipo)) {
      exigir(o.tipo==='maceta'&&o.medidasMm[0]<=ficha(padre.sku).diametroInteriorMm)
      exigir(!vecinos.length,'OCUPADO')
      const base=e.logistica.objetos[padre.ubicacion.soporte]
      if(base?.baldas) exigir(altura(e,o)+padre.medidasMm[2]<=base.baldas[padre.ubicacion.nivel].libre,'SIN_ESPACIO')
    } else if(padre.tipo==='cubeta') {
      exigir(['herramienta','semilla'].includes(o.tipo)&&!padre.aguaMl&&vecinos.length<4,'SIN_ESPACIO')
    } else if(padre.tipo==='paquete') {
      exigir(padre.abierto&&vecinos.length<10&&o.tipo!=='paquete'&&o.tipo!=='mueble','SIN_ESPACIO')
    } else exigir(false)
  }
  return {...p}
}
export function trasladar(ctx,o,p) {
  const origen=o.ubicacion
  o.ubicacion=p
  if(p.soporte==='piso'&&o.tipo==='mueble') abrir(o)
  emitir(ctx,'objeto_movido',{id:o.id,origen,destino:p})
}
export function mover(ctx,p) {
  const {e}=ctx,o=accesible(e,objeto(e,p.id))
  exigir(!o.fijo&&!['planta','cajon'].includes(o.tipo)&&!o.instalado,'ETAPA')
  exigir(!arbol(e,o).some(x=>x.gesto||x.reserva||x.retenido||e.logistica.ofertas[x.id]),'OCUPADO')
  exigir(!p.origen||misma(p.origen,o.ubicacion),'REVISION')
  exigir(o.tipo!=='mueble'||p.destino.soporte==='piso')
  if(o.tipo==='mueble'&&hijos(e,o.id).some(x=>x.sku==='paquete.cata'&&x.paso>0&&!x.abierto)) exigir(false,'OCUPADO')
  if(o.tipo==='paquete'&&!o.abierto&&o.paso>0) exigir(false,'ETAPA','Termina de abrir la caja')
  if(o.sku==='paquete.cata'&&!o.abierto) exigir(e.logistica.objetos[p.destino.soporte]?.sku==='mueble.meson'||manos.includes(p.destino.soporte),'ETAPA')
  trasladar(ctx,o,destino(e,o,p.destino))
}
export function dividir(ctx,p) {
  const {e}=ctx,o=accesible(e,objeto(e,p.id))
  exigir(['semilla','abono','sanidad','sustrato','pellet','obra','cosecha'].includes(o.tipo)&&p.cantidad<o.cantidad&&!e.logistica.ofertas[o.id])
  const parte=structuredClone(o)
  parte.id=idNuevo(e.logistica,o.tipo)
  parte.costoCLP=consumir(ctx,o,p.cantidad,o.unidad,'división')
  parte.cantidad=p.cantidad
  abrir(parte)
  parte.ubicacion=destino(e,parte,p.destino)
  alta(ctx,parte)
}
export function verificarArbol(e) {
  const ocupadas=new Set()
  for (const [id,o] of Object.entries(e.logistica.objetos)) {
    exigir(id===o.id&&clave(id)&&!raices.includes(id))
    const p=o.ubicacion
    if(o.tipo==='planta'&&e.logistica.objetos[p.soporte]?.celdas) {
      const k=JSON.stringify([p.soporte,p.columna??0,p.fila??0])
      exigir(!ocupadas.has(k),'OCUPADO')
      ocupadas.add(k)
    }
    for(const cel of valores(o.celdas||{})) {
      exigir(natural(cel.aguaMl)&&natural(cel.tierraMl)&&cel.tierraMl<=cel.capacidadMl&&
        natural(cel.costoCLP)&&valores(cel.mezcla).every(natural)&&
        valores(cel.mezcla).reduce((n,v)=>n+v,0)===cel.tierraMl,'SIN_STOCK')
    }
    if(o.aguaMl!==undefined) exigir(natural(o.aguaMl)&&o.aguaMl<=o.volumenUtilMl)
    exigir(natural(o.cantidad)&&natural(o.costoCLP)&&e.logistica.sedes[o.ubicacion.sede])
    exigir(cadena(e,o).every(x=>x.ubicacion.sede===o.ubicacion.sede))
    if(o.tipo==='planta'&&e.cultivo.plantas?.[o.id]) {
      const f=e.cultivo.plantas[o.id]
      f.ubicacion={...o.ubicacion}
      f.sede=o.ubicacion.sede
      f.sku=o.sku
      f.semillaVisual=o.semillaVisual
      f.venta=o.reserva?'reservada':e.logistica.ofertas[o.id]?.reserva?'reservada':e.logistica.ofertas[o.id]?'en_venta':
        cadena(e,o).at(-1).ubicacion.soporte==='salida'?'vendida':'sin_exhibir'
    }
  }
}
