import {semillero} from '../campana/avanzada.js'
import {conCarro} from './carro.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {iniciarLlamado,estadoLlamado,pasoVecinal} from '../../src/agenda/vecinos.js'
import {cuidar,rescate} from '../../src/cuidados/motor.js'
import {nueva} from '../../src/vivero/motor.js'
import {crearCampana} from '../../src/campana/index.js'

const actuar=(s,accion,producto,id=s.vecinal.paciente?.id)=>cuidar(s,{accion,producto,id,lugar:'vecinal'})
function aceptar(s){
 const v=s.vecinal
 assert.equal(v.paciente,null)
 assert.ok(actuar(s,'sonda',null,v.visita.id).error)
 assert.ok(actuar(s,'recibir',null,v.visita.id).mensaje)
 assert.ok(actuar(s,'recibir').error)
 assert.equal(v.visita,null)
}
function avanzar(s){
 const {accion,util}=pasoVecinal(s.vecinal.paciente)
 const r=actuar(s,accion,util)
 assert.ok(r.mensaje,r.error)
 return accion
}
function completar(s){
 const acciones=[]
 while(acciones.length<10&&acciones.at(-1)!=='devolver')acciones.push(avanzar(s))
 assert.equal(acciones.at(-1),'devolver')
 return acciones
}

test('El llamado protege el rescate, el cultivo, el dinero y los consumibles del jugador',()=>{
 const s=nueva()
 assert.equal(estadoLlamado(s),null)
 const p=rescate(s)
 cuidar(s,{lugar:p.lugar,id:p.id,accion:'sonda'})
 s.cuidados.stock.acaros=0
 s.cuidados.sucio=true
 const {cuidados,plantas,saldo}=structuredClone(s)
 iniciarLlamado(s,1)
 aceptar(s)
 const id=s.vecinal.paciente.id
 assert.ok(actuar(s,'devolver').error)
 assert.ok(actuar(s,'aro').error)
 assert.equal(avanzar(s),'sonda')
 assert.equal(avanzar(s),'aro')
 assert.ok(actuar(s,'tratar','oidio').error)
 assert.equal(avanzar(s),'tratar')
 assert.ok(actuar(s,'sonda').error)
 assert.deepEqual(completar(s),['lavar','sonda','sonda','aro','devolver'])
 assert.equal(estadoLlamado(s,1).completados,1)
 assert.ok(actuar(s,'devolver',null,id).error)
 assert.ok(actuar(s,'sonda',null,id).error)
 assert.equal(s.aislamiento,true)
 aceptar(s)
 assert.deepEqual(completar(s),['sonda','horquilla','sonda','devolver'])
 aceptar(s)
 assert.equal(avanzar(s),'sonda')
 assert.ok(actuar(s,'nutrir','K').error)
 assert.equal(avanzar(s),'nutrir')
 assert.ok(actuar(s,'nutrir','N').error)
 assert.equal(s.vecinal.paciente.cuidados.N,40)
 assert.deepEqual(completar(s),['sonda','devolver'])
 assert.equal(estadoLlamado(s,1).completados,3)
 assert.equal(estadoLlamado(s,1).terminado,true)
 assert.deepEqual(s.cuidados,cuidados)
 assert.deepEqual(s.plantas,plantas)
 assert.equal(s.saldo,saldo)
 assert.equal(s.serie,0)
})

