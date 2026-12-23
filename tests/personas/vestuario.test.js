import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {cliente} from '../../src/qx/persona.js'
import {normalizar,perfil,trabajador,cortesDePelo,grupos} from '../../src/personas/apariencia.js'

function modelo(datos){
 const a=normalizar(datos)
 return cliente(a.base,{oficio:'operador',variante:a.variante,apariencia:perfil(a)})
}
test('La presentación y las campañas previas respetan el modelo elegido',()=>{
 for(let base=0;base<30;base++){
  const a=normalizar({base})
  assert.equal(a.aros,base%2?0:2)
  assert.equal(a.peinado,base%2?32:18)
  assert.equal(perfil({base,aros:2,peinado:18}).joya,base%2?'':'perla')
  assert.equal(normalizar({base,peinado:18}).peinado,a.peinado)
  assert.equal(normalizar({base,aros:0}).aros,0)
  for(const peinado of cortesDePelo(base))assert.equal(normalizar({base,peinado}).peinado,peinado)
 }
 assert.deepEqual(normalizar({collar:6,zapatos:-1,gorro:12}),normalizar())
 const ficha=trabajador({base:7,variante:4,peinado:33,collar:5,zapatos:4,gorro:9,lentes:8},'Diego')
 assert.deepEqual(ficha,trabajador(JSON.parse(JSON.stringify(ficha.apariencia)),ficha.nombre))
})
test('Los complementos generan geometría, tejidos y cristales en ambos modelos',()=>{
 const campos=Object.fromEntries(grupos.flatMap(g=>g.campos.map(c=>[c.id,c.opciones.length])))
 for(let i=0;i<campos.variante;i++){
  const collar=i%(campos.collar-1)+1,lentes=i%(campos.lentes-1)+1
  const c=modelo({base:i,variante:i,collar,lentes,zapatos:i%campos.zapatos,gorro:i%campos.gorro})
  assert.ok(c.torso.children.some(o=>o.name.startsWith('Collar ·')))
  assert.ok(c.torso.children.find(o=>o.name.startsWith('Camisa ·')).material.map.isDataTexture)
  assert.ok(c.face.head.getObjectByName('Cristal').material.transparent)
  for(const lado of c.sides)assert.ok(lado.ankle.children.some(o=>o.isGroup))
  c.root.traverse(o=>{
   if(!o.isMesh)return
   for(const atributo of Object.values(o.geometry.attributes))assert.ok(atributo.array.every(Number.isFinite),o.name)
  })
 }
})
test('Las manos mantienen una sola superficie cerrada y articulada en el saludo',()=>{
 const c=modelo({base:1})
 for(const {wrist} of c.sides){
  const g=wrist.getObjectByName('Guante continuo').geometry
  const aristas=new Map(),indices=g.index.array
  for(let i=0;i<indices.length;i+=3)for(let j=0;j<3;j++){
   const a=indices[i+j],b=indices[i+(j+1)%3],id=Math.min(a,b)*g.attributes.position.count+Math.max(a,b)
   aristas.set(id,1+(aristas.get(id)||0))
  }
  assert.ok([...aristas.values()].every(n=>n===2))
  assert.equal(g.attributes.position.count-aristas.size+indices.length/3,2)
 }
 const pos=c.sides[0].wrist.getObjectByName('Guante continuo').geometry.attributes.position
 const antes=pos.array.slice()
 c.pose({walk:0,emote:{kind:'saludo',w:1,t:.7}})
 assert.notDeepEqual(pos.array,antes)
 assert.ok(pos.array.every(Number.isFinite))
})
test('Los dos delantales cubren los muslos en las dos mitades del paso',()=>{
 for(const base of [0,1])for(const variante of [9,10]){
  const c=modelo({base,variante,zapatos:1})
  const falda=c.torso.getObjectByName('Delantal · faldón de trabajo')
  const pos=falda.geometry.attributes.position,origen=new Vector3(),direccion=new Vector3()
  const piernas=[-1,1].map(d=>c.root.getObjectByName('Pantalón'+d))
  const rayo=new Raycaster()
  let contactos=0
  for(let i=0;i<24;i++){
   c.pose({time:i/24,cycle:i/24,walk:1})
   direccion.set(0,0,-1).transformDirection(falda.matrixWorld)
   for(const lado of piernas)lado.geometry.computeBoundingSphere()
   for(let k=0;k<pos.count;k+=19){
    origen.fromBufferAttribute(pos,k).applyMatrix4(falda.matrixWorld).addScaledVector(direccion,-1)
    rayo.set(origen,direccion)
    const hit=rayo.intersectObjects(piernas,false)[0]
    if(hit){
     contactos++
     assert.ok(hit.distance>1.003,'Pierna por fuera en la fase '+i+', base '+base+', variante '+variante)
    }
   }
  }
  assert.ok(contactos>500)
 }
})
