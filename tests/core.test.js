import test from 'node:test'
import assert from 'node:assert/strict'
import {solar,clocks} from '../src/time.js'
import {triggerFinger,triggerAngle} from '../src/grip.js'
import {sweep,slide,servicePoint,walk,makePlayer,alturaOjos,avanzarPostura,validGround,connected,rect,touches,overlap,leafRect,fits,dt,walls} from '../src/physics.js'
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
test('La postura cambia de forma continua, se puede invertir y conserva la mirada',()=>{
 const p=makePlayer(),inicio={...p}
 const alturas=[alturaOjos(p)]
 p.agachado=true
 for(let i=0;i<30;i++){avanzarPostura(p);alturas.push(alturaOjos(p))}
 near(alturas[0],1.62)
 near(alturas[15],1.02)
 assert.ok(alturas.slice(1).every((h,i)=>h<=alturas[i]&&h>=1.02))
 near(alturaOjos(p,1),2.02)
 p.agachado=false
 for(let i=0;i<6;i++)avanzarPostura(p)
 const intermedia=alturaOjos(p)
 assert.ok(intermedia>1.02&&intermedia<1.62)
 p.agachado=true
 avanzarPostura(p)
 near(alturaOjos(p),alturas[10])
 p.agachado=false
 for(let i=0;i<30;i++)avanzarPostura(p)
 assert.deepEqual(p,inicio)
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

test('El índice acompaña toda la carrera de la palanca sin estirar las falanges',()=>{
 for(let i=0;i<=100;i++){
  const f=i/100,a=triggerAngle(f),chain=triggerFinger(f)
  for(let k=0;k<3;k++)near(Math.hypot(...chain[k].map((x,j)=>x-chain[k+1][j])),[3.84,2.66,1.93][k])
  const [,y,z]=chain[3]
  near((6.25-y)*Math.cos(a)+(-4.4-z)*Math.sin(a),3.95)
  near((-4.4-z)*Math.cos(a)-(6.25-y)*Math.sin(a),1.70)
 }
})
test('Una repisa se desliza por el muro y la esquina detiene solo el eje bloqueado',()=>{
 const accept=b=>validGround(b,[],null,null,true)
 const b=slide(rect(16,1.32,1,.6),18,-1,accept)
 near(b.x,18);assert.ok(b.z<.43&&b.z>.38)
 const c=slide(b,23,-2,accept)
 assert.ok(c.x>19.74&&c.x<19.82&&accept(c))
 const out=slide(c,18,2,accept)
 near(out.x,18);near(out.z,2)
})
test('El giro revisa el recorrido aunque la orientación final quepa',()=>{
 const obstacle=rect(16,.96,.07,.07)
 const accept=a=>!overlap(rect(16,1.72,2,.5,a),obstacle)
 assert.ok(accept(0)&&accept(Math.PI))
 const stop=sweep(0,Math.PI,1.04,accept)
 assert.ok(stop>.2&&stop<Math.PI*.5&&accept(stop))
 near(sweep(stop,-stop,1.04,accept),0)
})
test('El área de uso acompaña la posición y orientación del lavadero',()=>{
 const b=rect(17,4,1,.7,Math.PI/2),tap=servicePoint(b)
 near(tap.x,17.89);near(tap.z,4)
 assert.ok(validGround(b,[],{x:17,z:4},b))
 assert.ok(!validGround(b,[tap],null,b))
 assert.ok(!validGround(tap,[b],null,b))
 assert.ok(validGround(rect(11.7,6,.4,.4),[b],null,b))
})
test('Paso de un mueble por el vano de servicio abierto y reserva al soltar',()=>{
 const leaf={x:8.4,z:7.95,s:1,w:1.3}
 const slot=rect(8.4,8.63,1.2,.8)
 assert.ok(validGround(slot,[leafRect(leaf,1)],null,null,true))
 assert.ok(!validGround(slot,[leafRect(leaf,0)],null,null,true))
 assert.ok(!validGround(slot,[leafRect(leaf,1)],null))
})