test('Dos fechas seguidas guardan el caso a medio tratar y no duplican altas al recargar',()=>{
 let s=nueva()
 iniciarLlamado(s,31)
 aceptar(s)
 avanzar(s)
 avanzar(s)
 avanzar(s)
 iniciarLlamado(s,32)
 assert.equal(estadoLlamado(s,32).espera,true)
 s=JSON.parse(JSON.stringify(s))
 iniciarLlamado(s,31)
 assert.equal(estadoLlamado(s).dia,31)
 assert.match(estadoLlamado(s).guia,/pileta/)
 assert.equal(avanzar(s),'lavar')
 completar(s);aceptar(s);completar(s);aceptar(s);completar(s)
 assert.equal(estadoLlamado(s).dia,32)
 assert.equal(estadoLlamado(s,32).espera,false)
 aceptar(s)
 assert.equal(s.vecinal.paciente.caso,'pulgon')
 completar(s)
 aceptar(s)
 assert.equal(s.vecinal.paciente.caso,'maleza')
 completar(s);aceptar(s);completar(s)
 iniciarLlamado(s,32)
 assert.equal(estadoLlamado(s),null)
 assert.equal(estadoLlamado(s,32).terminado,true)
 iniciarLlamado(s,59)
 aceptar(s)
 assert.equal(s.vecinal.paciente.caso,'oidio')
 completar(s);aceptar(s);completar(s);aceptar(s);completar(s)
 assert.equal(estadoLlamado(s),null)
 assert.equal(s.cuidados,undefined)
})

test('El vecino trae la misma maceta al abrir, conserva el tratamiento y sale sin consumir ventas',()=>{
 const {j,almacen}=conCarro(semillero)
 let juego=j
 const hacer=(tipo,datos)=>{
  const r=juego.accion(tipo,datos)
  assert.ok(r.ok,r.mensaje)
 }
 const orden=(p,accion,producto)=>({orden:{tipo:'cuidar',lugar:'vecinal',id:p.id,accion,producto}})
 hacer('agenda',{accion:'evento',tipo:'vecinal',dia:2})
 assert.equal(estadoLlamado(juego.leer().vivero),null)
 hacer('dormir')
 const dia=juego.leer().dia
 assert.equal(dia,2)
 const v=juego.leer().vivero.vecinal
 assert.equal(v.paciente,null)
 assert.equal(juego.accion('vivero',orden(v.visita,'recibir')).codigo,'CLIENTE')
 hacer('local',{tipo:'exponer',expuestas:[1]})
 hacer('abrir')
 const {saldo,ventas,mercado}=juego.leer()
 for(let i=0;i<3;i++){
  const {cliente,vivero}=juego.leer(),cita=vivero.vecinal.visita
  assert.ok(cliente.rescate)
  assert.equal(cliente.id,cita.id)
  assert.equal(cliente.nombre,cita.nombre)
  assert.equal(vivero.vecinal.paciente,null)
  assert.equal(juego.accion('local',{tipo:'pasar',cliente:cliente.id}).ok,false)
  hacer('vivero',orden(cita,'recibir'))
  juego=crearCampana({almacen})
  assert.deepEqual(juego.leer().vivero.vecinal.paciente,{...cita,recibida:true})
  if(i===0){
   hacer('cerrar')
   assert.equal(juego.leer().cliente,null)
   hacer('abrir')
   assert.equal(juego.leer().cliente.id,cita.id)
  }
  for(let k=0;k<10;k++){
   const p=juego.leer().vivero.vecinal.paciente
   const {accion,util}=pasoVecinal(p)
   hacer('vivero',orden(p,accion,util))
   juego=crearCampana({almacen})
   if(accion==='devolver')break
  }
  assert.equal(juego.accion('vivero',orden(cita,'devolver')).ok,false)
 }
 const e=juego.leer()
 assert.ok(estadoLlamado(e.vivero,dia).terminado)
 assert.ok(e.agenda.eventos[dia].terminado)
 assert.ok(e.hitos.aislamiento)
 assert.equal(e.mundo.compras['salud.carro'],1)
 assert.equal(e.saldo,saldo)
 assert.equal(e.ventas,ventas)
 assert.equal(e.mercado.numero,mercado.numero)
 assert.equal(e.cliente.npc,mercado.actual.npc)
 assert.ok(!e.cliente.rescate)
})

