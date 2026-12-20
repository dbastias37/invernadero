import test from 'node:test'
import assert from 'node:assert/strict'
import {cliente} from '../../src/qx/persona.js'
import {perfil} from '../../src/personas/apariencia.js'
test('El faldón llega hasta los muslos y acompaña la zancada de ambas complexiones',()=>{
 for(const base of [0,1]){
  const c=cliente(base,{oficio:'operador',apariencia:perfil({base}),variante:10})
  const falda=c.root.getObjectByName('Delantal · faldón de trabajo')
  const pos=falda.geometry.attributes.position.array
  c.pose({cycle:0,walk:1})
  const antes=pos.slice()
  c.pose({cycle:.5,walk:1})
  assert.ok(pos.every(Number.isFinite))
  assert.ok(Math.abs(pos[1]+.297)<.036)
  assert.notDeepEqual(pos,antes)
 }
})
