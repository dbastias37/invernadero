import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {cliente} from '../../src/qx/persona.js'
import {figura} from '../../src/barrio/figura.js'

// Las manos se animan en el esqueleto y los objetos se renderizan aparte.
// Medimos los contactos en el espacio local de cada muñeca durante la marcha.
test('La palma sostiene la base y los dedos envuelven las asas al andar y al girar',()=>{
 for(const id of [26,11,20,16]){
  const f=cliente(id,{medio:true})
  const [planta,bolsa]=f.sides
  const nodo=new Group()
  nodo.add(f.root)
  for(let i=0;i<40;i++){
   nodo.rotation.y=i*.15
   nodo.position.set(.04*i,0,1-.02*i)
   nodo.updateMatrixWorld(true)
   f.pose({time:i/20,cycle:i%20/20,walk:i===39?0:1,own:1,dosBultos:true})
   const base=planta.wrist.worldToLocal(f.apoyo.getWorldPosition(new Vector3()))
   const asa=bolsa.wrist.worldToLocal(f.asa.getWorldPosition(new Vector3()))
   assert.ok(base.distanceTo(new Vector3(.034,.003,.054))<.001)
   assert.ok(asa.distanceTo(new Vector3(-.043,0,.018))<.001)
   assert.ok(bolsa.wrist.getObjectByName('Dedo1_1').rotation.y<-2)
  }
  f.pose({walk:0,own:1})
  assert.ok(Math.abs(bolsa.wrist.getObjectByName('Dedo1_1').rotation.y)<.1)
 }
})
test('La bolsa pivota en el asa y la maceta permanece vertical en la figura del barrio',()=>{
 const f=figura(26),entrega=new Group(),maceta=new Group(),bolsa=new Group()
 entrega.name='Planta y bolsa de trenzado'
 entrega.add(maceta,bolsa)
 f.carga.add(entrega)
 const giros=[]
 for(let i=0;i<60;i++){
  f.animar(1/30,i/30,1.21/30,.1,-1,1)
  f.raiz.updateMatrixWorld(true)
  const arriba=new Vector3().setFromMatrixColumn(maceta.matrixWorld,1).normalize()
  assert.ok(arriba.y>.99999)
  const asa=bolsa.localToWorld(new Vector3(0,0,-.036))
  const base=maceta.getWorldPosition(new Vector3())
  assert.ok(asa.x>0&&base.x<0&&asa.y<base.y)
  assert.ok(asa.distanceTo(base)>.5)
  giros.push(bolsa.rotation.x)
 }
 assert.ok(Math.min(...giros)<-.12&&Math.max(...giros)>.12)
 f.liberar()
})
