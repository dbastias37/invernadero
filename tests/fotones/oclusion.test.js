import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {crearOclusion} from '../../src/oclusion.js'

function montar(){
 const scene=new T.Scene(),objects=new Map()
 const vivero={mundo:{vistos:new Map()},lugares:{espacios:new Map()}}
 function nuevo(id,kind,w,d,parent=null){
  const node=new T.Group()
  ;(parent?.node||scene).add(node)
  const o={id,kind,w,d,node,parent,pot:kind==='small',shelves:[]}
  const shade=apoyo(o)
  o.shade=shade
  objects.set(id,o)
  return o
 }
 function apoyo(o){
  const c=new T.Mesh(new T.PlaneGeometry(o.w*1.72,o.d*1.72))
  c.name='contact';o.node.add(c)
  return c
 }
 const mesa=nuevo('repisa','large',1,.5)
 mesa.shelves=[{y:.24},{y:.64}];mesa.type='repisa'
 for(const x of [-.45,.45])for(const z of [-.2,.2])apoyo(mesa).position.set(x,0,z)
 const maceta=nuevo('greda','small',.2,.2,mesa)
 maceta.node.position.set(.39,.64,0)
 const paso=crearOclusion({scene,objects,vivero})
 const lote=scene.children.at(-1)
 return {scene,mesa,maceta,lote,paso,vivero}
}

test('El lote respeta la orilla de la repisa, sus patas, el movimiento y las manos',()=>{
 const {scene,mesa,maceta,lote,paso}=montar()
 paso()
 const geo=lote.geometry,p=geo.attributes.position
 assert.equal(geo.drawRange.count,7*6)
 assert.equal(lote.material.depthWrite,false)
 assert.equal(lote.castShadow,false)
 assert.ok(mesa.node.children.filter(c=>c.name==='contact').every(c=>c.layers.mask===0))
 assert.equal(maceta.shade.layers.mask,0)
 assert.equal(p.getX(26),.5)
 assert.ok(geo.attributes.uv.getX(26)<.5)
 const version=p.version
 paso();assert.equal(p.version,version)
 mesa.node.position.x=3;mesa.node.rotation.y=Math.PI
 paso();assert.equal(p.getX(26),2.5)
 maceta.shade.visible=false
 paso();assert.equal(geo.drawRange.count,6*6)
 new T.Scene().add(maceta.node)
 maceta.shade.visible=true
 paso();assert.equal(geo.drawRange.count,6*6)
 scene.add(maceta.node);maceta.parent=null
 mesa.node.visible=false
 paso();assert.equal(geo.drawRange.count,6)
 maceta.node.visible=false
 paso();assert.equal(lote.visible,false)
})

test('Las fibras se oscurecen una sola vez por geometría sin sombrear la copa',()=>{
 const {paso,vivero,maceta}=montar()
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.05,.02,0,.1,0,0],3))
 geo.setAttribute('color',new T.Float32BufferAttribute(Array(9).fill(1),3))
 vivero.mundo.vistos.set('greda',{tierra:{geometry:geo}})
 vivero.lugares.espacios.set('greda',{r:.1,o:maceta})
 paso()
 const c=geo.attributes.color
 assert.ok(c.getX(0)<1&&c.getX(2)<1)
 assert.equal(c.getX(1),1)
 const antes=c.array.slice()
 paso();assert.deepEqual(c.array,antes)
})

test('La penumbra de los muros respeta las puertas y sigue las ampliaciones',()=>{
 const scene=new T.Scene(),objects=new Map(),vivero={mundo:{vistos:new Map()}}
 const fondo=new T.Group();fondo.position.x=20.4
 const paso=crearOclusion({scene,objects,vivero,building:{galeria:{fondo}}})
 paso()
 const geo=scene.children.at(-1).geometry
 assert.equal(geo.drawRange.count,9*6)
 const posicion=geo.attributes.position
 assert.ok(Math.abs(posicion.getX(0)-20.4)<1e-5)
 for(let j=12;j<20;j+=4){
  const a=posicion.getZ(j),b=posicion.getZ(j+1)
  assert.ok(Math.min(a,b)>5.69||Math.max(a,b)<3.91)
 }
 fondo.position.x=30;paso()
 assert.equal(posicion.getX(0),30)
})
