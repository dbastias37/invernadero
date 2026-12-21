import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {handsLayer} from '../../src/grip.js'

async function piezas(){
 const nada=()=>{}
 const ctx={save:nada,restore:nada,scale:nada,translate:nada,moveTo:nada,quadraticCurveTo:nada,ellipse:nada,fill:nada,
  fillRect:nada,beginPath:nada,lineTo:nada,stroke:nada,fillText:nada,createRadialGradient:()=>({addColorStop:nada})}
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 try{
  const {objects}=await import('../../src/objects.js')
  const todos=objects(new Scene())
  for(const o of todos.values())o.materializar?.()
  return todos
 }finally{delete globalThis.document}
}
const v=(...a)=>new Vector3(...a)
function tomar(capa,o){
 capa.spin.add(o.node)
 o.node.position.set(0,-o.h/2,0)
 o.node.rotation.set(0,0,0)
 return (pitch=0,rueda=0,aspecto=16/9)=>{
  capa.update(o,aspecto,false,0,0,rueda,0,0,false,0,pitch)
  capa.scene.updateMatrixWorld(true)
  capa.eye.updateMatrixWorld(true)
 }
}

// Distancias en cm desde el ojo al mirar al horizonte en la versión anterior.
// Cada fila mide descenso y profundidad del centro, y después de la muñeca.
const anterior={
 notebook:[15.9,68,21.9,55.1], registro:[13.7,86.5,29.5,60.9],
 bandeja:[14.5,66,15.7,54.9], saco:[12.8,76,18.8,61.9],
 aspersor:[10.5,48.5,9.9,48.6], pala:[11.9,60.7,11.7,50.5],
 martillo:[5.8,54.8,19.6,60.2], regadera:[13.2,78,2.5,66.4],
 balde:[10.5,75.6,-4.8,65.3], patio:[11.5,91,-7.3,87.9],
 plato:[16,59.5,21.7,53.8], trenza:[13,79,5.9,75.9]
}

test('Cada objeto se lleva más abajo y cerca del cuerpo, con los codos flexionados',async t=>{
 const todos=await piezas(),capa=handsLayer()
 let ms=0
 t.mock.method(performance,'now',()=>ms)
 for(const o of todos.values()){
  if(o.kind!=='small')continue
  const actualizar=tomar(capa,o)
  actualizar()
  ms+=320
  actualizar()
  const centro=o.node.localToWorld(v(0,o.h/2,0))
  // En las macetas sin asas se toma como referencia la más pequeña de la familia.
  const [bajo,fondo,puno,alcance]=anterior[o.type]??[14.8,50.7,17.1,40.4]
  assert.ok(-100*centro.y>bajo&&-100*centro.z<fondo,o.id+' · posición de la carga')
  const manos=capa.hands.filter(h=>h.root.visible)
  assert.ok(manos.length,o.id+' · carga sin apoyo')
  for(const h of manos){
   const m=h.cuff.getWorldPosition(v())
   assert.ok(-100*m.y>puno&&-100*m.z<alcance,o.id+' · posición de la muñeca '+m.toArray())
  }
  // La rueda y la pantalla vertical tampoco pueden alargar los huesos.
  for(const [pitch,rueda,aspecto] of [[0,0],[0,.32],[-.65,0],[-1.53,-.075],[-1.53,.32,9/16],[0,.32,9/16],[1.53,0]]){
   actualizar(pitch,rueda,aspecto)
   for(const h of manos){
    const c=h.codo.getWorldPosition(v()),m=h.cuff.getWorldPosition(v())
    const caso=o.id+' · inclinación '+pitch+', rueda '+rueda
    assert.ok(Math.abs(c.distanceTo(h.hombro)-.324)<.0001,caso+' · brazo')
    assert.ok(Math.abs(m.distanceTo(c)-.316)<.0001,caso+' · antebrazo')
    assert.ok(m.distanceTo(h.hombro)<=.590001,caso+' · codo estirado')
   }
  }
  o.node.removeFromParent()
 }
})

test('La cara de golpe y los cuatro dedos cerrados del martillo miran al frente',async t=>{
 const o=(await piezas()).get('martillo'),capa=handsLayer(),h=capa.hands[1]
 // Capturar las articulaciones entregadas al molde, sin deducir su orientación del mango.
 const actualizar=h.update
 let dedos
 t.mock.method(h,'update',p=>{dedos=p.digits;return actualizar(p)})
 tomar(capa,o)()
 assert.ok(h.root.visible&&!capa.hands[0].root.visible)
 const eje=v(1,0,0).transformDirection(o.node.matrixWorld)
 const cara=v(0,0,1).transformDirection(o.node.matrixWorld)
 const mango=o.node.localToWorld(v(o.mango.x,o.mango.y,0))
 assert.ok(cara.z<-.5&&eje.y>.7,'cabeza invertida')
 for(const dedo of dedos.slice(0,4)){
  const medio=v(...dedo[1]).lerp(v(...dedo[2]),.5).multiplyScalar(.01)
  const radio=h.root.localToWorld(medio).sub(mango)
  radio.addScaledVector(eje,-radio.dot(eje))
  assert.ok(radio.z<-.01,'falange hacia la cara del personaje')
 }
})
