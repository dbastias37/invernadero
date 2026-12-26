import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {descenso,distanciaBorde} from '../../src/amiga/descenso.js'
import {animadora} from '../../src/amiga/animar.js'
import {plano} from '../../src/amiga/rutas.js'

const cerca=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' / '+b)
for(const h of [.67,.79,.85,1.04])test('Descenso desde '+h+' m, borde libre y apoyos sucesivos',()=>{
 const margen=h===1.04?.34:.203
 const a={x:0,y:h,z:-margen},b={x:0,y:0,z:1.18-margen}
 const salto=descenso(a,b,margen)
 const rig=animadora(),v=new T.Vector3()
 const pos=t=>salto.paso(t).pos
 cerca(pos(0).z,a.z);cerca(pos(salto.duracion).z,b.z)
 const conPatas=t=>salto.paso(t).descenso.apoyos
 assert.deepEqual(conPatas(salto.suelta-.067),[false,false,true,true])
 assert.deepEqual(conPatas(salto.contacto-.024),[false,false,false,false])
 assert.deepEqual(conPatas(salto.contacto+.02),[true,true,false,false])
 assert.deepEqual(conPatas(salto.contacto+salto.retraso+.004),[true,true,true,true])
 if(h===1.04)assert.ok(Math.abs(salto.retraso-.06)<.004)
 let anterior=h,maxima=0
 for(let i=0;i<=salto.duracion*60;i++){
  const muestra=salto.paso(i/60)
  const {pos,vel,id,canto,descenso:d}=muestra
  assert.ok(pos.y<=anterior+.0001&&pos.y>=-.0001&&anterior-pos.y<.085)
  anterior=pos.y
  rig.gato.position.copy(pos)
  rig.paso(1/60,id,{vel,descenso:d,canto,salto:{carga:0,golpe:0,aire:0}})
  rig.gato.updateMatrixWorld(true)
  // Geometría deformada, no solo los pivotes. El borde se sitúa en z=0.
  for(let j=0;j<rig.m.geometry.attributes.position.count;j++){
   rig.m.getVertexPosition(j,v)
   const y=pos.y+v.y*.01,z=pos.z+v.z*.01
   maxima=Math.max(maxima,-y,Math.min(h-y,-z))
  }
 }
 assert.ok(maxima<=.0025,'penetra '+maxima+' m')
})
test('La salida de un mesón girado queda bloqueada si alguien ocupa el pasillo',()=>{
 const o={node:new T.Group(),w:.78,d:2.78,h:1.04,id:'mostrador',type:'caja'}
 o.node.position.set(4,0,4);o.node.rotation.y=Math.PI/2
 const a={x:2.95,y:1.042,z:4},b={x:1.77,y:0,z:4}
 cerca(distanciaBorde(o,a,b),.34)
 const mapa=plano(new Map([[o.id,o]]))
 assert.ok(mapa.bajadaLibre(o,a,b))
 assert.equal(mapa.bajadaLibre(o,a,b,[{x:2.21,z:4.18}]),false)
})
test('Bigotes anclados, raíces inmóviles al olfatear y puntas flexibles',()=>{
 const {cara}=animadora(),bigotes=cara.getObjectByName('Vibrisas')
 const formas=bigotes.geometry.morphAttributes.position
 assert.equal(formas.length,2)
 assert.ok(bigotes.geometry.attributes.position.array.every(Number.isFinite))
 for(const attr of formas)for(let i=0;i<attr.count;i+=85){
  assert.equal(Math.abs(attr.getZ(i)),0)
  assert.ok(Math.abs(attr.getZ(i+80))>.1)
 }
})
