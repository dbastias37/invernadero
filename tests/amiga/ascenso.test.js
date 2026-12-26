import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {ascenso} from '../../src/amiga/ascenso.js'
import {animadora,pies} from '../../src/amiga/animar.js'

const origen={x:0,y:0,z:-.84},destino={x:0,y:1.04,z:.34}
const contexto=q=>({ascenso:q.ascenso,vel:0,salto:{aire:0,golpe:0,carga:0}})
const cerca=(a,b,tol=.00001)=>assert.ok(Math.abs(a-b)<tol,a+' / '+b)
test('El peso pasa a las dos patas traseras y la rodilla se abre antes del corvejón',()=>{
 const d=ascenso(origen,destino,.34),rig=animadora()
 const pose=t=>{
  const q=d.paso(t)
  const {apoyos}=rig.paso(1/240,q.id,{...contexto(q),inmediato:true})
  const [a,b,c,e]=pies[2].map((p,i)=>p.clone().applyMatrix4(rig.huesos[15+i].matrix))
  const ang=(a,b,c)=>a.clone().sub(b).angleTo(c.clone().sub(b))*180/Math.PI
  return {apoyos,rodilla:ang(a,b,c),corvejon:ang(b,c,e),altura:a.y,tarso:c.y}
 }
 const flexion=pose(d.impulso),alza=pose(d.impulso+.075),final=pose(d.despegue)
 cerca(d.despegue-d.impulso,.15)
 assert.deepEqual(flexion.apoyos,[true,true,true,true])
 assert.deepEqual(alza.apoyos,[false,false,true,true])
 assert.ok(alza.altura>flexion.altura+2&&alza.rodilla>flexion.rodilla+15)
 assert.ok(Math.abs(alza.corvejon-flexion.corvejon)<6)
 assert.ok(final.tarso>alza.tarso+3&&final.corvejon>150&&final.rodilla>140)
 assert.deepEqual(pose(d.despegue+.005).apoyos,[false,false,false,false])
})
test('El centro del tronco sigue una parábola en vuelo, también al girar el mesón',()=>{
 const fin={x:1.18,y:1.04,z:0},d=ascenso({x:0,y:0,z:0},fin,.34)
 const punto=t=>{
  const {pos,ascenso:q}=d.paso(t)
  cerca(pos.z,0)
  return pos.y+(q.cy+q.py)/200
 }
 const dt=.01
 for(let t=d.despegue+dt;t<d.contacto-dt;t+=dt){
  cerca((punto(t-dt)-2*punto(t)+punto(t+dt))/(dt*dt),-9.81)
 }
 cerca(d.paso(d.duracion).pos.x,fin.x)
 assert.equal(ascenso(origen,destino,.115),null)
})
for(const h of [.67,.79,.85,1.04])test('La subida a '+h+' m libra el canto y no arrastra los apoyos',()=>{
 const margen=h===1.04?.34:.203
 const a={x:0,y:0,z:margen-1.18},b={x:0,y:h,z:margen}
 const d=ascenso(a,b,margen),rig=animadora(),v=new T.Vector3()
 const apoyos=t=>d.paso(t).ascenso.apoyos
 assert.deepEqual(apoyos(d.cima),[false,false,false,false])
 assert.deepEqual(apoyos(d.contacto+.028),[true,true,false,false])
 assert.deepEqual(apoyos(d.traseras+.002),[true,true,true,true])
 let maxima=0,prev=0
 for(let i=0;i<=Math.ceil(d.duracion*60);i++){
  const t=i/60,q=d.paso(t),{pos,id}=q
  assert.ok(pos.y>=prev&&pos.y-prev<.085)
  prev=pos.y
  const pose=rig.paso(1/60,id,contexto(q))
  if(t>.36&&t<d.despegue-.045){
   for(let j=2;j<4;j++)cerca(pose.pies[j].z+(pos.z-a.z)*100,-6.03)
  }
  if(t>d.contacto+.015)for(let j=0;j<2;j++)cerca(pose.pies[j].z+(pos.z-b.z)*100,13.1)
  rig.m.updateMatrixWorld(true)
  // La masa de la cola y la punta de los dedos también han de librar el canto.
  for(let j=0;j<rig.m.geometry.attributes.position.count;j++){
   rig.m.getVertexPosition(j,v)
   const y=pos.y+v.y*.01,z=pos.z+v.z*.01
   maxima=Math.max(maxima,-y,Math.min(h-y,z))
  }
 }
 assert.ok(maxima<=.001,'intersección de '+maxima+' m')
 cerca(prev,h)
})
