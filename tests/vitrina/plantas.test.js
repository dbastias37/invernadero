import test from 'node:test'
import assert from 'node:assert/strict'
import {Group, Scene, Vector3, Box3} from 'three'
import {cultivos} from '../../src/estudio/cultivos.js'
import {fichas} from '../../src/estudio/fichas.js'
import {limpiar} from '../../src/estudio/malla.js'
import {crearVitrina, plantarVenta, reservados} from '../../src/vitrina/index.js'

function montaje(){
 const escena=new Scene(), objetos=new Map()
 for(const id of ['surco','arcilla-2','arcilla-0','marron-2','marron-0','pliegue','vivero-0','vivero-1','vivero-2','vivero-3','almaciguero']){
  const node=new Group()
  escena.add(node)
  const type=id==='almaciguero'?'bandeja':'greda'
  objetos.set(id,{id,node,type,shelves:[{}],w:.17,h:type==='bandeja'?.095:.153})
 }
 const vitrina=crearVitrina(escena,objetos)
 return {escena,objetos,vitrina}
}
const inicial=['lavandula_angustifolia','echeveria_elegans','tagetes_patula','solanum_lycopersicum_cherry','o003','o076']
const stock=inicial.map((especie,puesto)=>({id:'planta-'+puesto,especie,puesto}))

test('El stock se monta una vez sobre los tiestos, viaja con ellos y deja libre el apoyo tras vender',()=>{
 const {objetos,vitrina}=montaje()
 const maceta=objetos.get('arcilla-0'), apoyo=maceta.shelves
 vitrina.actualizar({restaurada:false,stock})
 assert.equal(maceta.node.children.length,0)
 const estado={restaurada:true,stock}
 vitrina.actualizar(estado)
 const ejemplar=maceta.node.children[0]
 assert.equal(maceta.cultivo.especie,stock[2].especie)
 assert.equal(maceta.shelves.length,0)
 assert.equal(ejemplar.position.y,.144)
 vitrina.actualizar({...estado,abierta:true})
 assert.equal(maceta.node.children.length,1)
 assert.equal(maceta.node.children[0],ejemplar)
 maceta.node.position.x=6
 vitrina.paso(.02)
 assert.equal(ejemplar.getWorldPosition(new Vector3()).x,6)
 let liberado=false
 ejemplar.children[0].geometry.addEventListener('dispose',()=>{liberado=true})
 vitrina.actualizar({...estado,stock:stock.filter(p=>p.puesto!==2)})
 assert.equal(maceta.node.children.length,0)
 assert.equal(maceta.cultivo,undefined)
 assert.equal(maceta.shelves,apoyo)
 assert.equal(liberado,true)
 vitrina.destruir()
 for(const {node} of objetos.values())assert.equal(node.children.length,0)
})

test('El mesón refleja el crecimiento y conserva dos celdas distintas del almácigo',()=>{
 const {objetos,vitrina}=montaje()
 const regar=(fase,dias)=>vitrina.actualizar({restaurada:true,pedidos:stock.map(p=>({...p,fase,dias,diasTotal:4,regada:true}))})
 const maceta=objetos.get('vivero-0'), bandeja=objetos.get('almaciguero')
 regar('recibido',4)
 assert.equal(maceta.node.children.length,0)
 regar('cultivo',4)
 assert.equal(maceta.cultivo.pose,0)
 regar('cultivo',2)
 const brote=maceta.cultivo.pose
 assert.ok(brote>0)
 regar('listo',0)
 assert.ok(maceta.cultivo.pose>brote)
 assert.equal(bandeja.node.children.length,2)
 assert.notEqual(...bandeja.node.children.map(p=>p.position.x))
 vitrina.actualizar(null)
 assert.equal(bandeja.node.children.length,0)
})

