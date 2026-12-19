import test from 'node:test'
import assert from 'node:assert/strict'
import {retrato,vecino} from '../../src/barrio/retratos.js'

const personas = Array.from({length:96},(_,id)=>vecino(id))
test('Cada vecino se reconoce por su nombre y su aspecto',()=>{
  assert.equal(new Set(personas.map(v=>v.nombre)).size,96)
  assert.equal(new Set(personas.map(({id,nombre,...rasgos})=>JSON.stringify(rasgos))).size,96)
  const imagenes=new Set()
  for (const v of personas) {
    const svg=retrato(v.id)
    assert.ok(svg.includes(v.piel))
    assert.ok(svg.includes(v.pelo))
    assert.ok(svg.includes(v.tela))
    imagenes.add(svg.replace(v.nombre,''))
    assert.deepEqual(vecino(v.id),v)
  }
  assert.equal(imagenes.size,96)
})

test('La respuesta afecta al gesto y no al vecino. Se pueden mostrar copias sin identificadores compartidos',()=>{
  for(const {id,nombre} of personas){
    const habitual=retrato(id)
    const retratos=['feliz','neutral','duda'].map(gesto=>retrato(id,gesto))
    assert.equal(new Set(retratos).size,3)
    assert.equal(retratos[1],habitual)
    assert.equal(retrato(id),habitual)
    for (const svg of retratos) {
      assert.ok(svg.includes(`aria-label="${nombre}"`))
      assert.doesNotMatch(svg,/\sid=|\shref=|NaN|undefined|Infinity|<script/)
    }
  }
  for (const id of [-1,96,1.8,NaN,'0'])assert.throws(()=>retrato(id),RangeError)
})
