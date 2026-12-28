import test from 'node:test'
import assert from 'node:assert/strict'
import {sesiones} from '../../src/campana/sesiones.js'
import {crearCampana} from '../../src/campana/index.js'
import {tutorialCompost} from '../../src/misiones/compost.js'
import {jornada} from '../../src/misiones/jornada.js'
import {semillero} from '../campana/avanzada.js'

test('La práctica usa restos reales, respeta el reposo breve y no escribe en ninguna campaña',()=>{
 const {almacen}=semillero(),antes=almacen.dato
 const juego=sesiones(almacen)
 juego.practicar('compost')
 const etapa=()=>jornada(juego.leer(),{})[0].etapa
 const hacer=paso=>juego.accion('compostar',{paso}).ok
 const tiempo=segundos=>juego.accion('vivero',{orden:{tipo:'tiempo',segundos}}).ok
 assert.ok(juego.ensayo)
 assert.equal(juego.leer().abierta,false)
 const base=juego.leer().vivero.sustrato
 assert.equal(etapa(),'carga')
 assert.ok(hacer(0))
 assert.equal(etapa(),'aireacion')
 assert.ok(hacer(1))
 assert.ok(tiempo(7))
 assert.equal(etapa(),'reposo')
 assert.ok(!hacer(2))
 assert.ok(tiempo(1))
 assert.equal(etapa(),'recogida')
 assert.ok(hacer(2))
 assert.equal(juego.leer().vivero.sustrato,base+3000)
 assert.equal(etapa(),'completo')
 assert.ok(!hacer(2))
 juego.cerrar()
 assert.equal(almacen.dato,antes)
})
test('En campaña la guía sigue la primera tanda al recargar, con hojas o restos, y se retira al recoger',()=>{
 const {j,almacen}=semillero()
 const {id,mundo}=j.leer()
 assert.equal(tutorialCompost(j.leer(),{}),undefined)
 assert.ok(j.accion('bitacora',{id,mundo:{...mundo,compras:{...mundo.compras,compostera:1},obras:{avance:{}}}}).ok)
 assert.equal(tutorialCompost(j.leer(),{}).etapa,'material')
 assert.equal(tutorialCompost(j.leer(),{util:'bolsa3'}).etapa,'material')
 assert.equal(tutorialCompost(j.leer(),{util:'bolsa0'}).etapa,'carga')
 assert.ok(j.accion('compostar',{paso:0,hojas:true}).ok)
 assert.ok(j.accion('compostar',{paso:1}).ok)
 const k=crearCampana({almacen})
 const tiempo=segundos=>k.accion('vivero',{orden:{tipo:'tiempo',segundos}}).ok
 assert.ok(tiempo(179))
 assert.equal(tutorialCompost(k.leer(),{}).etapa,'reposo')
 assert.ok(!k.accion('compostar',{paso:2}).ok)
 assert.ok(tiempo(1))
 assert.equal(tutorialCompost(k.leer(),{}).etapa,'recogida')
 assert.ok(k.accion('compostar',{paso:2}).ok)
 assert.equal(tutorialCompost(crearCampana({almacen}).leer(),{}),undefined)
})
