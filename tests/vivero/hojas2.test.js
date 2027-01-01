import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogo} from '../../src/vivero/catalogo.js'
import {tejido} from '../../src/vivero/tejido.js'
import {perfiles} from '../../src/estudio/perfilesHojas.js'
import {limpiar,Malla} from '../../src/estudio/malla.js'
import {nueva,operar} from '../../src/vivero/motor.js'
import {follaje} from '../../src/aereas/follaje.js'
import {prepararBrisa} from '../../src/vivero/brisa.js'

function muestra(e,semillaVisual,lod=1){
 const g=tejido(e,{pose:7,lod,semillaVisual,variante:0,recorrido:true},true)
 const huella=[]
 g.traverse(o=>{
  const a=o.geometry?.attributes
  if(!a?.foliar)return
  assert.equal(a.position.count,a.foliar.count,e.clave)
  assert.ok(a.position.array.every(Number.isFinite))
  assert.ok(a.foliar.array.some(x=>x!==0))
  huella.push(a.foliar.array)
 })
 limpiar(g)
 return huella
}
test('La activación sigue el catálogo sin saltar especies ni invadir otra tanda',()=>{
 const ids=Object.keys(perfiles)
 assert.equal(ids.length,303)
 assert.deepEqual(ids,catalogo.slice(0,ids.length).map(e=>e.clave))
 assert.deepEqual(muestra(catalogo[0],742,2),[])
 if(ids.length<catalogo.length)assert.deepEqual(muestra(catalogo[ids.length],742),[])
})
const total=Object.keys(perfiles).length
for(const comienzo of [0,101,202])for(let i=comienzo;i<Math.min(comienzo+101,total);i+=10){
 const fin=Math.min(i+10,comienzo+101,total)
 test(`Bloque ${i+1}–${fin} · se reconstruye con la semilla de la partida`,()=>{
  for(const e of catalogo.slice(i,fin)){
   const a=muestra(e,742)
   assert.ok(a.length,e.clave)
   assert.deepEqual(muestra(e,742),a,e.clave)
   assert.notDeepEqual(muestra(e,743),a,e.clave)
  }
 })
}

test('Un mismo ángulo en varias ramas no repite la identidad de las láminas',t=>{
 const limbo=t.mock.method(Malla.prototype,'limbo')
 for(const e of catalogo.slice(101,total)){
  muestra(e,742)
  const ids=limbo.mock.calls.filter(c=>c.result).map(c=>c.arguments[0])
  assert.ok(ids.length,e.clave)
  assert.equal(new Set(ids.map(String)).size,ids.length,e.clave)
  limbo.mock.resetCalls()
 }
})

for(const clave of ['F001','F061','O033','O084','O085','F102']){
 test(`Guardar y recargar ${clave} conserva relieve, color y movimiento`,()=>{
  const lugar='tiesto',e=catalogo.find(e=>e.clave===clave)
  const inicio={...nueva(),saldo:1000000}
  const compra=operar(inicio,{tipo:'comprar',clave},[lugar])
  assert.ok(compra.ok,compra.mensaje)
  const siembra=operar(compra.s,{tipo:'plantar',clave,lugar},[lugar])
  assert.ok(siembra.ok,siembra.mensaje)
  siembra.s.plantas[lugar].edad=5
  function montar(s){
   const p=s.plantas[lugar]
   const g=tejido(e,{...p,ejemplar:p,pose:p.edad,lod:1,recorrido:true},true)
   const brisa=prepararBrisa(g,p.semillaVisual)
   assert.ok(brisa.piezas.length)
   const m=g.children.find(o=>o.geometry?.attributes.foliar)
   const a=m.geometry.attributes
   assert.ok(a.flexibilidad)
   const shader={vertexShader:'#include <begin_vertex>\n#include <project_vertex>',fragmentShader:'#include <normal_fragment_maps>',uniforms:{}}
   m.material.onBeforeCompile(shader)
   assert.ok(shader.uniforms.vasos&&shader.uniforms.aireVivero)
   const huella=[a.foliar,a.position,a.color,a.flexibilidad].map(x=>x.array)
   limpiar(g)
   return huella
  }
  assert.deepEqual(montar(siembra.s),montar(JSON.parse(JSON.stringify(siembra.s))))
 })
}

test('El material usa los cuatro ajustes del HTML y mantiene los cactus sin venación',()=>{
 for(const [id,esperado] of Object.entries({
  F038:[110,98,38,93,38],F031:[86,51,29,109,33],
  F002:[127,126,58,72,44],F011:[106,81,46,84,98]
 })){
  const {surco,grano,aspereza,brillo,palidez}=perfiles[id]
  assert.deepEqual([surco,grano,aspereza,brillo,palidez],esperado)
 }
 for(const {clave} of [...catalogo.slice(73,93),...catalogo.slice(288,301)]){
  const {patron,palidez,surco,paso}=perfiles[clave]
  assert.deepEqual([patron,palidez,surco,paso],[0,0,0,0],clave)
 }
})

test('Los collares y el cactus muérdago conservan la piel al colgar y al inspeccionar',()=>{
 for(const clave of ['X050','X051','X091']){
  const p={clave,edad:6,semillaVisual:72,variante:0}
  for(const detalle of [false,true]){
   const {g,mesh,tramos}=follaje(p,.1,1.25,false,detalle)
   const {position,foliar}=mesh.geometry.attributes
   assert.equal(position.count,foliar.count,clave)
   assert.ok(tramos.length)
   for(const {ini,fin} of tramos){
    assert.ok(foliar.array.subarray(3*ini,3*fin).some(x=>x!==0),clave)
   }
   limpiar(g)
  }
 }
})
