import test from 'node:test'
import assert from 'node:assert/strict'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}

globalThis.__DEMO__=true
const {crearCampana}=await import('../../src/campana/index.js')
const {sesiones}=await import('../../src/campana/sesiones.js')
const {clavePartida}=await import('../../src/campana/espacios.js')
const {nuevaSede}=await import('../../src/logistica/sedes.js')
const {nueva}=await import('../../src/vivero/motor.js')
const memoria=(e=ejemplo.estado)=>{
 const datos=new Map([[clavePartida(1),JSON.stringify(e)]])
 return {getItem:k=>datos.get(k)??null,setItem:(k,v)=>datos.set(k,v)}
}

test('El local del día cuatro cumple los requisitos de arriendo y conserva su caja y agenda en la demo',()=>{
 const almacen=memoria(),antes=almacen.getItem(clavePartida(1))
 const j=crearCampana({almacen})
 assert.equal(j.leer().hitos.jornadas,3)
 assert.ok(j.leer().hitos.riego)
 assert.ok(j.leer().saldo>=2500000)
 for(const destino of ['placita','pasaje']){
  assert.ok(j.destino(destino).fueraDeDemo)
  assert.match(j.accion('viajar',{destino}).mensaje,/campaña completa/)
 }
 assert.equal(j.accion('carta',{respuesta:'encargo'}).ok,false)
 assert.equal(almacen.getItem(clavePartida(1)),antes)
 const dia=j.leer().dia+1
 assert.ok(j.accion('agenda',{accion:'evento',dia,tipo:'vecinal'}).ok)
 assert.ok(j.accion('dormir').ok)
 assert.equal(j.leer().dia,dia)
 assert.ok(j.leer().agenda.eventos[dia].iniciado)
})

function enLaPlacita(abierta){
 const e=structuredClone(ejemplo.estado)
 const sede='la-placita'
 e.logistica.sedes[sede]={...nuevaSede(sede),protegida:false,cartel:abierta?'abierto':'cerrado'}
 e.logistica.sedes[e.sede].protegida=true
 e.red={reposo:{hoja:{campana:structuredClone(e.campana),vivero:e.vivero}}}
 e.vivero=nueva();e.vivero.regalo=true
 e.sede=sede;e.campana.sede='placita';e.campana.abierta=abierta;e.campana.ventas=0
 return e
}
test('El selector conserva sin escribir una partida guardada en una sucursal con la tienda abierta',()=>{
 const e=enLaPlacita(true)
 const almacen=memoria(e),antes=almacen.getItem(clavePartida(1))
 const j=sesiones(almacen)
 assert.match(j.abrir(1,e.campana.id).mensaje,/se conserva en La Placita/)
 assert.equal(j.leer(),null)
 assert.equal(almacen.getItem(clavePartida(1)),antes)
})
test('Al reabrir una sucursal cerrada, regresa al local principal y conserva la otra en reposo',()=>{
 const e=enLaPlacita(false),almacen=memoria(e),j=sesiones(almacen)
 assert.ok(j.abrir(1,e.campana.id).ok)
 assert.equal(j.leer().sede,'hoja')
 assert.equal(j.leer().saldo,e.logistica.disponibleCLP)
 const remoto=()=>JSON.parse(almacen.getItem(clavePartida(1))).red.reposo.placita
 const antes=remoto()
 assert.ok(j.accion('dormir').ok)
 assert.deepEqual(remoto(),antes)
})
