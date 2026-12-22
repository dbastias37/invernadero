import test from 'node:test'
import assert from 'node:assert/strict'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
import {hitos} from '../../src/campana/red.js'
import {equipos,recibirEquipo} from '../../src/expansion/tienda.js'
import {cuidar} from '../../src/cuidados/motor.js'

const catalogo=e=>equipos({mundo:e.campana.mundo,vivero:e.vivero,hitos:hitos(e)})
const buscar=(e,sku)=>catalogo(e).find(q=>q.id===sku)

test('el proveedor acredita carro, goteo y recargas sin volver a cobrar',()=>{
 const e=structuredClone(ejemplo.estado),s=e.vivero,m=e.campana.mundo
 delete m.compras['salud.carro']
 delete m.compras['salud.goteo']
 delete s.riego
 delete s.cuidados
 const antes=[s.saldo,e.logistica.saldoCLP]
 const lista=catalogo(e)
 assert.equal(lista.length,new Set(lista.map(x=>x.id)).size)
 assert.ok(lista.every(x=>x.precio>0&&x.detalle&&x.modelo&&x.categoria&&x.donde))
 assert.throws(()=>recibirEquipo(e,'salud.recarga.N'))
 recibirEquipo(e,'salud.carro')
 assert.equal(s.cuidados.stock.N,12)
 assert.throws(()=>recibirEquipo(e,'salud.carro'))
 assert.throws(()=>recibirEquipo(e,'salud.recarga.N'))
 for(const k of ['N','oidio']){
  s.cuidados.stock[k]=0
  recibirEquipo(e,'salud.recarga.'+k)
  assert.equal(s.cuidados.stock[k],12)
  assert.throws(()=>recibirEquipo(e,'salud.recarga.'+k))
 }
 recibirEquipo(e,'salud.goteo')
 assert.equal(s.riego,true)
 assert.equal(s.cuidados.abierto,false)
 cuidar(s,{accion:'riego'})
 assert.equal(s.cuidados.abierto,true)
 assert.throws(()=>recibirEquipo(e,'salud.goteo'))
 assert.deepEqual([s.saldo,e.logistica.saldoCLP],antes)
})

test('cada ampliación añade un tramo, los vidrios conservan el orden de calidad y la sombra es única',()=>{
 const e=structuredClone(ejemplo.estado),m=e.campana.mundo
 assert.equal(buscar(e,'foco.hps').bloqueada,false)
 assert.equal(buscar(e,'ampliacion.1').precio,1150000)
 assert.throws(()=>recibirEquipo(e,'techo.alta.6'))
 recibirEquipo(e,'ampliacion.1')
 assert.throws(()=>recibirEquipo(e,'ampliacion.1'))
 assert.equal(m.expansion.modulos,6)
 recibirEquipo(e,'techo.restaurado.6')
 assert.equal(m.expansion.vidrios[5],.76)
 recibirEquipo(e,'techo.alta.6')
 assert.equal(m.expansion.vidrios[5],.86)
 assert.throws(()=>recibirEquipo(e,'techo.restaurado.6'))
 recibirEquipo(e,'mejora.sombra.6')
 assert.equal(m.expansion.sombras[5],.4)
 assert.throws(()=>recibirEquipo(e,'mejora.sombra.6'))
 recibirEquipo(e,'foco.hps')
 recibirEquipo(e,'foco.hps');assert.equal(m.compras['foco.hps'],2)
 const n=m.compras['foco.panel']||0
 recibirEquipo(e,'foco.panel')
 assert.equal(m.compras['foco.panel'],n+1)
})
