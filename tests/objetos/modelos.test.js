import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {modelo} from '../../src/estudio/objetos/modelos.js'

// Estas pruebas solo miden geometría. En escena.js se prueban los lienzos reales.
const contexto=new Proxy({}, {get:(obj,k)=>obj[k]||(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>contexto})}

const medidas={registro:[397,347,410],llave:[117,401,40],escoba:[480,1202,97],
 plumilla:[410,356,74],rodillo:[383,520,118],aspersor:[152,259,113]}
for(const [id,esperadas] of Object.entries(medidas)){
 test(id+' · escala en mm, geometría finita y movimiento reversible',()=>{
  const {raiz,partes,accion,gatillo}=modelo(id)
  // La boleta retraída no cuenta en la altura apoyada en el mostrador.
  const limites=new Box3()
  raiz.updateMatrixWorld(true)
  let caras=0
  raiz.traverseVisible(o=>{
   if(!o.isMesh)return
   const geo=o.geometry
   for(const attr of Object.values(geo.attributes))assert.ok(attr.array.every(Number.isFinite))
   caras+=(geo.index||geo.attributes.position).count/3
   const pos=geo.attributes.position,p=new Vector3()
   for(let i=0;i<pos.count;i++)limites.expandByPoint(p.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld))
  })
  const mm=limites.getSize(new Vector3()).multiplyScalar(1000).toArray()
  mm.forEach((v,i)=>assert.ok(Math.abs(v-esperadas[i])<2,id+' '+mm))
  assert.ok(caras>0&&caras<25000)
  if(gatillo)assert.deepEqual(gatillo.position.toArray(),[.044,.22,0])
  const inicio=partes[0].matrixWorld.clone()
  accion(1);raiz.updateMatrixWorld(true)
  assert.ok(!partes[0].matrixWorld.equals(inicio))
  accion(0);raiz.updateMatrixWorld(true)
  assert.ok(partes[0].matrixWorld.equals(inicio))
 })
}
