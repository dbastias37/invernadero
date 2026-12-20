import {test} from 'node:test'
import assert from 'node:assert/strict'
import {intemperie} from '../../src/patio/tiempo.js'
import {posicionPizarra,pendientes} from '../../src/ventas/pendientes.js'
import {semillero} from '../campana/avanzada.js'
import {requisitos} from '../../src/barrio/jornada.js'

test('El jardín amanece de forma continua y la lluvia refuerza las ráfagas',()=>{
 const climas=Array.from({length:2401},(_,i)=>intemperie(i/100,4,38))
 assert.equal(climas[550].apertura,0)
 assert.equal(climas[2200].apertura,0)
 assert.ok(climas[675].apertura>0&&climas[675].apertura<1)
 assert.ok(climas[1300].apertura>=.71)
 assert.ok(climas.some(c=>c.lluvia>.98&&c.viento>.9))
 assert.ok(climas.some(c=>c.lluvia===0&&c.viento<.35))
 for(let i=1;i<climas.length;i++){
  assert.ok(Math.abs(climas[i].apertura-climas[i-1].apertura)<.05)
  assert.ok(Math.abs(climas[i].viento-climas[i-1].viento)<.08)
 }
 assert.deepEqual(intemperie(24,4,38),intemperie(0,5,38))
})

test('El riel limita el marco al testero y admite partidas anteriores',()=>{
 assert.deepEqual(posicionPizarra(),{z:3.6,y:1.62})
 assert.deepEqual(posicionPizarra({z:-250,y:70}),{z:1.08,y:1.72})
 assert.deepEqual(posicionPizarra({z:900,y:-30}),{z:8.52,y:1.08})
 assert.deepEqual(posicionPizarra({z:NaN,y:null}),posicionPizarra())
})

test('La pizarra sigue el anticipo y el retiro, sin duplicar al cliente',()=>{
 const {j}=semillero()
 const actuar=(t,d)=>{const r=j.accion(t,d);assert.ok(r.ok,r.mensaje)}
 assert.deepEqual(pendientes(j.leer()),[])
 actuar('local',{tipo:'exponer',expuestas:[1,2,3]})
 actuar('abrir')
 const {cliente,mercado}=j.leer()
 const nombre=requisitos(mercado.actual)
 assert.deepEqual(pendientes(j.leer())[0].slice(0,4),[cliente.nombre,nombre,1,'En tienda'])
 actuar('local',{tipo:'encargar',cliente:cliente.id})
 const ahora=pendientes(j.leer()).filter(q=>q[0]===cliente.nombre)
 assert.equal(ahora.length,1)
 assert.equal(ahora[0][3],'Agendado')
 assert.match(ahora[0][4],/Abono/)
 actuar('cerrar');actuar('dormir');actuar('abrir',{retiros:true})
 const retiro=pendientes(j.leer())
 assert.equal(retiro.length,1);assert.equal(retiro[0][3],'Retiro')
 assert.equal(retiro[0][4],ahora[0][4])
 actuar('local',{tipo:'acordar',cliente:j.leer().cliente.id,lote:[1],total:2190})
 assert.equal(pendientes(j.leer())[0][3],'Por cobrar')
 actuar('local',{tipo:'cobrar',cliente:j.leer().cliente.id,mostrador:[1]})
 assert.deepEqual(pendientes(j.leer()),[])
})

test('Los insumos pasan de viaje a muelle y desaparecen al recibirlos',()=>{
 const paquete={llega:420,items:[{nombre:'Sustrato'},{nombre:'Bandeja'}]}
 const datos={envios:[paquete],tiempo:282}
 assert.equal(pendientes(datos)[1][4],'3 min')
 datos.tiempo=421
 assert.equal(pendientes(datos)[0][3],'En muelle')
 paquete.recibido=true
 assert.deepEqual(pendientes(datos),[])
})
