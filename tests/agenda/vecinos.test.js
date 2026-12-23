import test from 'node:test'
import assert from 'node:assert/strict'
import {iniciarLlamado,estadoLlamado,pasoVecinal} from '../../src/agenda/vecinos.js'
import {cuidar,rescate} from '../../src/cuidados/motor.js'
import {nueva} from '../../src/vivero/motor.js'
import {crearCampana} from '../../src/campana/index.js'

const actuar=(s,accion,producto,id=s.vecinal.paciente?.id)=>cuidar(s,{accion,producto,id,lugar:'vecinal'})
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
 assert.deepEqual(completar(s),['sonda','horquilla','sonda','devolver'])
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
 completar(s);completar(s);completar(s)
 assert.equal(estadoLlamado(s).dia,32)
 assert.equal(estadoLlamado(s,32).espera,false)
 assert.equal(s.vecinal.paciente.caso,'pulgon')
 completar(s)
 assert.equal(s.vecinal.paciente.caso,'maleza')
 completar(s);completar(s)
 iniciarLlamado(s,32)
 assert.equal(estadoLlamado(s),null)
 assert.equal(estadoLlamado(s,32).terminado,true)
 iniciarLlamado(s,59)
 assert.equal(s.vecinal.paciente.caso,'oidio')
 completar(s);completar(s);completar(s)
 assert.equal(estadoLlamado(s),null)
 assert.equal(s.cuidados,undefined)
})

test('La fecha llega al dormir y el tratamiento continúa en la misma campaña',()=>{
 let guardado=null
 const almacen={getItem:()=>guardado,setItem:(_,valor)=>{guardado=valor}}
 let juego=crearCampana({almacen})
 const hacer=(tipo,datos)=>{
  const r=juego.accion(tipo,datos)
  assert.ok(r.ok,r.mensaje)
 }
 hacer('nueva',{nombre:'Las Violetas',fuente:'jardin',fisica:true})
 hacer('bitacora',{id:juego.leer().id,mundo:{compras:{},visita:{hora:21}}})
 hacer('agenda',{accion:'evento',tipo:'vecinal',dia:2})
 assert.equal(estadoLlamado(juego.leer().vivero),null)
 hacer('dormir')
 const dia=juego.leer().dia
 assert.equal(dia,2)
 for(let i=0;i<16;i++){
  const p=juego.leer().vivero.vecinal.paciente
  const {accion,util}=pasoVecinal(p)
  hacer('vivero',{orden:{tipo:'cuidar',lugar:p.lugar,id:p.id,accion,producto:util}})
  juego=crearCampana({almacen})
 }
 assert.ok(estadoLlamado(juego.leer().vivero,dia).terminado)
 assert.ok(juego.leer().agenda.eventos[dia].terminado)
 assert.ok(juego.leer().hitos.aislamiento)
 assert.deepEqual(juego.leer().mundo.compras,{})
})
