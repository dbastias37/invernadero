import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {catalogo,porClave} from '../../src/vivero/catalogo.js'
import {Malla,limpiar,v} from '../../src/estudio/malla.js'
import {tejer} from '../../src/estudio/plantas100.js'
import {tallos} from '../../src/estudio/perfilesTallos.js'
import {mapasTallos} from '../../src/estudio/mapasTallos.js'
import {tejido} from '../../src/vivero/tejido.js'
import {prepararBrisa} from '../../src/vivero/brisa.js'

test('El catálogo utiliza ocho tejidos y un atlas común con relieve y rugosidad',()=>{
 assert.deepEqual(Object.keys(tallos),catalogo.map(e=>e.clave))
 assert.deepEqual(new Set(Object.values(tallos)),new Set([0,1,2,3,4,5,6,7]))
 const atlas=mapasTallos()
 assert.equal(atlas,mapasTallos())
 assert.ok(atlas.generateMipmaps&&atlas.isDataArrayTexture)
 const {data,width,height,depth}=atlas.image
 assert.deepEqual([width,height,depth],[96,160,8])
 assert.equal(data.byteLength,width*height*depth*4)
 for(let i=0;i<depth;i++)for(let canal=0;canal<4;canal++){
  const inicio=i*width*height*4+canal
  let min=255,max=0
  for(let j=inicio;j<inicio+width*height*4;j+=4){
   min=Math.min(min,data[j])
   max=Math.max(max,data[j])
  }
  assert.ok(max-min>10,`tejido ${i}, canal ${canal}`)
 }
})

function muestra(semilla){
 const m=new Malla(1),g=new Group(),p=v(.08,.13,0)
 m.epidermis('F003',semilla,7)
 m.peciolo([v(.03,.1,0),p],.002,0x934465,.001,7)
 const centro=m.pos.length/3-1
 m.banda(5,5,(u,a,j)=>m.punto(v(p.x+u*.1,p.y,(j-2)*.005*Math.sin(u*Math.PI)),0x448833),false)
 m.limbo('h')
 const tutor=m.pos.length/3
 m.tallo([v(),v(0,.2,0)],.01,0x666633,.009,8,'tutor')
 const objeto=m.montar(g)
 const {position,foliar}=objeto.geometry.attributes
 assert.equal(centro,10)
 assert.equal(m.ind.filter(i=>i===centro).length,5)
 assert.ok(position.getX(centro)>p.x&&position.getX(centro)<p.x+.003)
 assert.ok(Math.abs(position.getX(centro+1)-p.x)<1e-7)
 for(let i=0;i<=centro;i++){
  assert.ok(foliar.getX(i)>0)
  assert.equal(foliar.getZ(i),0)
 }
 for(let i=centro+1;i<tutor;i++)assert.ok(foliar.array[3*i+2]>=2)
 assert.ok(foliar.array.subarray(tutor*3).every(x=>x===0))
 const s={uniforms:{},vertexShader:'void main(){\n#include <begin_vertex>\n}',fragmentShader:'#include <normal_fragment_maps>'}
 objeto.material.onBeforeCompile(s)
 assert.equal(s.uniforms.mapasTallo.value,mapasTallos())
 assert.match(s.vertexShader,/ejeUV=vec4/)
 assert.match(s.fragmentShader,/textureGrad\(mapasTallo/)
 limpiar(g)
 return foliar.array.slice(0,3*centro)
}

test('El pecíolo entra en la lámina, conserva su fase al cargar y respeta el tutor',()=>{
 const a=muestra(72)
 assert.deepEqual(a,muestra(72))
 assert.notDeepEqual(a,muestra(73))
})

test('Las uniones del gomero, potus, monstera y limonero siguen el nervio curvado',()=>{
 for(const clave of ['O079','O082','O076','F073']){
  const {m}=tejer(porClave.get(clave),7,0,1,742,0,false,true)
  const g=new Group(),geo=m.montar(g).geometry
  const punto=i=>v().fromBufferAttribute(geo.attributes.position,i)
  const ejes=m.piel.ejes.filter(e=>e.centro)
  assert.ok(ejes.length>=8,clave)
  let solapados=0
  for(const {centro,path,n} of ejes){
   const z=m.piel.zonas.find(z=>z.b>centro)
   const indice=z.b+(z.c>>1),base=punto(indice)
   assert.ok(base.distanceTo(path[n])<1e-6,clave)
   const avance=punto(centro).sub(base)
   if(avance.length()<1e-6)continue
   const nervio=punto(indice+z.c).sub(base)
   assert.ok(avance.length()<=nervio.length()&&avance.dot(nervio)>0,clave)
   assert.ok(avance.cross(nervio.normalize()).length()<1e-6,clave)
   solapados++
  }
  assert.ok(solapados>0,clave)
  limpiar(g)
 }
})

test('Las costillas del cactus usan todo el ángulo sin activar el contacto de hojas',()=>{
 const g=tejido(porClave.get('X061'),{pose:7,lod:1,semillaVisual:742,recorrido:true,variante:0},true)
 const brisa=prepararBrisa(g,742,true)
 assert.equal(brisa.piel.hojas.length,0)
 const angulos=new Set()
 g.traverse(o=>{
  const a=o.geometry?.attributes.foliar?.array
  if(a)for(let i=0;i<a.length;i+=3)if(a[i+2]===1)angulos.add(a[i])
 })
 assert.ok(angulos.size>30)
 limpiar(g)
})
