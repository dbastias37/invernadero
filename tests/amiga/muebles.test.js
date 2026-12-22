import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {crearAmiga} from '../../src/amiga/tienda.js'

for(const estilo of ['junco','nido'])test(estilo+' y plato sobre una mesa girada, guardado y descenso',t=>{
 const datos=new Map()
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:k=>datos.get(k),setItem:(k,v)=>datos.set(k,v)
 }})
 t.after(()=>delete globalThis.localStorage)
 const scene=new T.Scene(),node=new T.Group(),items={}
 const mesa={node,id:'mesa',type:'mesa',w:1.9,d:1.2,h:.8,shelves:[{w:1.88,d:1.18,y:.8}]}
 node.position.set(4,0,5);node.rotation.y=Math.PI/2;scene.add(node)
 const ctrl={player:{x:7,z:2},registrarAccesorio:o=>items[o.id]=o}
 const juego={leer:()=>({mascotas:{uso:{Camas:estilo}}})}
 const a=crearAmiga({scene,ctrl,juego,objects:new Map([[mesa.id,mesa]]),barrio:{},random:()=>.5})
 a.iniciar('uno')
 function colocar(o,x,z){
  node.add(o.node);o.parent=mesa;o.node.position.set(x,.8,z);o.colocado()
 }
 colocar(items.camaAmiga,-.48,0)
 colocar(items.platoAmiga,.48,.29)
 node.position.z+=.2
 a.iniciar('dos')
 assert.equal(a.cama.parent,a.grupo)
 a.iniciar('uno')
 assert.equal(a.cama.parent,node)
 assert.ok(Math.abs(a.plato.x-4.29)<1e-5)
 function esperar(id){
  for(let i=0;i<1800&&a.id!==id;i++)a.paso(1/60)
  assert.equal(a.id,id)
 }
 a.orden('descansar');esperar('siesta')
 const pies=a.gato.getWorldPosition(new T.Vector3())
 assert.ok(Math.abs(pies.y-.891)<.001)
 assert.ok(Math.abs(pies.z-5.68)<.02)
 assert.ok(a.despejar(items.camaAmiga));esperar('saludo')
 a.orden('agua');esperar('beber')
 assert.equal(a.apoyo.id,mesa.id)
 assert.ok(Math.abs(a.gato.position.x-4)<.02)
})
