import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCampana} from '../../src/campana/index.js'
import {catalogo} from '../../src/vivero/catalogo.js'
import {fichaMercado} from '../../src/ventas/fichas.js'

function preparar(){
 const almacen={getItem(){return this.valor??null},setItem(k,v){this.valor=v}}
 const juego=crearCampana({almacen})
 const datos={nombre:'Casa de hojas',fuente:'romance',fisica:true}
 const mundo={perfil:{nombre:'Emma'},compras:{},visita:{hora:9}}
 assert.ok(juego.accion('nueva',datos).ok)
 const id=juego.leer().id
 assert.ok(juego.accion('local',{tipo:'preparar'}).ok)
 const volver=()=>crearCampana({almacen})
 return {juego,volver,mundo,id}
}
test('La cuenta inicial, los despachos y la bitácora se conservan al cambiar de pestaña',()=>{
 const {juego,volver,mundo,id}=preparar()
 assert.equal(juego.leer().saldo,12000000)
 const otra=volver()
 const pedido={id,mundo,sku:'meson',cantidad:1,precio:169000}
 assert.ok(juego.accion('equipo',pedido).ok)
 assert.equal(otra.accion('equipo',pedido).codigo,'REVISION')
 assert.equal(juego.accion('equipo',{...pedido,precio:99999999}).codigo,'SIN_SALDO')
 const guardado=volver().leer()
 assert.equal(guardado.mundo.compras.meson,1)
 assert.equal(guardado.saldo,11831000)
 assert.equal(guardado.mundo.perfil.nombre,'Emma')
 const clave=catalogo.find(f=>fichaMercado(f.clave).nivel>1).clave
 assert.equal(juego.accion('vivero',{orden:{tipo:'comprar',clave}}).codigo,'NIVEL')
 assert.equal(juego.accion('vivero',{orden:{tipo:'muestra'}}).codigo,'ETAPA')
 assert.deepEqual(guardado,volver().leer())
})
test('La lechuga espera en el almácigo. Dos avisos de salida y dos reanudaciones liquidan una sola ausencia',()=>{
 const {juego,volver,mundo,id}=preparar()
 const lugar='celda-2'
 const orden=(tipo,extra={})=>assert.ok(juego.accion('vivero',{orden:{tipo,lugar,...extra},lugares:[lugar]}).ok,tipo)
 orden('regalo')
 orden('plantar',{clave:'F001'})
 orden('regar',{id:1})
 const salir={id,mundo,salir:true}
 assert.ok(juego.accion('bitacora',salir).ok)
 const salida=juego.leer().ausente
 assert.ok(juego.accion('bitacora',salir).ok)
 assert.equal(juego.leer().ausente,salida)
 const siguiente=volver(),ahora=salida+72*3600000
 assert.ok(siguiente.accion('reanudar',{ahora}).ok)
 const datos=siguiente.leer()
 assert.equal(datos.ausente,null)
 assert.equal(datos.vivero.segundos,28800)
 assert.equal(datos.vivero.plantas[lugar].edad,3)
 assert.equal(datos.vivero.plantas[lugar].plaga,false)
 assert.equal(datos.saldo,12000000)
 assert.equal(datos.ventas,0)
 assert.ok(volver().accion('reanudar',{ahora:ahora+3600000}).ok)
 assert.deepEqual(volver().leer().vivero,datos.vivero)
})
test('Un cambio hacia atrás del reloj no regala horas de crecimiento',()=>{
 const {juego,volver,mundo,id}=preparar()
 juego.accion('bitacora',{id,mundo,salir:true})
 const salida=juego.leer().ausente
 assert.match(juego.accion('reanudar',{ahora:salida-90000}).mensaje,/retrocedió/)
 assert.equal(volver().leer().vivero.segundos,0)
})
