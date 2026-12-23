import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh} from 'three'
import {handsLayer} from '../../src/grip.js'
import {material} from '../../src/qx/forma.js'
import {mano20} from '../../src/qx/manos.js'
import {brazosJugador} from '../../src/qx/transparencia.js'

test('El porcentaje afecta ambos brazos sin ocultar la carga ni cambiar el material del barrio',t=>{
 t.after(()=>brazosJugador.ajustar(0))
 const {hands,spin}=handsLayer(),objeto=new Mesh()
 spin.add(objeto)
 const piezas=hands.flatMap(h=>[h.brazo,h.codo,h.root.getObjectByName('Guante continuo'),
  h.cuff.getObjectByName('Tela de uniforme'),h.cuff.getObjectByName('Puño')])
 hands[0].root.visible=false
 for(const porcentaje of [25,63,100,0]){
  brazosJugador.ajustar(porcentaje)
  const nueva=mano20().root.getObjectByName('Guante continuo')
  for(const m of [...piezas,nueva]){
   assert.notEqual(m.material,material)
   assert.equal(m.material.opacity,(100-porcentaje)/100)
   assert.equal(m.material.visible,porcentaje!==100)
   assert.equal(m.material.transparent,porcentaje>0&&porcentaje<100)
   const frente=m.children.find(h=>h.material?.colorWrite===false)
   assert.equal(frente.geometry,m.geometry)
   assert.equal(frente.material.visible,m.material.transparent)
   assert.ok(frente.renderOrder<m.renderOrder)
  }
  assert.equal(hands[0].root.visible,false)
  assert.equal(hands[1].root.visible,true)
  assert.equal(objeto.visible,true)
  assert.equal(objeto.material.opacity,1)
  assert.equal(material.opacity,1)
  assert.equal(material.transparent,false)
  assert.equal(material.visible,true)
 }
})
