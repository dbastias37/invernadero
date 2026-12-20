import test from 'node:test'
import assert from 'node:assert/strict'
import {recibirCarta} from '../../src/barrios/carta.js'
import {iniciar,anotar,compatible} from '../../src/barrio/jornada.js'
import {clientesLocal} from '../../src/campana/ventas.js'
import {ampliada} from '../campana/avanzada.js'
import {crearCampana} from '../../src/campana/index.js'
import {porId} from '../../src/barrio/catalogo.js'

function partida(){
 const sede='segunda-hoja'
 const local={hitos:{},subgrupos:{},margenes:{0:3,1:1,2:2},cierres:{0:true,1:true,2:true}}
 const mercado=iniciar(88,true)
 const e={sede,logistica:{sedes:{[sede]:local}},campana:{dia:4,restaurada:true,abierta:true,mercado},vivero:{plantas:{}}}
 return {e,mercado,local}
}
test('el encargo de la oficina respeta la visita actual y espera el próximo turno',()=>{
 const {e,mercado}=partida()
 const cliente=clientesLocal(e)
 const actual=structuredClone(mercado.actual)
 const mensaje=recibirCarta({e},{respuesta:'encargo'})
 assert.match(mensaje,/Echeveria/)
 assert.deepEqual(mercado.actual,actual)
 assert.equal(clientesLocal(e).id,cliente.id)
 assert.equal(mercado.encargos.length,1)
 assert.notEqual(mercado.encargos[0].npc,actual.npc)
 assert.throws(()=>recibirCarta({e},{respuesta:'visita'}))
 e.campana.dia++
 const copia=structuredClone(e)
 assert.equal(clientesLocal(copia).retira,true)
 const q=copia.campana.mercado.actual
 assert.equal(q.n,2)
 assert.equal(q.oficina,true)
 assert.equal(q.id,'echeveria_elegans')
 assert.ok(q.tope>=q.n*porId[q.id].precio)
 assert.ok(anotar(copia.campana.mercado))
 copia.campana.dia++
 assert.equal(clientesLocal(copia).npc,q.npc)
})
test('una visita de la oficina permite aconsejar una planta compacta y aplazar la respuesta',()=>{
 const {e,local,mercado}=partida()
 local.margenes[0]=0
 assert.throws(()=>recibirCarta({e},{respuesta:'visita'}))
 local.subgrupos={a:true,b:true,c:true,d:true,e:true,f:true}
 recibirCarta({e},{respuesta:'despues'})
 assert.equal(mercado.encargos.length,0)
 assert.throws(()=>recibirCarta({e},{respuesta:'encargo'}))
 e.campana.dia++
 recibirCarta({e},{respuesta:'visita'})
 const q=mercado.encargos[0]
 assert.equal(q.n,1)
 assert.equal(q.id,null)
 assert.ok(compatible(porId.echeveria_elegans,q))
 assert.ok(compatible(porId.tagetes_patula,q))
})
test('la carta no desplaza otros encargos de la libreta',()=>{
 const {e,mercado}=partida()
 mercado.encargos=[{npc:1},{npc:2},{npc:3}]
 assert.throws(()=>recibirCarta({e},{respuesta:'visita'}),/llena/)
 assert.equal(mercado.carta,undefined)
 assert.equal(mercado.encargos.length,3)
})
test('la visita sigue en Segunda Hoja tras viajar y recargar. Solo se cobra con entrega',()=>{
 const {j,almacen}=ampliada()
 const saldo=j.leer().saldo
 assert.ok(j.accion('carta',{respuesta:'visita'}).ok)
 assert.equal(j.leer().saldo,saldo)
 assert.ok(j.accion('viajar',{destino:'placita'}).ok)
 assert.equal(j.leer().mercado.encargos.length,0)
 assert.ok(j.accion('viajar',{destino:'hoja'}).ok)
 const juego=crearCampana({almacen})
 assert.ok(!juego.accion('carta',{respuesta:'visita'}).ok)
 assert.ok(juego.accion('dormir').ok)
 assert.ok(juego.accion('local',{tipo:'exponer',expuestas:[4,5]}).ok)
 assert.ok(juego.accion('abrir').ok)
 const {cliente}=juego.leer()
 assert.match(cliente.texto,/oficina/)
 assert.ok(juego.accion('local',{tipo:'acordar',cliente:cliente.id,lote:[4],total:2190}).ok)
 const antes=juego.leer().saldo
 assert.ok(!juego.accion('local',{tipo:'cobrar',cliente:cliente.id,mostrador:[]}).ok)
 assert.equal(juego.leer().saldo,antes)
 assert.ok(juego.accion('local',{tipo:'cobrar',cliente:cliente.id,mostrador:[4]}).ok)
 assert.equal(juego.leer().saldo,antes+2190)
 assert.equal(juego.leer().vivero.plantas['vivero-3'],undefined)
 assert.equal(juego.leer().mercado.encargos.length,0)
})
