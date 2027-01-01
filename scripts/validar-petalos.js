import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {catalogo} from '../src/vivero/catalogo.js'
import {tejido} from '../src/vivero/tejido.js'
import {prepararBrisa} from '../src/vivero/brisa.js'
import {detalleCultivo} from '../src/vivero/detalle.js'
import {limpiar,v} from '../src/estudio/malla.js'
import {petalos} from '../src/estudio/perfilesPetalos.js'

const desde=Number(process.argv[2]||1),hasta=Math.min(catalogo.length,desde+Number(process.argv[3]||20)-1)
assert.ok(desde>=1&&desde<=hasta)
assert.deepEqual(Object.keys(petalos),catalogo.slice(0,Object.keys(petalos).length).map(e=>e.clave))
const semillero=new Set('F013 F014 F015 F016 F003 F005'.split(' '))
const tardias=new Set('F002 F004 F006 F011 F012 F007 F008 F009 F038 F010 F017 F018 F101 F102'.split(' '))
const sinFlor=new Set('F001 O076 O077 O078 O079 O082 O083 O084 O085 O088 O089 O090 O091 F092 O096 O097'.split(' '))
function validar(e,lod){
 const id=e.clave,modo=semillero.has(id)?'semillero':'ciclo'
 const pose=semillero.has(id)||tardias.has(id)?7.82:id==='F034'?5.32:5.92
 const g=tejido(e,{modo,pose,lod,semillaVisual:742,detalle:!lod,recorrido:lod===1,variante:0},true)
 const hash=createHash('sha256')
 let flor=0
 if(lod){
  const viento=prepararBrisa(g,742,id.startsWith('X'))
  assert.ok(viento.pivotes.every(Number.isFinite))
  const cambiar=detalleCultivo(g)
  cambiar({position:v(0,0,6)})
  cambiar({position:v(0,0,1)})
 }
 g.traverse(o=>{
  if(!o.isMesh)return
  const {position,normal,foliar,color}=o.geometry.attributes
  for(const attr of [position,normal,color])if(attr){
   assert.ok(attr.array.every(Number.isFinite),id)
   hash.update(attr.array)
  }
  assert.ok(o.geometry.index.array.every(i=>i<position.count),id)
  if(!foliar)return
  assert.equal(foliar.count,position.count)
  hash.update(foliar.array)
  for(let i=2;i<foliar.array.length;i+=3)if(foliar.array[i]===255)flor++
 })
 limpiar(g)
 assert.equal(flor>0,!sinFlor.has(id),id+' LOD '+lod+' vértices florales '+flor)
 return hash.digest('hex')
}
for(const e of catalogo.slice(desde-1,hasta)){
 assert.ok(Number.isInteger(petalos[e.clave])&&petalos[e.clave]>=-1&&petalos[e.clave]<=4)
 assert.equal(validar(e,1),validar(e,1),e.clave)
 validar(e,0)
}
console.log(desde,hasta,'OK')
