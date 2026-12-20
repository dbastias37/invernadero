import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group} from 'three'
import {installation} from '../../src/site.js'
import {sedeActiva,rect,conAnexo,cambiarLocal,despejarVisita,fijos,overlap,touches,walls,footprint} from '../../src/physics.js'
import {servicios,locales} from '../../src/barrios/plantas.js'

test('Los sólidos de cada local se retiran al viajar sin perder equipos o bloquear puertas',()=>{
 const extra=rect(12,2,.5,.5),n=walls.length
 walls.push(extra)
 try{
  for(const sede of ['hoja','placita','pasaje','placita','hoja']){
   cambiarLocal(sede,true)
   assert.equal(sedeActiva,sede)
   assert.equal(fijos.length,Object.keys(servicios).length+locales[sede].fijos.length)
   assert.equal(walls.length,n+1+fijos.length)
   assert.ok(walls.includes(extra))
   for(const [x,z] of [[0,4.8],[1,4.8],[8.4,8.6],[7.2,8.6],[19.6,8.6]])assert.ok(!walls.some(b=>touches(b,x,z)))
   assert.equal(walls.some(b=>touches(b,1,.74)),sede==='pasaje')
   assert.equal(walls.some(b=>touches(b,7.57,5.3)),sede==='placita')
   for(const {x,z} of fijos){
    const p={x,z}
    despejarVisita(p,()=>[])
    assert.ok(!walls.some(b=>touches(b,p.x,p.z)))
    assert.equal(p.x>8.4,x>8.4)
   }
  }
 }finally{cambiarLocal('hoja',false);walls.splice(walls.indexOf(extra),1)}
 assert.equal(walls.length,n)
})
test('Las patas del módulo de lavado giran con la caja y se liberan en la sede sin módulo',()=>{
 const o={id:'mostrador',moduloLavado:{visible:true}},base=rect(4.3,2.43,.78,4.22,Math.PI/2)
 assert.ok(touches(conAnexo(o,base),1.67,2.43))
 o.moduloLavado.visible=false
 assert.ok(!touches(conAnexo(o,base),1.67,2.43))
})
test('Migrar un plano anterior conserva las cargas y aparta la maceta del nuevo muelle',()=>{
 const anterior=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),datos=new Map()
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{setItem:(k,v)=>datos.set(k,v),getItem:k=>datos.get(k)??null}})
 try{
  const scene=new Scene(),objetos=new Map()
  function crear(id,x,z,w,d,parent){
   const node=new Group()
   ;(parent?.node||scene).add(node)
   node.position.set(x,parent?1:0,z)
   const o={id,w,d,node,parent,level:0,shelves:[{y:1}],kind:parent?'small':'large'}
   objetos.set(id,o)
   return o
  }
  crear('agua',11.7,7.15,1,.7)
  const soporte=crear('vitrina-1',.81,2.26,.54,2.05)
  const hija=crear('cacao',.05,.14,.15,.15,soporte)
  const suelo=crear('patio',5.67,8.65,.3,.3)
  const sitio=installation(objetos,scene)
  sitio.seleccionar('id');sitio.save()
  const clave='invernadero.segunda-hoja.local.id.pasaje'
  const viejo=JSON.parse(datos.get('invernadero.segunda-hoja.local.id'))
  delete viejo.planta
  datos.set(clave,JSON.stringify(viejo))
  sitio.seleccionar('id.pasaje')
  assert.equal(soporte.node.position.z,2.68)
  assert.equal(hija.node.parent,soporte.node)
  assert.equal(hija.node.position.z,.14)
  assert.ok(!fijos.some(b=>overlap(b,footprint(suelo))))
  soporte.node.position.x=1.08
  sitio.save();sitio.seleccionar('id');sitio.seleccionar('id.pasaje')
  assert.equal(soporte.node.position.x,1.08)
  assert.equal(JSON.parse(datos.get(clave)).planta,'pasaje')
 }finally{
  if(anterior)Object.defineProperty(globalThis,'localStorage',anterior)
  else delete globalThis.localStorage
  cambiarLocal('hoja',false)
 }
})
