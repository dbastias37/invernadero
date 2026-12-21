import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import * as T from 'three'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {acciones} from '../../src/amiga/animar.js'
const buf=await readFile('dist/Amiga_2.0.glb')
const {scene,animations}=await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'')
const m=scene.getObjectByName('Piel')
assert.equal(m.skeleton.bones.length,35)
assert.equal(m.geometry.index.count/3,35200)
assert.deepEqual(animations.map(c=>c.name),Object.keys(acciones))
const mixer=new T.AnimationMixer(scene)
const pos=new T.Vector3(),b=new T.Box3()
for(const c of animations){
 const a=mixer.clipAction(c).play()
 assert.ok(c.tracks.some(t=>t.name==='Lengua.morphTargetInfluences'))
 for(const track of c.tracks){
  assert.ok(track.values.every(Number.isFinite),c.name+' '+track.name)
  if(!['subir','cruzar','bajar'].includes(c.name)){
   const k=track.getValueSize()
   const delta=Array.from(track.values.slice(0,k),(x,i)=>x*track.values[track.values.length-k+i]).reduce((x,y)=>x+y)
   if(track.name.endsWith('quaternion'))assert.ok(Math.abs(Math.abs(delta)-1)<1e-5,c.name)
   else assert.deepEqual(track.values.slice(0,k),track.values.slice(-k),track.name)
  }
 }
 assert.ok(c.tracks.some(t=>t.times.length===1+Math.round(c.duration*60)))
 for(const t of [0,.25,.51,.73,.993]){
  mixer.setTime(t*c.duration);scene.updateMatrixWorld(true)
  b.makeEmpty()
  for(let j=0;j<m.geometry.attributes.position.count;j+=6){
   m.getVertexPosition(j,pos);pos.applyMatrix4(m.matrixWorld)
   b.expandByPoint(pos)
  }
  const size=b.getSize(pos).toArray()
  assert.ok(size.every(v=>Number.isFinite(v)&&v<1.26&&v>.065),c.name+' '+size)
  if(c.name==='sentada'&&!t)console.log(c.name,b.min,b.max)
 }
 a.stop()
}
console.log('Clips verificados',animations.length)
