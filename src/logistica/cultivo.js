import {clave,exigir,natural,positivo,valores,lugar,emitir,local,congelar,registro} from './base.js'
import {especies} from './catalogo.js'
import {alta,objeto,cadena,accesible,consumir,celda,trasladar,destino,misma,hijos,abrir,existencias} from './stock.js'
import {depositar} from './obra.js'

export function llenar(ctx,p) {
  const {e}=ctx,o=accesible(e,objeto(e,p.id))
  exigir(positivo(p.cantidad))
  if(o.aguaMl!==undefined) {
    exigir(!hijos(e,o.id).length&&o.aguaMl+p.cantidad<=o.volumenUtilMl,'SIN_ESPACIO')
    abrir(o)
    o.aguaMl+=p.cantidad
    emitir(ctx,'agua_cargada',{id:o.id,cantidad:p.cantidad,unidad:'mL',resto:o.aguaMl})
    return
  }
  const c=celda(e,p.destino), padre=objeto(e,p.destino.soporte)
  exigir(padre.tipo!=='cajon'||padre.estado==='lleno','ETAPA')
  const disco=o.tipo==='pellet'
  exigir(o.tipo==='sustrato'||(disco&&p.cantidad===1&&padre.tipo==='bandeja'))
  const costo=consumir(ctx,o,p.cantidad,o.unidad,p.destino)
  depositar(c,o.sku,disco?50:p.cantidad,costo)
  abrir(padre)
  emitir(ctx,'medio_depositado',{destino:p.destino,tierraMl:c.tierraMl})
}
function fuente(e,id) {
  if(Object.hasOwn(e.logistica.objetos,id)) return accesible(e,objeto(e,id))
  const items=valores(e.logistica.objetos).filter(x=>x.lote===id&&x.cantidad>0&&x.tipo!=='planta'&&x.tipo!=='cosecha'&&x.ubicacion.sede===e.sede)
  exigir(items.length===1,'SIN_STOCK','Indica el ID físico al dividir un lote')
  return accesible(e,items[0])
}
function retirarTierra(c,n) {
  exigir(positivo(n)&&n<=c.tierraMl,'SIN_STOCK')
  const costo=Math.round(c.costoCLP*n/c.tierraMl)
  c.costoCLP-=costo
  c.tierraMl-=n
  let resto=n
  for(const sku in c.mezcla) {
    const retirar=Math.min(resto,c.mezcla[sku])
    c.mezcla[sku]-=retirar
    resto-=retirar
  }
  exigir(!resto)
  return costo
}
function validarMedio(e,p,raiz=0) {
  const o=objeto(e,p.soporte), c=celda(e,p)
  exigir(o.tipo!=='cajon'||o.estado==='lleno','ETAPA','Falta completar el cajón')
  exigir(c.tierraMl+(o.tipo==='maceta'?raiz:0)===c.capacidadMl,'ETAPA','Falta medio o espacio para el cepellón')
  exigir(c.aguaMl>0&&c.aguaMl<c.capacidadMl,'ETAPA','Medio seco o saturado')
}
function trasplante(ctx,t,p) {
  const {e}=ctx,o=accesible(e,objeto(e,t.id))
  exigir(o.tipo==='planta'&&misma(o.ubicacion,t.origen)&&!e.logistica.ofertas[o.id],'ETAPA')
  exigir(existencias(e,'herramienta.pala').length,'SIN_STOCK','Falta pala')
  const d=destino(e,o,t.destino,true)
  const origen=e.logistica.objetos[t.origen.soporte]
  if(origen?.celdas) {
    const c=celda(e,t.origen)
    const n=p.extraerMl??(origen.tipo==='cajon'?100:c.tierraMl)
    const aguaMl=Math.round(c.aguaMl*n/c.tierraMl)
    const costo=retirarTierra(c,n)
    c.aguaMl-=aguaMl
    o.aguaRaizMl=(o.aguaRaizMl||0)+aguaMl
    o.cepellonMl=(o.cepellonMl||0)+n
    o.costoCLP+=costo
    emitir(ctx,'cepellon_extraido',{id:o.id,origen:t.origen,cantidad:n,unidad:'mL',aguaMl,costoCLP:costo})
  }
  const soporte=e.logistica.objetos[d.soporte]
  if(soporte?.celdas) {
    if(soporte.tipo==='bandeja'&&o.cepellonMl===50&&celda(e,d).tierraMl===0) {
      depositar(celda(e,d),'cepellon',50,0)
      o.cepellonMl=0
    } else validarMedio(e,d,o.cepellonMl)
    const receptor=celda(e,d)
    receptor.aguaMl+=o.aguaRaizMl||0
    o.aguaRaizMl=0
    exigir(receptor.aguaMl<receptor.capacidadMl,'ETAPA','Deja escurrir')
    abrir(soporte)
  } else exigir(['mano.derecha','mano.izquierda'].includes(d.soporte))
  trasladar(ctx,o,d)
}
function cosechar(ctx,p,r) {
  const {e}=ctx, planta=accesible(e,objeto(e,p.id))
  exigir(planta.tipo==='planta'&&!e.logistica.ofertas[p.id]&&especies[planta.especie].pesoG,'ETAPA')
  exigir(Array.isArray(r.cosechas)&&r.cosechas.length)
  const gramos=r.cosechas.reduce((total,h)=>total+h.gramos,0)
  exigir(positivo(gramos))
  let pendientes=gramos
  for(const h of r.cosechas) {
    exigir(positivo(h.gramos)&&h.origen===planta.id)
    const o={id:h.id,sku:'cosecha.'+planta.especie,especie:planta.especie,tipo:'cosecha',
      lote:planta.lote,origen:planta.id,cantidad:h.gramos,unidad:'g',apta:h.apta===true,
      medidasMm:[185,130,65],costoCLP:Math.round(planta.costoCLP*h.gramos/pendientes)}
    pendientes-=h.gramos
    planta.costoCLP-=o.costoCLP
    o.ubicacion=destino(e,o,h.destino)
    alta(ctx,o)
  }
  local(e).hitos.cosecha=true
  if(r.plantaAgotada) trasladar(ctx,planta,lugar(e,'salida'))
}
export function aplicarCultivo(ctx,p,reducir) {
  const {e,c}=ctx, l=e.logistica
  exigir(typeof reducir==='function','ETAPA','Falta el puerto de cultivo')
  const tiempo=['avanzar','reanudar'].includes(c.tipo)
  const anterior=e.cultivo.plantas
  const r=structuredClone(reducir(congelar(structuredClone(e)),congelar(structuredClone(c))))
  exigir(r?.ok===true,r?.codigo||'INCOMPATIBLE')
  exigir(r.cultivo&&typeof r.cultivo==='object'&&Array.isArray(r.consumos)&&Array.isArray(r.traslados))
  const plantas=r.cultivo.plantas??={}
  for(const id of Object.keys(anterior)) exigir(Object.hasOwn(plantas,id),'INCOMPATIBLE','Falta historial')
  for(const id of Object.keys(plantas)) {
    exigir(plantas[id].id===id&&(Object.hasOwn(anterior,id)||(c.tipo==='sembrar'&&p.id===id)))
    if(anterior[id]) {
      exigir(plantas[id].especie===anterior[id].especie&&plantas[id].lote===anterior[id].lote)
      const soporte=cadena(e,objeto(e,id)).at(-1).ubicacion.soporte
      if(['envio','salida'].includes(soporte)) plantas[id]=anterior[id]
    }
  }
  if(!tiempo&&p.id&&c.tipo!=='sembrar') accesible(e,objeto(e,p.id),true)
  let costo=0, semillas=0, sobre, agua=0
  for(const a of r.consumos) {
    const o=fuente(e,a.id)
    exigir(positivo(a.cantidad))
    if(o.aguaMl!==undefined) {
      exigir(['regar','avanzar','reanudar','nutrir','tratar'].includes(c.tipo)&&a.unidad==='mL')
      exigir(o.aguaMl>=a.cantidad,'SIN_STOCK')
      o.aguaMl-=a.cantidad
      agua+=a.cantidad
      emitir(ctx,'consumo',{id:o.id,cantidad:a.cantidad,unidad:a.unidad,resto:o.aguaMl,uso:c.tipo})
    } else {
      const permitidos={sembrar:['semilla','tuberculo'],tratar:['sanidad'],nutrir:['abono'],trasplantar:['sustrato']}
      exigir(permitidos[c.tipo]?.includes(o.tipo))
      if(c.tipo==='sembrar') {
        exigir(o.lote===p.lote&&o.unidad==='u')
        semillas+=a.cantidad
        sobre=o
      }
      const gasto=consumir(ctx,o,a.cantidad,a.unidad,c.tipo)
      if(o.tipo==='sustrato') depositar(celda(e,p.destino),o.sku,a.cantidad,gasto)
      else costo+=gasto
    }
  }
  if(c.tipo==='sembrar') {
    exigir(semillas===1&&clave(p.id)&&!Object.hasOwn(l.objetos,p.id)&&!Object.hasOwn(anterior,p.id),'INCOMPATIBLE')
    const f=registro(plantas,p.id), lote=l.lotes[p.lote]
    exigir(f.especie===lote.especie&&f.lote===lote.id)
    const padre=objeto(e,p.destino.soporte)
    exigir(sobre.tipo==='semilla'?padre.tipo==='bandeja':padre.tipo==='cajon')
    validarMedio(e,p.destino)
    lote.intentos++
    const o={id:f.id,tipo:'planta',sku:'planta.'+f.especie,especie:f.especie,lote:p.lote,semillaVisual:f.semillaVisual??74129,
      costoCLP:costo,unidad:'u',cantidad:1,medidasMm:[45,45,75],cepellonMl:0}
    o.ubicacion=destino(e,o,p.destino,true)
    alta(ctx,o)
    exigir(r.traslados.length<=1&&r.traslados.every(t=>t.id===o.id&&misma(t.destino,o.ubicacion)&&(!t.origen||t.origen.soporte===sobre.id)))
  } else if(c.tipo==='trasplantar') {
    exigir(r.traslados.length===1&&r.traslados[0].id===p.id&&misma(r.traslados[0].destino,p.destino))
    trasplante(ctx,r.traslados[0],p)
  } else {
    exigir(!r.traslados.length)
    if(c.tipo==='regar') {
      exigir(positivo(agua)&&(p.cantidad===undefined||p.cantidad===agua))
      const d=p.destino||objeto(e,p.id).ubicacion, cel=celda(e,d)
      exigir(cel.tierraMl,'ETAPA')
      const drenaje=r.drenajeMl??0
      exigir(natural(drenaje)&&drenaje<=agua+cel.aguaMl)
      cel.aguaMl+=agua-drenaje
    }
    if(['nutrir','tratar'].includes(c.tipo)) {
      const o=objeto(e,p.id)
      exigir(o.tipo==='planta'&&r.consumos.length)
      o.costoCLP+=costo
    }
    if(c.tipo==='cosechar') cosechar(ctx,p,r)
  }
  if(tiempo) {
    const reloj=r.reloj??r.cultivo.reloj
    exigir(reloj&&Number.isFinite(reloj.cultivoSeg)&&reloj.cultivoSeg>=e.reloj.cultivoSeg&&natural(reloj.utcMs)&&reloj.utcMs>=e.reloj.utcMs)
    const delta=reloj.cultivoSeg-e.reloj.cultivoSeg
    if(c.tipo==='reanudar') {
      exigir(delta<=28800)
      local(e).cartel='cerrado'
    } else if(local(e).cartel!=='cerrado') local(e).atencionSeg+=delta
    e.reloj={...reloj}
  }
  // C puede proponer redistribución y pérdida. Solo los depósitos abastecen un aumento neto.
  const vistas=new Set()
  let diferencia=0
  for(const cambio of r.aguaPorCelda||[]) {
    exigir(tiempo&&natural(cambio.aguaMl))
    const cel=celda(e,cambio.destino)
    exigir(!vistas.has(cel)&&cambio.aguaMl<=cel.capacidadMl)
    vistas.add(cel)
    diferencia+=cambio.aguaMl-cel.aguaMl
    cel.aguaMl=cambio.aguaMl
  }
  if(tiempo) exigir(diferencia<=agua,'SIN_STOCK')
  e.cultivo=r.cultivo
  for(const evento of r.eventos||[]) {
    exigir(clave(evento.tipo)&&!['venta_cobrada','compra_confirmada','objeto_movido','consumo','entrada','egreso','entrega_recibida'].includes(evento.tipo))
    if(['floracion','aislamiento'].includes(evento.tipo)) local(e).hitos[evento.tipo]=true
    emitir(ctx,evento.tipo,evento.datos)
  }
  emitir(ctx,'cultivo_actualizado',{accion:c.tipo,id:p.id??null})
}
