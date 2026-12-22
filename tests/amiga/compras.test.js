import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {crearCampana} from '../../src/campana/index.js'
import {crearAmiga} from '../../src/amiga/tienda.js'
import {articulos} from '../../src/amiga/catalogo.js'
import {modelo} from '../../src/amiga/modelos.js'

test('El pedido se guarda con el saldo, se equipa y se consume una sola ración',()=>{
 let datos=null
 const almacen={getItem:()=>datos,setItem:(_,v)=>datos=v}
 let juego=crearCampana({almacen})
 juego.accion('nueva',{nombre:'Lila',fuente:'jardin'})
 const pedir=(id,modo='comprar')=>juego.accion('mascotas',{id,modo})
 assert.equal(pedir('atun').ok,false)
 juego.accion('restaurar')
 let saldo=juego.leer().saldo
 for(const q of articulos){
  assert.equal(pedir(q.id).ok,true,q.id)
  assert.equal(juego.leer().saldo,saldo-=q.precio)
  const caja=new T.Box3().setFromObject(modelo(q.id))
  assert.ok(Number.isFinite(caja.max.y)&&!caja.isEmpty())
 }
 assert.equal(pedir('nido').ok,false)
 assert.equal(pedir('inexistente').ok,false)
 assert.equal(pedir('crema','usar').ok,true)
 juego=crearCampana({almacen})
 const a=crearAmiga({juego,scene:new T.Scene(),ctrl:{player:{x:5,z:5}},objects:new Map(),barrio:{visitantes:[]},random:()=>.5})
 a.iniciar(juego.leer().id)
 assert.ok(a.cama.visible)
 assert.equal(a.ovillo.grupo.children[0].name,'tenis')
 for(const id of ['dije','lazo'])assert.ok(a.gato.getObjectByName(id))
 assert.ok(a.orden('alimentar'))
 assert.equal(juego.leer().mascotas.stock.crema,1)
 assert.equal(juego.leer().saldo,saldo)
 a.orden('descansar')
 for(let i=0;i<840;i++)a.paso(1/60)
 assert.ok(a.gato.position.distanceTo(a.cama.position)<.15)
 assert.equal(pedir('medalla','usar').ok,true)
 a.paso(.016)
 assert.ok(!a.gato.getObjectByName('dije'))
 assert.ok(a.gato.getObjectByName('lazo'))
 while(pedir('pollo').ok)saldo-=2600
 assert.equal(juego.leer().saldo,saldo)
})
