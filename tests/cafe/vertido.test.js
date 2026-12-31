import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3,MathUtils} from 'three'
import {taza,vaso,lleno,liquido} from '../../src/cafe/liquido.js'
import {vertido,cascada,alturaPico,desfase} from '../../src/cafe/vertido.js'

test('Cinco sorbos continuos sin una costura de luz cuando cambia el contorno',()=>{
 const g=new Group(),llenar=liquido(g,taza,null)
 const geo=g.children[0].geometry
 const n=new Vector3(),p=new Vector3(),suave=MathUtils.smoothstep
 const distintos=new Set()
 for(let quedan=5;quedan>0;quedan--)for(let i=0;i<=60;i++){
  const t=i/60,frac=lleno*(quedan-suave(t,.38,.67))/5
  const a=vaso.inclinacion(frac)*suave(t,0,.38)*(1-suave(t,.68,1))
  n.set(0,Math.cos(a),-Math.sin(a))
  llenar(frac,n,t,.4)
  if(!frac){assert.equal(g.children[0].visible,false);continue}
  const l=geo.drawRange.count,indices=geo.index.array.subarray(0,l)
  distintos.add(l)
  // El corte al llegar al fondo modifica el número de triángulos. Todo
  // vértice activo, incluido el cierre, debe usar la normal del cuadro actual.
  const unicos=new Set(indices)
  for(const j of unicos){
   p.fromBufferAttribute(geo.attributes.normal,j)
   assert.ok(p.distanceToSquared(n)<1e-12)
  }
  // Una sola vuelta completa alrededor del centro, sin duplicar el primer radio.
  let primero,ultimo
  for(let k=0;k<l;k+=3)if(indices[k]===0){
   primero??=indices[k+1]
   assert.equal(indices[k+1],ultimo??primero)
   ultimo=indices[k+2]
  }
  assert.equal(ultimo,primero)
 }
 assert.ok(distintos.size>5)
})

test('El café tarda en llegar al tazón y nunca entra más del que salió de la jarra',()=>{
 let antes=0
 for(let i=0;i<=265;i++){
  const {sale,entra,viaje,alto,x}=vertido(i/100)
  assert.ok(antes<=entra&&entra<=sale&&sale<=1)
  assert.ok(Math.abs(alturaPico-alto-.105*viaje-4.905*viaje**2)<1e-6)
  assert.ok(Math.abs(x)<.02)
  antes=entra
 }
 assert.ok(vertido(.7).sale>0)
 assert.equal(vertido(.7).entra,0)
 assert.equal(vertido(.7).fuerza,0)
 assert.ok(vertido(1.4).fuerza>.8)
 assert.equal(antes,1)
})

test('El chorro se curva, se afina hacia el impacto y termina en gotas separadas',()=>{
 const g=new Group(),chorro=cascada(g),pico=new Vector3(-desfase,alturaPico,0)
 const paso=t=>chorro.actualizar(pico,t,vertido(t).viaje,.63)
 paso(.4)
 assert.ok(g.children.every(m=>!m.visible))
 paso(1.4)
 const m=g.children[0],pos=m.geometry.attributes.position
 assert.ok(m.visible)
 const inicio=new Vector3(),fin=new Vector3(),mitad=new Vector3()
 function seccion(i,v){
  let radio=0
  for(let j=0;j<12;j++){
   const p=new Vector3().fromBufferAttribute(pos,i*12+j)
   v.addScaledVector(p,1/12)
   radio=Math.max(radio,Math.abs(p.z))
  }
  v.add(pico)
  return radio
 }
 const ancho=seccion(5,inicio),estrecho=seccion(pos.count/12-1,fin)
 seccion(20,mitad)
 assert.ok(estrecho<ancho*.65)
 assert.ok(inicio.distanceTo(pico)<.001)
 assert.ok(mitad.x>inicio.x&&mitad.x<fin.x&&mitad.y>(inicio.y+fin.y)/2+.014)
 assert.ok(Math.abs(fin.x)<.015&&Math.abs(fin.y-vertido(1.4).alto)<.007)
 paso(1.98)
 assert.ok(!m.visible&&g.children.slice(1).some(gota=>gota.visible))
 paso(2.16)
 assert.ok(g.children.every(m=>!m.visible))
})
