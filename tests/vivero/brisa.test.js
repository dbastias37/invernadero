import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {brisaVivero,corriente,perfiles,prepararBrisa} from '../../src/vivero/brisa.js'
import {huerto} from '../../src/vivero/escena.js'

test('La calle alimenta la tienda y el servicio controla el paso al invernadero',()=>{
 assert.equal(corriente(1,4.8,0,0),0)
 assert.equal(corriente(1,4.8,0,1),0)
 assert.ok(corriente(1,4.8,1,0)>corriente(5,4.8,1,0))
 assert.ok(corriente(1,4.8,1,0)>corriente(1,.5,1,0))
 assert.equal(corriente(8.6,8.6,1,0),0)
 assert.ok(corriente(9,8.6,1,1)>corriente(9,8.6,0,1))
 assert.ok(corriente(9,8.6,0,1)>corriente(13,8.6,0,1))
 assert.equal(corriente(18,8.6,1,1),0)
})
function prueba(perfil){
 const player={x:1,z:4.8,phase:0,gait:0,yaw:0}
 const ctrl={player,actuators:{calle:{t:0},servicio:{t:0}}}
 const raiz=new Group(),o={node:raiz,parent:{id:'bandeja'}}
 raiz.position.set(1,.92,4.8)
 const b=prepararBrisa(raiz,81),motor=brisaVivero(perfil)
 function avanzar(n,dt=1/60,quieto=false){
  for(let i=0;i<n;i++){motor.paso(dt,ctrl,quieto);motor.aplicar(b,o)}
  return b.aire.w
 }
 return {ctrl,player,o,avanzar,b}
}
for(const perfil of perfiles)test(perfil.nombre+' · paso, traslado directo y anidado, frenado y movimiento reducido',()=>{
 const {ctrl,player,o,avanzar}=prueba(perfil)
 assert.equal(avanzar(5),0)
 player.x+=.042
 assert.ok(avanzar(1)>0)
 assert.equal(avanzar(200),0)
 ctrl.inHand=true
 for(const objeto of [o,o.parent]){
  ctrl.moving=objeto
  player.x=12;player.gait=0
  assert.equal(avanzar(2),0)
  player.gait=1
  assert.ok(avanzar(10,.1)>.1)
  player.gait=0
  assert.equal(avanzar(160),0)
 }
 ctrl.inHand=false
 ctrl.actuators.servicio.t=1
 assert.equal(avanzar(5),0)
 ctrl.actuators.calle.t=.6
 assert.ok(avanzar(10)>0)
 assert.equal(avanzar(1,.016,true),0)
})
test('Conserva los vértices de cultivo, los índices, el sustrato y el estado guardable',()=>{
 const k='maceta',o={node:new Group()},planta={id:7,clave:'O087',semillaVisual:7,edad:6,agua:55,variante:0}
 const mundo=huerto({espacios:new Map([[k,{o,x:0,y:.17,z:0,r:.12}]])})
 mundo.sincronizar({plantas:{[k]:planta}})
 const guardado=JSON.stringify(planta),v=mundo.vistos.get(k)
 const m=v.brisas[0].raiz.children.find(c=>c.isMesh)
 const geo=m.geometry,indices=geo.index,puntos=geo.attributes.position.array.slice()
 assert.equal(geo.attributes.flexibilidad.array.byteLength,puntos.length)
 assert.ok(geo.attributes.flexibilidad.array.some(x=>x>0))
 assert.ok(!v.g.children[0].geometry.attributes.flexibilidad)
 const motor=brisaVivero(),{ctrl}=prueba()
 ctrl.actuators.calle.t=1
 o.node.position.set(1,.8,4.8)
 for(let i=0;i<90;i++){
  motor.paso(1/60,ctrl);motor.aplicar(v.brisas[0],o)
 }
 assert.ok(v.brisas[0].aire.w>0)
 assert.equal(geo.index,indices)
 assert.deepEqual(geo.attributes.position.array,puntos)
 assert.equal(JSON.stringify(planta),guardado)
 mundo.sincronizar({plantas:{}})
})

test('Al cerrar la puerta se disipa la corriente sin cortar el impulso de golpe',()=>{
 for(const perfil of perfiles)for(const fps of [10,30,60,120]){
  const {ctrl,avanzar}=prueba(perfil)
  ctrl.actuators.calle.t=1
  assert.ok(avanzar(fps,1/fps)>0)
  ctrl.actuators.calle.t=0
  assert.ok(avanzar(1,1/fps)>0)
  assert.equal(avanzar(4*fps,1/fps),0)
 }
})

import {pasto} from '../../estudios/brisa/pasto.js'
import {restaurarBrisa} from '../../src/vivero/ramales.js'

