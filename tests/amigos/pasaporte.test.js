import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCampana} from '../../src/campana/index.js'
import {semillero} from '../campana/avanzada.js'
import {empaquetar} from '../../src/amigos/paquete.js'
import {anotar} from '../../src/amigos/pasaporte.js'
import {instruccion} from '../../src/cosechas/motor.js'
const preparar=()=>{
 const {almacen}=semillero()
 const j=crearCampana({almacen,firma:()=>({nombre:'Alba'})})
 const hacer=(tipo,d)=>{
  const r=j.accion('vivero',{orden:{tipo,...d},lugares:['negra','surco','celda-0']})
  assert.ok(r.ok,r.mensaje)
  return r.s
 }
 return {j,hacer,almacen}
}
test('El pasaporte conserva la siembra en turba, el riego, las etapas y el trasplante al recargar',()=>{
 const {j,hacer,almacen}=preparar()
 const lugar='celda-0',manual=true
 const {id,mundo}=j.leer()
 assert.ok(j.accion('equipo',{id,mundo,sku:'discos',precio:3000,cantidad:1}).ok)
 for(let paso=0;paso<3;paso++)hacer('abrirTurba',{manual,paquetes:1,caja:0,paso})
 hacer('ponerDisco',{lugar,manual,paquetes:1,caja:0})
 hacer('verterAgua',{lugar,manual,herramienta:'spray',ml:40})
 const p=hacer('plantar',{manual,lugar,clave:'O001'}).plantas[lugar]
 assert.equal(p.pasaporte.origen.nombre,'Alba')
 assert.equal(p.pasaporte.origen.medio,'Disco de turba')
 assert.ok(p.pasaporte.origen.fecha>0)
 hacer('tiempo',{segundos:720})
 hacer('abrirSaco',{manual})
 hacer('verterTierra',{lugar:'negra',manual,ml:1000})
 hacer('alisar',{lugar:'negra',manual})
 hacer('verterAgua',{lugar:'negra',manual,herramienta:'spray',ml:160})
 hacer('trasplantar',{manual,lugar,id:p.id,destino:'negra'})
 const v=j.leer().vivero.plantas.negra
 assert.equal(p.pasaporte.uid,v.pasaporte.uid)
 assert.equal(v.pasaporte.diario.filter(r=>r.tipo==='etapa').length,3)
 assert.equal(v.pasaporte.diario.at(-1).tipo,'trasplante')
 assert.deepEqual(crearCampana({almacen}).leer().vivero.plantas.negra,v)
 const otro=hacer('plantar',{lugar:'surco',clave:'O001'}).plantas.surco
 assert.notEqual(otro.pasaporte.uid,p.pasaporte.uid)
 hacer('regar',{lugar:'surco',id:otro.id})
 assert.equal(j.leer().vivero.plantas.surco.pasaporte.diario.at(-1).tipo,'riego')
})
test('Las plantas antiguas no inventan fechas. Los eventos se compactan sin borrar el origen',()=>{
 const {j,almacen}=preparar()
 const p=structuredClone(j.leer().vivero.plantas['vivero-0'])
 assert.equal(p.pasaporte.origen,null)
 assert.equal(p.semillaVisual,35)
 assert.equal(crearCampana({almacen}).leer().vivero.plantas['vivero-0'].pasaporte.uid,p.pasaporte.uid)
 for(let i=1;i<=99;i++)anotar(p,i,'riego','Riego',100)
 anotar(p,99,'riego','Riego',200)
 assert.equal(p.pasaporte.diario.length,64)
 assert.equal(p.pasaporte.diario.at(-1).valor,300)
 assert.equal(p.pasaporte.resumen.riego,35)
 const paquete=empaquetar(p)
 for(const k of ['id','precio','angulo','pos','lugar','costoCLP'])assert.equal(paquete[k],undefined)
 assert.throws(()=>empaquetar({...p,edad:88}))
 assert.throws(()=>empaquetar({...p,cuarentena:true}))
})
test('Un hijuelo lleva identidad propia y hereda la semilla visual de su madre',()=>{
 const {almacen}=semillero(undefined,['X001'])
 const datos=JSON.parse(almacen.dato),lugar='vivero-0'
 datos.vivero.plantas[lugar].edad=7
 datos.vivero.plantas[lugar].agua=36
 almacen.dato=JSON.stringify(datos)
 const j=crearCampana({almacen}),madre=j.leer().vivero.plantas[lugar]
 for(let i=0;i<2;i++){
  const {paso,pala,tomados}=instruccion(j.leer().vivero.plantas[lugar])
  const r=j.accion('local',{tipo:'huerta',pedido:'recoger',lugar,id:madre.id,paso,pala,tomados})
  assert.ok(r.ok,r.mensaje)
 }
 const r=j.accion('vivero',{orden:{tipo:'plantar',lugar:'negra',clave:'X001'},lugares:['negra']})
 assert.ok(r.ok,r.mensaje)
 const p=r.s.plantas.negra
 assert.equal(p.pasaporte.origen.metodo,'Hijuelo')
 assert.equal(p.pasaporte.origen.madre,madre.pasaporte.uid)
 assert.notEqual(p.pasaporte.uid,madre.pasaporte.uid)
 assert.equal(p.semillaVisual,madre.semillaVisual)
})
test('Una siembra real viaja con los cortes, la luz, el sustrato y la misma variedad',()=>{
 const {hacer}=preparar()
 const lugar='negra',manual=true
 hacer('abrirSaco',{manual})
 hacer('verterTierra',{lugar,manual,ml:1000})
 hacer('alisar',{lugar,manual})
 hacer('verterAgua',{lugar,manual,herramienta:'spray',ml:185})
 const {id}=hacer('plantar',{lugar,manual,clave:'O001'}).plantas[lugar]
 hacer('tiempo',{segundos:620})
 hacer('podarRama',{id,lugar,rama:'a',nudo:2})
 const p=hacer('tiempo',{segundos:45}).plantas[lugar],paquete=empaquetar(p)
 assert.deepEqual(paquete.formacion,p.formacion)
 assert.equal(paquete.cuidados.N,p.cuidados.N)
 assert.ok(Math.abs(paquete.dli-p.dli)<.001)
 assert.deepEqual(paquete.pasaporte,p.pasaporte)
 assert.ok(paquete.pasaporte.diario.some(v=>v.tipo==='poda'))
 assert.equal(paquete.semillaVisual,p.semillaVisual)
 assert.deepEqual(empaquetar(paquete),paquete)
})
