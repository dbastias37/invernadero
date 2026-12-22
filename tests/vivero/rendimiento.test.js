import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {controlSombras} from '../../src/sombras.js'
import {huerto} from '../../src/vivero/escena.js'
import {catalogo} from '../../src/vivero/catalogo.js'

function ejemplo(claves,edad=7){
 const espacios=new Map(),plantas={}
 for(const [i,clave] of claves.entries()){
  const lugar='maceta-'+i
  espacios.set(lugar,{o:{node:new Group()},y:.17,x:0,z:0,r:.12})
  plantas[lugar]={id:i+1,lugar,clave,edad,agua:60,semillaVisual:982+i,variante:0}
 }
 const mundo=huerto({espacios})
 mundo.sincronizar({plantas})
 return {mundo,plantas}
}
function triangulos(g){
 let n=0
 g.traverseVisible(o=>{
  if(!o.isMesh)return
  const {index,drawRange}=o.geometry
  n+=Math.min(drawRange.count,index?.count??o.geometry.attributes.position.count)/3
 })
 return n
}

test('La portada estática reutiliza el mapa. Cambiar vista, hora o puerta lo renueva',()=>{
 const mapa={autoUpdate:true},decidir=controlSombras(mapa)
 function frame(t,modo='portada',hora=18.85,puerta=0){
  mapa.needsUpdate=false
  decidir(t,modo,hora,puerta,false)
  return mapa.needsUpdate
 }
 assert.equal(mapa.autoUpdate,false)
 assert.equal(frame(0),true)
 assert.equal(frame(5000),false)
 assert.equal(frame(5016,'portada',18.85,.5),true)
 assert.equal(frame(5032,'notebook',8),true)
 assert.equal(frame(5432,'notebook',8.003),false)
 assert.equal(frame(5532,'notebook',8.004),true)
 assert.equal(frame(5548,'recorrido',8.004),true)
 assert.equal(frame(5564,'recorrido',14),true)
})

test('18 adultas reducen la carga al alejarse sin reconstruir al volver',()=>{
 const {mundo}=ejemplo(Array.from({length:18},(_,i)=>['O001','F019','F030','O021','F001','O002'][i%6]))
 const cam={position:new Vector3()},original=[...mundo.vistos.values()].map(v=>v.g)
 function mirar(x){
  cam.position.x=x
  mundo.detalle(cam)
  return original.reduce((n,g)=>n+triangulos(g),0)
 }
 const cerca=mirar(1),lejos=mirar(4)
 assert.ok(cerca<500000)
 assert.ok(lejos<cerca*.6)
 assert.equal(mirar(2.4),lejos)
 assert.equal(mirar(1),cerca)
 assert.equal(mirar(2.4),cerca)
 for(const [i,v] of [...mundo.vistos.values()].entries())assert.equal(v.g,original[i])
 mundo.sincronizar({plantas:{}})
})

test('Las mallas lejanas de todo el catálogo conservan índices válidos y reversibles',()=>{
 const cam={position:new Vector3()}
 for(const e of catalogo){
  const {mundo}=ejemplo([e.clave])
  const g=mundo.vistos.get('maceta-0').g,n=triangulos(g)
  cam.position.x=6;mundo.detalle(cam)
  assert.ok(triangulos(g)<=n&&triangulos(g)>0,e.clave)
  g.traverse(o=>{
   if(!o.isMesh)return
   const {index,attributes,drawRange}=o.geometry
   if(!index)return
   assert.equal(index.count%3,0,e.clave)
   if(drawRange.start)assert.equal(drawRange.start+drawRange.count,index?.count??o.geometry.attributes.position.count,e.clave)
   for(const i of index.array)if(i>=attributes.position.count)assert.fail(e.clave)
  })
  cam.position.x=0;mundo.detalle(cam)
  assert.equal(triangulos(g),n,e.clave)
  mundo.sincronizar({plantas:{}})
 }
})

test('Se reparte el crecimiento, se sustituye la revisión pendiente y una venta se aplica de inmediato',()=>{
 const {mundo,plantas}=ejemplo(['F030','O001','F019'],6)
 const edades=()=>[...mundo.vistos.values()].map(v=>[...v.edades.values()][0]).sort()
 for(const p of Object.values(plantas))p.edad=6.1
 mundo.sincronizar({plantas},true)
 assert.deepEqual(edades(),[6,6,6])
 mundo.paso(.016)
 assert.deepEqual(edades(),[6,6,6.1])
 delete plantas['maceta-2']
 plantas['maceta-1']={...plantas['maceta-1'],edad:6.2}
 mundo.sincronizar({plantas},true)
 assert.equal(mundo.vistos.size,2)
 mundo.paso(.016)
 assert.deepEqual(edades(),[6.1,6.2])
 mundo.paso(10)
 for(const v of mundo.vistos.values())assert.equal(v.animaciones.length,0)
 assert.equal(mundo.vistos.size,2)
 mundo.sincronizar({plantas:{}})
})
