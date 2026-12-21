import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3,Scene,PerspectiveCamera} from 'three'
import {liquido,perfiles,deposito,radioEn} from '../../src/agua/volumen.js'
import {presion,depositos} from '../../src/huerto/medio.js'
import {chorro,roseta} from '../../src/agua/chorros.js'
import {crearAgua} from '../../src/agua/riego.js'

test('Caudal nulo en vacío, creciente y acotado por la capacidad',()=>{
 for(const [id,max] of Object.entries(depositos)){
  assert.equal(presion(id,0),0)
  assert.equal(presion(id,max),1)
  assert.equal(presion(id,max*2),1)
  for(const n of [1,5,50,500])assert.ok(presion(id,n)<presion(id,n+1))
 }
 assert.ok(presion('regadera',400)>presion('regadera',40))
 assert.ok(presion('regadera',400)<.5)
})
test('Cada perfil conserva volumen hasta la inversión y la superficie queda dentro de la pared',()=>{
 for(const id in perfiles){
  const {nivel,volumen,perfil}=deposito(id)
  const g=new Group(),agua=liquido(g,id)
  for(const f of [.003,.08,.47,.92,1]){
   const ref=volumen(0,nivel(0,f))
   for(const ang of [.025,.28,.88,1.4,Math.PI/2,1.9,2.84,3.1]){
    const ny=Math.cos(ang)
    assert.ok(Math.abs(volumen(ny,nivel(ny,f))-ref)<.0004,id+' '+ang)
    g.rotation.z=ang
    agua.actualizar(f,0)
    const {x,y,z,w}=agua.plano
    assert.ok(Math.abs(x-Math.sin(ang))+Math.abs(y-ny)<1e-6)
    const geo=agua.grupo.children[1].geometry
    if(geo.drawRange.count===0)continue
    const a=geo.attributes.position
    for(const j of new Set(geo.index.array.subarray(0,geo.drawRange.count))){
     const p=new Vector3().fromBufferAttribute(a,j)
     assert.ok(Math.abs(x*p.x+y*p.y+z*p.z-w)<1e-5)
     assert.ok(Math.hypot(p.x,p.z)<radioEn(perfil,p.y)+.00002,id+' '+ang+' '+p.y)
    }
   }
  }
  agua.actualizar(0)
  assert.equal(agua.grupo.visible,false)
 }
})
test('El agua reacciona a la aceleración y se vuelve a nivelar al detener la botella',()=>{
 const g=new Group(),agua=liquido(g,'spray',.5)
 g.position.x=.011
 agua.actualizar(.5,1/60)
 assert.ok(agua.plano.x>.01)
 g.rotation.z=.43
 for(let i=0;i<150;i++)agua.actualizar(.5,1/60)
 assert.ok(Math.abs(agua.plano.x-Math.sin(.43))<.001)
})
test('La roseta usa sus 39 perforaciones, la niebla usa un solo lote y el caño un solo hilo',()=>{
 const sim=chorro(new Scene()),[hilos,gotas]=sim.piezas
 const desde=new Vector3(0,.4,0),fin=new Vector3(.3,0,0)
 const emitir=(tipo,presion)=>sim.mostrar(tipo,desde,fin,.2,{presion})
 assert.equal(roseta.length,39)
 emitir('regadera',1)
 const max=hilos.geometry.drawRange.count,tiempo=sim.uniforms.vuelo.value
 assert.equal(max,hilos.geometry.index.count)
 emitir('regadera',.36)
 assert.ok(hilos.geometry.drawRange.count<max*.5)
 assert.ok(sim.uniforms.vuelo.value>tiempo)
 emitir('llave',1)
 assert.equal(hilos.geometry.drawRange.count,max/39)
 emitir('spray',1)
 assert.ok(!hilos.visible&&gotas.visible&&gotas.geometry.drawRange.count>=3000)
 sim.mostrar('spray',desde,fin,1,{emision:.1})
 assert.ok(!gotas.visible&&!hilos.visible)
})
test('Recargar bajo la llave y cancelar devuelve la misma herramienta y el cabezal',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(68,1,.01,5)
 const spin=new Group(),grip=new Group(),eye=camera.clone()
 spin.position.z=-.42
 const ctrl={player:{yaw:0},inHand:true,arms:{scene:new Scene(),grip,spin,eye}}
 const objects=new Map(['agua',...Object.keys(depositos)].map(id=>[id,{node:new Group(),id,h:.257}]))
 const s=objects.get('spray')
 s.cabeza=new Group();s.trigger=new Group()
 ctrl.moving=s;spin.add(s.node);s.node.position.y=-s.h/2
 const agua=crearAgua({scene,camera,ctrl,objects})
 const boca=new Vector3(2,1.1565,3)
 agua.emitir('llenarAgua',.5,boca,1,.04)
 assert.ok(!s.cabeza.visible&&!s.trigger.visible&&!ctrl.arms.scene.visible)
 assert.ok(s.node.getWorldPosition(new Vector3()).distanceTo(new Vector3(2,.706,3))<1e-6)
 agua.cortar()
 assert.ok(s.node.parent===spin&&s.cabeza.visible&&s.trigger.visible&&ctrl.arms.scene.visible)
 agua.emitir('llenarAgua',.5,boca,1,.04)
 scene.add(s.node)
 ctrl.moving=null
 agua.paso({agua:{spray:432,regadera:0,balde:0}},1/60)
 assert.equal(s.node.parent,scene)
 assert.ok(s.cabeza.visible&&ctrl.arms.scene.visible)
})
