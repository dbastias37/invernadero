import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {regadera} from '../../src/agua/regadera.js'
import {agarre,baseTubo,ejeTubo,largoTubo} from '../../src/agua/cotas-regadera.js'
import {roseta,salidas} from '../../src/agua/chorros.js'
import {handsLayer} from '../../src/grip.js'
import {porSku} from '../../src/estudio/manifiesto.js'

const v=(...p)=>new Vector3(...p)
const cerca=(a,b)=>assert.ok(a.distanceTo(b)<1e-6,a.toArray()+' ≠ '+b.toArray())
function modelo(){
 const g=new Group()
 regadera(g);g.updateMatrixWorld(true)
 return g
}

test('La espiga, la campana y el plato usan el mismo eje y caben en la repisa',()=>{
 const g=modelo(),plato=g.getObjectByName('Plato perforado')
 const caja=new Box3().setFromObject(g,true)
 assert.ok(caja.min.y===0&&caja.max.y<=.355)
 for(const p of [caja.min,caja.max])assert.ok(Math.abs(p.x)<.589/2&&Math.abs(p.z)<.235/2)
 for(const nombre of ['Caño cónico','Casquillo y campana','Plato perforado']){
  const m=g.getObjectByName(nombre)
  cerca(m.localToWorld(v()),v(...salidas.regadera))
  cerca(v(0,1,0).transformDirection(m.matrixWorld),v(...ejeTubo))
 }
 cerca(plato.localToWorld(v(0,-largoTubo,0)),v(...baseTubo))
 const extremos=nombre=>{
  const m=g.getObjectByName(nombre)
  m.geometry.computeBoundingBox()
  return m.geometry.boundingBox
 }
 const punta=extremos('Caño cónico'),manguito=extremos('Casquillo y campana')
 assert.ok(Math.abs(punta.max.y-manguito.min.y-.018)<1e-6)
 for(const y of [-.0609,-.054,-.045]){
  const medir=nombre=>{
   const m=g.getObjectByName(nombre)
   const ray=new Raycaster(m.localToWorld(v(.030,y,0)),v(-1,0,0).transformDirection(m.matrixWorld))
   return .03-ray.intersectObject(m)[0].distance
  }
  const campana=g.getObjectByName('Casquillo y campana')
  const interior=new Raycaster(campana.localToWorld(v(0,y,0)),v(1,0,0).transformDirection(campana.matrixWorld))
  const holgura=interior.intersectObject(campana)[0].distance-medir('Caño cónico')
  assert.ok(holgura>0&&holgura<.0006,'Holgura radial '+holgura)
 }
})

test('Los 39 hilos salen por perforaciones pasantes rodeadas de acero',()=>{
 const g=modelo(),m=g.getObjectByName('Plato perforado')
 const normal=v(0,-1,0).transformDirection(m.matrixWorld)
 const tocar=(x,z)=>new Raycaster(m.localToWorld(v(x,.005,z)),normal,0,.008).intersectObject(g,true)[0]
 assert.equal(roseta.length,39)
 for(const [x,z] of roseta){
  assert.equal(tocar(x,z),undefined)
  for(const a of [0,1.57,3.14,4.71]){
   const hit=tocar(x+.00255*Math.cos(a),z+.00255*Math.sin(a))
   assert.ok(hit?.object===m&&Math.abs(hit.distance-.005)<1e-6)
  }
 }
})

test('El centro del puño se mantiene en la empuñadura al mirar o inclinar la muñeca',()=>{
 const node=modelo(),capa=handsLayer(),h=capa.hands[1]
 const o={type:'regadera',node,w:.589,d:.235,h:.355}
 capa.spin.add(node);node.position.y=-o.h/2
 const mango=node.getObjectByName('Empuñadura')
 cerca(mango.position,v(...agarre))
 assert.deepEqual(porSku.get('regadera.4000ml').anclajes.derecha,agarre)
 for(const pitch of [0,-.5,-1.35]){
  capa.update(o,16/9,false,0,0,0,0,0,false,0,pitch)
  capa.grip.rotation.set(-.08,.17,.92);capa.mangas()
  cerca(h.root.getWorldPosition(v()),mango.getWorldPosition(v()))
  const dedo=v(1,0,0).transformDirection(h.root.matrixWorld)
  assert.ok(Math.abs(dedo.dot(v(0,1,0).transformDirection(mango.matrixWorld)))>.99999)
 }
})
