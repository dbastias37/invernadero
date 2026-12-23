import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3,Group} from 'three'
import {camaraFoto,encuadrar,recorte} from '../../src/campana/encuadre.js'

test('El negativo 4:3 coincide con los bordes del visor vertical y horizontal a cualquier zoom',()=>{
 for(const aspecto of [.55,1,4/3,16/9,2.44])for(const zoom of [1,2,5]){
  const cam=new PerspectiveCamera(68,aspecto,.025,115)
  cam.position.set(4,1.62,5);cam.lookAt(2,.91,4)
  cam.zoom=zoom;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  const foto=camaraFoto(cam)
  for(const x of [-1,0,1])for(const y of [-1,0,1]){
   const q=new Vector3(x,y,.85).unproject(foto).project(cam)
   assert.ok(Math.abs(q.x-x*recorte(aspecto)*4/(3*aspecto))<1e-9)
   assert.ok(Math.abs(q.y-y*recorte(aspecto))<1e-9)
  }
  assert.equal(cam.zoom,zoom)
 }
})

test('El enfoque agrupa ambas filas y permite aislar un ejemplar o el objeto que está delante',()=>{
 const cam=new PerspectiveCamera(68,16/9,.025,115)
 cam.updateMatrixWorld()
 const plantas=Array.from({length:6},(_,id)=>({id,bancal:true,
  centro:new Vector3((id%3-1)*.4,0,-2-Math.floor(id/3)*.4),tamano:new Vector3(.3,.3,.3)}))
 const foto=encuadrar(cam,plantas,plantas[1],1.96)
 assert.equal(foto.cantidad,6)
 assert.ok(foto.desde<2&&foto.hasta>2.4)
 assert.equal(encuadrar(cam,plantas,plantas[1],1.96,'planta').cantidad,1)
 assert.equal(encuadrar(cam,plantas,undefined,1).tipo,'escena')
 assert.equal(encuadrar(cam,plantas,plantas[1],2,'escena').tipo,'escena')
 assert.equal(encuadrar(cam,[],undefined,Infinity).tipo,'escena')
 cam.zoom=5;cam.updateProjectionMatrix()
 assert.equal(encuadrar(cam,plantas,plantas[1],2).tipo,'planta')
})

test('Una maceta pequeña detrás del mostrador no cambia un plano general en retrato',()=>{
 const cam=new PerspectiveCamera(68,16/9,.025,115)
 cam.zoom=1.5;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 const planta={id:9,raiz:new Group(),centro:new Vector3(.12,.02,-4),tamano:new Vector3(.3,.19,.27)}
 assert.equal(encuadrar(cam,[planta]).tipo,'escena')
 assert.equal(encuadrar(cam,[planta],undefined,Infinity,'planta').tipo,'planta')
 cam.zoom=4;cam.updateProjectionMatrix()
 assert.equal(encuadrar(cam,[planta]).tipo,'planta')
})
