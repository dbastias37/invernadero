import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {muestras,tramos,trazar,avance,cobertura} from '../../src/techo/fisura.js'
import {medidas,posicion,vidrio,pendiente,sellar,frente,nuevoTecho} from '../../src/techo/motor.js'

function proyectar(z,a,lado){
 const x=14.4,y=vidrio(z)-.023,alto=640,ancho=960
 const ojo=posicion(medidas(x,z,a),{x,z},lado,1)
 const cam=new PerspectiveCamera(68,ancho/alto,.025,115)
 cam.position.copy(ojo);cam.lookAt(x,y,z);cam.updateMatrixWorld()
 return muestras.map(p=>{
  const q=p.clone().applyAxisAngle(new Vector3(1,0,0),Math.atan(pendiente)*Math.sign(z-4.8))
  q.add(new Vector3(x,y,z)).project(cam)
  return {x:ancho*(1+q.x)/2,y:alto*(1-q.y)/2}
 })
}

test('Pulsar sin arrastrar, pasar por vidrio sano o unir los extremos no completa el sello',()=>{
 const t=nuevoTecho(),q=proyectar(1.74,0,1)
 assert.equal(trazar(t,q,q[0],q[0],12),false)
 assert.equal(trazar(t,q,{x:10,y:80},{x:900,y:80},12),false)
 assert.equal(avance(t),0)
 trazar(t,q,q[0],q.at(-1),12)
 assert.ok(avance(t)>0&&avance(t)<tramos)
 const anterior=cobertura(t)
 assert.equal(trazar(t,q,q.at(-1),q[0],12),false)
 assert.equal(cobertura(t),anterior)
 assert.equal(t.sello,0)
})

test('Se puede continuar desde el otro lado tras guardar y el desgaste devuelve la grieta vacía',()=>{
 for(const z of [1.74,2.98,4.18,5.42,6.6])for(const a of [0,Math.PI/2]){
  let t=nuevoTecho()
  const q=proyectar(z,a,1)
  for(let i=0;i<28;i++)trazar(t,q,q[i],q[i+1],12)
  t=JSON.parse(JSON.stringify(t))
  const mitad=avance(t)
  assert.ok(mitad>=28&&mitad<tramos)
  const r=proyectar(z,a,-1)
  for(let i=tramos;i>28;i--)trazar(t,r,r[i],r[i-1],12)
  assert.equal(avance(t),tramos)
  sellar(t)
  for(let i=0;i<6;i++){frente(t,true);frente(t,false)}
  assert.equal(t.sello,0)
  assert.equal(avance(t),0)
 }
})
