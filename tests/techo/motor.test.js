import {test} from 'node:test'
import assert from 'node:assert/strict'
import {rect} from '../../src/physics.js'
import {frente,sellar,recoger,escurrir,nuevoTecho,medidas,cara,extremo,validar,vidrio,posicion,buscarPunto} from '../../src/techo/motor.js'
test('Se conserva el agua, incluso al rebasar el borde',()=>{
 for(const v of [0,9900,10000])for(const atrapada of [true,false]){
  const r=recoger(165,v,atrapada)
  assert.equal(r.suelo+r.captado,165)
  assert.ok(v+r.captado<=10000)
  if(!atrapada)assert.equal(r.captado,0)
 }
 assert.deepEqual(recoger(165,9900,true),{captado:100,suelo:65})
 const t=nuevoTecho()
 for(let j=0;j<40;j++)escurrir(t,125,1)
 assert.ok(t.humedad>15&&t.charco>500)
 for(let j=0;j<200;j++)escurrir(t,0,1)
 assert.equal(t.charco,0);assert.equal(t.humedad,0)
})
test('El sello resiste el resto del frente y seis lluvias completas incluso al guardar',()=>{
 let t=nuevoTecho()
 t.punto=buscarPunto('prueba',[])
 assert.ok(frente(t,true))
 sellar(t)
 assert.equal(frente(t,true),false)
 frente(t,false)
 for(let i=6;i;i--){
  assert.equal(t.sello,i)
  assert.equal(frente(t,true),false)
  t=JSON.parse(JSON.stringify(t))
  assert.equal(frente(t,true),false)
  frente(t,false)
 }
 assert.equal(t.sello,0)
 assert.ok(frente(t,true))
})
test('Cada cara alcanza el techo inclinado, sin pasar por el vidrio en el trayecto',()=>{
 for(const z of [1.74,2.98,4.18,5.42,6.6])for(const a of [0,Math.PI/2]){
  const l=medidas(14.4,z,a)
  assert.equal(validar(l,[],null), '')
  assert.ok(validar(l,[rect(l.x,l.z,.4,.4)],null))
  assert.ok(validar(l,[],null,{x:l.x,z:l.z}))
  const bajo=medidas(14.4,z,a,-1)
  assert.ok(bajo.n<l.ideal&&bajo.base>l.base)
  for(const lado of [-1,1]){
   const p={...extremo(l,lado),yaw:a+(lado<0?Math.PI:0)}
   assert.equal(cara(l,p),lado)
   assert.equal(cara(l,{...p,yaw:p.yaw+Math.PI}),0)
   for(let i=0;i<=100;i++){
    const q=posicion(l,p,lado,i/100)
    assert.ok(q.y+.32<=vidrio(q.z))
    if(i===100)assert.ok(Math.hypot(q.x-l.x,q.z-l.z,vidrio(z)-q.y)<.92)
   }
  }
 }
})
