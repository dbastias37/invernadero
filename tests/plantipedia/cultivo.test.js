import {test} from 'node:test'
import assert from 'node:assert/strict'
import {catalogo,porClave,comercial} from '../../src/vivero/catalogo.js'
import {rasgos} from '../../src/barrio/catalogo.js'
import {fase} from '../../src/cuidados/motor.js'
import {perfil} from '../../src/fotones/programas.js'
import {objetivo} from '../../src/fotones/motor.js'
import {cuidados} from '../../src/plantipedia/cultivo.js'

const de=clave=>cuidados(porClave.get(clave))

test('Cada planta tiene una observación propia y cuidados que coinciden con las herramientas de la campaña',()=>{
 const notas=new Set()
 for(const f of catalogo){
  const {clave}=f,c=cuidados(f),adulta={clave,edad:6},datos=fase(f,adulta)
  const {luz,oscuridad,...textos}=c
  assert.equal(luz,perfil(adulta).ideal,clave)
  assert.equal(luz+oscuridad,24,clave)
  assert.ok(oscuridad>=datos.oscuridadH,clave)
  assert.equal(c.exposicion,rasgos[comercial(f).luz].nombre)
  assert.ok(c.explicacion.includes(objetivo(adulta).join('–')+' mol/m²'),clave)
  assert.ok(c.riego.includes(f.humedad.join('–')+' %'),clave)
  assert.ok(c.ambiente.includes(datos.temp.slice(1,3).join('–')+' °C'),clave)
  for(const campo of ['explicacion','exposicion','ambiente','riego','suelo','nutricion','riesgo']){
   assert.ok(textos[campo]?.trim(),clave+' · '+campo)
   assert.doesNotMatch(textos[campo],/undefined|null|NaN|\.\.|\[object /,clave)
  }
  assert.ok(c.riesgo.startsWith(f.riesgo.replaceAll(' · ',', ')),clave)
  const nota=c.riesgo.slice(c.riesgo.indexOf('. ')+2)
  assert.notEqual(nota,comercial(f).consejo,clave)
  assert.ok(!notas.has(nota),clave)
  notas.add(nota)
 }
})

test('La guía distingue el horario de brote del de floración, tuberización y fruto',()=>{
 for(const clave of ['O001','F019']){
  const c=de(clave)
  assert.equal(c.luz,12)
  assert.match(c.explicacion,/14 h de luz y 10 h de noche/)
 }
 const tomate=de('F030')
 assert.equal(tomate.luz,16)
 assert.match(tomate.nutricion,/potasio 46/)
 assert.match(tomate.explicacion,/20–30 mol\/m²/)
 assert.equal(de('O076').oscuridad,14)
})

test('Las epífitas, carnívoras y colgantes distinguen el medio de cultivo del tipo de maceta',()=>{
 const clavel=de('X096')
 assert.match(clavel.suelo,/Sin tierra/)
 assert.match(clavel.riego,/Pulveriza/)
 assert.doesNotMatch(clavel.nutricion,/Nitrógeno/)
 assert.match(de('X020').suelo,/Poroso/)
 assert.match(de('O098').suelo,/Corteza/)
 for(const clave of ['X097','X098','X099','X100']){
  assert.match(de(clave).nutricion,/Evita el abono común/)
  assert.doesNotMatch(de(clave).riego,/vermiculita/)
 }
 assert.match(de('X100').suelo,/sin inmersión/)
})
