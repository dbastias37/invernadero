import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {anillas,precision,rodear} from '../../src/agarres.js'
import {montaje} from '../../src/estudio/manos/acciones.js'
import {clips} from '../../src/estudio/manos/motor.js'

test('Pulgares enfrentados sobre la pared cercana y dedos hacia abajo',()=>{
 for(const size of [.88,1,1.12]){
  const {p}=rodear({type:'greda',w:.182,bodyH:.18},size,true)
  const [pulgar]=p.digits.slice(4)
  assert.ok(pulgar[3][0]<-1.7&&pulgar[3][2]>6)
  for(const d of p.digits.slice(0,4))assert.ok(d[3][1]<d[0][1]&&d[3][2]<0)
  for(const d of precision(0).digits.slice(1,4))assert.ok(d[3][1]<d[0][1]-4)
 }
})

test('Los dedos atraviesan los ojos de la tijera incluso en el cierre',()=>{
 for(const size of [.88,1,1.12])for(const a of [0,.05,.1,.16,.209]){
  for(const [i,d] of anillas(a,size).digits.entries()){
   const s=i===4?1:-1
   const p=new Vector3(...d[1]),q=new Vector3(...d[2])
   const z=.24*s/size
   const v=p.lerp(q,(p.z-z)/(p.z-q.z)).multiplyScalar(size).applyAxisAngle(new Vector3(0,0,1),-s*a)
   const r=Math.hypot((v.x-(s>0?9.4:9))/(s>0?2.436:5.502),(v.y-2.4*s)/2.1)
   assert.ok(r<.75)
  }
 }
})

test('La hoja sigue la junta del primer al último punto y se retrae',async()=>{
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
 const m=await montaje(clips.find(c=>c.id==='cinta'))
 const {filo}=m.datos
 let z=Infinity
 for(let t=935;t<=1320;t+=5){
  const [,mano]=m.pose(t)
  const v=filo.localToWorld(new Vector3(0,0,-.019))
  assert.ok(Math.abs(v.x)<1e-6&&Math.abs(v.y-.183)<1e-6&&v.z<z)
  assert.ok(mano.p.digits[4][3][2]<-5)
  z=v.z
 }
 assert.ok(Math.abs(z+.2)<1e-6)
 m.pose(1740)
 assert.ok(filo.position.z-.019>-.079)
 m.destruir();delete globalThis.document
})
