import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {crearAmiga} from '../../src/amiga/tienda.js'

function salon(azar=.2){
 const scene=new T.Scene(),ctrl={player:{x:7.42,z:4.85}}
 const barrio={listo:false,clienteId:1,visitantes:[{x:5.85,z:4.85}]}
 const mesa={id:'mostrador',type:'caja',node:new T.Group(),w:.78,d:2.78,h:1.04}
 mesa.node.position.set(6.67,0,4.85)
 scene.add(mesa.node)
 const maceta={id:'flor',parent:mesa,node:new T.Group(),w:.2,d:.2,h:.19}
 mesa.node.add(maceta.node)
 maceta.node.position.set(0,1.04,-.48)
 const objects=new Map([['mostrador',mesa],['flor',maceta]])
 const datos={}
 const a=crearAmiga({scene,ctrl,barrio,objects,plantas:()=>datos,random:()=>azar})
 a.iniciar()
 const paso=n=>{for(let i=0;i<n;i++)a.paso(1/60)}
 return {a,paso,barrio,datos,ctrl,cambiar:r=>{azar=r}}
}
test('Una oportunidad por atención, incluso si la espera es larga',()=>{
 const {a,paso,barrio,cambiar}=salon(.94)
 paso(20)
 assert.notEqual(a.actividad,'meson')
 barrio.listo=true
 paso(20)
 cambiar(.1)
 paso(100)
 assert.notEqual(a.actividad,'meson')
 barrio.clienteId=2
 paso(20)
 assert.equal(a.actividad,'meson')
})
test('Sube a la derecha, sigue la planta hasta que se retira y duerme junto a quien atiende',()=>{
 const {a,paso,barrio,datos,ctrl}=salon()
 barrio.listo=true
 paso(20)
 for(let i=0;i<1200&&a.id!=='sentada';i++)paso(1)
 assert.ok(a.apoyo?.derecha)
 datos.flor={lugar:'flor'}
 paso(22)
 assert.equal(a.id,'oliendo')
 assert.ok(Math.abs(a.mirando.z-4.37)<.001)
 paso(180)
 assert.equal(a.id,'curiosa')
 delete datos.flor
 paso(20)
 assert.equal(a.id,'sentada')
 barrio.listo=false
 paso(660)
 assert.equal(a.id,'siesta')
 Object.assign(ctrl.player,{x:a.gato.position.x+.5,z:a.gato.position.z})
 paso(600)
 assert.equal(a.id,'siesta')
 assert.ok(a.orden('bajar'))
 paso(220)
 assert.equal(a.apoyo,null)
})

test('Acercarse, recibir una caricia y dormir de nuevo en el mismo lugar',()=>{
 const {a,paso,ctrl}=salon(.31)
 const esperar=(id,limite=30)=>{
  for(let n=0;n<limite*60&&a.id!==id;n++)paso(1)
  assert.equal(a.id,id)
 }
 assert.ok(a.orden('descansar'))
 esperar('siesta')
 const p=a.gato.position.clone()
 assert.equal(a.apoyo.id,'mostrador')
 paso(240)
 Object.assign(ctrl.player,{x:p.x+.62,z:p.z+.3})
 esperar('vistazo',.55)
 assert.equal(a.mirando,ctrl.player)
 const confianza=a.estado.confianza
 assert.ok(a.orden('acariciar'))
 esperar('mimo',.3)
 assert.ok(a.estado.confianza>confianza)
 esperar('siesta',4)
 paso(480)
 assert.equal(a.id,'siesta')
 esperar('vistazo',18)
 esperar('siesta',4)
 assert.equal(a.gato.position.distanceTo(p),0)
 // Un recurso urgente tiene prioridad aunque todavía quede tiempo de siesta.
 a.estado.sed=.87
 esperar('despertar',1)
 esperar('bajar',6)
 esperar('beber',30)
})
test('Los nuevos clientes llaman su atención sin encadenar despertares',()=>{
 const {a,paso,barrio}=salon(.72)
 barrio.listo=true
 for(let n=0;n<1800&&a.id!=='siesta';n++)paso(1)
 assert.equal(a.apoyo.id,'mostrador')
 assert.equal(a.id,'siesta')
 paso(245)
 barrio.clienteId++
 paso(20)
 assert.equal(a.id,'vistazo')
 paso(240)
 assert.equal(a.id,'siesta')
 paso(590)
 assert.equal(a.id,'siesta')
})
test('Si alguien se cruza durante la aproximación, frena arriba y vuelve a buscar una salida',()=>{
 const {a,paso,barrio}=salon(.25)
 assert.ok(a.orden('descansar'))
 for(let i=0;i<1800&&a.id!=='siesta';i++)paso(1)
 assert.equal(a.apoyo?.id,'mostrador')
 const base=a.apoyo.base
 assert.ok(a.orden('bajar'))
 for(let i=0;i<240&&a.id!=='paso';i++)paso(1)
 assert.equal(a.id,'paso')
 barrio.visitantes.push({x:base.x,z:base.z})
 paso(40)
 assert.equal(a.id,'escuchar')
 assert.equal(a.apoyo?.id,'mostrador')
 assert.ok(a.gato.position.y>=1.04)
 barrio.visitantes.pop()
 paso(390)
 assert.equal(a.apoyo,null)
 assert.ok(a.gato.position.y<.005)
})

test('Si un visitante entra en el pasillo antes del impulso, Amiga se queda abajo',()=>{
 const {a,paso,barrio}=salon(.25)
 assert.ok(a.orden('descansar'))
 for(let i=0;i<1800&&a.id!=='preparar';i++)paso(1)
 assert.equal(a.id,'preparar')
 const {x,z}=a.gato.position
 const destino=a.mapa.sitios.find(s=>s.derecha&&Math.hypot(s.base.x-x,s.base.z-z)<.025)
 assert.ok(destino)
 paso(22)
 barrio.visitantes.push({x:(x+destino.x)/2,z:(z+destino.z)/2})
 paso(26)
 assert.equal(a.id,'escuchar')
 assert.equal(a.apoyo,null)
 assert.ok(a.gato.position.y<.005)
})
