import test from 'node:test'
import assert from 'node:assert/strict'
import {solar,clocks} from '../src/time.js'
import {walk,makePlayer,validGround,connected,rect,touches,overlap,leafRect,fits,dt,walls} from '../src/physics.js'
import {end,house,doors,testFurniture} from '../src/level.js'
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' ≠ '+b)
test('Medidas y único paso por mampara',()=>{
 near(end,20.4);near(house.cumbreraY,4.8);near(doors[1].zInicio,7.95)
 assert.ok(!walls.some(b=>touches(b,8.4,8.57)));assert.ok(walls.some(b=>touches(b,8.4,5)))
 assert.equal(testFurniture.filter(o=>o.id.startsWith('repisa-frontal')).length,4)
})
test('Bisagras, ambos batientes y colisión al centro',()=>{
 for(const [i,z] of [3.9,5.7].entries()){
  let a={x:0,z,s:i?-1:1,w:.9}
  assert.ok(touches(leafRect(a,0),0,4.8))
  assert.ok(!touches(leafRect(a,1),.4,4.8))
  near(leafRect(a,1).x,.45)
 }
})
test('Barrido de 60 s, día de 48 min y marcha de 10 s',()=>{
 let a=clocks(),b=clocks(),p=makePlayer(),q=makePlayer()
 a.key('KeyT');a.key('KeyY')
 for(let i=0;i<3600;i++){
  a.step(dt);b.step(dt)
  if(i<600){walk(p,1,0,[]);walk(q,1,0,[])}
 }
 near(p.x,q.x);near(p.x+3.12,24.6);near(a.natural,8.5);near(a.hour,8)
 a.key('KeyT');near(a.hour,b.hour);a.step(2880);near(a.hour,8.5)
 a.key('KeyT');a.key('Digit5');a.key('ArrowLeft');near(a.hour,21.75)
 for(let i=0;i<10;i++)a.key('ArrowRight');near(a.hour,.25)
})
test('Sol de Chile y largo de la sombra de un metro',()=>{
 let [x,y,z]=solar(13.5);near(x,0);near(-z/y,1/Math.sqrt(3))
 assert.ok(solar(8)[0]>0&&solar(18)[0]<0);near(solar(23)[1],0)
})
test('Huella girada, vecinos y altura de balda',()=>{
 let s={w:1.8,d:.5,clear:.42},o={w:.17,d:.17,pot:'greda',type:'greda'},b=rect(0,0,.17,.17)
 assert.ok(fits(o,s,b,[],.18));assert.ok(!fits(o,s,b,[],.43))
 assert.ok(!fits(o,s,b,[rect(.14,0,.17,.17)],.18))
 assert.ok(!fits(o,s,rect(0,.16,.17,.17,Math.PI/4),[],.18))
 assert.ok(!overlap(b,rect(.4,0,.17,.17,1.6)))
 assert.ok(fits(o,{...s,mode:'trenza'},b,[],.18))
 assert.ok(!fits(o,{...s,mode:'trenza'},b,[b],.18))
})
test('Servicio, vidrio, pileta, pasillo y acceso al exterior',()=>{
 let p=makePlayer()
 for(let b of [rect(9,8.6,1,1),rect(19,9,.6,.6),rect(20.3,4,1,1),rect(11.7,6,.4,.4)])
  assert.equal(validGround(b,[],p),false)
 assert.ok(validGround(rect(16,4,1,1),[],p))
 assert.ok(connected([],p));assert.ok(!connected([rect(4,4.8,1,9.4)],p))
})
test('Separación simétrica frente a un vidrio largo en todo el giro',()=>{
 const wall=rect(10.2,0,20.4,.165)
 for(let i=0;i<=36;i++){
  const shelf=rect(11.8,1.31,2,.6,i*Math.PI/72)
  assert.ok(validGround(shelf,[rect(10.48,1.21,.423,.401)],{x:11.8,z:2.93}));assert.ok(!overlap(shelf,wall));assert.ok(!overlap(wall,shelf))
 }
})
