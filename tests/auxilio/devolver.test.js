import test from 'node:test'
import assert from 'node:assert/strict'
import {semillero} from '../campana/avanzada.js'
import {crearCampana} from '../../src/campana/index.js'

test('Los sobres de regalo no se devuelven. Cada pago se devuelve una sola vez incluso tras recargar.',()=>{
 const {j,almacen}=semillero(),k='F001-0',antes=j.leer(),orden={tipo:'comprar',clave:'F001'}
 assert.equal(j.accion('devolverSobre',{k,numero:'jornada-0'}).ok,false)
 assert.ok(j.accion('vivero',{orden}).ok)
 const numero=j.leer().vivero.sellos[k][0]
 assert.ok(j.leer().saldo<antes.saldo)
 const copia=crearCampana({almacen})
 assert.ok(copia.accion('devolverSobre',{k,numero}).ok)
 assert.equal(copia.leer().vivero.lotes[k],antes.vivero.lotes[k])
 assert.equal(copia.leer().saldo,antes.saldo)
 assert.equal(copia.leer().ventas,antes.ventas)
 assert.ok(copia.accion('vivero',{orden}).ok)
 assert.equal(copia.accion('devolverSobre',{k,numero}).ok,false)
})
test('Al romper el sello con la primera siembra queda disponible solo el paquete intacto',()=>{
 const {j}=semillero(),k='O001-1'
 for(let i=0;i<2;i++)assert.ok(j.accion('vivero',{orden:{tipo:'comprar',clave:'O001',variante:1}}).ok)
 const [a,b]=j.leer().vivero.sellos[k]
 assert.ok(j.accion('vivero',{orden:{tipo:'plantar',clave:'O001',variante:1,lugar:'celda-2'},lugares:['celda-2']}).ok)
 assert.deepEqual(j.leer().vivero.sellos[k],[b])
 assert.ok(j.accion('devolverSobre',{k,numero:b}).ok)
 assert.equal(j.accion('devolverSobre',{k,numero:a}).ok,false)
})
