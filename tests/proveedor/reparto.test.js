import test from 'node:test'
import assert from 'node:assert/strict'
import {semillero} from '../campana/avanzada.js'
import {crearCampana} from '../../src/campana/index.js'
import {estadoEnvio} from '../../src/proveedor/reparto.js'
import {medidas,formatos,planificar,cabe,huellaCaja,cajas,inicio,camino} from '../../src/proveedor/vereda.js'
import {rect,overlap,touches} from '../../src/physics.js'
import {abrirCaja,repartir} from './repartir.js'
const compra=(j,...lineas)=>j.accion('encargarInsumos',{revision:j.leer().revision,lineas})
const accion=(j,accion,datos)=>j.accion('reparto',{accion,...datos}).ok
const discos={id:'discos',precio:3000},equipo={id:'compostera',precio:42990}
const avanzar=(j,segundos)=>j.accion('vivero',{orden:{tipo:'tiempo',segundos}})

test('Una pasada por jornada, sin anticipar la descarga ni perder la carga al recargar',()=>{
 const {j,almacen}=semillero()
 assert.ok(compra(j,discos,equipo).ok)
 avanzar(j,61)
 assert.ok(!accion(j,'salir'))
 avanzar(j,120)
 assert.ok(accion(j,'salir'))
 assert.ok(!accion(j,'salir'))
 const [uno,dos]=j.leer().envios
 assert.ok(!accion(j,'cerrar'))
 const punto={x:-2,z:7,a:0}
 assert.ok(!accion(j,'dejar',{numero:uno.numero,punto:{x:2,z:7,a:0}}))
 assert.ok(!accion(j,'dejar',{numero:uno.numero,punto:{x:-2,z:4.8,a:0}}))
 assert.ok(!accion(j,'destino',{numero:uno.numero,sitios:[punto,punto]}))
 const sitios=[punto,{x:-2,z:8,a:0}]
 assert.ok(accion(j,'destino',{numero:uno.numero,sitios}))
 assert.ok(accion(j,'dejar',{numero:uno.numero,punto}))
 assert.ok(!accion(j,'dejar',{numero:uno.numero,punto}))
 assert.ok(!accion(j,'dejar',{numero:dos.numero,punto}))
 assert.ok(compra(j,discos).ok)
 const k=crearCampana({almacen})
 assert.deepEqual(k.leer().reparto.destinos,[sitios[1]])
 assert.deepEqual(k.leer().envios[0].suelo,punto)
 assert.equal(estadoEnvio(k.leer(),k.leer().envios.at(-1)),'Mañana')
 assert.ok(accion(k,'dejar',{numero:dos.numero,punto:sitios[1]}))
 assert.ok(accion(k,'cerrar'))
 avanzar(k,180)
 assert.ok(!accion(k,'salir'))
 abrirCaja(k,dos)
 assert.equal(k.leer().envios[0].paso,0)
 assert.ok(k.accion('amanecer').ok)
 repartir(k)
 assert.equal(cajas(k.leer()).length,2)
})
test('Los pedidos de Amiga viajan con los de la florería. No se equipan antes de abrir',()=>{
 const {j}=semillero(),saldo=j.leer().saldo
 const pedir=()=>j.accion('mascotas',{modo:'comprar',id:'lazo'})
 assert.ok(pedir().ok)
 assert.equal(pedir().ok,false)
 assert.ok(compra(j,discos).ok)
 avanzar(j,65);repartir(j)
 const [q]=j.leer().envios
 assert.equal(j.leer().mascotas.stock.lazo,undefined)
 assert.ok(j.accion('devolverEnvio',{numero:q.numero}).ok)
 assert.equal(j.leer().saldo,saldo-discos.precio)
 assert.ok(pedir().ok);j.accion('amanecer');avanzar(j,60);repartir(j)
 abrirCaja(j,j.leer().envios.at(-1))
 assert.equal(j.leer().mascotas.stock.lazo,1)
 assert.equal(j.leer().mascotas.uso.lazo,'lazo')
})
test('El trazado deja libres acceso y puestos, verifica la vuelta y no atraviesa una barrera',()=>{
 const lote=[discos,{id:'maceta.cacao'},equipo].map(p=>({items:[p]}))
 assert.deepEqual(lote.map(q=>Object.values(medidas(q))),formatos)
 const puesto=rect(-2.3,6.9,1.1,1.3,.64)
 assert.equal(planificar(lote,[puesto],{x:-2.3,z:6.9}).length,0)
 const plan=planificar(lote,[puesto],{x:-1.6,z:2.4},{x:-2.58,z:4.6})
 assert.equal(plan.length,3)
 const bases=[puesto]
 for(const [i,{p,b,ruta,vuelta}] of plan.entries()){
  assert.ok(cabe(huellaCaja(lote[i],p),bases))
  assert.ok(!overlap(b,rect(-2,4.8,5,2.38)))
  assert.ok(!touches(b,-2.58,4.6,.42))
  assert.ok(ruta.length&&vuelta.length)
  assert.deepEqual(vuelta.at(-1),inicio)
  bases.push({...b,baja:true})
 }
 assert.equal(camino(inicio,{x:-1,z:1},[rect(-2.5,4.8,5,.3)]),undefined)
})
