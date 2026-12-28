import test from 'node:test'
import assert from 'node:assert/strict'
import {agenda,diarias,semanales,incluye,cotizar} from '../../src/prologo/promociones.js'
import {semillas} from '../../src/prologo/pedido.js'
import {producto as jardin,macetas,paneles} from '../../src/jardineras/catalogo.js'
import {producto as aerea} from '../../src/aereas/catalogo.js'
import {semillero} from '../campana/avanzada.js'
import {repartir} from '../proveedor/repartir.js'
import {crearCampana} from '../../src/campana/index.js'

test('Agenda · 48 días y 16 semanas sin repetir, independientes de la partida y estables al cargar',()=>{
 const todos=[...diarias,...semanales]
 assert.equal(new Set(todos.map(p=>p.titulo)).size,64)
 const ordenes=new Set()
 for(const id of ['Balcón','Rosas','Sucursal C','21']){
  const dias=Array.from({length:240},(_,i)=>agenda({id,dia:i+1}))
  ordenes.add(dias.map(([p])=>p.codigo).join())
  assert.equal(new Set(dias.slice(0,48).map(([p])=>p.codigo)).size,48)
  assert.equal(new Set(dias.slice(0,112).map(([,s])=>s.codigo)).size,16)
  for(let i=1;i<dias.length;i++){
   const [hoy,semana]=dias[i]
   assert.notEqual(hoy.codigo,dias[i-1][0].codigo)
   assert.equal(semana.codigo===dias[i-1][1].codigo,i%7!==0)
   assert.deepEqual(agenda({id,dia:i+1,saldo:0,cliente:{},vivero:{},mercado:{xp:0}}),dias[i])
  }
 }
 assert.equal(ordenes.size,4)
})
test('Surtido · las 64 selecciones tienen productos en el nivel inicial y nunca se acumulan',()=>{
 const semillasIniciales=semillas({}).filter(q=>!q.bloqueada)
 const demo=new Set(['O001','O021','F001','F019','F030','O082','X001','X020','X002'])
 const lista=[...semillasIniciales.filter(q=>demo.has(q.clave)),...macetas.map(m=>jardin(m.i,null)),...paneles.map(p=>jardin(null,p.i)),...[0,21,32,42].map(i=>aerea(i))]
 for(const p of [...diarias,...semanales]){
  const compra=lista.find(q=>incluye(p,q))
  assert.ok(compra,p.titulo)
  const n=p.min==='par'?2:p.min
  const lote=Array(n).fill(compra)
  assert.equal(cotizar(lote.slice(1),[p]).ahorro,0)
  const r=cotizar(lote,[p])
  assert.ok(r.ahorro>0&&r.pagos.every(x=>x>0&&Number.isInteger(x)))
  assert.equal(r.total,r.subtotal-r.ahorro)
 }
 for(const q of lista.concat(macetas.flatMap(m=>paneles.map(p=>jardin(m.i,p.i))))){
  assert.ok(!diarias.some(p=>incluye(p,q))||!semanales.some(p=>incluye(p,q)))
 }
})
test('La segunda unidad rebaja la más barata por pareja. No afecta el resto del pedido',()=>{
 const p=diarias.find(d=>d.min==='par')
 const productos=[1290,2990,2990,1000,490].map(precio=>({id:p.claves[0]+'-0',precio}))
 const r=cotizar([...productos,{id:'meson',precio:169000}],[p])
 assert.deepEqual(r.pagos,[1290,2990,2990-Math.round(2990*p.pct/100),1000-10*p.pct,490,169000])
})
test('Proveedor · recalcula el descuento, conserva el importe en la caja y devuelve lo pagado',()=>{
 const {j,almacen}=semillero(),e=j.leer()
 const [hoy,semana]=agenda(e)
 const producto=semillas(e).find(q=>!q.bloqueada&&incluye(hoy,q))
 const panel=jardin(null,+semana.claves[0])
 const lineas=[producto,producto,producto,panel,panel,panel]
 const r=cotizar(lineas,[hoy,semana])
 assert.equal(r.aplicadas.length,2)
 const pedir=(lista,totalMostrado)=>j.accion('encargarInsumos',{lineas:lista,totalMostrado,revision:e.revision})
 assert.equal(pedir(lineas,r.total-1).ok,false)
 assert.equal(pedir([{...producto,precio:1}],1).ok,false)
 assert.equal(j.leer().saldo,e.saldo)
 const orden=pedir(lineas,r.total)
 assert.ok(orden.ok,orden.mensaje)
 const otra=crearCampana({almacen})
 assert.equal(otra.leer().saldo,e.saldo-r.total)
 assert.deepEqual(otra.leer().envios.flatMap(s=>s.items.map(p=>p.precio)),r.pagos)
 assert.ok(otra.accion('vivero',{orden:{tipo:'tiempo',segundos:180}}).ok)
 repartir(otra)
 for(const q of otra.leer().envios){
  assert.ok(otra.accion('devolverEnvio',{numero:q.numero}).ok)
  assert.equal(otra.accion('devolverEnvio',{numero:q.numero}).ok,false)
 }
 assert.equal(otra.leer().saldo,e.saldo)
})

