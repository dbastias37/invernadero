import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {animadora} from '../../src/amiga/animar.js'
import {vereda} from '../../src/amiga/llegada.js'
import {inicio,fin,toques} from '../../src/amiga/puerta.js'

test('Amiga se alza sin patinar, toca el vidrio dos veces y baja sin atravesar la puerta',()=>{
 const rig=animadora(),v=new Vector3(),{position,skinIndex}=rig.m.geometry.attributes
 const fijas=[],golpes=[]
 let contacto=false,penetracion=0
 for(let i=0;i<=165;i++){
  const t=7.3+i/30,{accion,puerta,vel,x,yaw,alto}=vereda(t)
  const pose=rig.paso(1/30,accion,{puerta,vel,yaw,alto,emocion:'curiosa'})
  if(t<inicio||t>fin)continue
  // La cadera avanza, pero cada pie permanece fijo en el mundo hasta levantarse.
  assert.ok(pose.apoyos[2]||pose.apoyos[3])
  for(let j=2;j<=3;j++){
   const z=x*100+pose.pies[j].z
   if(!pose.apoyos[j])fijas[j]=undefined
   else{
    fijas[j]??=z
    assert.ok(Math.abs(fijas[j]-z)<.15)
   }
  }
  rig.m.updateMatrixWorld(true)
  let apoyo=-Infinity,toque=-Infinity,punta=0,orejas=0
  for(let j=0;j<position.count;j++){
   rig.m.getVertexPosition(j,v)
   const z=x*100+v.z,y=v.y+.2,id=skinIndex.getX(j)
   // Hoja cerrada en X=0, panel inferior de 8,3 cm de espesor.
   penetracion=Math.max(penetracion,-y,z,Math.min(32-y,z+4.15))
   if(id===10)apoyo=Math.max(apoyo,z)
   if(id===14){toque=Math.max(toque,z);punta=Math.max(punta,y)}
   if(id===5||id===6)orejas=Math.max(orejas,y)
  }
  if(t>=toques[0]&&t<=toques[1]){
   assert.ok(apoyo>-.05)
   assert.deepEqual(pose.apoyos,[false,false,true,true])
   assert.ok(pose.pecho.y-pose.pelvis.y>21)
   assert.ok(pose.cola.x<-16)
  }
  if(toque>-.05&&!contacto){
   golpes.push(t)
   assert.ok(punta>orejas+3)
  }
  contacto=toque>-.05
 }
 assert.ok(penetracion<.05,'Intersección de '+penetracion+' cm')
 assert.equal(golpes.length,2)
 golpes.forEach((t,i)=>assert.ok(Math.abs(t-toques[i])<.04))
 assert.equal(vereda(fin+.05).accion,'sentada')
 assert.equal(vereda(fin+.05).puerta,undefined)
})
