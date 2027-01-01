import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {catalogo} from '../../src/vivero/catalogo.js'
import {colgantes} from '../../src/aereas/catalogo.js'
import {follaje} from '../../src/aereas/follaje.js'
import {formas} from '../../src/estudio/formasHojas.js'
import {perfiles} from '../../src/estudio/perfilesHojas.js'
import {conectar,limbos} from '../../src/estudio/cuticula.js'
import {limpiar,Malla,v} from '../../src/estudio/malla.js'

test('Cada especie del catálogo tiene controles de forma activos',()=>{
 assert.deepEqual(Object.keys(formas),catalogo.map(e=>e.clave))
 for(const [clave,f] of Object.entries(formas)){
  assert.ok(Object.values(f).every(Number.isFinite),clave)
  assert.ok(Object.values(f).some(x=>x!==0),clave)
 }
})

function lamina(semilla){
 const m=new Malla(1),g=new Group()
 m.epidermis('F038',semilla,6)
 m.banda(8,10,(u,phi,j)=>m.punto(v((j<5?j:9-j)-2,0,u*6),0xffffff))
 m.limbo('prueba','doble')
 const geo=m.montar(g).geometry
 assert.deepEqual(Object.keys(geo.attributes).sort(),['color','foliar','normal','position'])
 const a=geo.attributes.position.array
 limpiar(g)
 return a
}
test('La lámina doble conserva la base, la punta y ambos bordes con cada semilla',()=>{
 const a=lamina(71),b=lamina(72)
 assert.deepEqual(a,lamina(71))
 assert.notDeepEqual(a,b)
 for(const p of [a,b]){
  for(const i of [0,8])for(let j=0;j<10;j++){
   const k=3*(i*10+j)
   assert.deepEqual([...p.subarray(k,k+3)],[(j<5?j:9-j)-2,0,i*.75])
  }
  for(let i=1;i<8;i++)for(const j of [0,4]){
   const k=3*(i*10+j),h=3*(i*10+9-j)
   assert.deepEqual(p.subarray(k,k+3),p.subarray(h,h+3))
  }
 }
})

test('Las variantes colgantes se modelan tanto en el recorrido como en la lupa',()=>{
 for(const clave of colgantes)for(const detalle of [false,true]){
  const {mesh,g}=follaje({clave,edad:6,semillaVisual:72,variante:0},.1,1.25,false,detalle)
  const geo=mesh.geometry
  assert.ok(geo.attributes.foliar&&geo.attributes.position.array.every(Number.isFinite),clave)
  if(!detalle){
   const zonas=limbos.get(geo)
   assert.ok(zonas.length,clave)
   for(const z of zonas)assert.ok(z.tipo==='plana'?formas[clave].copa:formas[clave].volumen,clave)
  }
  limpiar(g)
 }
})

test('Sólo el espatifilo y la calatea añaden los pliegues finos al sombreado',()=>{
 for(const {clave} of catalogo){
  const s={uniforms:{},vertexShader:'',fragmentShader:''}
  conectar(s,perfiles[clave])
  assert.equal(s.uniforms.canalesHoja.value,clave==='O080'?13:clave==='O084'?9:0,clave)
 }
})
