import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Ray} from 'three'
import {cliente} from '../../src/qx/persona.js'
import {perfil} from '../../src/personas/apariencia.js'
import {crearPano,crearPrenda,lectorVivero,tejidos} from '../../src/personas/textil/index.js'

function ejemplo(base=0,zapatos=1){
 const m=cliente(base,{oficio:'operador',variante:1,apariencia:perfil({base,zapatos})})
 m.pose({walk:0})
 return {m,leer:lectorVivero(m)}
}

test('Cada prenda cosida tiene una sola componente y solo las aberturas del molde',()=>{
 const {m,leer}=ejemplo()
 for(const id of ['sueter','cardigan','polar','poleron','barril']){
  const prenda=crearPrenda(m.root,id,leer())
  assert.equal(prenda.grupo.children.length,1)
  const g=prenda.grupo.children[0].geometry,ids=g.userData.nodos
  const puntos=new Map(),aristas=new Map(),vecinos=new Map(),bordes=new Map()
  for(let i=0;i<ids.length;i++){
   const k=ids[i],p=new Vector3().fromBufferAttribute(g.attributes.position,i)
   if(puntos.has(k))assert.ok(p.equals(puntos.get(k)),id+' · UV abierto')
   puntos.set(k,p);vecinos.set(k,[])
  }
  for(let i=0;i<g.index.count;i++){
   const a=ids[g.index.getX(i)],b=ids[g.index.getX(i%3===2?i-2:i+1)]
   assert.notEqual(a,b)
   const key=Math.min(a,b)*65536+Math.max(a,b)
   if(!aristas.has(key))aristas.set(key,[])
   aristas.get(key).push([a,b]);vecinos.get(a).push(b);vecinos.get(b).push(a)
  }
  for(const lista of aristas.values()){
   const [a,b]=lista[0]
   if(lista.length===1){
    assert.ok(!bordes.has(a),id+' · bifurcación')
    bordes.set(a,b)
   }else{
    assert.equal(lista.length,2,id)
    assert.deepEqual(lista[1],[b,a],id+' · orientación')
   }
  }
  const pendientes=[ids[0]],vistos=new Set()
  while(pendientes.length){
   const i=pendientes.pop()
   if(vistos.has(i))continue
   vistos.add(i);pendientes.push(...vecinos.get(i))
  }
  assert.equal(vistos.size,puntos.size,id)
  let cantidad=0
  while(bordes.size){
   const inicio=bordes.keys().next().value
   let i=inicio
   do{
    const sig=bordes.get(i)
    assert.ok(bordes.delete(i),id+' · costura rota')
    i=sig
   }while(i!==inicio)
   cantidad++
  }
  // Cárdigan abierto une cuello y bajo por las dos tapetas.
  assert.equal(cantidad,id==='barril'||id==='cardigan'?3:4,id)
  prenda.retirar()
 }
})

test('El autocontacto separa pliegues lejanos sin soltar el anclaje',()=>{
 const base=[],libertad=[]
 for(let y=0;y<4;y++)for(let x=0;x<6;x++){
  base.push(x*.04,1,y*.04);libertad.push(y?.08:0)
 }
 base.splice(-3,3,0,1.001,0)
 const pano=crearPano({columnas:6,filas:4,cerrado:false,base,libertad,tejido:{...tejidos.punto,holgura:4}})
 pano.paso(1/120,base,{gravedad:0})
 const p=pano.posiciones
 assert.deepEqual(Array.from(p.slice(0,3)),[0,1,0])
 assert.ok(new Vector3().fromArray(p,p.length-3).distanceTo(new Vector3(0,1,0))>=.00819)
})

test('La boca del pantalón sigue la caña de los cinco calzados al cambiar la inclinación',()=>{
 for(let zapatos=0;zapatos<5;zapatos++){
  const {m,leer}=ejemplo(zapatos%2,zapatos)
  const p=crearPrenda(m.root,'barril',leer()),g=p.grupo.children[0].geometry
  const {uv,position}=g.attributes
  for(let i=0;i<36;i++){
   m.pose({cycle:i/36,time:i/36,walk:1})
   const pose=leer()
   p.paso(1/36,pose)
   const apoyos=pose.lados.map(({tobillo,bota})=>({origen:tobillo,inv:bota.q.clone().invert(),h:bota.altura}))
   const puntos=[0,0]
   for(let k=0;k<position.count;k++){
    if(uv.getY(k)<.99999)continue
    const v=new Vector3().fromBufferAttribute(position,k)
    const lado=Number(v.distanceToSquared(apoyos[0].origen)>v.distanceToSquared(apoyos[1].origen))
    puntos[lado]++
    const {origen,inv,h}=apoyos[lado]
    v.sub(origen).applyQuaternion(inv)
    assert.ok(Math.abs(v.y-h-.004)<1e-6,'boca de la caña')
    assert.ok(Math.hypot(v.x,v.z)<.063)
   }
   assert.ok(puntos.every(x=>x>=40))
  }
  p.retirar()
 }
})

