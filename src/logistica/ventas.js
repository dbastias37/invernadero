import {asiento,clave,emitir,exigir,idNuevo,local,lugar,natural,positivo,registro,valores} from './base.js'
import {especies} from './catalogo.js'
import {accesible,arbol,cadena,existencias,objeto,trasladar,abrir} from './stock.js'

export const labores=['despeje','piso','montones','caja','exhibidor','pared_1','pared_2',
  'vidrio_1_interior','vidrio_1_vereda','vidrio_2_interior','vidrio_2_vereda']
export function restaurar(ctx,p) {
  const {e}=ctx, s=local(e)
  exigir(labores.includes(p.labor)&&natural(p.milesimas)&&p.milesimas<=1000)
  const pintura=p.labor.startsWith('pared')
  const requiere=pintura?['pintura','rodillo']:p.labor==='despeje'?[]:['limpieza']
  for(const material of requiere) {
    const item=existencias(e,'restauracion.'+material)[0]
    exigir(item,'SIN_STOCK')
    abrir(item)
  }
  const anterior=s.restauracion[p.labor]||0
  s.restauracion[p.labor]=Math.max(anterior,p.milesimas>=980?1000:p.milesimas)
  emitir(ctx,'labor_actualizada',{labor:p.labor,milesimas:s.restauracion[p.labor]})
}
export function enferma(f) {
  return !f||f.salud<=0||f.muerta||f.cuarentena||f.broteConfirmado||f.plagaActiva||
    f.sanidad==='confirmada'||f.sintomas?.some(x=>x.confirmado&&x.activo!==false)
}
function apta(e,o) {
  const f=e.cultivo.plantas[o.tipo==='cosecha'?o.origen:o.id]
  if(o.tipo==='cosecha') return o.apta&&o.pesadaG===o.cantidad&&f&&!f.tratada&&!f.cuarentena&&!f.broteConfirmado&&f.aptaAlimento!==false
  return o.tipo==='planta'&&!enferma(f)&&f.salud>0&&f.aptaVenta!==false&&
    (f.arraigada||f.aptaVenta||['lista_para_venta','venta_viva','arraigada'].includes(f.fase))&&
    e.logistica.objetos[o.ubicacion.soporte]?.tipo==='maceta'
}
export function pendientes(e,exhibida=false) {
  const s=local(e), faltan=labores.filter(k=>s.restauracion[k]!==1000)
  if(!exhibida&&!s.hitos.primera_venta&&!valores(e.logistica.ofertas).some(a=>a.sede===e.sede&&a.tipo==='viva'&&apta(e,objeto(e,a.id)))) faltan.push('planta_viva')
  return faltan
}
export function cambiarCartel(ctx,p,exhibida=false) {
  const {e}=ctx,s=local(e)
  exigir(['abierto','retiros','cerrado'].includes(p.estado))
  if(p.estado!=='cerrado') {
    const faltan=pendientes(e,exhibida)
    exigir(!faltan.length,'ETAPA',faltan.join(', '))
  }
  s.cartel=p.estado
  emitir(ctx,'cartel_actualizado',{estado:s.cartel})
}
export function pesar(ctx,p) {
  const {e}=ctx,o=accesible(e,objeto(e,p.id))
  exigir(local(e).hitos.primera_venta&&o.tipo==='cosecha'&&o.apta,'ETAPA')
  for(const sku of ['mejora.lavable','mejora.balanza']) {
    const x=existencias(e,sku)[0]
    exigir(x,'SIN_STOCK')
    abrir(x)
  }
  o.pesadaG=o.cantidad
  emitir(ctx,'cosecha_pesada',{id:o.id,gramos:o.cantidad,lote:o.lote})
}
export function exhibir(ctx,p) {
  const {e}=ctx,l=e.logistica,o=accesible(e,objeto(e,p.id))
  const previa=l.ofertas[o.id]
  if(p.retirar) {
    delete l.ofertas[o.id]
    return emitir(ctx,'oferta_retirada',{id:o.id})
  }
  exigir(apta(e,o)&&!o.gesto,'ETAPA')
  const ruta=cadena(e,o), base=ruta.at(-1), raiz=ruta.at(-2)
  exigir(base.exhibidor&&base.ubicacion.soporte==='piso'&&local(e).restauracion.exhibidor===1000,'ETAPA')
  const f=especies[o.especie]??ctx.variedades?.get(o.especie), comida=o.tipo==='cosecha'
  exigir(comida?local(e).hitos.primera_venta:typeof p.etiqueta==='string'&&p.etiqueta.trim(),'ETAPA')
  // Una caja o un mueble completos nunca son el producto aunque estén sobre la vitrina.
  exigir(comida?ruta.length===2:ruta.length===3||ruta.length===4&&['plato','funda'].includes(raiz.tipo),'ETAPA')
  const presentacion=comida?'pesada':raiz.tipo==='funda'?raiz.sku:ruta[1].sku
  const plena=['flor_abierta','ramificada','roseta_formada'].includes(e.cultivo.plantas[o.id]?.fase)
  const sugerido=comida?Math.round(f.alternativaCLP*o.cantidad/f.pesoG):
    (plena&&!f.pesoG?f.alternativaCLP:f.precioVivoCLP)-1000+arbol(e,raiz).filter(x=>x.tipo!=='planta').reduce((s,x)=>s+x.costoCLP,0)
  const precioCLP=p.precioCLP??sugerido
  exigir(positivo(precioCLP))
  const oferta={id:o.id,raiz:raiz.id,sede:e.sede,tipo:comida?'cosecha':'viva',especie:o.especie,
    presentacion,etiqueta:p.etiqueta||'Venta por peso',precioCLP,desdeSeg:previa?.desdeSeg??local(e).atencionSeg}
  l.ofertas[o.id]=oferta
  emitir(ctx,'oferta_publicada',oferta)
}
function compatible(e,a,perfil) {
  const o=objeto(e,a.id), f=e.cultivo.plantas[a.id], hogar=perfil.hogar||{}
  if(!apta(e,o)||a.precioCLP>(perfil.presupuestoCLP??Infinity)) return false
  if(['tipo','presentacion','especie','etiqueta'].some(k=>perfil[k]&&a[k]!==perfil[k])) return false
  if(a.tipo==='cosecha') return true
  const condiciones=f.hogar||{}
  return f.salud>=(perfil.saludMinima??1)&&(!hogar.luz||[condiciones.luz].flat().includes(hogar.luz))&&
    (!hogar.riego||[condiciones.riego].flat().includes(hogar.riego))&&
    (!hogar.espacioMm||hogar.espacioMm>=Math.max(condiciones.espacioMm||0,objeto(e,a.raiz).medidasMm[0]))
}
export function disponibles(e,perfil={}) {
  if(local(e).cartel!=='abierto') return []
  return valores(e.logistica.ofertas).filter(a=>a.sede===e.sede&&!a.reserva&&compatible(e,a,perfil))
    .sort((a,b)=>a.precioCLP-b.precioCLP||a.id.localeCompare(b.id)).map(a=>structuredClone(a))
}
export function encargar(ctx,p) {
  // El libro de campaña admite pedidos desde la apertura y aporta el catálogo extendido.
  const {e}=ctx,l=e.logistica
  exigir(clave(p.cliente)&&positivo(p.cantidad)&&positivo(p.precioUnitarioCLP)&&p.cantidad<=100&&
    (Object.hasOwn(especies,p.especie)&&local(e).hitos.primera_venta||ctx.variedades?.has(p.especie)),'ETAPA')
  const totalCLP=p.cantidad*p.precioUnitarioCLP, anticipoCLP=p.anticipoCLP??0
  exigir(natural(anticipoCLP)&&natural(totalCLP)&&anticipoCLP<totalCLP)
  const id=idNuevo(l,'encargo')
  l.encargos[id]={id,cliente:p.cliente,sede:e.sede,especie:p.especie,presentacion:p.presentacion??null,
    cantidad:p.cantidad,totalCLP,anticipoCLP,estado:'pendiente',apertura:p.apertura??'próxima'}
  if(anticipoCLP) {
    asiento(ctx,'anticipo',anticipoCLP,id)
    l.anticiposCLP+=anticipoCLP
  }
  emitir(ctx,'encargo_recibido',l.encargos[id])
}
export function reservar(ctx,p) {
  const {e}=ctx,l=e.logistica,s=local(e)
  const enc=p.encargo?registro(l.encargos,p.encargo):null
  if(enc) exigir(enc.sede===e.sede&&enc.cliente===p.cliente&&enc.estado==='pendiente','ETAPA')
  else exigir(s.cartel==='abierto','ETAPA')
  const ids=p.ids||[p.id], plazo=p.plazoSeg??120
  exigir(clave(p.cliente)&&positivo(plazo)&&Array.isArray(ids)&&ids.length===(enc?.cantidad??1)&&new Set(ids).size===ids.length)
  const id=idNuevo(l,'reserva'), r={id,cliente:p.cliente,sede:e.sede,ids,estado:'reservada',
    venceSeg:enc?null:s.atencionSeg+plazo,encargo:enc?.id??null,precios:[],origenes:{}}
  for(const k of ids) {
    const a=registro(l.ofertas,k)
    exigir(a.sede===e.sede&&!a.reserva,'OCUPADO')
    exigir(compatible(e,a,enc||p.perfil||{}),'INCOMPATIBLE')
    exigir(!p.perfil||p.perfil.presupuestoCLP===undefined||natural(p.perfil.presupuestoCLP))
    const raiz=accesible(e,objeto(e,a.raiz))
    exigir(!arbol(e,raiz).some(o=>o.gesto||o.reserva),'OCUPADO')
    raiz.reserva=a.reserva=id
    r.precios.push(enc?enc.totalCLP/ids.length:a.precioCLP)
    r.origenes[a.raiz]=raiz.ubicacion
  }
  if(enc) enc.estado='reservado'
  l.reservas[id]=r
  emitir(ctx,'producto_reservado',r)
}
function devolverAnticipo(ctx,enc) {
  if(enc.anticipoCLP) {
    ctx.e.logistica.anticiposCLP-=enc.anticipoCLP
    asiento(ctx,'reintegro',-enc.anticipoCLP,enc.id)
  }
  enc.estado='reembolsado'
}
export function liberar(ctx,r,motivo) {
  const {e}=ctx,l=e.logistica
  exigir(['reservada','retirada'].includes(r.estado)&&r.sede===e.sede,'ETAPA')
  for(const k of r.ids) {
    const a=l.ofertas[k], raiz=objeto(e,a.raiz)
    if(r.estado==='retirada') trasladar(ctx,raiz,r.origenes[a.raiz])
    delete raiz.reserva
    delete a.reserva
  }
  r.estado=motivo
  if(r.encargo) devolverAnticipo(ctx,l.encargos[r.encargo])
  emitir(ctx,'reserva_liberada',{reserva:r.id,motivo})
}
export function sanear(ctx) {
  const {e}=ctx,l=e.logistica
  for(const a of valores(l.ofertas)) {
    if(a.sede!==e.sede) continue
    const r=l.reservas[a.reserva]
    if(!apta(e,objeto(e,a.id))) {
      if(r) liberar(ctx,r,'sanidad')
      delete l.ofertas[a.id]
      emitir(ctx,'oferta_retirada',{id:a.id,motivo:'sanidad'})
    } else if(r&&r.venceSeg!==null&&r.venceSeg<=local(e).atencionSeg) liberar(ctx,r,'vencida')
  }
}
export function atender(ctx,p) {
  const {e,c}=ctx,l=e.logistica,s=local(e)
  if(c.tipo==='cancelar_encargo') {
    const enc=registro(l.encargos,p.encargo)
    exigir(enc.sede===e.sede&&['incidencia','pendiente'].includes(enc.estado),'ETAPA')
    devolverAnticipo(ctx,enc)
    return emitir(ctx,'encargo_cancelado',{id:enc.id})
  }
  const r=registro(l.reservas,p.reserva)
  exigir(r.sede===e.sede&&r.cliente===p.cliente,'INCOMPATIBLE')
  if(c.tipo==='cancelar_reserva') return liberar(ctx,r,'cancelada')
  if(c.tipo==='despedir') {
    exigir(r.estado==='despedida','ETAPA')
    r.estado='finalizada'
    return emitir(ctx,'cliente_despedido',{reserva:r.id})
  }
  if(c.tipo==='retirar') {
    exigir(r.estado==='reservada'&&s.cartel!=='cerrado','ETAPA')
    for(const k of r.ids) {
      const a=registro(l.ofertas,k)
      exigir(apta(e,objeto(e,k)),'ETAPA')
      trasladar(ctx,objeto(e,a.raiz),lugar(e,'encargo',{nivel:l.reservas[r.id].ids.indexOf(k)}))
    }
    r.estado='retirada'
    return emitir(ctx,'retiro_confirmado',{reserva:r.id})
  }
  exigir(r.estado==='retirada'&&!pendientes(e).length,'ETAPA')
  const enc=l.encargos[r.encargo], totalCLP=r.precios.reduce((a,b)=>a+b,0)
  const anticipo=enc?.anticipoCLP||0
  const venta={id:idNuevo(l,'venta'),sede:e.sede,cliente:r.cliente,reserva:r.id,
    productos:[],totalCLP,abonoCLP:totalCLP-anticipo,costoCLP:0,seg:e.reloj.cultivoSeg}
  for(const [i,id] of r.ids.entries()) {
    const a=registro(l.ofertas,id), o=objeto(e,id), raiz=objeto(e,a.raiz)
    exigir(a.reserva===r.id&&raiz.reserva===r.id&&apta(e,o)&&
      (s.hitos.primera_venta||a.tipo==='viva'&&s.cartel!=='cerrado'),'ETAPA')
    const costoCLP=arbol(e,raiz).reduce((n,x)=>n+x.costoCLP+(x.celdas?.['0,0']?.costoCLP||0),0)
    venta.costoCLP+=costoCLP
    venta.productos.push({id,sku:o.sku,lote:o.lote,precioCLP:r.precios[i],costoCLP,
      margenCLP:r.precios[i]-costoCLP,exposicionSeg:s.atencionSeg-a.desdeSeg,cantidad:o.cantidad,unidad:o.unidad})
    const especie=especies[o.especie]??ctx.variedades?.get(o.especie)
    s.hitos[especie.grupo]=s.subgrupos[especie.subgrupo]=true
    s.hitos.seis_subgrupos=Object.keys(s.subgrupos).length===6
    delete raiz.reserva
    trasladar(ctx,raiz,lugar(e,'salida'))
    delete l.ofertas[id]
    emitir(ctx,'egreso',{id,raiz:raiz.id,venta:venta.id})
  }
  if(enc) {
    l.anticiposCLP-=anticipo
    enc.estado='pagado'
    if(enc.cantidad>1) s.hitos.encargo_multiple=true
  }
  venta.margenCLP=totalCLP-venta.costoCLP
  asiento(ctx,'venta',venta.abonoCLP,venta.id)
  l.ventas[venta.id]=venta
  r.estado='despedida'
  r.venta=venta.id
  s.hitos.primera_venta=true
  const dia=Math.floor(e.reloj.cultivoSeg/2880)
  s.margenes[dia]=(s.margenes[dia]||0)+venta.margenCLP
  emitir(ctx,'venta_cobrada',venta)
}
export function balance(e) {
  const l=e.logistica, ventas=valores(l.ventas), productos=ventas.flatMap(v=>v.productos)
  const portadas=l.caja.reduce((s,a)=>s+(a.concepto==='portada'?a.montoCLP:0),0)
  const ingresosCLP=ventas.reduce((s,v)=>s+v.totalCLP,portadas)
  const costosCLP=ventas.reduce((s,v)=>s+v.costoCLP,0)
  const egresosCLP=-l.caja.filter(a=>!['venta','anticipo','reintegro','portada'].includes(a.concepto)).reduce((s,a)=>s+a.montoCLP,0)
  const saldoCLP=l.inicialCLP+ingresosCLP-egresosCLP+l.anticiposCLP
  return {saldoCLP,egresosCLP,ingresosCLP,costosCLP,margenCLP:ingresosCLP-costosCLP,anticiposCLP:l.anticiposCLP,
    conciliado:saldoCLP===l.saldoCLP,productos:structuredClone(productos),rotacionSeg:productos.length?
      productos.reduce((n,x)=>n+x.exposicionSeg,0)/productos.length:null}
}
