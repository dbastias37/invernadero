import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogo} from '../../src/vivero/catalogo.js'
import {tejido} from '../../src/vivero/tejido.js'
import {perfiles} from '../../src/estudio/perfilesHojas.js'
import {limpiar} from '../../src/estudio/malla.js'

function muestra(e,semillaVisual,lod=1){
 const g=tejido(e,{pose:7,lod,semillaVisual,variante:0,recorrido:true},true)
 const huella=[]
 g.traverse(o=>{
  const a=o.geometry?.attributes
  if(!a?.foliar)return
  assert.equal(a.position.count,a.foliar.count,e.clave)
  assert.ok(a.position.array.every(Number.isFinite))
  assert.ok(a.foliar.array.some(x=>x!==0))
  huella.push(a.foliar.array)
 })
 limpiar(g)
 return huella
}
test('Las superficies se reconstruyen con la semilla de la partida',()=>{
 const ids=Object.keys(perfiles)
 assert.deepEqual(ids,catalogo.slice(0,ids.length).map(e=>e.clave))
 for(const e of catalogo.slice(0,ids.length)){
  const a=muestra(e,742)
  assert.ok(a.length,e.clave)
  assert.deepEqual(muestra(e,JSON.parse(JSON.stringify({semilla:742})).semilla),a,e.clave)
  assert.notDeepEqual(muestra(e,743),a,e.clave)
 }
 assert.deepEqual(muestra(catalogo[0],742,2),[])
 assert.deepEqual(muestra(catalogo[101],742),[])
})