// Verificación independiente sobre los triángulos que llegan al render.
// Descartar cajas disjuntas y vecinos topológicos antes de probar arista-cara.
const eps=1e-7,rayo=new Ray(),impacto=new Vector3()
function toca(a,b,t){
 rayo.origin.copy(a);rayo.direction.subVectors(b,a)
 if(!rayo.intersectTriangle(t.a,t.b,t.c,false,impacto))return false
 const d=impacto.distanceToSquared(a)
 return d>eps*eps&&d<rayo.direction.lengthSq()-eps*eps
}
function triangulos(grupo){
 const lista=[]
 grupo.traverseVisible(o=>{
  if(!o.isMesh)return
  const g=o.geometry,p=g.attributes.position
  const puntos=Array.from({length:p.count},(_,i)=>new Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld))
  const {min,max}=Math
  for(let j=0;j<(g.index?.count||p.count);j+=3){
   const ids=[0,1,2].map(i=>g.index?g.index.getX(j+i):j+i)
   const [a,b,c]=ids.map(i=>puntos[i])
   lista.push({o,a,b,c,ids:ids.map(i=>g.userData.nodos?.[i]??i),
    x0:min(a.x,b.x,c.x),y0:min(a.y,b.y,c.y),z0:min(a.z,b.z,c.z),
    x1:max(a.x,b.x,c.x),y1:max(a.y,b.y,c.y),z1:max(a.z,b.z,c.z)})
  }
 })
 return lista.sort((a,b)=>a.x0-b.x0)
}
function sinCruces(A,B,contexto){
 let inicio=0
 for(let i=0;i<A.length;i++){
  const a=A[i]
  while(inicio<B.length&&B[inicio].x1<a.x0)inicio++
  for(let j=A===B?i+1:inicio;j<B.length&&B[j].x0<a.x1;j++){
   const b=B[j]
   if(a.z1<=b.z0+eps||a.z0>=b.z1-eps||a.y1<=b.y0+eps||a.y0>=b.y1-eps||a.x0>=b.x1-eps)continue
   if(a.o===b.o&&a.ids.some(i=>b.ids.includes(i)))continue
   if(toca(a.a,a.b,b)||toca(a.b,a.c,b)||toca(a.c,a.a,b)||toca(b.a,b.b,a)||toca(b.b,b.c,a)||toca(b.c,b.a,a))
    assert.fail(contexto+' · '+a.o.name+' / '+b.o.name+' · '+a.ids+' / '+b.ids)
  }
 }
}
test('Sin cruces de caras en axila, codo, cadera, tiro, rodilla y botas en las poses críticas',()=>{
 for(const base of [0,1]){
  const {m,leer}=ejemplo(base)
  const s=crearPrenda(m.root,'sueter',leer()),p=crearPrenda(m.root,'barril',leer())
  for(let i=0;i<=100;i++){
   const t=i/60
   m.pose({time:t,walk:i<60?1:0,cycle:t%1,emote:i>=60?{kind:'saludo',w:1,t:t-1}:null})
   const pose=leer()
   for(const pr of [s,p]){
    if(i===0||i===60)pr.recolocar(pose)
    else pr.paso(1/60,pose)
   }
   if(![0,18,21,32,49,60,82,100].includes(i))continue
   m.root.updateMatrixWorld(true)
   const arriba=triangulos(s.grupo),abajo=triangulos(p.grupo),caso='base '+base+' paso '+i
   sinCruces(arriba,arriba,caso);sinCruces(abajo,abajo,caso)
   sinCruces(arriba,abajo,caso)
   for(const {ankle} of m.sides)sinCruces(abajo,triangulos(ankle),caso)
  }
  s.retirar();p.retirar()
 }
})
