import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {catalogo} from '../../src/vivero/catalogo.js'
import {huerto} from '../../src/vivero/escena.js'
import {detalleFotografico} from '../../src/vivero/fotografia.js'
import {crearVitrina} from '../../src/vitrina/index.js'

function preparar(lugares){
 const escena=new T.Scene(),cam=new T.PerspectiveCamera(53,1.5,.025,50)
 cam.position.set(0,.26,4)
 const espacios=new Map(),plantas={}
 for(const [i,[lugar,clave,x]] of lugares.entries()){
  const node=new T.Group()
  escena.add(node);node.position.x=x
  espacios.set(lugar,{o:{node},x:0,y:.1,z:0,r:.11})
  plantas[lugar]={id:i+1,lugar,clave,edad:6,agua:55,semillaVisual:81+i,variante:0}
 }
 const mundo=huerto({espacios})
 mundo.sincronizar({plantas})
 mundo.detalle(cam)
 const foto=detalleFotografico()
 return {escena,cam,espacios,plantas,mundo,foto,dibujar:fn=>foto.dibujar(escena,cam,fn)}
}

function hojas(raiz){
 const mallas=[]
 raiz.traverseVisible(m=>{if(m.geometry?.attributes.color)mallas.push(m)})
 return mallas
}

test('Todas las plantas en cuadro ganan detalle, incluso en sectores lejanos y bancales ampliados',()=>{
 const {espacios,mundo,dibujar,foto}=preparar([
  ['sector-0','F001',-.6],['sector-1','O001',0],['sector-B1-0','F030',.6],
  ['sector-2','O021',14],['sector-3','F001',1.2]])
 espacios.get('sector-3').o.node.visible=false
 const originales=new Map()
 for(const {g} of mundo.vistos.values())for(const m of hojas(g))
  originales.set(m,{geo:m.geometry,material:m.material,desde:m.geometry.drawRange.start})
 const mejoradas=[]
 dibujar(lista=>{
  assert.deepEqual(lista.map(p=>p.id),[1,2,3])
  for(const {raiz,lugar,bancal,centro,tamano} of lista){
   assert.ok(bancal&&tamano.y>0)
   assert.equal(raiz.parent,mundo.vistos.get(lugar).g)
   assert.ok(Math.abs(centro.x-espacios.get(lugar).o.node.position.x)<.2)
   let antes=0,despues=0
   for(const m of hojas(raiz)){
    const v=originales.get(m),g=m.geometry
    antes+=v.geo.userData.indicesCerca??v.geo.index.count
    despues+=g.index.count
    assert.notEqual(m.material,v.material)
    assert.equal(g.drawRange.start,0)
    assert.equal(g.attributes.position.count,g.attributes.uv.count)
    for(const i of g.index.array)if(i>=g.attributes.position.count)assert.fail(lugar)
    mejoradas.push(g)
   }
   assert.ok(despues>antes,lugar)
  }
  for(const k of ['sector-2','sector-3'])for(const m of hojas(mundo.vistos.get(k).g))
   assert.equal(m.geometry,originales.get(m).geo)
 })
 let liberadas=0
 for(const g of mejoradas)g.addEventListener('dispose',()=>liberadas++)
 assert.throws(()=>dibujar(lista=>{
  assert.equal(hojas(lista[0].raiz)[0].geometry,mejoradas[0])
  throw Error('Falló el disparador')
 }),/disparador/)
 for(const [m,{geo,material,desde}] of originales){
  assert.equal(m.geometry,geo)
  assert.equal(m.geometry.drawRange.start,desde)
  assert.equal(m.material,material)
 }
 foto.soltar()
 assert.equal(liberadas,mejoradas.length)
})

