import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fecha,mesDe,rotuloFecha,llamadosDelMes} from '../../src/agenda/fechas.js'
import {citas} from '../../src/agenda/comercio.js'
import {crearCampana} from '../../src/campana/index.js'
import {semillero,ampliada} from '../campana/avanzada.js'

const evento=(j,dia,tipo='vecinal')=>j.accion('agenda',{accion:'evento',dia,tipo})
const borrar=(j,dia,tipo='vecinal')=>j.accion('agenda',{accion:'borrar',dia,tipo})

test('El almanaque parte un viernes y respeta semanas, cambios de año y febrero bisiesto',()=>{
 assert.equal(rotuloFecha(1),'Viernes 1 de enero')
 assert.deepEqual(mesDe(1),{primero:1,ultimo:31,columna:4,filas:5,mes:0,ano:2027})
 assert.deepEqual(mesDe(1,1),{primero:32,ultimo:59,columna:0,filas:4,mes:1,ano:2027})
 assert.equal(mesDe(1,4).filas,6)
 assert.equal(fecha(366).ano,2028)
 assert.equal(rotuloFecha(425),'Martes 29 de febrero')
 assert.equal(mesDe(425,1).primero,426)
 assert.equal(mesDe(425,-1).primero,366)
})
test('Cuatro fechas por mes, incluso al guardar, liberar una fecha futura y cruzar de año',()=>{
 const {j,almacen}=semillero()
 for(const dia of [1,15,20,31,32,33,34,59,365,366])assert.ok(evento(j,dia).ok)
 const j2=crearCampana({almacen})
 assert.equal(llamadosDelMes(j2.leer(),1),4)
 assert.equal(llamadosDelMes(j2.leer(),32),4)
 assert.equal(llamadosDelMes(j2.leer(),366),1)
 for(const dia of [2,35])assert.equal(evento(j2,dia).codigo,'CUPO')
 assert.ok(!borrar(j2,1).ok)
 assert.ok(borrar(j2,31).ok)
 assert.ok(evento(j2,2).ok)
 assert.ok(evento(j2,31,'rebajas').ok)
 assert.equal(llamadosDelMes(j2.leer(),1),4)
 assert.deepEqual(j2.leer().vivero.vecinal.dias,[1])
})
test('Una fecha admite citas y un evento. Las órdenes inválidas no se guardan ni duplican casos',()=>{
 const {j,almacen}=semillero()
 assert.ok(evento(j,1).ok)
 assert.ok(j.accion('agenda',{accion:'cita',tipo:'pedido',especie:'lactuca_sativa_hoja',dia:1}).ok)
 assert.equal(citas(j.leer()).length,1)
 const previo=almacen.dato
 for(const [dia,tipo] of [[1,'rebajas'],[1,'vecinal'],[2,'fiesta'],[0],[1.5],['2'],[NaN],[Number.MAX_SAFE_INTEGER]])assert.ok(!evento(j,dia,tipo).ok)
 assert.equal(almacen.dato,previo)
 assert.ok(j.accion('amanecer').ok)
 assert.equal(j.leer().dia,2)
 assert.ok(!evento(j,1,'nocturna').ok)
 assert.equal(citas(j.leer())[0].dia,2)
 assert.deepEqual(j.leer().vivero.vecinal.dias,[1])
})
test('Cada sucursal conserva sus propios encargos y su calendario al viajar',()=>{
 const {j,almacen}=ampliada()
 const dia=j.leer().dia
 assert.ok(evento(j,dia+1).ok)
 assert.ok(j.accion('viajar',{destino:'placita'}).ok)
 assert.equal(llamadosDelMes(j.leer(),dia),0)
 assert.ok(evento(j,dia+1,'nocturna').ok)
 assert.ok(j.accion('amanecer').ok)
 assert.ok(j.accion('viajar',{destino:'hoja'}).ok)
 const e=crearCampana({almacen}).leer()
 assert.equal(e.dia,dia+1)
 assert.equal(e.agenda.eventos[e.dia].tipo,'vecinal')
 assert.deepEqual(e.vivero.vecinal.dias,[dia+1])
})
test('Salir de la campaña con el letrero abierto pasada medianoche aplica una sola vez el cambio de fecha',()=>{
 const {j,almacen}=semillero()
 const hacer=(tipo,d)=>assert.ok(j.accion(tipo,d).ok)
 hacer('local',{tipo:'exponer',expuestas:[1]})
 assert.ok(evento(j,1,'nocturna').ok)
 assert.ok(evento(j,2).ok)
 hacer('abrir')
 hacer('amanecer')
 const {id,mundo}=j.leer()
 hacer('bitacora',{id,mundo:{...mundo,visita:{hora:2,dia:1}},salir:true})
 const e=crearCampana({almacen}).leer()
 assert.equal(e.dia,2)
 assert.equal(e.abierta,false)
 assert.equal(e.agenda.eventos[1].terminado,true)
 assert.deepEqual(e.vivero.vecinal.dias,[2])
})
