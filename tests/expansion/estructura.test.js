import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group} from 'three'
import {cotizar,recuperar} from '../../src/expansion/presupuesto.js'
import {ajustarTestero,testero,walls,validGround,connected,rect,walk,makePlayer} from '../../src/physics.js'
import {installation} from '../../src/site.js'

test('Cuatro presupuestos sucesivos, con todos sus hitos, medidas y tope de compra',()=>{
 const hitos=[
  {grupos:2,cajon:true},{cosecha:true,floracion:true},{encargoMultiple:true,aislamiento:true},{subgrupos:6,riego:true}
 ]
 const precios=[1150000,1450000,1850000,2350000]
 const areas=[138.24,161.28,184.32,207.36]
 let pagado=0
 for(const [i,h] of hitos.entries()){
  const d=recuperar({modulos:5+i})
  assert.equal(cotizar(d).faltas.length,2)
  for(const [k,v] of Object.entries(h))assert.equal(cotizar(d,{[k]:v}).faltas.length,1)
  const p=cotizar(d,h)
  assert.deepEqual(p.faltas,[])
  assert.equal(p.precio,precios[i]);assert.equal(p.numero,i+1)
  assert.equal(+p.area.toFixed(2),areas[i]);assert.equal(+p.extra.toFixed(2),23.04)
  pagado+=p.precio
 }
 const final=cotizar({modulos:9})
 assert.equal(pagado,6800000)
 assert.equal(final.total,288)
 assert.equal(final.fin,true)
 assert.equal(final.precio,undefined)
 assert.equal(final.extra,0)
})

test('Se conservan acabados y sombras recogidas. El tramo nuevo usa vidrio recuperado',()=>{
 const d=recuperar({modulos:6,vidrios:{1:.86,3:.76,8:.76},sombras:{0:0,1:.33,3:9,8:.4}})
 assert.deepEqual(d.vidrios,{0:.62,1:.86,2:.62,3:.76,4:.62,5:.62})
 assert.deepEqual(d.sombras,{0:0,1:.33,3:.4})
 assert.equal(recuperar({modulos:10}).modulos,5)
})

test('El pasillo llega a cada fondo. Se puede caminar y colocar allí, sin atravesar paños',()=>{
 try{
  const muros=walls.slice()
  const a=makePlayer();a.x=19;a.z=8.6
  for(const [i,x] of [20.4,22.8,25.2,27.6,30].entries()){
   ajustarTestero(5+i)
   assert.equal(testero,x)
   assert.equal(muros[0].x,x);assert.equal(muros[2].w,x)
   assert.equal(validGround(rect(x-1,5,1,1),[],a),true)
   assert.equal(validGround(rect(x-1,8.6,1,1),[],a),false)
   assert.equal(validGround(rect(x+.5,4,.7,.7),[],a),false)
   for(let j=0;j<300;j++)walk(a,1,0,muros,4.6)
   assert.ok(x-a.x>.33&&x-a.x<.45)
   assert.ok(connected([],a))
   assert.ok(!connected([rect(x-2,4.8,1,9.6)],a))
  }
  assert.throws(()=>ajustarTestero(10),RangeError);assert.equal(testero,30)
 }finally{ajustarTestero(5)}
})

test('Planos anteriores conservan sus apoyos. Los bancales y macetas nuevos se recuperan por local al recargar',()=>{
 const antes=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 const origen=new Map()
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  setItem:(k,v)=>origen.set(k,v),getItem:k=>origen.get(k)??null,removeItem:k=>origen.delete(k)
 }})
 function crear(extra){
  const scene=new Scene(),items=new Map()
  function agregar(id,x,z,ampliable=false,parent=null){
   const node=new Group()
   ;(parent?.node||scene).add(node)
   node.position.set(x,parent?.shelves[0].y||0,z)
   const o={id,node,parent,kind:parent?'small':'large',shelves:[{y:1}],level:0,ampliable}
   items.set(id,o);return o
  }
  const agua=agregar('agua',11.4,3),mesa=agregar('mesa',14,4)
  const planta=agregar('planta',-.2,.07,false,mesa)
  if(extra){
   for(let i=1;i<=16;i++)agregar('bancal-'+i,12,4,true)
   agregar('maceta',.2,-.2,true,mesa)
  }
  return {sitio:installation(items,scene),agua,mesa,planta,items}
 }
 try{
  const antiguo=crear(false)
  antiguo.sitio.seleccionar('central')
  antiguo.agua.fixed=true;antiguo.mesa.node.position.x=18.36
  antiguo.sitio.save()
  const nueva=crear(true)
  nueva.sitio.seleccionar('central')
  assert.equal(nueva.agua.fixed,true);assert.equal(nueva.mesa.node.position.x,18.36)
  assert.equal(nueva.planta.parent,nueva.mesa);assert.equal(nueva.planta.node.parent,nueva.mesa.node)
  const bancal=nueva.items.get('bancal-16')
  bancal.node.position.set(29.21,0,5);nueva.mesa.node.position.x=25.62
  nueva.items.get('maceta').node.position.z=.31
  nueva.sitio.save()
  nueva.sitio.seleccionar('costa');assert.equal(bancal.node.position.x,12)
  const cargada=crear(true)
  cargada.sitio.seleccionar('central')
  assert.equal(cargada.items.get('bancal-16').node.position.x,29.21)
  assert.equal(cargada.items.get('maceta').node.position.z,.31)
  assert.equal(cargada.mesa.node.position.x,25.62)
  assert.equal(cargada.planta.node.parent,cargada.mesa.node)
 }finally{
  if(antes)Object.defineProperty(globalThis,'localStorage',antes)
  else delete globalThis.localStorage
 }
})