function mata(){
 const raiz=new Group()
 pasto(raiz,826);raiz.position.set(1,.81,4.8)
 return prepararBrisa(raiz,826)
}
test('La mata de prueba usa una sola malla y separa espigas, hojas y tiempos de retorno',()=>{
 const b=mata(),{ctrl}=prueba(),motor=brisaVivero()
 assert.equal(b.raiz.children.length,1)
 assert.equal(b.piezas.filter(p=>p.rama).length,15)
 assert.equal(b.piezas.filter(p=>!p.rama).length,48)
 ctrl.actuators.calle.t=1
 for(let i=0;i<90;i++){motor.paso(1/60,ctrl);motor.aplicar(b,{})}
 assert.ok(b.giros.every(Number.isFinite))
 assert.equal(new Set(b.piezas.map(p=>p.x)).size,63)
 const varas=b.piezas.filter(p=>p.rama)
 assert.ok(varas.some(p=>p.vx*varas[0].vx<0))
 const nueva=mata()
 restaurarBrisa(nueva,b)
 for(let i=0;i<63;i++)assert.equal(nueva.piezas[i].vz,b.piezas[i].vz)
 ctrl.actuators.calle.t=0
 for(let i=0;i<420;i++){motor.paso(1/60,ctrl);motor.aplicar(b,{})}
 assert.ok(b.giros.every(n=>n===0))
})
test('El peso retrasa la respuesta inicial. La preferencia de movimiento reducido detiene todas las piezas',()=>{
 const ligero=mata(),pesado=mata(),{ctrl}=prueba(),motor=brisaVivero()
 ctrl.actuators.calle.t=1
 motor.paso(1/60,ctrl)
 motor.aplicar(ligero,{},3,.35)
 motor.aplicar(pesado,{},3,2.5)
 for(const [i,p] of ligero.piezas.entries())assert.ok(Math.abs(p.x)>Math.abs(pesado.piezas[i].x))
 motor.paso(1/60,ctrl,true);motor.aplicar(ligero,{})
 assert.equal(ligero.residuo,0)
 assert.ok(ligero.giros.every(n=>n===0))
})
test('Los dos tramos de la caléndula comparten bisagra. Una hoja puede flexionar sobre su rama',()=>{
 const o={node:new Group()},mundo=huerto({espacios:new Map([['flor',{o,x:0,y:.17,z:0,r:.12}]])})
 mundo.sincronizar({plantas:{flor:{id:1,clave:'O003',edad:6.85,agua:55,semillaVisual:823,variante:0}}})
 const b=mundo.vistos.get('flor').brisas[0],atributos=[]
 b.raiz.traverse(m=>{if(m.geometry?.attributes.flexibilidad)atributos.push(m.geometry.attributes.flexibilidad.array)})
 assert.ok(b.piezas.filter(p=>p.rama).length>2)
 const primera=b.piezas.find(p=>p.clave==='rama/0').indice
 assert.equal(atributos.filter(a=>a.some((x,i)=>i%3===1&&x===primera)).length,2)
 assert.ok(atributos.some(a=>a.some((x,i)=>i%3===0&&x&&a[i+1])))
 mundo.sincronizar({plantas:{}})
})

test('El ficus reparte el follaje entre diez ramas y respeta el límite del programa de vértices',()=>{
 const o={node:new Group()},mundo=huerto({espacios:new Map([['arbol',{o,x:0,y:.2,z:0,r:.16}]])})
 mundo.sincronizar({plantas:{arbol:{id:2,clave:'O077',edad:6.85,agua:55,semillaVisual:828,variante:0}}})
 const b=mundo.vistos.get('arbol').brisas[0]
 assert.equal(b.piezas.filter(p=>p.rama).length,10)
 assert.ok(b.piezas.length<=63)
 assert.ok(b.pivotes.every(Number.isFinite))
 mundo.sincronizar({plantas:{}})
})

test('El helecho de la partida reproduce Puntas libres ×3, peso 165 % y soltura 40 % al pasar a 0,8 m de la puerta',()=>{
 const {ctrl,player}=prueba()
 ctrl.actuators.calle.t=ctrl.actuators.servicio.t=1
 const x=8.4+.8,z=8.6
 const o={node:new Group()}
 o.node.position.set(x,.84,z)
 const mundo=huerto({espacios:new Map([['helecho',{o,x:0,y:.17,z:0,r:.12}]])})
 mundo.sincronizar({plantas:{helecho:{id:1,clave:'O096',edad:6.85,agua:55,semillaVisual:827,variante:0}}})
 const real=mundo.vistos.get('helecho').brisas[0]
 const referencia={...real,aire:real.aire.clone(),forma:real.forma.clone(),
  piezas:real.piezas.map(p=>({...p})),giros:real.giros.slice()}
 const juego=brisaVivero(),visor=brisaVivero(perfiles[2])
 assert.equal(perfiles[2].nombre,'Puntas libres')
 assert.ok(real.piezas.length>1)
 player.z=z+.36
 for(let i=0;i<180;i++){
  player.x=x+1.56*Math.sin(i*1.44/60)
  juego.paso(1/60,ctrl)
  visor.paso(1/60,ctrl)
  juego.aplicar(real,o)
  visor.aplicar(referencia,o,3,1.65,.4)
  assert.deepEqual(real.giros,referencia.giros)
  assert.deepEqual(real.aire,referencia.aire)
 }
 assert.ok(real.giros.some(n=>n!==0))
 assert.ok(new Set(real.piezas.map(p=>p.x)).size>1)
 mundo.sincronizar({plantas:{}})
})
