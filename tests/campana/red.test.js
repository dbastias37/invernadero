import assert from 'node:assert/strict'
import test from 'node:test'
import {ampliada,semillero} from './avanzada.js'
import {crearCampana} from '../../src/campana/index.js'

test('La caja es común y sólo cuentan los cierres con margen positivo',()=>{
 const {j,cerrar}=semillero()
 assert.equal(j.destino('pasaje').precio,2500000)
 assert.equal(j.accion('viajar',{destino:'pasaje'}).ok,false)
 const saldo=j.leer().saldo
 cerrar(0,1390)
 assert.equal(j.leer().hitos.jornadas,0)
 assert.equal(j.leer().hitos.margen,-167)
 assert.equal(j.leer().saldo,saldo+1390)
 j.accion('dormir');cerrar(1)
 assert.equal(j.leer().hitos.margen,633)
 for(let i=0;i<3;i++){j.accion('abrir');j.accion('cerrar')}
 assert.equal(j.leer().hitos.jornadas,1)
})
test('Dos depósitos, viaje con maceta, crecimiento en segundo plano y regreso tras recarga',()=>{
 const {j,almacen}=ampliada()
 const saldo=j.leer().saldo
 assert.equal(j.destino('placita').pendiente,'')
 const lugar='vivero-3',p=j.leer().vivero.plantas[lugar]
 const r=j.accion('viajar',{destino:'placita',lugar,hora:12})
 assert.ok(r.ok,r.mensaje)
 assert.equal(j.leer().sede,'placita')
 assert.equal(j.leer().vivero.plantas[lugar].semillaVisual,p.semillaVisual)
 assert.equal(j.leer().vivero.plantas[lugar].precio,2190)
 assert.equal(j.leer().mundo.visita.hora,12)
 assert.equal(j.leer().mercado.sede,'placita')
 assert.equal(j.leer().saldo,saldo-2500000)
 assert.ok(!j.accion('viajar',{destino:'placita'}).ok)
 assert.equal(j.accion('viajar',{destino:'pasaje'}).ok,true)
 assert.equal(j.leer().saldo,saldo-5000000)
 assert.ok(j.accion('vivero',{orden:{tipo:'tiempo',segundos:120,hora:12}}).ok)
 const vuelta=crearCampana({almacen})
 assert.deepEqual(vuelta.leer(),j.leer())
 assert.equal(vuelta.accion('viajar',{destino:'hoja'}).ok,true)
 assert.equal(vuelta.leer().vivero.plantas[lugar],undefined)
 assert.ok(vuelta.leer().vivero.plantas['vivero-4'].edad>5)
 assert.equal(vuelta.leer().ventas,3)
 assert.equal(vuelta.leer().saldo,saldo-5000000)
 assert.ok(vuelta.accion('viajar',{destino:'placita'}).ok)
 assert.equal(vuelta.leer().vivero.plantas[lugar].id,p.id)
 assert.equal(vuelta.leer().saldo,saldo-5000000)
})
test('Protección sanitaria, conservación de saldo, iluminación y reloj de ausencia',()=>{
 const {almacen}=ampliada(),d=JSON.parse(almacen.dato)
 const lugar='vivero-4'
 d.vivero.plantas[lugar].cuarentena=true
 d.campana.mundo.fotones={lamparas:{uno:{equipo:'panel',celdas:[lugar],inicio:8,fin:16,nivel:'alta',altura:.9}}}
 almacen.dato=JSON.stringify(d)
 const j=crearCampana({almacen}),saldo=j.leer().saldo
 assert.ok(!j.accion('viajar',{destino:'pasaje',lugar}).ok)
 assert.equal(j.leer().saldo,saldo)
 for(let i=0;i<8;i++)assert.ok(j.accion('vivero',{orden:{tipo:'tiempo',segundos:120,hora:8+i}}).ok)
 assert.equal(j.leer().saldo,saldo-106)
 assert.equal(JSON.parse(almacen.dato).logistica.caja.filter(a=>a.concepto==='electricidad').length,1)
 const {id,mundo}=j.leer()
 j.accion('bitacora',{id,mundo,salir:true})
 assert.ok(j.accion('reanudar',{ahora:Date.now()+7*86400000}).ok)
 assert.equal(j.leer().saldo,saldo-106)
 assert.ok(j.leer().vivero.plantas[lugar].cuarentena)
})
test('Un encargo con anticipo se reprograma y se retira con una sola boleta',()=>{
 const {j,almacen}=semillero(),saldo=j.leer().saldo
 const paso=(tipo,d)=>{const r=j.accion(tipo,d);assert.ok(r.ok,r.mensaje)}
 const atender=(tipo,d)=>paso('local',{tipo,cliente:j.leer().cliente?.id,...d})
 atender('exponer',{expuestas:[1]})
 paso('abrir');atender('encargar')
 const anticipo=j.leer().mercado.encargos[0].anticipo
 assert.equal(anticipo,547)
 assert.equal(j.leer().saldo,saldo)
 assert.equal(JSON.parse(almacen.dato).logistica.anticiposCLP,547)
 paso('cerrar');paso('dormir');paso('abrir',{retiros:true})
 assert.ok(j.leer().cliente.retira)
 atender('encargar')
 assert.equal(j.leer().cliente,null)
 paso('cerrar');paso('dormir');paso('vivero',{orden:{tipo:'regar',lugar:'vivero-0',id:1},lugares:['vivero-0']});paso('abrir',{retiros:true})
 atender('acordar',{lote:[1],total:2190})
 const recargada=crearCampana({almacen})
 const cobro={tipo:'cobrar',cliente:recargada.leer().cliente.id,mostrador:[1]}
 assert.ok(recargada.accion('local',cobro).ok)
 assert.ok(!recargada.accion('local',cobro).ok)
 assert.equal(recargada.leer().saldo,saldo+2190)
 assert.equal(recargada.leer().cliente,null)
 const l=JSON.parse(almacen.dato).logistica
 assert.equal(l.anticiposCLP,0)
 assert.deepEqual(l.caja.map(p=>p.montoCLP),[547,1643])
})
test('Devolver el anticipo de una cita libera la reserva sin crear una venta',()=>{
 const {j,almacen}=semillero(),saldo=j.leer().saldo
 const hacer=(tipo,datos={})=>assert.ok(j.accion(tipo,datos).ok)
 hacer('local',{tipo:'exponer',expuestas:[1]});hacer('abrir')
 hacer('local',{tipo:'encargar',cliente:j.leer().cliente.id})
 hacer('cerrar');hacer('dormir');hacer('abrir',{retiros:true})
 hacer('local',{tipo:'pasar',cliente:j.leer().cliente.id})
 assert.equal(j.leer().saldo,saldo)
 assert.equal(j.leer().ventas,0)
 assert.equal(j.leer().cliente,null)
 const l=JSON.parse(almacen.dato).logistica
 assert.equal(l.anticiposCLP,0)
 assert.deepEqual(l.caja.map(p=>p.concepto),['anticipo','reintegro'])
})
