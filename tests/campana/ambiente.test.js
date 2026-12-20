import {test} from 'node:test'
import assert from 'node:assert/strict'
import {clima} from '../../src/meteorologia.js'
import {catalogo} from '../../src/vivero/catalogo.js'
import {tejido} from '../../src/vivero/escena.js'
import {transicion} from '../../src/vivero/transicion.js'
import {limpiar} from '../../src/estudio/malla.js'

test('El tiempo varía por campaña y se recupera con el reloj',()=>{
 const tipos=new Set()
 for(let i=0;i<96;i++){
  const c=clima('jardín',1+Math.floor(i/24),i%24+.1)
  assert.deepEqual(c,clima('jardín',1+Math.floor(i/24),i%24+.1))
  tipos.add(c.tipo)
 }
 assert.equal(tipos.size,5)
 assert.equal(clima('A',2,10,'sol').nubes,0)
 const paso=Array.from({length:120},(_,i)=>clima('A',2,10+i/120,'parcial').sol)
 assert.equal(Math.min(...paso),.65)
 assert.equal(Math.max(...paso),1)
 for(const k of ['sol','parcial','garua','lluvia','tormenta'])
  assert.equal(clima('A',1,10,k).gotea,['lluvia','tormenta'].includes(k))
})
test('Las 303 especies interpolan sus mallas sin deformaciones no finitas',()=>{
 assert.equal(catalogo.length,303)
 for(const e of catalogo){
  const generar=pose=>tejido(e,{pose,lod:1,variante:0,semillaVisual:71,estres:0},true)
  const a=generar(5.96),b=generar(6.01)
  const paso=transicion(a,b,2)
  limpiar(a)
  assert.equal(paso(1),false,e.clave)
  b.traverse(m=>{
   if(!m.morphTargetInfluences)return
   assert.equal(m.morphTargetInfluences[0],.5,e.clave)
   for(const [k,[attr]] of Object.entries(m.geometry.morphAttributes)){
    assert.equal(attr.count,m.geometry.attributes[k].count,e.clave)
    assert.ok(attr.array.every(Number.isFinite),e.clave)
   }
  })
  assert.equal(paso(1),true,e.clave)
  b.traverse(m=>assert.ok(!m.userData.retirar,e.clave))
  limpiar(b)
 }
})
