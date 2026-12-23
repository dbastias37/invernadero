import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogo} from '../../src/vivero/catalogo.js'
import {detalleCultivo} from '../../src/vivero/detalle.js'
import {zonasPoda,limpiar} from '../../src/estudio/malla.js'
import {copa} from '../../src/poda/motor.js'
import {aplicarPoda,zonasVisibles} from '../../src/poda/follaje.js'
import {colgantes} from '../../src/aereas/catalogo.js'
import {follaje} from '../../src/aereas/follaje.js'

// Tanto los índices cercanos como los lejanos deben omitir el corte, sin
// desactivar el lote entero ni reordenar los vértices usados para crecer.
function verificar(g,p,id){
 let afectados=0
 const piezas=zonasVisibles(g,p),z=piezas.get(id)
 assert.ok(z,p.clave+' falta '+id)
 const antes=z.partes.map(({obj})=>obj.geometry.index.count)
 p.hojasCortadas=[id]
 aplicarPoda(g,p)
 const nuevas=zonasVisibles(g,p)
 assert.equal(nuevas.size,piezas.size-1,p.clave)
 assert.ok(!nuevas.has(id))
 for(const [i,{obj}] of z.partes.entries()){
  afectados+=antes[i]-obj.geometry.index.count
 }
 assert.ok(afectados>0,p.clave+' sin triángulos '+id)
 detalleCultivo(g)
 for(const {obj,ini,fin} of z.partes){
  assert.ok(!obj.geometry.index.array.some(i=>i>=ini&&i<fin),p.clave+' reapareció en otro nivel de detalle')
 }
 limpiar(g)
}

test('Cada especie cultivable comparte las mismas piezas en el visor y en la tienda',()=>{
 for(const e of catalogo){
  const p={clave:e.clave,semillaVisual:5635,variante:0,edad:6,agua:e.humedad[1]-1}
  const g=copa(p),zonas=zonasVisibles(g,p)
  assert.ok(zonas.size>=2,e.clave+' sin alternativa de corte')
  g.traverse(m=>{
   const piezas=zonasPoda.get(m.geometry)||[]
   assert.equal(new Set(piezas.map(x=>x.id)).size,piezas.length,e.clave+' identificador duplicado')
   let anterior=0
   for(const {ini,fin,id} of piezas){
    assert.ok(typeof id==='string'&&ini>=anterior&&fin>ini&&fin<=m.geometry.attributes.position.count,e.clave)
    anterior=fin
   }
  })
  const visor=copa(p,true)
  assert.deepEqual(new Set(zonasVisibles(visor,p).keys()),new Set(zonas.keys()),e.clave+' visor')
  limpiar(visor)
  verificar(g,p,[...zonas.keys()][Math.floor(zonas.size/2)])
 }
})

test('En las nueve colgantes la poda de hojas conserva las caras y nudos de las guías',()=>{
 for(const clave of colgantes){
  const p={lugar:'aerea-1-0',clave,semillaVisual:532,variante:0,edad:6,agua:60}
  const {g}=follaje(p,.10)
  const z=zonasVisibles(g,p)
  assert.ok(z.size>=2)
  const id=[...z.keys()][3]
  verificar(g,p,id)
  const cerca=follaje(p,.10,1.65,false,true)
  assert.ok(!zonasVisibles(cerca.g,p).has(id))
  let cara=0
  for(const t of cerca.tramos){
   assert.equal(t.cara,cara)
   assert.ok(t.hasta>t.cara)
   cara=t.hasta
  }
  assert.equal(cara*3,cerca.mesh.geometry.index.count)
  limpiar(cerca.g)
 }
})
