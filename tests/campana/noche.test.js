import {terminarDia} from '../../src/campana/jornada.js'
import {nuevoTecho} from '../../src/techo/motor.js'
import {nueva} from '../../src/vivero/motor.js'
import {clima} from '../../src/meteorologia.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCampana} from '../../src/campana/index.js'
import {catalogo} from '../../src/vivero/catalogo.js'
import {encendida} from '../../src/fotones/motor.js'

function partida(hora){
 let copia=null
 const almacen={getItem:()=>copia,setItem:(_,v)=>{copia=v}}
 const juego=crearCampana({almacen})
 function hacer(tipo,d){
  const r=juego.accion(tipo,d)
  assert.ok(r.ok,r.mensaje)
 }
 hacer('nueva',{nombre:'Rocío',fuente:'jardin',fisica:true})
 const lamparas={F1:{equipo:'panel',nivel:'alta',inicio:20,fin:2,celdas:['vivero-0']}}
 hacer('bitacora',{id:juego.leer().id,mundo:{compras:{},visita:{hora},fotones:{lamparas}}})
 return {juego,hacer,recargar:()=>crearCampana({almacen}).leer()}
}
test('El descanso conserva el cultivo, el horario de luz y el regreso en el guardado',()=>{
 const {juego,hacer,recargar}=partida(21)
 const lugar='vivero-0'
 for(const tipo of ['regalo','plantar','regar'])
  hacer('vivero',{orden:{tipo,lugar,id:juego.leer().vivero.plantas[lugar]?.id,clave:catalogo[0].clave},lugares:[lugar]})
 const agua=juego.leer().vivero.plantas[lugar].agua
 hacer('dormir',{entrada:{x:-3.12,z:4.8,yaw:-Math.PI/2,pitch:.074}})
 const e=recargar(),p=e.vivero.plantas[lugar]
 assert.equal(e.dia,2)
 assert.equal(e.tiempo,1320)
 assert.equal(e.vivero.segundos,1320)
 assert.ok(p.edad>0&&p.agua<agua)
 assert.equal(e.mundo.visita.hora,8)
 assert.ok(e.mundo.apagado&&e.mundo.visita.x<0&&!e.abierta)
 assert.equal(encendida(e.mundo.fotones.lamparas.F1,8),false)
 assert.ok(Math.abs(e.vivero.energia.kWh-.90)<.0001)
})
test('La madrugada ya pertenece al día de regreso',()=>{
 const {juego,hacer}=partida(2)
 hacer('amanecer')
 hacer('dormir')
 assert.equal(juego.leer().dia,2)
 assert.equal(juego.leer().tiempo,720)
})
test('La tienda abierta bloquea el descanso',()=>{
 const juego=crearCampana({almacen:null})
 for(const tipo of ['nueva','restaurar','abrir'])assert.ok(juego.accion(tipo,{nombre:'Lila',fuente:'jardin'}).ok)
 assert.equal(juego.accion('dormir').ok,false)
 assert.equal(juego.leer().dia,1)
})
test('Si la tienda sigue abierta a medianoche, el cambio de fecha espera al cierre',()=>{
 const juego=crearCampana({almacen:null})
 for(const tipo of ['nueva','restaurar','abrir','amanecer'])
  assert.ok(juego.accion(tipo,{nombre:'Lila',fuente:'jardin'}).ok)
 assert.equal(juego.leer().dia,1)
 assert.ok(juego.accion('cerrar').ok)
 assert.equal(juego.leer().dia,2)
})
test('Una gotera sobre el balde lo llena durante la madrugada',()=>{
 let id='lluvia'
 while(!clima(id,2,7.5).gotea)id+='x'
 const punto={x:10,z:4},techo={...nuevoTecho(),punto}
 const e={campana:{id,dia:2,fisica:true,mundo:{visita:{hora:7},techo}},vivero:nueva(),reloj:{cultivoSeg:0}}
 terminarDia({e},{lluvia:{balde:punto}})
 assert.equal(e.vivero.medio.agua.balde,10000)
 assert.ok(techo.humedad>0)
})