test('Dos ejemplares conservan el tiesto, el acabado y la interpolación de crecimiento',()=>{
 const {espacios,plantas,mundo,dibujar,foto}=preparar([['greda','F001',0]])
 const p=plantas.greda
 p.acompanante={...p,id:8,clave:'O001'}
 mundo.sincronizar({plantas})
 p.edad+=.07
 mundo.sincronizar({plantas});mundo.paso(.15)
 const g=new T.LatheGeometry([new T.Vector2(.08,0),new T.Vector2(.1,.1)],56)
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(.9),3))
 const mat=new T.MeshStandardMaterial({normalMap:new T.Texture(),color:0xb66341})
 const maceta=new T.Mesh(g,mat)
 espacios.get('greda').o.node.add(maceta)
 const primera=mundo.vistos.get('greda').ejemplares.get(1)
 const m=hojas(primera)[0],origen=m.geometry,influencia=m.morphTargetInfluences[0]
 const sombra={value:new T.Texture()}
 m.material.onBeforeCompile=s=>{s.uniforms.mapaCopa=sombra}
 m.material.customProgramCacheKey=()=>'sombra-copa'
 dibujar(lista=>{
  assert.deepEqual(lista.map(p=>p.id),[1,8])
  assert.ok(lista.every(p=>!p.bancal&&!p.vitrina))
  assert.equal(maceta.material,mat)
  assert.equal(maceta.geometry.parameters.segments,112)
  assert.equal(maceta.geometry.attributes.color.getX(0),g.attributes.color.getX(0))
  const shader={uniforms:{},vertexShader:'',fragmentShader:'#include <color_fragment>'}
  m.material.onBeforeCompile(shader)
  assert.equal(shader.uniforms.mapaCopa,sombra)
  assert.match(shader.fragmentShader,/hojaFoto/)
  assert.match(m.material.customProgramCacheKey(),/sombra-copa.+/)
  assert.equal(m.morphTargetInfluences[0],influencia)
  assert.equal(m.geometry.morphAttributes.position[0].count,m.geometry.attributes.position.count)
  assert.deepEqual(m.geometry.attributes.position.array.subarray(0,origen.attributes.position.array.length),origen.attributes.position.array)
 })
 assert.equal(maceta.geometry,g)
 assert.equal(m.geometry,origen)
 foto.soltar()
})

test('Las plantas de vitrina se fotografían en su puesto y se liberan al venderlas',()=>{
 const {escena,cam,dibujar,foto}=preparar([])
 const node=new T.Group(),id='surco'
 escena.add(node)
 const vitrina=crearVitrina(escena,new Map([[id,{id,node,shelves:[{}],w:.18,h:.15,type:'greda'}]]))
 vitrina.actualizar({restaurada:true,stock:[{especie:'tagetes_patula',id:'stock',puesto:0}]})
 vitrina.detalle(cam)
 let liberada=false
 dibujar(lista=>{
  assert.equal(lista.length,1)
  assert.equal(lista[0].lugar,id)
  assert.equal(lista[0].vitrina,true)
  hojas(lista[0].raiz)[0].geometry.addEventListener('dispose',()=>{liberada=true})
 })
 vitrina.actualizar(null)
 dibujar(lista=>assert.equal(lista.length,0))
 assert.ok(liberada)
 foto.soltar()
})

test('Cada especie adulta conserva las caras válidas y supera el detalle habitual de cerca',()=>{
 const {escena,cam,mundo,espacios,dibujar,foto}=preparar([['tiesto','F001',0]])
 espacios.get('tiesto').r=.13
 cam.position.set(0,0,1.6)
 for(const {clave} of catalogo){
  const tiesto={id:1,lugar:'tiesto',clave,edad:7,agua:70,semillaVisual:1234,variante:0}
  mundo.sincronizar({plantas:{tiesto}})
  mundo.detalle(cam)
  const cantidad=()=>hojas(escena).reduce((n,m)=>n+Math.min(m.geometry.drawRange.count,m.geometry.index.count),0)
  const antes=cantidad()
  dibujar(lista=>{
   assert.equal(lista.length,1,clave)
   assert.ok(cantidad()>antes,clave)
   for(const m of hojas(escena)){
    const {index,attributes:{position}}=m.geometry
    assert.equal(index.count%3,0,clave)
    for(const i of index.array)if(i>=position.count)assert.fail(clave)
    for(const x of position.array)if(!Number.isFinite(x))assert.fail(clave)
   }
  })
 }
 foto.soltar()
 mundo.sincronizar({plantas:{}})
})
