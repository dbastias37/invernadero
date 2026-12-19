import {exigir,natural,valores,idNuevo,lugar,local,asiento,disponible,emitir,registro} from './base.js'
import {ficha,regalo,cotizar} from './catalogo.js'
import {objeto,accesible,alta,abrir,crearItem,existencias,hijos,arbol,trasladar,destino,manosLibres} from './stock.js'
import {entregarKit,instalarObra,tieneMartillo} from './obra.js'

function comprobar(e,q,p) {
  const s=local(e), l=e.logistica
  for(const r of q.renglones) {
    const f=ficha(r.sku)
    if(f.canal==='obra') {
      exigir(q.renglones.length===1&&r.cantidad===1)
      exigir(!valores(l.pedidos).some(a=>a.sede===e.sede&&a.canal==='obra'&&a.estado!=='instalado'),'OCUPADO')
      if(f.familia==='ampliacion') {
        exigir(f.sku==='ampliacion.'+(s.edificio.modulos+1)&&f.requisitos.every(h=>s.hitos[h]),'ETAPA')
      } else exigir(natural(p.modulo)&&p.modulo<s.edificio.panosLaterales)
    }
    for(const h of ['primera_venta','ampliacion','cosecha']) {
      if(f.requisitos.includes(h)) exigir(h==='ampliacion'?s.edificio.modulos>0:s.hitos[h],'ETAPA')
    }
    if(f.sku==='cartel.patrocinio') exigir(!s.patrocinio&&r.cantidad===1&&q.renglones.filter(x=>x.sku===r.sku).length===1,'ETAPA')
  }
}
export function cotizacion(e,renglones) {
  const q=cotizar(renglones)
  q.avisos=tieneMartillo(e)&&renglones.some(r=>r.sku==='herramienta.martillo')?['Ya tienes martillo']: []
  q.disponibleCLP=disponible(e.logistica)
  return q
}
function llamar(ctx,n) {
  const cata=ctx.e.logistica.cata
  cata.articulos+=n
  if(cata.articulos>=2&&cata.llamada==='pendiente') {
    cata.llamada='sonando'
    emitir(ctx,'llamada_cata')
  }
}
export function comprar(ctx,p) {
  const {e,c}=ctx,l=e.logistica
  let q
  if(['confirmar','cancelar_compra'].includes(c.tipo)) {
    q=registro(l.fondos,p.reserva)
    exigir(q.sede===e.sede&&q.estado==='reservado','ETAPA')
    l.reservadoCLP-=q.totalCLP
    q.estado=c.tipo==='confirmar'?'confirmado':'cancelado'
    if(q.estado==='cancelado') return emitir(ctx,'fondos_liberados',{id:q.id})
  } else {
    q=cotizacion(e,p.renglones)
    if(c.tipo==='cotizar') return emitir(ctx,'cotizacion',q)
    comprobar(e,q,p)
    exigir(disponible(l)>=q.totalCLP,'SIN_SALDO')
    llamar(ctx,q.renglones.reduce((n,r)=>n+r.cantidad,0))
    if(c.tipo==='reservar_fondos') {
      const id=idNuevo(l,'fondos')
      l.fondos[id]={...q,id,sede:e.sede,estado:'reservado',modulo:p.modulo??null}
      l.reservadoCLP+=q.totalCLP
      return emitir(ctx,'fondos_reservados',l.fondos[id])
    }
  }
  const modulo=q.modulo??p.modulo??null
  comprobar(e,q,{modulo})
  const compra=idNuevo(l,'compra'), pedidos=[]
  asiento(ctx,'compra',-q.totalCLP,compra)
  for(const canal of ['instalacion','bodega','obra']) {
    const renglones=q.renglones.filter(r=>r.canal===canal)
    if(!renglones.length) continue
    if(renglones.some(r=>r.sku==='cartel.patrocinio')) local(e).patrocinio=true
    const id=idNuevo(l,'pedido')
    const plazo=Math.max(...renglones.map(r=>r.entregaSeg))
    l.pedidos[id]={id,sede:e.sede,compra,canal,renglones,modulo,plazo,
      totalCLP:renglones.reduce((s,r)=>s+r.subtotalCLP,0),
      estado:p.despachar===false?'confirmado':'en_ruta',llegaSeg:e.reloj.cultivoSeg+plazo}
    pedidos.push(id)
  }
  emitir(ctx,'compra_confirmada',{compra,pedidos,totalCLP:q.totalCLP,avisos:q.avisos})
}
export function notificar(ctx) {
  const {e}=ctx,l=e.logistica
  exigir(l.cata.llamada!=='pendiente','ETAPA')
  if(l.cata.pedido) return
  l.cata.llamada='resuelta'
  const id='regalo-cata'
  l.cata.pedido=id
  l.pedidos[id]={id,sede:'segunda-hoja',canal:'local',estado:'en_ruta',llegaSeg:0,totalCLP:0,
    renglones:regalo.map(sku=>({sku,cantidad:1,precioCLP:0}))}
  emitir(ctx,'paquete_notificado',{pedido:id})
}
function empaquetar(ctx,a,d) {
  const {e}=ctx, especial=a.canal==='local'
  const caja=alta(ctx,{id:idNuevo(e.logistica,'paquete'),sku:especial?'paquete.cata':'paquete.'+a.canal,
    tipo:'paquete',pedido:a.id,costoCLP:0,unidad:'u',cantidad:1,abierto:false,paso:0,
    ubicacion:d,manos:2,medidasMm:especial?ficha('paquete.cata').medidasMm:[430,360,350]})
  if(a.canal==='kit') entregarKit(ctx,a,caja)
  else for(const r of a.renglones) for(let i=0;i<r.cantidad;i++) {
    const f=ficha(r.sku), cantidad=f.contenido?f.cantidad:1
    for(let j=0;j<cantidad;j++) {
      const precio=Math.floor(r.precioCLP/cantidad)+(j<r.precioCLP%cantidad?1:0)
      const item=crearItem(ctx,f.contenido||r.sku,lugar(e,caja.id,{nivel:hijos(e,caja.id).length}),precio,{pedido:a.id})
      if(f.conPlato) {
        const plato=crearItem(ctx,'plato.redondo',item.ubicacion,0,{pedido:a.id})
        item.ubicacion=lugar(e,plato.id)
      }
    }
  }
  return caja
}
export function recibir(ctx,p) {
  const {e,c}=ctx, a=registro(e.logistica.pedidos,p.pedido)
  exigir(a.sede===e.sede,'ETAPA')
  if(c.tipo==='despachar') {
    exigir(a.estado==='confirmado','ETAPA')
    a.estado='en_ruta'
    a.llegaSeg=e.reloj.cultivoSeg+a.plazo
    return emitir(ctx,'pedido_despachado',{pedido:a.id,llegaSeg:a.llegaSeg})
  }
  exigir(['en_ruta','pendiente'].includes(a.estado)&&e.reloj.cultivoSeg>=a.llegaSeg,'ETAPA')
  const esperar=()=>{
    a.estado='pendiente'
    emitir(ctx,'entrega_pendiente',{pedido:a.id})
  }
  if(a.canal==='obra') {
    instalarObra(ctx,a)
    a.estado='instalado'
  } else if(a.canal==='instalacion') {
    const mesa=crearItem(ctx,'mueble.meson',lugar(e,'recuperacion'),a.renglones[0].precioCLP,{pedido:a.id})
    const d=p.destino||lugar(e,'piso',{xMm:9000,zMm:5500})
    exigir(d.soporte==='piso')
    trasladar(ctx,mesa,destino(e,mesa,d))
    a.objeto=mesa.id
    a.instalados=(a.instalados||0)+1
    a.estado=a.instalados===a.renglones[0].cantidad?'instalado':'pendiente'
  } else {
    if(a.canal==='local'&&!existencias(e,'mueble.meson').some(x=>x.ubicacion.soporte==='piso')) return esperar()
    for(const previo of hijos(e,'umbral').filter(o=>o.ubicacion.sede===e.sede)) {
      if(previo.tipo!=='paquete'||!previo.abierto||hijos(e,previo.id).length) return esperar()
      trasladar(ctx,previo,lugar(e,'salida'))
    }
    const r=a.renglones[0],f=ficha(r.sku)
    const suelto=a.canal==='bodega'&&a.renglones.length===1&&r.cantidad===1&&!f.contenido&&!f.conPlato
    const item=suelto?crearItem(ctx,r.sku,lugar(e,'umbral'),r.precioCLP,{pedido:a.id}):empaquetar(ctx,a,lugar(e,'umbral'))
    a.objeto=item.id
    a.estado='recibido'
    if(p.destino) {
      try {
        if(a.canal==='local') exigir(e.logistica.objetos[p.destino.soporte]?.sku==='mueble.meson','SIN_ESPACIO')
        if(item.tipo==='mueble') exigir(p.destino.soporte==='piso','SIN_ESPACIO')
        trasladar(ctx,item,destino(e,item,p.destino))
      } catch(error) {
        if(!['SIN_ESPACIO','OCUPADO'].includes(error.codigo)) throw error
        emitir(ctx,'almacen_pendiente',{id:item.id,soporte:'umbral'})
      }
    }
  }
  emitir(ctx,'entrega_recibida',{pedido:a.id,id:a.objeto??null,estado:a.estado})
}
export const gestosCaja=['cinta','exterior_1','exterior_2','interior_1','interior_2','papel']
export function abrirPaquete(ctx,p) {
  const {e}=ctx, o=accesible(e,objeto(e,p.id))
  if(o.abierto) return
  if(o.tipo!=='paquete') {
    exigir(o.variante&&!o.fijo,'INCOMPATIBLE')
    abrir(o)
    return emitir(ctx,'envase_abierto',{id:o.id})
  }
  const a=e.logistica.pedidos[o.pedido]
  if(a.canal==='local') {
    exigir(e.logistica.objetos[o.ubicacion.soporte]?.sku==='mueble.meson'&&manosLibres(e).size===2,'ETAPA')
    exigir(p.saltar||p.paso===gestosCaja[o.paso],'ETAPA')
    o.paso=p.saltar?gestosCaja.length:o.paso+1
    emitir(ctx,'paquete_avance',{id:o.id,paso:o.paso})
    if(o.paso<gestosCaja.length) return
    e.logistica.cata.nota=true
  }
  abrir(o)
  if(a.canal==='kit') {
    objeto(e,a.cajon).estado='abierto'
    trasladar(ctx,o,lugar(e,'obra',{nivel:e.logistica.series.paquete}))
  }
  emitir(ctx,'paquete_abierto',{id:o.id,contenido:hijos(e,o.id).map(x=>x.id)})
}
export function devolver(ctx,p) {
  const {e}=ctx,o=accesible(e,objeto(e,p.id)),a=registro(e.logistica.pedidos,o.pedido)
  exigir(a.canal==='bodega'&&a.sede===e.sede&&o.id===a.objeto&&a.estado==='recibido'&&!o.abierto,'ETAPA')
  exigir(!arbol(e,o).some(x=>x.abierto||x.reserva||x.gesto),'OCUPADO')
  if(arbol(e,o).some(x=>x.sku==='herramienta.martillo'))
    exigir(!valores(e.logistica.objetos).some(x=>x.tipo==='cajon'&&x.ubicacion.sede===e.sede&&x.estado!=='lleno'),'OCUPADO')
  trasladar(ctx,o,lugar(e,'devolucion'))
  a.estado='devuelto'
  asiento(ctx,'devolucion',a.totalCLP,a.id)
  emitir(ctx,'pedido_devuelto',{pedido:a.id})
}
