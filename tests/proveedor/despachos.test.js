import {repartir} from '../proveedor/repartir.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {semillero} from '../campana/avanzada.js'
import {crearCampana} from '../../src/campana/index.js'
import {historial} from '../../src/prologo/ofertas.js'
const pedir=(j,lineas,revision=j.leer().revision)=>j.accion('encargarInsumos',{lineas,revision})
const esperar=(j,segundos)=>j.accion('vivero',{orden:{tipo:'tiempo',segundos}})
const abrir=(j,q,paso)=>j.accion('recibirEnvio',{numero:q.numero,paso})
const compostera={id:'compostera',precio:42990},tierra={id:'tierra',precio:9990}
test('Proveedor · agrupa plazos en un solo viaje, admite dos sacos y reanuda la solapa tras recargar',()=>{
 const {j,almacen}=semillero()
 const {saldo,revision,vivero}=j.leer()
 const orden=[compostera,tierra,tierra]
 assert.ok(pedir(j,orden).ok)
 assert.equal(pedir(j,orden,revision).ok,false)
 const [equipo,sacos]=j.leer().envios
 assert.equal(sacos.items.length,2)
 assert.equal(abrir(j,sacos,0).ok,false)
 assert.ok(esperar(j,180).ok)
 assert.equal(abrir(j,equipo,0).ok,false)
 repartir(j)
 assert.ok(abrir(j,sacos,0).ok)
 assert.ok(j.accion('recibirEnvio',{numero:sacos.numero,paso:1,primeraSolapa:1}).ok)
 const k=crearCampana({almacen})
 assert.equal(k.leer().envios[1].primeraSolapa,1)
 assert.equal(k.leer().vivero.sustrato,vivero.sustrato)
 assert.equal(abrir(k,sacos,1).ok,false)
 for(const n of [2,3])assert.ok(abrir(k,sacos,n).ok)
 assert.equal(abrir(k,sacos,3).ok,false)
 assert.equal(k.leer().vivero.sustrato,vivero.sustrato+20000)
 assert.deepEqual(historial({juego:k,datos:{prologo:{}}}).map(x=>x.estado),['Recibido','Recibido','En la vereda'])
 for(const n of [0,1,2,3])assert.ok(abrir(k,equipo,n).ok)
 assert.equal(k.leer().saldo,saldo-42990-19980)
 assert.equal(k.leer().mundo.compras.compostera,1)
 assert.equal(pedir(k,[compostera]).ok,false)
})
test('Proveedor · un producto duplicado o una cotización inválida no dejan cargos ni despachos',()=>{
 const {j,almacen}=semillero(),antes=almacen.dato
 for(const pedido of [[tierra,compostera,compostera],[tierra,{...compostera,precio:12}],[{...tierra,id:'ausente'}]]){
  assert.equal(pedir(j,pedido).ok,false)
  assert.equal(almacen.dato,antes)
 }
})
test('Compost · solo admite hojas o restos disponibles y respeta el tiempo de maduración',()=>{
 const {j}=semillero()
 const compostar=(paso,hojas=false)=>j.accion('compostar',{paso,hojas}).ok
 assert.equal(compostar(0,true),false)
 assert.ok(pedir(j,[compostera]).ok)
 assert.ok(esperar(j,180).ok)
 repartir(j)
 const [q]=j.leer().envios
 for(let n=0;n<4;n++)assert.ok(abrir(j,q,n).ok)
 const {id,mundo,vivero}=j.leer()
 assert.equal(compostar(0),false)
 const m=structuredClone(mundo)
 m.obras.avance={bolsa0:0}
 assert.ok(j.accion('bitacora',{id,mundo:m}).ok)
 assert.ok(compostar(0,true))
 assert.ok(compostar(1))
 assert.ok(esperar(j,179).ok)
 assert.equal(compostar(2),false)
 assert.ok(esperar(j,1).ok)
 assert.ok(compostar(2))
 assert.equal(compostar(0,true),false)
 assert.equal(compostar(2),false)
 assert.equal(j.leer().vivero.sustrato,vivero.sustrato+3000)
})
test('Proveedor · la caja intacta revierte cada pago, libera el equipo y no se puede volver a acreditar',()=>{
 const {j,almacen}=semillero(),antes=j.leer()
 assert.ok(pedir(j,[compostera]).ok)
 const [q]=j.leer().envios
 const devolver=k=>k.accion('devolverEnvio',{numero:q.numero})
 assert.equal(devolver(j).ok,false)
 assert.ok(esperar(j,180).ok)
 repartir(j)
 assert.ok(devolver(j).ok)
 const k=crearCampana({almacen})
 assert.equal(k.leer().saldo,antes.saldo)
 assert.equal(k.leer().balance.egresos,antes.balance.egresos)
 assert.equal(historial({juego:k,datos:{prologo:{}}})[0].estado,'Devuelto')
 assert.equal(devolver(k).ok,false)
 assert.equal(abrir(k,q,0).ok,false)
 assert.ok(pedir(k,[compostera]).ok)
 assert.ok(esperar(k,180).ok)
 assert.ok(k.accion('amanecer').ok)
 repartir(k)
 const nuevo=k.leer().envios.at(-1)
 assert.ok(abrir(k,nuevo,0).ok)
 assert.equal(k.accion('devolverEnvio',{numero:nuevo.numero}).ok,false)
 assert.equal(k.leer().saldo,antes.saldo-42990)
})
test('Proveedor · reembolso sin stock ni doble asiento de una caja con varias unidades',()=>{
 const {j}=semillero(),antes=j.leer()
 assert.ok(pedir(j,[tierra,tierra]).ok)
 const [q]=j.leer().envios
 assert.ok(esperar(j,60).ok)
 repartir(j)
 assert.ok(j.accion('devolverEnvio',{numero:q.numero}).ok)
 assert.equal(j.leer().saldo,antes.saldo)
 assert.equal(j.leer().vivero.sustrato,antes.vivero.sustrato)
 assert.equal(j.leer().balance.egresos,antes.balance.egresos)
})
