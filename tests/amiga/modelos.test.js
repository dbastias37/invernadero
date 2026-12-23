import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {articulos} from '../../src/amiga/catalogo.js'
import {modelo} from '../../src/amiga/modelos.js'
import {fuente} from '../../src/amiga/accesorios.js'

test('Bigotes comparte los moldes sin traspasar la pose del catálogo a la partida',()=>{
 for(const {id} of articulos){
  const foto=modelo(id),uso=modelo(id)
  foto.scale.setScalar(.01);foto.rotation.x=.5
  assert.equal(uso.scale.x,1)
  assert.equal(Math.abs(uso.rotation.x),0)
  assert.equal(uso.children.length,foto.children.length)
  let triangulos=0
  for(const [i,m] of uso.children.entries()){
   assert.notEqual(m,foto.children[i])
   assert.equal(m.material,foto.children[i].material)
   assert.equal(m.geometry,foto.children[i].geometry)
   const {attributes:a,index}=m.geometry
   for(const k of ['position','normal'])assert.ok(a[k].array.every(Number.isFinite),id+' '+k)
   triangulos+=(index||a.position).count/3
  }
  assert.ok(triangulos>0&&triangulos<20000&&uso.children.length<=4,id)
 }
})

test('Los juguetes conservan el radio de colisión y las camas caben en su base',()=>{
 for(const id of ['mar','tenis']){
  const b=new T.Box3().setFromObject(modelo(id),true)
  for(const n of [...b.min,...b.max])assert.ok(Math.abs(Math.abs(n)-5)<.1,id)
 }
 for(const id of ['nido','junco']){
  const cama=modelo(id),b=new T.Box3().setFromObject(cama,true)
  assert.ok(Math.abs(b.min.y)<.01&&b.min.x>=-34&&b.max.x<=34&&b.min.z>=-31&&b.max.z<=31,id)
  const rayo=new T.Raycaster(new T.Vector3(0,30,0),new T.Vector3(0,-1,0))
  const altura=rayo.intersectObject(cama)[0].point.y
  assert.ok(Math.abs(altura-8.9)<.5,id+' · apoyo '+altura)
 }
})

test('El plato distingue cada alimento, conserva el agua y reutiliza las raciones',()=>{
 const plato=fuente(),tipos=[undefined,'atun','crema','pollo']
 const agua=plato.agua.geometry,comida=plato.comida
 const geometrias=tipos.map(id=>{
  plato.servir(id)
  assert.equal(comida.userData.tipo,id)
  assert.equal(plato.agua.geometry,agua)
  const p=comida.geometry.attributes.position
  for(let i=0;i<p.count;i++)assert.ok(Math.hypot(p.getX(i),p.getZ(i))<.082)
  return comida.geometry
 })
 assert.equal(new Set(geometrias).size,tipos.length)
 plato.servir('atun')
 assert.equal(comida.geometry,geometrias[1])
})
