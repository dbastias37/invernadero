import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCampana} from '../../src/campana/index.js'
import {apta,evaluarLote} from '../../src/campana/ventas.js'
import {catalogo} from '../../src/vivero/catalogo.js'
import {fichaMercado,tendencias,nivelMercado} from '../../src/ventas/fichas.js'

const licencia={nombre:'Casablanca',fuente:'tinta',fisica:true}
function floreria(precio=2190){
 let contenido
 const almacen={getItem:()=>contenido||null,setItem:(_,s)=>contenido=s}
 const j=crearCampana({almacen})
 const llamada=(tipo,datos)=>{
  const r=j.accion(tipo,datos)
  assert.ok(r.ok,tipo+' · '+r.mensaje)
  return j.leer()
 }
 const local=(tipo,datos={})=>llamada('local',{tipo,cliente:j.leer()?.cliente?.id,...datos})
 const lugar='vivero-0',id=1
 const vivero=(tipo,datos)=>llamada('vivero',{orden:{tipo,lugar,id,...datos},lugares:[lugar]})
 llamada('nueva',licencia)
 local('preparar')
 llamada('restaurar',{fisica:true})
 assert.equal(j.leer().stock.length,0)
 assert.equal(j.accion('abrir').ok,false)
 vivero('regalo')
 vivero('plantar',{clave:'F001'})
 for(let i=0;i<25&&j.leer().vivero.plantas[lugar].edad<5;i++){
  const p=j.leer().vivero.plantas[lugar]
  if(p.agua<57)vivero('regar')
  vivero('tiempo',{segundos:60})
 }
 const p=j.leer().vivero.plantas[lugar]
 if(p.agua<57)vivero('regar')
 if(p.plaga)vivero('revisar')
 assert.equal(apta(j.leer().vivero.plantas[lugar]),true)
 local('etiquetar',{lugar,id,precio,angulo:.71})
 assert.equal(j.accion('abrir').ok,false)
 local('exponer',{expuestas:[id]})
 llamada('abrir')
 return {j,llamada,almacen,local,lugar,id,vivero}
}

test('303 claves comerciales, seis iniciales y cinco tendencias desde antes de abrir',()=>{
 const {j}=floreria()
 assert.equal(tendencias(j.leer()).length,5)
 assert.equal(nivelMercado(j.leer()),1)
 assert.equal(catalogo.filter(p=>fichaMercado(p.clave).nivel===1).length,6)
 for(const f of catalogo)assert.equal(fichaMercado(f.id).nombre,fichaMercado(f.clave).nombre)
})

test('Acuerdo íntegro al recargar. Sólo se cobra en mostrador, una vez y por el mismo ejemplar',()=>{
 const {j,almacen,local,lugar,id}=floreria()
 const {cliente,saldo,mercado}=j.leer()
 assert.equal(mercado.actual.id,'lactuca_sativa_hoja')
 local('acordar',{lote:[id],total:2190})
 assert.equal(j.accion('local',{tipo:'etiquetar',id,lugar,precio:2500,angulo:0}).ok,false)
 const recarga=crearCampana({almacen})
 assert.deepEqual(recarga.leer().mercado.acuerdo,j.leer().mercado.acuerdo)
 assert.equal(recarga.leer().saldo,saldo)
 const pago=mostrador=>recarga.accion('local',{tipo:'cobrar',cliente:cliente.id,mostrador})
 assert.equal(pago([]).ok,false)
 assert.equal(pago([id]).ok,true)
 assert.equal(pago([id]).ok,false)
 assert.equal(recarga.leer().saldo,saldo+2190)
 assert.equal(recarga.leer().vivero.saldo,saldo+2190)
 assert.equal(recarga.leer().ventas,1)
 assert.equal(recarga.leer().vivero.plantas[lugar],undefined)
 assert.equal(recarga.leer().mercado.entrega.cliente,cliente.id)
 assert.ok(recarga.leer().mercado.xp>0)
 assert.notEqual(recarga.leer().cliente.npc,cliente.npc)
})

test('Precio excesivo, contraoferta, retiro mañana y salida sin venta',()=>{
 const {j,local,llamada,id,lugar}=floreria(99999)
 const {saldo,cliente,mercado,vivero}=j.leer()
 const p=vivero.plantas[lugar]
 assert.ok(!apta({...p,lugar:'sector-1'}))
 assert.ok(!apta({...p,lugar:'celda-0'}))
 const propuesta=evaluarLote(mercado.actual,[p])
 assert.equal(propuesta.acepta,false)
 assert.ok(propuesta.limite<99999)
 assert.ok(propuesta.texto)
 assert.equal(j.accion('local',{tipo:'acordar',cliente:cliente.id,lote:[id],total:99999}).ok,false)
 local('acordar',{lote:[id],total:propuesta.limite})
 local('revisar')
 local('encargar')
 assert.equal(j.leer().mercado.encargos.length,1)
 llamada('cerrar');llamada('dormir')
 llamada('vivero',{orden:{tipo:'regar',lugar,id},lugares:[lugar]})
 llamada('abrir')
 assert.equal(j.leer().cliente.retira,true)
 assert.equal(j.leer().cliente.npc,cliente.npc)
 local('pasar')
 assert.equal(j.leer().saldo,saldo)
 assert.equal(j.leer().vivero.plantas[lugar].precio,99999)
 assert.equal(j.leer().ventas,0)
})

test('Migración de vitrina antigua sin cobrar ni duplicar al recargar',()=>{
 const j=crearCampana({almacen:null})
 j.accion('nueva',{...licencia,fisica:false})
 j.accion('restaurar')
 const stock=j.leer().stock
 assert.equal(stock.length,6)
 const ubicaciones=Object.fromEntries(stock.map((p,i)=>[p.id,'marron-'+i]))
 for(let i=0;i<2;i++){
  const r=j.accion('local',{tipo:'preparar',ubicaciones})
  assert.ok(r.ok,r.mensaje)
  assert.equal(j.leer().ventas,0)
  assert.equal(j.leer().saldo,35000)
  assert.equal(j.leer().stock.length,6)
  assert.equal(Object.keys(j.leer().vivero.plantas).length,6)
 }
})

test('Contraoferta de un ejemplar muy caro se acredita por su importe exacto',()=>{
 const {j,local,id,lugar}=floreria(999999)
 const {saldo,mercado,vivero}=j.leer()
 const p=vivero.plantas[lugar]
 const oferta=evaluarLote(mercado.actual,[p])
 assert.ok(!oferta.acepta&&oferta.limite>0)
 const lote=evaluarLote({...mercado.actual,n:6},Array(6).fill(p))
 assert.equal(lote.total,5999994)
 assert.ok(!lote.acepta&&lote.limite>0)
 local('acordar',{lote:[id],total:oferta.limite})
 const e=local('cobrar',{mostrador:[id]})
 assert.equal(e.saldo,saldo+oferta.limite)
 assert.equal(e.ventas,1)
 assert.equal(e.vivero.ventas[0].monto,oferta.limite)
})

test('Mercado y riego conservan las curvas de dificultad de la selección de barrio',()=>{
 const flor=catalogo.find(f=>f.clave==='O060')
 const tomate=catalogo.find(f=>f.clave==='F030')
 assert.equal(fichaMercado(flor.clave).nivel,6)
 assert.equal(flor.venta,54990)
 assert.ok(flor.humedad[1]-flor.humedad[0]<tomate.humedad[1]-tomate.humedad[0])
})
