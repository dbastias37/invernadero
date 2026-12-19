import {crearLogistica,crearMemoria,labores,gestosCaja,balance,exportar} from '../../src/logistica/index.js'
import {dobleC} from './doble.js'

export async function sesion(almacenamiento=crearMemoria(),estadoInicial,reducirCultivo=dobleC) {
  const juego=crearLogistica({almacenamiento,estadoInicial,reducirCultivo})
  await juego.listo
  const leer=juego.leer, l=()=>leer().logistica
  function comando(tipo,payload={},opId='operacion-'+(leer().revision+1)) {
    return {version:1,tipo,payload,opId,actor:'local',sede:leer().sede,revision:leer().revision}
  }
  async function hacer(tipo,payload={},opId) {
    const r=await juego.enviar(comando(tipo,payload,opId))
    if(!r.ok) throw new Error(tipo+' '+JSON.stringify(payload)+' → '+r.codigo+' '+r.detalle)
    return r.eventos
  }
  const lugar=(soporte,campos={})=>({sede:leer().sede,soporte,...campos})
  const items=sku=>Object.values(l().objetos).filter(o=>o.sku===sku)
  const id=sku=>items(sku)[0].id
  async function pedir(...lineas) {
    const renglones=lineas.map(x=>typeof x==='string'?{sku:x,cantidad:1}:x)
    return (await hacer('comprar',{renglones})).at(-1).datos.pedidos
  }
  async function recibir(pedido,destino) {
    const a=l().pedidos[pedido],seg=a.llegaSeg-leer().reloj.cultivoSeg
    if(seg>0) await hacer('avanzar',{seg})
    await hacer('recibir',destino?{pedido,destino}:{pedido})
    return l().pedidos[pedido].objeto
  }
  return {juego,leer,l,comando,hacer,lugar,items,id,pedir,recibir,almacenamiento}
}
export async function comprarKit(s,columnas,filas,opciones={}) {
  const {hacer,recibir}=s
  const orden=await hacer('armar',{inicio:{columna:7,fila:8},fin:{columna:6+columnas,fila:7+filas},...opciones})
  const {pedido,id,kit}=orden.at(-1).datos
  const caja=await recibir(pedido)
  await hacer('abrir_paquete',{id:caja})
  return {id,kit,caja}
}
export async function recorrido({guardar=()=>{},almacenamiento=crearMemoria(),recargar=async()=>almacenamiento}={}) {
  let s=await sesion(almacenamiento)
  const hitos=[]
  function marcar(nombre) {
    const e=s.leer()
    guardar(nombre,exportar(e))
    hitos.push({nombre,revision:e.revision,seg:e.reloj.cultivoSeg,saldoCLP:e.logistica.saldoCLP})
  }
  const [instalacion,insumos]=await s.pedir('mueble.meson','bandeja.3x4','sustrato.almacigo.10000ml')
  const mesa=await s.recibir(instalacion)
  await s.hacer('resolver_llamada')
  const regalo=await s.recibir('regalo-cata',s.lugar(mesa))
  await s.hacer('abrir_paquete',{id:regalo,paso:'cinta'})
  marcar('cinta')
  s=await sesion(await recargar())
  if(s.l().objetos[regalo].paso!==1) throw Error('Falta el corte de cinta')
  await s.hacer('notificar_cata')
  for(const paso of gestosCaja.slice(1)) await s.hacer('abrir_paquete',{id:regalo,paso})
  await s.hacer('abrir_paquete',{id:regalo,saltar:true})
  const suministros=await s.recibir(insumos)
  await s.hacer('abrir_paquete',{id:suministros})
  const bandeja=s.id('bandeja.3x4'),saco=s.id('sustrato.almacigo.10000ml')
  for(const id of [bandeja,saco]) await s.hacer('mover',{id,destino:s.lugar(mesa)})
  const regadera=s.id('regadera.roseta.4000ml')
  const semilla=s.items('semilla.lactuca_sativa_hoja.temporada')[0]
  const id='planta-0007', destino=s.lugar(bandeja,{columna:0,fila:1})
  await s.hacer('llenar',{id:saco,cantidad:50,destino})
  await s.hacer('llenar',{id:regadera,cantidad:4000})
  await s.hacer('regar',{fuente:regadera,destino,cantidad:20})
  await s.hacer('sembrar',{id,lote:semilla.lote,destino})
  marcar('siembra')
  const [orden]=await s.pedir('mueble.repisa')
  const repisa=await s.recibir(orden,s.lugar('piso',{xMm:10800,zMm:350}))
  await s.hacer('mover',{id:semilla.id,destino:s.lugar(repisa,{nivel:1})})
  const cama=await comprarKit(s,3,2,{insertos:true})
  await s.hacer('armar',{id:cama.id,paso:0})
  marcar('primera_union')
  await s.hacer('armar',{id:cama.id,paso:1,completar:true})
  const suelo=s.lugar(cama.id,{columna:0,fila:0})
  await s.hacer('regar',{fuente:regadera,destino:suelo,cantidad:400})
  await s.hacer('avanzar',{seg:30})
  await s.hacer('trasplantar',{id,destino:suelo})
  const [frente]=await s.pedir('restauracion.limpieza','restauracion.rodillo','restauracion.pintura',
    {sku:'macetero.greda.1000ml',cantidad:6})
  const caja=await s.recibir(frente,s.lugar(repisa,{nivel:2}))
  await s.hacer('abrir_paquete',{id:caja})
  marcar('inversion')
  const maceta=s.id('macetero.greda.1000ml'), mac=s.lugar(maceta)
  const resto=s.items('sustrato.base.40000ml').find(x=>x.cantidad)
  await s.hacer('llenar',{id:resto.id,destino:mac,cantidad:850})
  await s.hacer('regar',{fuente:regadera,destino:mac,cantidad:95})
  await s.hacer('avanzar',{seg:30})
  await s.hacer('trasplantar',{id,destino:s.lugar('mano.derecha')})
  marcar('cepellon')
  s=await sesion(await recargar())
  await s.hacer('trasplantar',{id,destino:mac})
  for(const labor of labores) await s.hacer('restaurar',{labor,milesimas:980})
  await s.hacer('avanzar',{seg:60})
  await s.hacer('mover',{id:maceta,destino:s.lugar('vitrina-1')})
  await s.hacer('exhibir',{id,etiqueta:'Para trasplantar'})
  await s.hacer('cartel',{estado:'abierto'})
  marcar('apertura')
  await s.hacer('avanzar',{seg:24})
  const cliente='paula'
  const reserva=(await s.hacer('reservar',{cliente,id}))[0].datos.id
  await s.hacer('retirar',{cliente,reserva})
  const cobro=s.comando('vender',{cliente,reserva},'cobro-1')
  const recibo=await s.juego.enviar(cobro)
  if(!recibo.ok) throw Error(JSON.stringify(recibo))
  marcar('despedida')
  s=await sesion(await recargar())
  const repetido=await s.juego.enviar(cobro)
  if(JSON.stringify(recibo)!==JSON.stringify(repetido)) throw Error('Recibo inconsistente')
  await s.hacer('despedir',{cliente,reserva})
  marcar('egreso')
  return {hitos,kit:cama.kit,sobres:Object.values(s.l().objetos).filter(o=>o.tipo==='semilla').map(o=>({id:o.id,lote:o.lote,sku:o.sku,cantidad:o.cantidad})),
    caja:s.l().caja,balance:balance(s.leer()),aguaMl:s.l().objetos[regadera].aguaMl,
    baseMl:s.items('sustrato.base.40000ml').reduce((s,x)=>s+x.cantidad,0),
    mineralMl:s.items('sustrato.mineral.40000ml').reduce((s,x)=>s+x.cantidad,0)}
}
