import test from 'node:test'
import assert from 'node:assert/strict'
import {ampliada,semillero} from '../campana/avanzada.js'
import {destino,viajar} from '../../src/campana/red.js'
import {crearCampana} from '../../src/campana/index.js'

test('antes de salir muestra todas las condiciones y la vecina sólo interviene en el primer arriendo',()=>{
 const {j}=semillero()
 const d=j.destino('placita')
 assert.match(d.faltas.join(' '),/jornadas.*goteo/)
 assert.equal(d.jornadas,0)
 const {j:conRiego}=ampliada()
 assert.match(conRiego.destino('placita').vecina,/primera maceta/)
 assert.match(conRiego.destino('placita','vivero-4').vecina,/te acompaña/)
 assert.ok(conRiego.accion('viajar',{destino:'placita'}).ok)
 assert.equal(conRiego.destino('pasaje').vecina,'')
})
test('el parte separa lo que floreció en ausencia, el agua gastada y los dos trasplantes',()=>{
 const {almacen}=ampliada(),e=JSON.parse(almacen.dato)
 const s=e.vivero
 const plantar=(lugar,edad,clave)=>s.plantas[lugar]={...s.plantas['vivero-3'],id:++s.serie,lugar,edad,clave}
 plantar('celda-1',3,'F001')
 plantar('sector-1',4,'F001')
 plantar('vivero-0',7,'O001')
 plantar('vivero-1',6,'O001')
 s.cuidados.ml=1350
 viajar({e,c:{opId:'ida'}},{destino:'placita'})
 const ausente=e.red.reposo.hoja.vivero
 ausente.plantas['vivero-1'].edad=7
 ausente.cuidados.ml+=1760
 const vivo=destino(e,'hoja')
 assert.equal(vivo.estado.nuevas,1)
 assert.equal(vivo.estado.flores,2)
 assert.equal(vivo.estado.ml,1760)
 assert.equal(vivo.estado.semillero,1)
 assert.equal(vivo.estado.macetas,1)
 viajar({e,c:{opId:'vuelta'}},{destino:'hoja'})
 e.vivero.cuidados.ml+=1000
 assert.equal(destino(e,'hoja').informe.ml,1760)
 almacen.dato=JSON.stringify(e)
 const recarga=crearCampana({almacen})
 assert.deepEqual(recarga.destino('hoja').informe,vivo.estado)
})
test('una composición traslada los dos ejemplares y revisa su estado antes de cobrar',()=>{
 const {almacen}=ampliada(),e=JSON.parse(almacen.dato)
 const lugar='pliegue-extra-1500-0',pp=e.vivero.plantas
 const p=pp[lugar]={...pp['vivero-3'],lugar,clave:'X001'}
 p.acompanante={...pp['vivero-4'],lugar,clave:'X002',cuarentena:true}
 delete pp['vivero-3'];delete pp['vivero-4']
 e.campana.mundo.compras['maceta.'+lugar]=1
 e.campana.mercado.expuestas=[p.id,p.acompanante.id]
 const saldo=e.logistica.saldoCLP
 assert.throws(()=>viajar({e,c:{opId:'intento'}},{destino:'pasaje',lugar}),/sanas/)
 assert.equal(e.logistica.saldoCLP,saldo)
 delete p.acompanante.cuarentena
 viajar({e,c:{opId:'traslado'}},{destino:'pasaje',lugar})
 const q=e.vivero.plantas[lugar]
 assert.equal(q.id,p.id)
 assert.equal(q.acompanante.id,p.acompanante.id)
 assert.equal(q.acompanante.lugar,lugar)
 assert.equal(q.acompanante.pos,undefined)
 assert.equal(e.red.reposo.hoja.vivero.plantas[lugar],undefined)
 assert.deepEqual(e.red.reposo.hoja.campana.mercado.expuestas,[])
})
