import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearDoble,inicial} from './logistica.js'
import {plan} from '../../src/interfaz/cuaderno.js'
import casos from '../../prompts/casos.json' with {type:'json'}
const almacen=()=>{const map=new Map();return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}}
function partida(base=inicial()){
  const disco=almacen(),j=crearDoble(disco,base)
  let id=0
  const cmd=async(tipo,payload={},ok=true)=>{
    const r=await j.enviar({version:1,opId:'p'+ ++id,revision:j.leer().revision,sede:casos.sede,tipo,payload,actor:'local'})
    assert.equal(r.ok,ok,tipo+' '+r.codigo);return r
  }
  return {j,cmd,disco}
}
test('doble clic al pagar y pestaña con otra revisión',async()=>{
  const {j,disco}=partida(),otra=crearDoble(disco)
  const op=casos.ejemplos[0]
  const [a,b]=await Promise.all([j.enviar(op),j.enviar(op)])
  assert.deepEqual(a,b)
  assert.equal(j.leer().logistica.saldo,casos.esperado.saldoTrasRepetirCompra)
  assert.equal((await otra.enviar({...op,opId:'otra'})).codigo,'REVISION')
  assert.deepEqual(await otra.enviar(op),a)
})
for(const e of casos.especies)test('de la cesta al cobro · '+e.id,async()=>{
  const {j,cmd,disco}=partida(),s=j.leer
  const lista=['mesa','bandeja','fino','mineral','kit','limpieza','pintura',casos.maceta]
  await cmd('comprar',{renglones:lista.map(sku=>({sku,cantidad:1}))})
  await cmd('avanzar',{segundos:60})
  await cmd('recibir',{pedido:'pedido-01'})
  await cmd('recibir',{pedido:'pedido-01'},false)
  await cmd('llamada');await cmd('armar');await cmd('abrir_paquete')
  const id='ejemplar',p=()=>s().cultivo.plantas[id]
  const d={lote:'semilla.'+e.id+'.temporada',maceta:casos.maceta}
  const siguiente=()=>plan(s(),d,p())
  async function preparar(){
    await cmd('preparar',siguiente().preparar)
    await cmd('regar',siguiente().llenar)
    await cmd('regar',siguiente().riego)
  }
  await preparar()
  const sembrar={id,lote:d.lote,destino:siguiente().destino}
  await cmd('sembrar',sembrar)
  await cmd('sembrar',sembrar,false)
  assert.equal(s().logistica.lotes[d.lote].cantidad,e.semillasPorSobre-1)
  await cmd('avanzar',{segundos:e.fasesSeg.slice(0,3).reduce((a,b)=>a+b)})
  for(const segundos of e.fasesSeg.slice(3)){
    await preparar()
    await cmd('trasplantar',{id,accion:'extraer'})
    await cmd('trasplantar',{id,accion:'asentar',destino:siguiente().destino})
    await cmd('avanzar',{segundos})
  }
  assert.equal(p().espera,'apta_venta')
  await cmd('exhibir',{id})
  for(const tarea of s().logistica.tareas)await cmd('restaurar',{tarea})
  await cmd('reservar',{id,cliente:'Paula'})
  const saldo=s().logistica.saldo
  await cmd('reanudar',{ahoraUTC:50000})
  await cmd('reanudar',{ahoraUTC:3*86400000+50000})
  assert.equal(s().logistica.reserva.id,id)
  assert.equal(s().logistica.saldo,saldo)
  await cmd('cartel',{modo:'Retiros'})
  await cmd('vender',{id});await cmd('vender',{id},false)
  assert.equal(crearDoble(disco).leer().logistica.saldo,saldo+e.precioVivoCLP)
})

test('el tagete en cuarentena se queda fuera del cobro y de la reserva',async()=>{
  const base=inicial(),p=base.cultivo.plantas.rescate
  p.rescate=false;p.venta='exhibida'
  base.logistica.cartel='Abierto'
  const {cmd,j}=partida(base)
  await cmd('reservar',{id:p.id},false)
  await cmd('vender',{id:p.id},false)
  assert.equal(j.leer().logistica.saldo,casos.saldoInicialCLP)
})
test('pedido pendiente, devolución única y recepción tras ausencia',async()=>{
  const {cmd,j}=partida()
  const comprar=()=>cmd('comprar',{renglones:[{sku:'mineral',cantidad:1}]})
  await comprar()
  await cmd('devolver',{pedido:'pedido-01'})
  await cmd('devolver',{pedido:'pedido-01'},false)
  assert.equal(j.leer().logistica.saldo,casos.saldoInicialCLP)
  await comprar()
  await cmd('reanudar',{ahoraUTC:1000})
  await cmd('reanudar',{ahoraUTC:361000})
  await cmd('recibir',{pedido:'pedido-02'})
  assert.equal(j.leer().logistica.inventario.mineral.cantidad,40000)
})
test('100 reintentos de una misma siembra dejan 19 semillas y una sola planta nueva',async()=>{
  const base=inicial(),x=casos.ejemplos[2],sku=casos.ejemplos[0].payload.renglones[0].sku
  const lote={id:x.payload.lote,sku,cantidad:20,unidad:'u',especie:casos.especies[0].id,vigor:1,viabilidad:1}
  base.logistica.inventario[lote.id]=lote
  base.logistica.lotes[lote.id]={...lote}
  base.revision=x.revision
  const {clave,recipiente,especies}=await import('../../src/cultivo/index.js')
  const u=x.payload.destino
  base.cultivo.medios[clave(u)]=recipiente(u,'alveolo',especies[lote.especie])
  const {j}=partida(base)
  const primero=await j.enviar(x)
  assert.ok(primero.ok)
  for(let i=0;i<100;i++)assert.deepEqual(await j.enviar(x),primero)
  assert.equal(j.leer().logistica.lotes[lote.id].cantidad,19)
  assert.equal(Object.keys(j.leer().cultivo.plantas).length,2)
})
