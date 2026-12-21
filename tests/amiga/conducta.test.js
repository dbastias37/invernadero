import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {crearAmiga} from '../../src/amiga/tienda.js'
import {comportamiento} from '../../src/amiga/animo.js'
import {distancia} from '../../src/amiga/rutas.js'

function salon(campana){
 const scene=new T.Scene(),ctrl={player:{x:5,z:5}},barrio={visitantes:[]},objects=new Map()
 for(const [id,x,h] of [['norte',2.7,.79],['sur',4.5,.67]]){
  const node=new T.Group()
  node.position.set(x,0,2)
  objects.set(id,{node,id,w:.84,d:.86,h,type:'vitrina'})
 }
 const a=crearAmiga({scene,objects,ctrl,barrio,random:()=>.47}),p=a.gato.position
 a.iniciar(campana)
 const run=(s,fin,medir)=>{
  const ids=[]
  for(let i=0;i<s*60;i++){
   a.paso(1/60)
   if(ids.at(-1)!==a.id)ids.push(a.id)
   medir?.(i)
   if(a.id===fin)break
  }
  if(fin)assert.equal(a.id,fin,ids.join(' → '))
  return ids
 }
 return {a,run,p,ctrl,barrio}
}
test('Sin órdenes acecha, golpea el ovillo y lo persigue al verlo rodar',()=>{
 const {a,run}=salon(),inicio=a.ovillo.pos.clone(),energia=a.estado.energia
 let contacto
 const ids=run(14,'carrera',()=>{
  if(!contacto&&a.ovillo.rapidez>0){
   const m=a.gato.getObjectByProperty('isSkinnedMesh',true)
   const pata=new T.Vector3(-4.7,1.55,13.1).applyMatrix4(m.skeleton.bones[10].matrix)
   contacto=m.localToWorld(pata).distanceTo(a.ovillo.pos)
  }
 })
 assert.ok(contacto>a.ovillo.radio&&contacto<a.ovillo.radio+.035)
 assert.ok(ids.includes('acecho')&&ids.includes('toque'))
 assert.ok(distancia(inicio,a.ovillo.pos)>.65)
 assert.ok(a.ovillo.rapidez>0)
 assert.ok(a.estado.energia<energia&&a.estado.juego<.45)
 assert.equal(a.animo,'Juguetona')
 const previo=a.gato.position.clone()
 let maxima=0
 run(.8,null,()=>{
  maxima=Math.max(maxima,distancia(a.gato.position,previo)*60)
  previo.copy(a.gato.position)
 })
 assert.ok(maxima>2.3&&maxima<2.6)
 assert.ok(a.orden('libre'))
 run(.8,'escuchar')
 assert.ok(a.orden('jugar'))
 assert.equal(a.actividad,'jugar')
})
test('Las órdenes en el aire esperan el aterrizaje antes de bajar',()=>{
 const {a,run,p}=salon()
 a.encadenar(a.excursion())
 run(12,'subir')
 assert.ok(a.orden('bajar'))
 let maxPaso=0,anterior=p.y
 const ids=run(6,'saludo',()=>{
  maxPaso=Math.max(maxPaso,Math.abs(p.y-anterior));anterior=p.y
 })
 assert.ok(ids.includes('recibir')&&ids.includes('bajar'))
 assert.ok(maxPaso<.085)
 assert.equal(a.apoyo,null)
 assert.ok(p.y<.01)
 assert.equal(a.orden('bajar'),false)
})
test('Puede rodear un mueble y cambia de camino al cruzarse con una persona',()=>{
 const {a,run,p,barrio}=salon()
 const meta={x:6.3,z:2}
 p.set(1.55,.002,2)
 const ruta=a.mapa.ruta(p,meta)
 assert.ok(ruta.length>=2)
 const persona=ruta[0]
 a.encadenar([{destino:meta,id:'prisa'},{id:'atenta',duracion:2}])
 run(14,'atenta',i=>{
  if(i===7)barrio.visitantes.push(persona)
  assert.ok(a.mapa.libre(p,.18))
  if(i>7)assert.ok(distancia(p,persona)>.418)
 })
 assert.ok(distancia(p,meta)<.014)
})
test('La rueda permite reponer cada cuenco y llamar sin soltar herramientas',()=>{
 const {a,run,p,ctrl}=salon()
 const objeto={id:'regadera'}
 ctrl.moving=objeto
 Object.assign(a.estado,{agua:0,comida:0})
 assert.ok(a.orden('alimentar'))
 assert.equal(a.estado.agua,0)
 assert.equal(a.estado.comida,2)
 a.estado.comida=1
 assert.ok(a.orden('agua'))
 assert.equal(a.estado.comida,1)
 assert.equal(a.estado.agua,3)
 assert.equal(a.orden('acariciar'),false)
 assert.ok(a.orden('llamar'))
 run(12,'maullar',i=>{
  if(i===44)Object.assign(ctrl.player,{x:6.55,z:6.27})
 })
 assert.ok(distancia(p,ctrl.player)<1.1)
 assert.equal(ctrl.moving,objeto)
 ctrl.moving=null
 assert.ok(a.orden('acariciar'))
 run(.85)
 assert.equal(a.id,'caricia')
 assert.equal(a.emocion,'mimosa')
})
test('La siesta recupera energía, aprende un rincón y responde a visitas cercanas',()=>{
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),memoria=new Map()
 const clave='invernadero.amiga.1.prueba'
 memoria.set(clave,JSON.stringify({hambre:.12,sed:.14,comida:1,agua:2,energia:.16}))
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>memoria.get(k),setItem:(k,v)=>memoria.set(k,v)}})
 try{
  const {a,run,p,barrio}=salon('prueba')
  assert.equal(a.estado.comida,1)
  assert.equal(a.estado.energia,.16)
  assert.ok(a.orden('descansar'))
  run(24,'siesta')
  const e=a.estado.energia
  run(26,'despertar')
  assert.ok(a.estado.energia>e+.35)
  a.guardar()
  const datos=JSON.parse(memoria.get(clave))
  assert.ok(Object.values(datos.sitios).some(v=>v>0))
  a.iniciar('prueba')
  assert.equal(a.estado.energia,datos.energia)
  a.encadenar([{id:'siesta',duracion:12}])
  run(.6)
  barrio.visitantes.push({x:p.x+.54,z:p.z})
  run(.4,'despertar')
  assert.equal(a.mirando,barrio.visitantes[0])
  assert.equal(a.emocion,'alerta')
 }finally{
  if(descriptor)Object.defineProperty(globalThis,'localStorage',descriptor)
  else delete globalThis.localStorage
 }
})
test('El exceso de caricias necesita una pausa y las partidas antiguas son compatibles',()=>{
 const estado={},mente=comportamiento(estado)
 mente.reiniciar({agua:99,comida:-1,sed:.63,hambre:NaN})
 assert.equal(estado.agua,3)
 assert.equal(estado.comida,0)
 assert.equal(estado.sed,.63)
 assert.equal(estado.hambre,.35)
 for(let i=0;i<3;i++)assert.equal(mente.acariciar(),true)
 assert.equal(mente.acariciar(),false)
 assert.equal(mente.emocion,'molesta')
 for(let i=0;i<20*60;i++)mente.actualizar(1/60,'pan',0,false,0)
 assert.equal(mente.emocion,'cansada')
 assert.equal(mente.acariciar(),true)
})

test('La cuadrícula espacial coincide con las huellas completas al girar los mesones',async()=>{
 const {plano}=await import('../../src/amiga/rutas.js')
 const {rect,touches,fijos,huellaMueble}=await import('../../src/physics.js')
 const objetos=new Map()
 for(let i=0;i<13;i++){
  const node=new T.Group()
  node.position.set(.72+(i*1.47)%7.16,0,1+(i*4.39)%7.59)
  node.rotation.y=i*1.22
  objetos.set(i,{node,id:i,type:'mesa',w:1.22,d:.57,h:.77})
 }
 const m=plano(objetos),todos=[...fijos,rect(.68,4.8,1.3,2.07),rect(8.1,8.56,.62,1.45),...[...objetos.values()].map(huellaMueble)]
 for(let i=0;i<5400;i++){
  const x=.31+(i*.131)%7.78,z=.31+(i*.5162)%8.98,r=[.12,.207,.29,.45,.5,.54][i%6]
  const libre=x>.31&&x<8.09&&z>.31&&z<9.29&&!todos.some(b=>touches(b,x,z,r))
  assert.equal(m.libre({x,z},r),libre)
 }
})
