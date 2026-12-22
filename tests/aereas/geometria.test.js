import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {macetas} from '../../src/aereas/catalogo.js'
import {fondo,borde,radioTierra,radioInterior} from '../../src/aereas/interior.js'
import {tierraVacia} from '../../src/huerto/terreno.js'
import {follaje} from '../../src/aereas/follaje.js'
import {porClave} from '../../src/vivero/catalogo.js'
import {tejido} from '../../src/vivero/escena.js'

test('El sustrato queda dentro de los 45 vasos al llenar y vaciar',()=>{
 for(const {r,h,nombre} of macetas){
  const o={node:new T.Group(),aerea:true}
  const x={o,x:0,z:0,y:borde(h),radio:r,r:radioTierra(r),n:1}
  const mezcla=tierraVacia(x,'aerea-1-0')
  for(const ml of [100,500,1000,250]){
   mezcla.pintar({ml,agua:45,llano:false})
   o.node.updateMatrixWorld(true)
   const p=new T.Vector3()
   mezcla.raiz.traverseVisible(obj=>{
    if(!obj.isMesh)return
    const a=obj.geometry.attributes.position
    for(let i=0;i<a.count;i++){
     p.fromBufferAttribute(a,i).applyMatrix4(obj.matrixWorld)
     assert.ok(p.y>=fondo-1e-6,nombre)
     assert.ok(Math.hypot(p.x,p.z)<radioInterior(r,h,p.y),nombre)
    }
   })
  }
 }
})

test('Sedum conserva los cortes, el anclaje y una sola malla al inspeccionar',()=>{
 const p={clave:'X020',edad:2.3,semillaVisual:72}
 const normal=follaje(p,.1,1.25,false),lupa=follaje(p,.1,1.25,false,true)
 assert.deepEqual(normal.ramas,lupa.ramas)
 for(const {g,mesh,tramos,ramas} of [normal,lupa]){
  assert.equal(g.children.length,1)
  assert.ok(ramas.filter(r=>r.padre==null).every(r=>r.puntos[0].y<0))
  assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
  assert.equal(tramos.at(-1).hasta,mesh.geometry.index.count/3)
  assert.ok(tramos.every(t=>t.fin-t.ini>=110))
 }
})
test('El tallo atraviesa el nivel de tierra en plántulas y adultas',()=>{
 for(const clave of ['O001','F030','O002','O005'])for(const pose of [2,5,7]){
  const planta=tejido(porClave.get(clave),{pose,lod:1,semillaVisual:45},true)
  let anclada=false
  planta.traverse(o=>{
   if(!o.isMesh)return
   const a=o.geometry.attributes.position
   for(let i=0;i<a.count;i++)if(a.getY(i)<-.005&&Math.hypot(a.getX(i),a.getZ(i))<.01)anclada=true
  })
  assert.ok(anclada,clave+' '+pose)
 }
})
