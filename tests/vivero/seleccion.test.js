import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {huerto} from '../../src/vivero/escena.js'

test('Tres tagetes de cerca conservan caras y distancias durante el crecimiento',()=>{
 const node=new T.Group(),espacios=new Map(),plantas={}
 for(let i=0;i<3;i++){
  const id='m'+i
  espacios.set(id,{o:{node},r:.105,x:0,z:-i*.31,y:0})
  plantas[id]={id,clave:'O001',edad:6,agua:60,variante:0,semillaVisual:7481+i}
 }
 const h=huerto({espacios})
 h.sincronizar({plantas})
 for(const p of Object.values(plantas))p.edad+=.05
 h.sincronizar({plantas})
 h.paso(.36)
 node.rotation.y=.04
 node.updateMatrixWorld(true)
 const r=new T.Raycaster(),mallas=[]
 node.traverse(m=>{if(m.isMesh)mallas.push(m)})
 let leidos=0,total=0,impactos=0
 for(const m of mallas){
  const leer=m.getVertexPosition
  m.getVertexPosition=function(...args){leidos++;return leer.apply(this,args)}
 }
 for(let i=0;i<5;i++){
  r.set(new T.Vector3(.025*Math.sin(i),.14+.06*Math.cos(i),.42),new T.Vector3(0,0,-1))
  r.far=i===4?.5:3.48
  for(const m of mallas){
   const real=[],ref=[]
   leidos=0;m.raycast(r,real)
   total+=leidos
   assert.deepEqual(m.geometry.drawRange,{start:0,count:m.geometry.userData.indicesCerca??Infinity})
   T.Mesh.prototype.raycast.call(m,r,ref)
   const datos=h=>[h.faceIndex,h.distance]
   assert.deepEqual(real.map(datos),ref.map(datos))
   impactos+=real.length
  }
 }
 assert.ok(impactos>0)
 assert.ok(total<mallas.reduce((n,m)=>n+m.geometry.index.count,0))
})
