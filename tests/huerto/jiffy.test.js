import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {jiffy} from '../../src/huerto/jiffy.js'

test('Jiffy · la hidratación conserva la malla y el diámetro de 42 mm',()=>{
 const {disco,hidratar}=jiffy(new Group())
 const geo=disco.geometry
 const seco=disco.material.color.r
 for(const u of [.4,1]){
  hidratar(.008+.035*u,u)
  assert.equal(disco.geometry,geo)
  assert.equal(disco.scale.x,.021)
  assert.equal(disco.scale.z,.021)
  assert.equal(disco.scale.y,.008+.035*u)
  assert.ok(disco.material.color.r<seco)
 }
 assert.ok(geo.attributes.position.array.every(Number.isFinite))
})
