import test from 'node:test'
import assert from 'node:assert/strict'
import {lectura} from '../../src/inspeccion/estado.js'
import {modelo} from '../../src/inspeccion/modelo.js'
import {catalogo} from '../../src/vivero/catalogo.js'
import {nueva} from '../../src/vivero/motor.js'
import {avanzarCuidados,cuidar} from '../../src/cuidados/motor.js'

const base={id:3,clave:'F001',lugar:'celda-3',edad:4,agua:60,semillaVisual:74129,variante:0,manual:true}
test('Se reconoce cada especie desde la primera siembra y en la madurez',()=>{
 assert.ok(catalogo.length>=303)
 for(const e of catalogo)for(const edad of [0,7]){
  const p={...base,clave:e.clave,edad,plaga:edad>=4}
  const m=modelo(lectura(p),.1)
  const nota=e.clave+' · '+edad
  assert.ok(m.ancho>0&&Number.isFinite(m.ancho),nota)
  assert.ok(m.vistas.planta.centro.toArray().every(Number.isFinite),nota)
  assert.ok(m.planta.children.length,nota)
  if(edad>=4)assert.ok(m.plaga,nota)
  m.destruir()
  assert.equal(m.grupo.children.length,0)
 }
})
test('La inspección no confirma una sospecha. La colonia crece con el tiempo y desaparece al tratar',()=>{
 const s=nueva(),p=s.plantas[base.lugar]={...base,plaga:true}
 avanzarCuidados(s,{},10,11)
 const copia=structuredClone(s)
 const a=lectura(p),m=modelo(a,.074)
 assert.equal(a.foco,'acaros')
 const insectos=m.plaga.base.children.filter(o=>o.isInstancedMesh)
 assert.equal(insectos.length,3)
 const antes=insectos[0].instanceMatrix.array.slice()
 m.plaga.animar(2)
 assert.notDeepEqual(insectos[0].instanceMatrix.array,antes)
 m.destruir()
 assert.deepEqual(s,copia)
 avanzarCuidados(s,{},301,11)
 const b=lectura(p)
 assert.ok(b.intensidad>a.intensidad)
 assert.equal(p.cuidados.confirmado,false)
 const usar=(accion,producto)=>cuidar(s,{accion,producto,lugar:p.lugar,id:p.id})
 assert.ok(usar('sonda').mensaje)
 assert.ok(usar('aro').mensaje)
 assert.ok(usar('tratar','acaros').mensaje)
 assert.ok(p.tratada&&p.cuarentena)
 assert.equal(lectura(p).foco,null)
 assert.equal(lectura(p).intensidad,0)
})
test('Rangos por etapa, suelo compacto y soporte aéreo',()=>{
 const datos=lectura({...base,cuidados:{N:3,aire:25,sales:32,ph:8.6}})
 assert.ok(datos.faltas.includes('nitrógeno'))
 assert.match(datos.textos.suelo[1],/aireación.*pH.*sales/)
 assert.equal(lectura({...base,clave:'X096'}).base,'Corcho')
 for(const foco of ['oidio','pulgon']){
  const m=modelo(lectura({...base,cuidados:{foco,severidad:70}}),.08)
  assert.ok(m.vistas.foco.ancho>0)
  assert.equal(!!m.plaga.animar,foco==='pulgon')
  m.destruir()
 }
})