test('Agendar hoy no interrumpe al comprador actual ni cambia la planta que espera',()=>{
 const {j}=conCarro(semillero)
 assert.ok(j.accion('local',{tipo:'exponer',expuestas:[1]}).ok)
 assert.ok(j.accion('abrir').ok)
 const cliente=j.leer().cliente
 assert.ok(j.accion('agenda',{accion:'evento',tipo:'vecinal',dia:1}).ok)
 assert.deepEqual(j.leer().cliente,cliente)
 assert.ok(j.accion('local',{tipo:'pasar',cliente:cliente.id}).ok)
 assert.equal(j.leer().cliente.id,j.leer().vivero.vecinal.visita.id)
})

test('Una partida anterior sin carro conserva la visita pendiente sin regalar el módulo',()=>{
 const {j,almacen}=conCarro(semillero)
 assert.ok(j.accion('agenda',{accion:'evento',tipo:'vecinal',dia:1}).ok)
 const d=JSON.parse(almacen.dato),v=d.vivero.vecinal
 v.paciente=v.visita
 delete v.visita
 delete d.campana.mundo.compras['salud.carro']
 almacen.dato=JSON.stringify(d)
 const k=crearCampana({almacen})
 assert.equal(k.leer().vivero.vecinal.paciente,null)
 assert.deepEqual(k.leer().vivero.vecinal.visita,v.paciente)
 assert.equal(k.leer().mundo.compras['salud.carro'],undefined)
 assert.equal(k.accion('agenda',{accion:'evento',tipo:'vecinal',dia:4}).codigo,'CARRO')
 assert.ok(k.accion('local',{tipo:'exponer',expuestas:[1]}).ok)
 assert.ok(k.accion('abrir').ok)
 assert.ok(!k.leer().cliente?.rescate)
 assert.ok(!k.accion('vivero',{orden:{tipo:'cuidar',accion:'recibir',id:v.paciente.id,lugar:'vecinal'}}).ok)
})

test('El diagnóstico de un rescate antiguo se conserva al cargar sin volver a recibir la maceta',()=>{
 const {j,almacen}=conCarro(semillero)
 assert.ok(j.accion('agenda',{accion:'evento',tipo:'vecinal',dia:1}).ok)
 const d=JSON.parse(almacen.dato),v=d.vivero.vecinal
 v.paciente=v.visita
 delete v.visita
 assert.equal(avanzar(d.vivero),'sonda')
 almacen.dato=JSON.stringify(d)
 const k=crearCampana({almacen})
 assert.deepEqual(k.leer().vivero.vecinal.paciente,v.paciente)
 assert.ok(!k.leer().vivero.vecinal.visita)
 assert.equal(pasoVecinal(k.leer().vivero.vecinal.paciente).accion,'aro')
 assert.ok(k.accion('local',{tipo:'exponer',expuestas:[1]}).ok)
 assert.ok(k.accion('abrir').ok)
 assert.equal(k.leer().cliente.id,v.paciente.id)
})

test('El turno exclusivo de retiros conserva la cita de rescate hasta abrir al público',()=>{
 const {j}=conCarro(semillero)
 assert.ok(j.accion('agenda',{accion:'evento',tipo:'vecinal',dia:1}).ok)
 assert.ok(j.accion('agenda',{accion:'cita',tipo:'retiro',dia:1,especie:'lactuca_sativa_hoja'}).ok)
 assert.ok(j.accion('local',{tipo:'exponer',expuestas:[1]}).ok)
 assert.ok(j.accion('abrir',{retiros:true}).ok)
 assert.ok(j.leer().cliente.retira)
 const id=j.leer().vivero.vecinal.visita.id
 assert.ok(j.accion('local',{tipo:'pasar',cliente:j.leer().cliente.id}).ok)
 assert.equal(j.leer().cliente,null)
 assert.ok(j.accion('cerrar').ok)
 assert.ok(j.accion('abrir').ok)
 assert.equal(j.leer().cliente.id,id)
})
