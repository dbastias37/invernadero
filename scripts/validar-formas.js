import {catalogo} from '../src/vivero/catalogo.js'
import {tejido} from '../src/vivero/tejido.js'
import {limbos} from '../src/estudio/cuticula.js'
import {formas} from '../src/estudio/formasHojas.js'
import {limpiar} from '../src/estudio/malla.js'
import {prepararBrisa} from '../src/vivero/brisa.js'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
// node scripts/validar-formas.js 1 [directorio del checkout anterior]
const antes=process.argv[3]?(await import(pathToFileURL(resolve(process.argv[3],'src/vivero/tejido.js')))).tejido:null
const primero=Number(process.argv[2]??1),ultimo=Math.min(primero+19,catalogo.length)
assert.ok(Number.isInteger(primero)&&primero>=1&&primero<=ultimo)
assert.deepEqual(Object.keys(formas).slice(0,ultimo),catalogo.slice(0,ultimo).map(e=>e.clave))
function construir(e,pose=7,lod=1,semillaVisual=742,crear=tejido){
 const g=crear(e,{pose,lod,recorrido:lod===1,detalle:lod===0,semillaVisual,variante:0},true)
 const hash=createHash('sha256')
 g.traverse(m=>{
  if(!m.geometry?.attributes.foliar)return
  const geo=m.geometry,{position,normal,foliar}=geo.attributes
  assert.equal(position.count,foliar.count)
  assert.ok(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite),e.clave)
  assert.ok(geo.index.array.every(i=>i<position.count))
  hash.update(position.array)
  for(const z of limbos.get(geo)||[])assert.ok(z.b+(z.n+1)*z.c<=position.count,e.clave)
 })
 if(lod===1&&crear===tejido)assert.ok(prepararBrisa(g,semillaVisual).pivotes.every(Number.isFinite))
 limpiar(g)
 return hash.digest('hex')
}
for(let i=primero-1;i<ultimo;i++){
 const e=catalogo[i],a=construir(e)
 if(antes)assert.notEqual(a,construir(e,7,1,742,antes),e.clave+' no cambia')
 assert.equal(a,construir(e),e.clave+' no se reproduce')
 construir(e,3.8,1,91)
 construir(e,7,0,82)
}
console.log(primero,ultimo,'OK')
