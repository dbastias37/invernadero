import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {figura,tipo} from '../../src/barrio/figura.js'
import {nombresPorBase} from '../../src/qx/perfiles.js'
import {cliente} from '../../src/qx/persona.js'
import {trabajador,perfil,normalizar,nombre} from '../../src/personas/apariencia.js'
import {mano20,vestirManos} from '../../src/qx/manos.js'
import {caja20} from '../../src/qx/poses20.js'

test('Las 300 identidades de barrio son estables y el turno no cambia la apariencia',()=>{
 for(let i=0;i<300;i++)assert.equal(tipo(nombresPorBase[i%30][Math.floor(i/30)]),i)
 assert.equal(tipo('Visitante'),tipo('Visitante'))
})
test('El barrio agrupa 30 bases ordinarias en una malla cada una y las manos siguen la maceta',()=>{
 for(let i=0;i<30;i++){
  const f=figura(i+(i%10)*30)
  assert.ok(f.raiz.isSkinnedMesh)
  assert.equal(f.raiz.children.length,1)
  f.animar(.033,.3,.044,.13,.9)
  f.animar(.033,.333,.041,.12,-1,1)
  f.raiz.updateMatrixWorld(true)
  f.raiz.skeleton.update()
  const v=f.carga.getWorldPosition(new Vector3())
  assert.ok(v.z>.27&&v.z<.55&&v.y>.78&&v.y<1.14)
  assert.ok(f.raiz.geometry.attributes.position.array.every(Number.isFinite))
  assert.ok(f.raiz.skeleton.boneMatrices.every(Number.isFinite))
  f.liberar()
 }
})
test('Perfil local, selección fuera de rango y cambios de vestuario independientes del rostro',()=>{
 const cara={base:17,cejas:3,boca:4,peinado:31,gorro:1,tinte:12,guantes:3}
 const a=trabajador(cara,'  María   Paz ')
 assert.equal(a.nombre,'María Paz')
 assert.equal(nombre('<img>'),'')
 assert.equal(nombre('---'),'')
 assert.equal(normalizar({base:32,ojos:-5}).base,0)
 assert.deepEqual(a,trabajador(JSON.parse(JSON.stringify(a.apariencia)),a.nombre))
 assert.deepEqual(perfil(cara),perfil({...cara,variante:4}))
})
test('Los 11 uniformes conservan sus articulaciones al probar los 5 gestos',()=>{
 for(let i=0;i<=10;i++){
  const apariencia=perfil({peinado:[1,5,7,11,18,21,23,25,29,30,31][i],gorro:i%7})
  const c=cliente(i,{oficio:'operador',apariencia,variante:i})
  for(const kind of ['saludo','no','estres','risa','apuntar']){
   c.pose({time:i*.1,cycle:.52,walk:0,emote:{kind,w:.8,t:.7}})
   c.root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  }
  c.root.traverse(o=>{
   if(!o.isMesh)return
   assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),o.name)
   o.geometry.dispose()
  })
 }
})
test('Los tintes de campaña se aplican al guante y se restauran en práctica',()=>{
 const h=mano20(),p=caja20()
 h.update(p)
 const rgb=h.root.getObjectByName('Guante continuo').geometry.attributes.color.array
 const inicio=rgb.slice()
 vestirManos(perfil({guantes:5}))
 h.update(p)
 assert.notEqual(rgb[0],inicio[0])
 vestirManos(null)
 h.update(p)
 assert.deepEqual(rgb,inicio)
})
