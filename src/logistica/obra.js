import {exigir,natural,idNuevo,emitir,lugar,local,valores,asiento} from './base.js'
import {ficha} from './catalogo.js'
import {alta,celda,crearItem,accesible,existencias,consumir,objeto} from './stock.js'
import {validarPiso,edificio} from './espacio.js'

export function trazar(inicio,fin) {
  const a=inicio.columna,b=inicio.fila,c=fin.columna,d=fin.fila
  exigir([a,b,c,d].every(natural))
  const columnas=Math.abs(a-c)+1, filas=Math.abs(b-d)+1
  exigir(Math.min(columnas,filas)>=2&&Math.min(columnas,filas)<=4&&Math.max(columnas,filas)<=8,'INCOMPATIBLE','Lados de 2 a 4 y de 2 a 8')
  return {columna:Math.min(a,c),fila:Math.min(b,d),columnas,filas}
}
export function cotizarKit(columnas,filas,{martillo=false,insertos=false,optimizar=false,profundas=[]}={}) {
  trazar({columna:0,fila:0},{columna:columnas-1,fila:filas-1})
  exigir(!insertos||(columnas===3&&filas===2))
  const n=columnas*filas, p=2*(columnas+filas)
  exigir(Array.isArray(profundas)&&new Set(profundas).size===profundas.length&&profundas.every(i=>natural(i)&&i<n))
  const litros=40*n+24*profundas.length, clavos=8*p+8, cajas=Math.ceil(clavos/50)
  const mineral=insertos?40:0, base=litros-mineral
  const sacos=Math.ceil((105*litros-(optimizar?100*mineral:0))/4000)
  const materiales=[]
  function sumar(sku,cantidad) {
    if(cantidad) materiales.push({sku,cantidad,subtotalCLP:ficha(sku).precioCLP*cantidad})
  }
  sumar('obra.tablon',2*p)
  sumar('obra.union',p)
  sumar('obra.clavos',cajas)
  sumar('obra.drenaje',n)
  sumar('obra.collar',profundas.length)
  sumar('sustrato.base.40000ml',sacos)
  sumar('obra.insertos',insertos?1:0)
  sumar('sustrato.mineral.40000ml',mineral/40)
  sumar('herramienta.martillo',martillo?0:1)
  const pisoCLP=n*1800,despachoCLP=8500
  return {columnas,filas,celdas:n,anchoMm:columnas*400,fondoMm:filas*400,areaM2:n*16/100,
    perimetroMm:p*400,tablones:2*p,uniones:p,clavos,cajas,sacos,litros,base,mineral,insertos,profundas,
    sobranteMl:(sacos*40-base)*1000,sobranteClavos:cajas*50-clavos,materiales,pisoCLP,despachoCLP,
    totalCLP:materiales.reduce((s,r)=>s+r.subtotalCLP,pisoCLP+despachoCLP)}
}
export function tieneMartillo(e) {
  return existencias(e,'herramienta.martillo').length>0||
    valores(e.logistica.pedidos).some(p=>p.sede===e.sede&&['confirmado','en_ruta','pendiente'].includes(p.estado)&&
      p.renglones.some(r=>r.sku==='herramienta.martillo'))||
    valores(e.logistica.objetos).some(o=>o.sku==='herramienta.martillo'&&o.ubicacion.sede===e.sede&&
      e.logistica.objetos[o.ubicacion.soporte]?.tipo==='paquete'&&
      e.logistica.objetos[o.ubicacion.soporte].ubicacion.soporte!=='devolucion')
}
function pasos(q) {
  const lista=[]
  const pieza=(tipo,indice,materiales)=>lista.push({tipo,indice,materiales})
  for(let i=0;i<q.uniones;i++) pieza('esquina',i,{'obra.union':1})
  for(let i=0;i<q.tablones;i++) pieza('tablón',i,{'obra.tablon':1,'obra.clavos':4+(i<4?2:0)})
  for(let i=0;i<q.celdas;i++) pieza('drenaje',i,{'obra.drenaje':1})
  if(q.insertos) pieza('insertos',0,{'obra.insertos':1})
  for(const i of q.profundas) pieza('collar',i,{'obra.collar':1})
  for(let i=0;i<q.celdas;i++) {
    const seco=q.insertos&&i%q.columnas===2
    const materiales={'sustrato.base.40000ml':40000+(q.profundas.includes(i)?24000:0)-(seco?20000:0)}
    if(seco) materiales['sustrato.mineral.40000ml']=20000
    pieza('llenado',i,materiales)
  }
  return lista
}
export function prepararKit(ctx,p) {
  const {e}=ctx, l=e.logistica, t=trazar(p.inicio,p.fin)
  const q=cotizarKit(t.columnas,t.filas,{...p,martillo:tieneMartillo(e)})
  const id=idNuevo(l,'cajon'), ubicacion=lugar(e,'piso',{xMm:8400+400*t.columna,zMm:400*t.fila})
  const cama={id,sku:'kit.cajon',tipo:'cajon',cantidad:1,unidad:'u',costoCLP:q.pisoCLP+q.despachoCLP,
    ...t,ubicacion,medidasMm:[q.anchoMm,q.fondoMm,300],celdas:{},estado:'trazado',progreso:0,kit:q,pasos:pasos(q),stock:[]}
  validarPiso(e,cama,ubicacion)
  alta(ctx,cama)
  const pedido=idNuevo(l,'pedido')
  asiento(ctx,'kit',-q.totalCLP,pedido)
  const plazo=local(e).primerKit?540:0
  local(e).primerKit=true
  l.pedidos[pedido]={id:pedido,sede:e.sede,canal:'kit',cajon:id,estado:'en_ruta',
    renglones:q.materiales,totalCLP:q.totalCLP,llegaSeg:e.reloj.cultivoSeg+plazo}
  emitir(ctx,'compra_confirmada',{pedido,id,kit:q})
}
export function entregarKit(ctx,pedido,caja) {
  const {e}=ctx, cama=objeto(e,pedido.cajon)
  for(const {sku,cantidad} of pedido.renglones) for(let i=0;i<cantidad;i++) {
    const o=crearItem(ctx,sku,lugar(e,caja.id),ficha(sku).precioCLP,{pedido:pedido.id})
    if(sku!=='herramienta.martillo') {
      o.retenido=cama.id
      cama.stock.push(o.id)
    }
  }
  cama.estado='entregado'
}
export function depositar(c,sku,n,costo) {
  exigir(c.tierraMl+n<=c.capacidadMl,'SIN_ESPACIO')
  c.tierraMl+=n
  c.mezcla[sku]=(c.mezcla[sku]||0)+n
  c.costoCLP+=costo
}
function colocar(ctx,cama) {
  const {e}=ctx, paso=cama.pasos[cama.progreso]
  exigir(paso&&['abierto','en_obra'].includes(cama.estado),'ETAPA')
  if(paso.tipo==='tablón') exigir(existencias(e,'herramienta.martillo').length,'SIN_STOCK','Espera o abre el martillo')
  const c=celda(e,lugar(e,cama.id,{columna:paso.indice%cama.columnas,fila:Math.floor(paso.indice/cama.columnas)%cama.filas}))
  if(paso.tipo==='collar') c.capacidadMl+=24000
  for(const [sku,n] of Object.entries(paso.materiales)) {
    let faltan=n
    for(const id of cama.stock) {
      const o=objeto(e,id)
      if(!o.cantidad||o.sku!==sku) continue
      const tomar=Math.min(faltan,o.cantidad)
      delete o.retenido
      const costo=consumir(ctx,o,tomar,o.unidad,cama.id)
      if(o.cantidad) o.retenido=cama.id
      if(paso.tipo==='llenado') depositar(c,sku,tomar,costo)
      else cama.costoCLP+=costo
      faltan-=tomar
      if(!faltan) break
    }
    exigir(!faltan,'SIN_STOCK')
  }
  cama.estado='en_obra'
  emitir(ctx,'pieza_colocada',{id:cama.id,paso:cama.progreso++,tipo:paso.tipo,indice:paso.indice})
  if(cama.progreso===cama.pasos.length) {
    cama.estado='lleno'
    local(e).hitos.cajon=true
    for(const id of cama.stock) delete objeto(e,id).retenido
    emitir(ctx,'obra_lista',{id:cama.id,sobrantes:cama.stock.filter(id=>objeto(e,id).cantidad)})
  }
}
export function armar(ctx,p) {
  if(!p.id) return prepararKit(ctx,p)
  const cama=accesible(ctx.e,objeto(ctx.e,p.id))
  exigir(cama.tipo==='cajon'&&(p.paso===undefined||p.paso===cama.progreso),'REVISION')
  do colocar(ctx,cama)
  while(p.completar&&cama.estado!=='lleno')
}
export function instalarObra(ctx,pedido) {
  const s=local(ctx.e),sku=pedido.renglones[0].sku
  if(sku.startsWith('ampliacion.')) {
    exigir(sku==='ampliacion.'+(s.edificio.modulos+1)&&s.edificio.modulos<4,'ETAPA')
    s.edificio=edificio(s.edificio.modulos+1)
  } else {
    exigir(natural(pedido.modulo)&&pedido.modulo<s.edificio.panosLaterales)
    s.techos[pedido.modulo]=sku
  }
  emitir(ctx,'obra_instalada',{sku,edificio:s.edificio})
}