test('Los 303 ejemplares del banco se pueden cultivar, exhibir y entregar sin atravesar la base',()=>{
 const {objetos,vitrina}=montaje()
 const maceta=objetos.get('vivero-0')
 const banco=[...cultivos,...fichas]
 assert.equal(new Set(banco.map(f=>f.id)).size,303)
 for(const {id:especie} of banco){
  vitrina.actualizar({restaurada:true,pedidos:[{especie,id:'pedido',puesto:0,fase:'listo',dias:0,diasTotal:3}]})
  assert.ok(Number.isFinite(maceta.cultivo.altura),especie)
  const copa=maceta.node.children[0].children.at(-1)
  assert.ok(copa.isGroup,especie)
  let dibujados=0
  copa.traverse(m=>{
   if(!m.isMesh)return
   const {geometry:g}=m
   assert.ok(g.attributes.position.array.every(Number.isFinite),especie)
   g.computeBoundingBox()
   assert.ok(g.boundingBox.min.y*copa.scale.y+copa.parent.position.y>=.002,especie)
   dibujados+=g.index.count
  })
  assert.ok(dibujados>0,especie)
  vitrina.actualizar({restaurada:true,stock:[{id:'planta',especie,puesto:0}]})
  assert.equal(objetos.get('surco').cultivo.especie,especie)
  const entrega=plantarVenta(especie,'planta')
  const limites=new Box3().setFromObject(entrega,true)
  assert.ok(limites.min.y>=0&&limites.max.y>.17&&limites.max.y<.555,especie)
  if(especie==='o101')assert.ok(entrega.getObjectByName('Tutor de pasiflora'))
  if(especie==='x096')assert.ok(entrega.getObjectByName('Soporte de corcho'))
  if(especie==='x052')assert.ok(new Box3().setFromObject(entrega.children[1].children.at(-1),true).min.y<.145)
  limpiar(entrega)
 }
})

test('La siembra respeta un tiesto ya apilado y usa otra celda del almácigo',()=>{
 const {objetos,vitrina}=montaje()
 const base=objetos.get('vivero-0'), superior=objetos.get('vivero-1')
 superior.parent=base
 superior.level=0
 base.shelves[0].clear=.55
 vitrina.actualizar({restaurada:true,pedidos:stock.map(p=>({...p,fase:'listo'}))})
 assert.equal(base.node.children.length,0)
 assert.equal(base.shelves.length,1)
 const bandeja=objetos.get('almaciguero')
 assert.equal(bandeja.node.children.length,3)
 assert.equal(new Set(bandeja.node.children.map(n=>n.position.toArray().join(','))).size,3)
})

test('El pedido, la vitrina y el cliente conservan la misma variante botánica',()=>{
 const {objetos,vitrina}=montaje()
 const planta='planta-especial', especie='lavandula_angustifolia'
 const pedido={id:'pedido-1',planta,puesto:0,fase:'listo',especie}
 const forma=o=>o.children.at(-1).children.at(-1).children[0].geometry.attributes.position.array
 vitrina.actualizar({restaurada:true,pedidos:[pedido]})
 const tallos=forma(objetos.get('vivero-0').node)
 vitrina.actualizar({restaurada:true,stock:[{id:planta,puesto:0,especie}]})
 assert.deepEqual(forma(objetos.get('surco').node),tallos)
 const entrega=plantarVenta(especie,planta)
 assert.deepEqual(forma(entrega),tallos)
 assert.throws(()=>plantarVenta('desconocida',planta),RangeError)
})

test('El notebook y los pedidos de tienda no ocupan la misma celda ni duplican una planta',()=>{
 const {objetos,vitrina}=montaje()
 vitrina.actualizar({restaurada:true,stock:stock.map(p=>({...p,origen:'vivero'}))})
 for(const {node} of objetos.values())assert.equal(node.children.length,0)
 const celdas=[...reservados].filter(k=>k.startsWith('celda-')).sort()
 assert.deepEqual(celdas,['celda-1','celda-10','celda-2','celda-4','celda-7','celda-9'])
 vitrina.actualizar({restaurada:true,stock,pedidos:stock.map(p=>({...p,id:'pedido-'+p.id,fase:'listo'}))})
 for(const [id,o] of objetos){
  if(id==='almaciguero')continue
  assert.ok(reservados.has(id))
  assert.equal(o.node.children.length,1)
 }
})

test('El retiro de un cultivo del notebook conserva la variedad y la semilla visual',()=>{
 const pedido={id:'vivero-34',semillaVisual:74129,variante:1}
 const azul=plantarVenta('o101',{...pedido,variante:0})
 const blanca=plantarVenta('o101',pedido)
 const segunda=plantarVenta('o101',{...pedido,id:'otro'})
 const malla=o=>o.children.at(-1).children.at(-1).children[0].geometry.attributes
 assert.notDeepEqual(malla(azul).color.array,malla(blanca).color.array)
 assert.deepEqual(malla(blanca).position.array,malla(segunda).position.array)
 for(const o of [azul,blanca,segunda])limpiar(o)
})
