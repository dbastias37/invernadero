import test from 'node:test'
import assert from 'node:assert/strict'
import {semillero} from '../campana/avanzada.js'
import {repartir,abrirCaja} from './repartir.js'
import {crearCampana} from '../../src/campana/index.js'
import {listado} from '../../src/prologo/ofertas.js'
import {instalada,composteras,maduracion} from '../../src/obras/compostaje.js'
import {tutorialCompost} from '../../src/misiones/compost.js'
import {operar,nueva} from '../../src/vivero/motor.js'
import {fresco} from '../../src/cuidados/ficha.js'

const [madera,plastico,electronica]=composteras
const ficha=(j,p)=>listado(j.leer()).find(x=>x.id===p.id)
const pedir=(j,...items)=>j.accion('encargarInsumos',{lineas:items.map(({id,precio})=>({id,precio})),revision:j.leer().revision}).ok
const esperar=(j,segundos)=>assert.ok(j.accion('vivero',{orden:{tipo:'tiempo',segundos}}).ok)
function recibir(j,p){
 assert.ok(pedir(j,p))
 esperar(j,180)
 repartir(j)
 abrirCaja(j,j.leer().envios.at(-1))
 assert.equal(instalada(j.leer().mundo.compras),p)
}
function cargar(j){
 const {id,mundo}=j.leer()
 assert.ok(j.accion('bitacora',{id,mundo:{...mundo,obras:{avance:{}}}}).ok)
 assert.ok(j.accion('compostar',{paso:0,hojas:true}).ok)
}
test('Una sola base por local y un solo pedido. Devolver la caja libera los tres modelos',()=>{
 const {j}=semillero(),saldo=j.leer().saldo
 assert.ok(!pedir(j,plastico,electronica))
 assert.equal(j.leer().saldo,saldo)
 assert.ok(pedir(j,plastico))
 assert.ok(!pedir(j,madera))
 assert.ok(!pedir(j,electronica))
 esperar(j,180);repartir(j)
 assert.ok(j.accion('devolverEnvio',{numero:j.leer().envios.at(-1).numero}).ok)
 assert.equal(j.leer().saldo,saldo)
 for(const p of composteras)assert.ok(!ficha(j,p).bloqueada)
})
for(const [equipo,segundos,extra] of [[madera,180,6],[plastico,90,6],[electronica,45,14]]){
 test(equipo.nombre+' · entrega, guía, recarga, barra, tiempo, recogida y nutrientes en la raíz',()=>{
  const {j,almacen}=semillero()
  const {saldo,vivero}=j.leer()
  recibir(j,equipo)
  assert.equal(j.leer().saldo,saldo-equipo.precio)
  assert.ok(ficha(j,equipo).bloqueada)
  cargar(j)
  const manual=equipo!==electronica
  assert.equal(tutorialCompost(j.leer(),{}).etapa,manual?'aireacion':'reposo')
  assert.equal(j.accion('compostar',{paso:1}).ok,manual)
  assert.equal(j.leer().vivero.compost.lista,j.leer().tiempo+segundos)
  const progreso=motor=>maduracion(motor.leer().vivero.compost,motor.leer().tiempo)
  assert.equal(progreso(j),0)
  const mitad=Math.floor(segundos/2)
  esperar(j,mitad)
  const k=crearCampana({almacen})
  assert.ok(Math.abs(progreso(k)-mitad/segundos)<1e-8)
  esperar(k,segundos-mitad-1)
  assert.ok(!k.accion('compostar',{paso:2}).ok)
  esperar(k,1)
  assert.equal(progreso(k),1)
  assert.equal(tutorialCompost(k.leer(),{}).etapa,'recogida')
  assert.ok(k.accion('compostar',{paso:2}).ok)
  assert.ok(!k.accion('compostar',{paso:2}).ok)
  assert.equal(k.leer().vivero.sustrato,vivero.sustrato+3000)
  const l=crearCampana({almacen}),lugar='celda-0'
  function usar(tipo,datos={}){
   const r=l.accion('vivero',{orden:{tipo,manual:true,lugar,...datos},lugares:[lugar]})
   assert.ok(r.ok,r.mensaje)
  }
  usar('abrirSaco')
  usar('verterTierra',{ml:31})
  usar('verterTierra',{ml:1000})
  usar('alisar')
  usar('plantar',{clave:'F001'})
  const v=l.leer().vivero
  for(const n of ['N','P','K','micro'])assert.equal(v.plantas[lugar].cuidados[n],fresco()[n]+extra)
  assert.equal(v.compost[manual?'normalML':'ricoML'],2900)
 })
}
test('Mejora con una tanda en reposo · conserva plazo y abono original, sin retroceder de nivel',()=>{
 const {j}=semillero(),{id,mundo}=j.leer()
 assert.ok(j.accion('bitacora',{id,mundo:{...mundo,compras:{...mundo.compras,compostera:1}}}).ok)
 assert.ok(pedir(j,electronica))
 esperar(j,160)
 cargar(j)
 assert.ok(j.accion('compostar',{paso:1}).ok)
 const {lista}=j.leer().vivero.compost
 esperar(j,20);repartir(j);abrirCaja(j,j.leer().envios.at(-1))
 assert.equal(instalada(j.leer().mundo.compras),electronica)
 assert.equal(j.leer().vivero.compost.lista,lista)
 assert.ok(!pedir(j,plastico))
 assert.ok(!pedir(j,madera))
 esperar(j,160)
 assert.ok(j.accion('compostar',{paso:2}).ok)
 assert.equal(j.leer().vivero.compost.normalML,3000)
 assert.equal(maduracion({paso:2,lista:190},100),.5)
})
test('El saco ilimitado agota las dos reservas y sólo abona el volumen que cabe',()=>{
 let s=nueva()
 s.compost={paso:0,ricoML:500,normalML:750}
 const lugares=['vivero-0','vivero-1','vivero-2']
 const hacer=(tipo,lugar,ml)=>{
  const r=operar(s,{tipo,lugar,ml,manual:true,ilimitado:true},lugares)
  assert.ok(r.ok,r.mensaje);s=r.s
 }
 hacer('abrirSaco')
 for(const lugar of lugares)hacer('verterTierra',lugar,10000)
 const suelos=s.medio.suelos
 assert.deepEqual(lugares.map(k=>suelos[k].fertilidad.N),[68,59.5,58])
 assert.equal(s.compost.ricoML+s.compost.normalML,0)
})
