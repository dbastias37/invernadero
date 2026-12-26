import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Mesh,Raycaster,Scene,Vector3} from 'three'

const cerca=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' ≠ '+b)
const v=(...p)=>new Vector3(...p)

test('El lavadero cabe en la huella original y la mira conserva las superficies al girarlo',async()=>{
 const nada=()=>{}
 const ctx=new Proxy({createRadialGradient:()=>({addColorStop:nada})},{get:(o,k)=>o[k]??nada})
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 try{
  const {objects}=await import('../../src/objects.js')
  const {node,w,d,h,llave}=objects(new Scene()).get('agua')
  const mallas=[]
  node.traverse(o=>{if(o.isMesh&&!o.material.transparent)mallas.push(o)})
  assert.ok(mallas.length<=6,'Se deben agrupar las piezas por acabado')
  assert.ok(llave.parent===node)
  assert.equal(node.children.filter(o=>o.name==='contact').length,5)
  node.position.set(0,0,0);node.rotation.y=0;node.updateMatrixWorld(true)
  const limites=new Box3()
  for(const m of mallas){
   limites.expandByObject(m,true)
   for(const a of Object.values(m.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
  }
  cerca(limites.min.y,0)
  assert.ok(limites.max.y<=h)
  for(const p of [limites.max,limites.min]){
   assert.ok(Math.abs(p.x)<=w/2+.00001&&Math.abs(p.z)<=d/2+.00001)
  }
  const altura=(x,z)=>new Raycaster(v(x,.90,z),v(0,-1,0)).intersectObjects(mallas,false)[0].point.y
  cerca(altura(.28,.318),.8735)
  assert.ok(altura(.34,0)>altura(.13,0)&&altura(.13,0)>altura(0,0))
  const salida=new Raycaster(v(0,1.1,-.035),v(0,1,0)).intersectObjects(mallas,false)[0]
  cerca(salida.point.y,1.1565)
  node.position.set(9,0,5);node.rotation.y=1.31;llave.rotation.y=-.97
  node.updateMatrixWorld(true)
  const ojo=node.localToWorld(v(0,1.62,1.16))
  // La selección por bloques debe coincidir con la malla completa, también
  // en el orificio de la pileta, la manilla móvil y los huecos del soporte.
  for(const destino of [[0,.7,0],llave.position.toArray(),[.4,.65,.26],[.25,.35,0],[0,1.3,-.26],[-.19,.43,.316]]){
   const ray=new Raycaster(ojo,node.localToWorld(v(...destino)).sub(ojo).normalize())
   const normal=[],rapida=ray.intersectObjects(mallas,false)
   for(const m of mallas){
    assert.equal(m.geometry.drawRange.count,Infinity)
    Mesh.prototype.raycast.call(m,ray,normal)
   }
   normal.sort((a,b)=>a.distance-b.distance)
   assert.equal(rapida.length,normal.length)
   rapida.forEach((hit,i)=>cerca(hit.distance,normal[i].distance))
  }
 }finally{delete globalThis.document}
})
