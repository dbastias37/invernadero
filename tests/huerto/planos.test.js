import {repartir} from '../proveedor/repartir.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCampana} from '../../src/campana/index.js'
import {medir,mover,esquina,valido,inicialCajon,BANCAL,CAJON,pago} from '../../src/bancales/planos.js'
import {compatible,cotizar} from '../../src/bancales/catalogo.js'
import {listado} from '../../src/prologo/ofertas.js'
import {memoria} from '../campana/avanzada.js'

const b={w:4,d:3,x:14.8,z:3.8}
function local(){
 const almacen=memoria()
 let j=crearCampana({almacen})
 const accion=(tipo,datos)=>{
  const r=j.accion(tipo,datos)
  assert.ok(r.ok,r.mensaje)
  return j.leer()
 }
 const {id}=accion('nueva',{nombre:'El plano',fuente:'jardin',fisica:true})
 const guardar=mundo=>accion('bitacora',{id,mundo})
 guardar({prologo:{},compras:{meson:1,bandeja:1,tierra:1}})
 const plano=t=>guardar({...j.leer().mundo,trazado:t})
 const pedir=(id,precio)=>accion('encargarInsumos',{revision:j.leer().revision,lineas:[{id,precio}]}).envios.at(-1)
 const esperar=()=>{accion('vivero',{orden:{tipo:'tiempo',segundos:121}});repartir(j)}
 const abrir=({numero})=>{repartir(j);for(let paso=0;paso<4;paso++)accion('recibirEnvio',{numero,paso})}
 const instalar=t=>j.accion('vivero',{orden:{...t,tipo:'bancal',manual:true}})
 return {accion,plano,pedir,esperar,abrir,instalar,leer:()=>j.leer(),recargar(){j=crearCampana({almacen})}}
}
test('Trazado inverso, giros y ajuste a 5 cm sin deformar el original',()=>{
 const a=esquina({x:14.08,z:3.15}),op=esquina({x:15.58,z:4.41})
 assert.deepEqual(medir(a,op),b)
 assert.deepEqual(medir(op,a),b)
 assert.deepEqual(mover(b,{x:17.12,z:3.99},true),{w:3,d:4,x:17.1,z:4})
 assert.deepEqual(mover(mover(b,b,true),b,true),b)
 assert.deepEqual(medir({x:20,z:7},{x:10,z:1}),{w:8,d:4,x:18.4,z:6.2})
 assert.equal(valido({...b,w:5,d:5},BANCAL),false)
 assert.equal(valido(b,CAJON),false)
 assert.equal(valido(inicialCajon(),CAJON),true)
})
test('Conserva el pago al rotar en tránsito y al mover tras abrir. Instalación y consumo del kit atómicos',()=>{
 const l=local(),inicio=l.leer().saldo
 const oferta=e=>listado(e).find(t=>t.id==='bancal.medida')
 const {precio}=oferta(l.plano(b))
 assert.equal(l.leer().saldo,inicio)
 assert.equal(l.instalar(b).ok,false)
 const caja=l.pedir('bancal.medida',precio)
 assert.ok(oferta(l.leer()).bloqueada)
 const otro=mover(b,{x:16,z:4},true)
 l.plano(otro);l.recargar()
 assert.ok(compatible(otro,pago(l.leer(),BANCAL),cotizar(3,4,true)))
 assert.equal(compatible({...otro,w:2,d:6},pago(l.leer(),BANCAL),cotizar(2,6,true)),false)
 assert.equal(l.instalar(otro).ok,false)
 l.esperar();l.abrir(caja);l.recargar()
 assert.equal(oferta(l.leer()),undefined)
 assert.ok(l.leer().mundo.trazado.entregado)
 assert.equal(l.leer().vivero.medio?.bancales,undefined)
 const final={...otro,x:17,entregado:true}
 l.plano(final)
 assert.equal(l.instalar(otro).ok,false)
 assert.ok(l.instalar(final).ok)
 l.recargar()
 assert.equal(l.leer().vivero.kitPagado,undefined)
 assert.equal(l.leer().mundo.trazado,undefined)
 assert.equal(l.instalar(final).ok,false)
 assert.equal(l.leer().vivero.medio.bancales.length,1)
 assert.equal(l.leer().vivero.medio.bancales[0].x,17)
 assert.equal(l.leer().saldo,inicio-precio)
})
test('La devolución de una caja sellada conserva el dibujo y libera sus medidas',()=>{
 const l=local(),inicio=l.leer().saldo
 l.plano(b)
 const caja=l.pedir('bancal.medida',cotizar(4,3,true).total)
 l.esperar();l.accion('devolverEnvio',{numero:caja.numero})
 assert.equal(pago(l.leer(),BANCAL),undefined)
 assert.deepEqual(l.leer().mundo.trazado,b)
 assert.equal(l.leer().saldo,inicio)
 assert.ok(!listado(l.leer()).find(t=>t.id==='bancal.medida').bloqueada)
})
test('El pedido directo de cajón deja un plano independiente y espera al jugador',()=>{
 const l=local()
 l.plano(b)
 const caja=l.pedir('kit',125220)
 l.abrir(caja);l.recargar()
 assert.deepEqual(l.leer().mundo.planoCajon,{...inicialCajon(),entregado:true})
 assert.deepEqual(l.leer().mundo.trazado,b)
 assert.equal(l.leer().mundo.compras.kit,1)
 assert.equal(l.leer().vivero.medio?.kit||0,0)
})
test('El descuento de ampliación queda ligado al bancal original',()=>{
 const compra={plano:{w:4,d:3,amplia:1},precio:100000}
 assert.equal(compatible(b,compra,{total:100000,amplia:1}),true)
 assert.equal(compatible(b,compra,{total:80000,amplia:2}),false)
 assert.equal(compatible(b,compra,{total:100001,amplia:1}),false)
 assert.equal(compatible(b,{precio:100000},{total:100000}),true)
})
