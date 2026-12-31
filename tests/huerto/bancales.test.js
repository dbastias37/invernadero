import {repartir,abrirCaja} from '../proveedor/repartir.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {operar,nueva} from '../../src/vivero/motor.js'
import {cotizar,macetas,clave} from '../../src/bancales/catalogo.js'
import {lleno,sector,apto,capacidad} from '../../src/huerto/medio.js'
import {discos,productos,presupuesto,listo,disponible,pagar} from '../../src/prologo/pedido.js'
import {crearCampana} from '../../src/campana/index.js'

test('Cotización de tramos, clavos, drenaje, piso, mezcla y despacho',()=>{
 for(const [w,d,sacos,total]of [[2,2,5,87250],[2,3,7,116230],[3,3,10,159700],[4,4,17,255730],[4,6,26,376240]]){
  const a=cotizar(w,d)
  assert.equal(a.sacos,sacos)
  assert.equal(a.total,total)
  assert.deepEqual(a,cotizar(d,w))
  assert.equal(cotizar(w,d,true).total,total+8990)
 }
 for(const [w,d]of [[1,2],[5,5],[4,9],[3.5,4],[Infinity,3]])assert.equal(cotizar(w,d),null)
})

test('El martillo se reutiliza y cada kit suma su reserva solo al terminar el armado',()=>{
 let s=nueva()
 const k=clave(1,31),lugares=[k,'sector-0']
 const accion=(tipo,datos,ok=true)=>{
  const r=operar(s,{tipo,manual:true,...datos},lugares)
  assert.equal(r.ok,ok,r.mensaje)
  if(!ok)assert.strictEqual(r.s,s)
  s=r.s
 }
 const saldo=s.saldo
 accion('bancal',{x:16,z:4,w:8,d:4})
 assert.equal(s.saldo,saldo-cotizar(8,4,true).total)
 accion('bancal',{x:16,z:4,w:2,d:2},false)
 accion('bancal',{x:19,z:4,w:2,d:2})
 assert.equal(s.saldo,saldo-cotizar(8,4,true).total-87250)
 accion('abrirSaco')
 accion('verterTierra',{lugar:k,ml:1000},false)
 for(let paso=0;paso<6;paso++)accion('montarBancal',{n:1,paso})
 accion('montarBancal',{n:1,paso:6},false)
 assert.ok(sector(k)&&apto(s.medio,k))
 assert.ok(!apto(s.medio,clave(1,32)))
 assert.ok(!apto(s.medio,clave(2,0)))
 const antes=s.medio.mezcla
 for(let paso=0;paso<6;paso++)accion('armar',{paso})
 assert.equal(s.medio.mezcla,antes+280000)
 accion('verterTierra',{lugar:k,ml:40000})
 assert.ok(lleno(s.medio,k))
 assert.equal(s.medio.mezcla,antes+240000)
})

test('Capacidades reales de las macetas y las fundas sin recipiente',()=>{
 for(const p of macetas)assert.equal(capacidad(p.id),p.ml)
 assert.equal(capacidad('patio'),35000)
 assert.equal(new Set(macetas.map(p=>p.id)).size,macetas.length)
})

test('Primer pedido alternativo con discos de turba, hidratación parcial y siembra sin saco',()=>{
 const juego=crearCampana({almacen:null})
 juego.accion('nueva',{nombre:'El helecho',fuente:'tinta',fisica:true})
 const id=juego.leer().id,datos={prologo:{},compras:{}}
 const ctx={juego,datos,guardar(){
  const r=juego.accion('bitacora',{id,mundo:datos})
  assert.ok(r.ok,r.mensaje)
 }}
 const carro=[productos[0],productos[1],discos]
 assert.deepEqual(presupuesto({},carro),{costo:174490,reserva:0})
 assert.equal(pagar(ctx,carro),'')
 repartir(juego);abrirCaja(juego,juego.leer().envios[0])
 Object.assign(datos.compras,juego.leer().mundo.compras)
 assert.ok(listo(datos.compras)&&disponible(discos,datos.compras)&&!datos.compras.tierra)
 const lugar='celda-1'
 const acc=(tipo,datos={},ok=true)=>{
  const r=juego.accion('vivero',{orden:{tipo,lugar,manual:true,...datos},lugares:[lugar]})
  assert.equal(r.ok,ok,r.mensaje)
 }
 const {numero}=juego.leer().envios.find(q=>q.cata)
 Object.assign(datos.prologo,{llamada:3,instalado:true})
 ctx.guardar()
 for(const accion of ['tomar','apoyar'])assert.ok(juego.accion('paqueteCata',{numero,accion}).ok)
 datos.prologo.paso=6;ctx.guardar()
 acc('regalo',{manual:false})
 const pack={paquetes:1,caja:0}
 acc('ponerDisco',{paquetes:0,caja:0},false)
 acc('ponerDisco',pack,false)
 for(let paso=0;paso<3;paso++)acc('abrirTurba',{...pack,paso})
 acc('ponerDisco',pack)
 acc('ponerDisco',pack,false)
 acc('plantar',{clave:'F001'},false)
 acc('verterAgua',{herramienta:'spray',ml:12})
 const leer=()=>juego.leer().vivero
 assert.ok(leer().medio.suelos[lugar].ml>10&&!lleno(leer().medio,lugar))
 acc('verterAgua',{herramienta:'spray',ml:24})
 acc('plantar',{clave:'F001'})
 assert.equal(leer().plantas[lugar].agua,72)
 assert.equal(leer().medio.discosUsados,1)
 assert.equal(leer().medio.apertura,false)
 assert.equal(leer().sustrato,10000)
})

test('Una ampliación alrededor del bancal vacío cobra solo la diferencia y un despacho',()=>{
 let s=nueva()
 const inicial=s.saldo
 const usar=(tipo,orden)=>{
  const r=operar(s,{manual:true,tipo,...orden},[])
  assert.ok(r.ok,r.mensaje)
  s=r.s
 }
 for(const w of [2,4]){
  usar('bancal',{x:14,z:5,w,d:2})
  for(let paso=0;paso<6;paso++)usar('montarBancal',{n:1,paso})
 }
 assert.equal(s.medio.bancales.length,1)
 assert.equal(s.medio.bancales[0].w,4)
 assert.equal(s.medio.mezcla,cotizar(4,2).sacos*40000)
 assert.equal(s.saldo,inicial-cotizar(4,2,true).total-8500)
})
