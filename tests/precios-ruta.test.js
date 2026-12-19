import test from 'node:test'
import assert from 'node:assert/strict'
import {testFurniture,doors} from '../src/level.js'
import {walls,leafRect,footprint,touches} from '../src/physics.js'
import {trazar} from '../src/precios/ruta.js'

const calle={x:-1.5,z:4.8,exacto:true}
const caja={x:6.67,z:5.27,frente:-Math.PI/2,caja:true}
const mueble=(x,z,w,d,y=0)=>({node:{position:{x,z},rotation:{y}},w,d})
const local=()=>new Map(testFurniture.map(({id,x,z,anchoX:w,fondoZ:d})=>[id,mueble(x+w/2,z+d/2,w,d)]))

function recorrer(objects,desde,objetivo){
 const ruta=trazar(objects,desde,objetivo)
 assert.ok(ruta,'se encontró un camino')
 const puerta=doors[0]
 const obstaculos=[...walls,...puerta.bisagrasZ.map((z,i)=>leafRect({x:0,z,s:i?-1:1,w:.9},1)),
  ...[...objects.values()].filter(o=>!o.retirado&&!o.parent).map(footprint)]
 if(desde.x<0||objetivo.x<0)assert.ok(ruta.some(p=>p.x===0&&p.z===4.8))
 let a=desde
 for(const b of ruta){
  const dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(Math.hypot(dx,dz)/.01)
  assert.ok(n>0,'sin pasos de longitud cero')
  for(let k=1;k<=n;k++){
   const x=a.x+dx*k/n,z=a.z+dz*k/n
   assert.ok(!obstaculos.some(o=>touches(o,x,z)),'recorrido libre en '+[x,z])
  }
  a=b
 }
 if(objetivo.exacto)assert.deepEqual(a,{x:objetivo.x,z:objetivo.z})
 else{
  const dx=a.x-objetivo.x,dz=a.z-objetivo.z,d=Math.hypot(dx,dz)
  assert.ok(d>=.7&&d<=1.2)
  assert.ok((dx*Math.sin(objetivo.frente)+dz*Math.cos(objetivo.frente))/d>.7)
 }
 return a
}

test('Entrar, leer el precio de frente, ir a caja y salir con la planta',()=>{
 const objects=local()
 for(const maceta of [
  {x:3.2,z:2.85,frente:0},
  {x:3.8,z:.61,frente:0},
  {x:.81,z:2.58,frente:Math.PI/2},
  {x:.81,z:7.41,frente:Math.PI/2}
 ]){
  const anteMaceta=recorrer(objects,calle,maceta)
  const anteCaja=recorrer(objects,anteMaceta,caja)
  recorrer(objects,anteCaja,calle)
 }
})

test('Un mueble girado cambia el recorrido, una venta no deja obstáculos invisibles',()=>{
 const objects=local()
 const libre=trazar(objects,calle,caja)
 const obstaculo=mueble(3.7,5.1,1.6,.64,Math.PI/3)
 objects.set('otro',obstaculo)
 assert.notDeepEqual(trazar(objects,calle,caja),libre)
 recorrer(objects,calle,caja)
 obstaculo.retirado=true
 assert.deepEqual(trazar(objects,calle,caja),libre)
})

test('Un cliente no atraviesa barreras ni lee la etiqueta por detrás o desde otro recinto',()=>{
 const objects=local()
 assert.equal(trazar(objects,calle,{x:3.8,z:.61,frente:Math.PI}),null)
 assert.equal(trazar(objects,calle,{x:8.97,z:8.62,frente:-Math.PI/2}),null)
 objects.set('bloqueo',mueble(1.7,4.8,.4,9.3))
 assert.equal(trazar(objects,calle,caja),null)
 assert.equal(trazar(objects,{x:5.88,z:5.28},calle),null)
})
