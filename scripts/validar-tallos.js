import assert from 'node:assert/strict'
import {catalogo} from '../src/vivero/catalogo.js'
import {tejido} from '../src/vivero/tejido.js'
import {prepararBrisa} from '../src/vivero/brisa.js'
import {detalleCultivo} from '../src/vivero/detalle.js'
import {limpiar,v} from '../src/estudio/malla.js'
import {tallos} from '../src/estudio/perfilesTallos.js'
import {createHash} from 'node:crypto'

const desde=Number(process.argv[2]||1),hasta=Math.min(catalogo.length,desde+Number(process.argv[3]||20)-1)
assert.ok(desde>=1&&desde<=hasta)
assert.deepEqual(Object.keys(tallos),catalogo.slice(0,Object.keys(tallos).length).map(e=>e.clave))
function validar(e,pose,lod,semillaVisual){
 const g=tejido(e,{pose,lod,semillaVisual,detalle:!lod,recorrido:lod===1,variante:0},true)
 const hash=createHash('sha256')
 let ejes=0
 if(lod){
  const viento=prepararBrisa(g,semillaVisual,e.clave.startsWith('X'))
  assert.ok(viento.pivotes.every(Number.isFinite))
  const cambiar=detalleCultivo(g)
  cambiar({position:v(0,0,6)})
  cambiar({position:v(0,0,1)})
 }
 g.traverse(o=>{
  if(!o.isMesh)return
  const {position,normal,foliar}=o.geometry.attributes
  assert.ok(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite),e.clave)
  assert.ok(o.geometry.index.array.every(i=>i<position.count),e.clave)
  if(!foliar)return
  hash.update(position.array)
  hash.update(foliar.array)
  const a=foliar.array
  for(let i=0;i<a.length;i+=3)if(a[i+2]===1){
   assert.equal(tallos[e.clave],7)
   ejes++
  }else if(!a[i+2]&&a[i]){
   assert.ok(a[i]<=240,e.clave)
   ejes++
  }
 })
 limpiar(g)
 return {ejes,hash:hash.digest('hex')}
}
for(const e of catalogo.slice(desde-1,hasta)){
 assert.ok(Number.isInteger(tallos[e.clave]))
 const a=validar(e,7,1,742)
 assert.deepEqual(a,validar(e,7,1,742),e.clave)
 const b=validar(e,7,0,742)
 validar(e,3.7,1,324)
 assert.ok(a.ejes&&b.ejes,e.clave+' sin tallo visible')
}
console.log(desde,hasta,'OK')
