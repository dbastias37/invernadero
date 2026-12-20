import test from 'node:test'
import assert from 'node:assert/strict'
import {ayudar,reposicion} from '../../src/auxilio/motor.js'
import {nueva,operar} from '../../src/vivero/motor.js'
import {nuevoMedio} from '../../src/huerto/medio.js'

const inicial={meson:1,bandeja:1,tierra:1,kit:1}
const partida=(compras={},saldo=0)=>({e:{
 campana:{fisica:true,mundo:{compras:{...compras}}},
 logistica:{disponibleCLP:saldo,saldoCLP:saldo},
 vivero:{...nueva(),saldo}
}})
const pedir=(ctx,numero=1)=>ayudar(ctx,{accion:'pedir',numero})
const recoger=(ctx,numero=1)=>ayudar(ctx,{accion:'recoger',numero})

test('Caja vacía antes de conocer a Cata. El equipo se recibe una sola vez sin abrir el regalo en su lugar',()=>{
 const ctx=partida({bandeja:1})
 assert.throws(()=>recoger(ctx))
 pedir(ctx)
 assert.deepEqual(ctx.e.campana.mundo.compras,{bandeja:1})
 assert.throws(()=>pedir(ctx,2))
 const copia=JSON.parse(JSON.stringify(ctx))
 assert.match(recoger(copia),/Mesón plegable/)
 assert.deepEqual(copia.e.campana.mundo.compras,inicial)
 assert.equal(copia.e.vivero.regalo,false)
 assert.deepEqual(copia.e.vivero.lotes,{})
 assert.equal(copia.e.vivero.sustrato,10000)
 assert.equal(copia.e.logistica.saldoCLP,0)
 assert.throws(()=>recoger(copia))
 assert.throws(()=>pedir(copia,2))
})

test('Sin caja ni existencias sigue siendo posible abrir el saco, preparar una maceta y sembrar',()=>{
 const ctx=partida(inicial)
 Object.assign(ctx.e.vivero,{regalo:true,sustrato:0})
 pedir(ctx)
 assert.match(recoger(ctx),/semillas de lechuga/)
 const s=ctx.e.vivero
 assert.equal(s.sustrato,3000)
 assert.equal(s.lotes['F001-0'],4)
 assert.equal(s.saldo,0)
 let estado=s
 const lugar='vivero-0'
 for(const datos of [{tipo:'abrirSaco'},{tipo:'verterTierra',ml:1000},{tipo:'alisar'},{tipo:'plantar',clave:'F001'}]){
  const r=operar(estado,{...datos,manual:true,lugar},[lugar])
  assert.equal(r.ok,true,r.mensaje)
  estado=r.s
 }
 assert.equal(estado.plantas[lugar].clave,'F001')
 assert.equal(estado.saldo,0)
 // Si se vuelve a agotar un recurso, reponer solo lo necesario.
 s.sustrato=0
 pedir(ctx,2)
 assert.throws(()=>recoger(ctx,1))
 recoger(ctx,2)
 assert.equal(s.lotes['F001-0'],4)
 assert.equal(s.sustrato,3000)
})

test('No duplica equipo ni cobra. Evalúa de nuevo los recursos al retirar el envío',()=>{
 const ctx=partida(inicial,7000),s=ctx.e.vivero
 Object.assign(s,{regalo:true,sustrato:0,medio:nuevoMedio()})
 s.medio.mezcla=2000
 assert.equal(reposicion(s,inicial,7000),null)
 s.medio.mezcla=0
 pedir(ctx)
 ctx.e.logistica.disponibleCLP=50000
 assert.match(recoger(ctx),/Guardo el paquete/)
 assert.equal(s.sustrato,0)
 assert.deepEqual(s.lotes,{})
 assert.equal(ctx.e.logistica.disponibleCLP,50000)
 assert.throws(()=>pedir(ctx,2))
})

test('Al faltar dinero para los insumos iniciales o un kit se presta solo la pieza ausente',()=>{
 const ctx=partida({bandeja:1,tierra:1,kit:1},15000)
 pedir(ctx);recoger(ctx)
 assert.deepEqual(ctx.e.campana.mundo.compras,inicial)
 assert.equal(ctx.e.logistica.disponibleCLP,15000)
 const otra=partida({meson:1,bandeja:1,tierra:1},0)
 pedir(otra);recoger(otra)
 assert.deepEqual(otra.e.campana.mundo.compras,inicial)
})

import {crearCampana} from '../../src/campana/index.js'
test('La campaña persiste el pedido y transfiere las piezas en una sola revisión, también en saldo cero',()=>{
 const almacen={dato:null,getItem(){return this.dato},setItem(_,v){this.dato=v}}
 let j=crearCampana({almacen})
 assert.ok(j.accion('nueva',{nombre:'Buen suelo',fuente:'jardin',fisica:true}).ok)
 const {id,saldo}=j.leer()
 assert.ok(j.accion('equipo',{id,mundo:{compras:{}},sku:'inversion',precio:saldo,cantidad:1}).ok)
 const accion=accion=>j.accion('vivero',{orden:{tipo:'auxilio',accion,numero:1}})
 assert.ok(accion('pedir').ok)
 j=crearCampana({almacen})
 assert.equal(j.leer().vivero.auxilio.pendiente,true)
 assert.ok(accion('recoger').ok)
 j=crearCampana({almacen})
 const fin=j.leer()
 assert.equal(fin.vivero.auxilio.pendiente,false)
 assert.deepEqual(fin.mundo.compras,{...inicial,inversion:1})
 assert.equal(fin.saldo,0)
 assert.equal(accion('recoger').ok,false)
 assert.deepEqual(j.leer(),fin)
})
