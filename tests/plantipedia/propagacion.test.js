import {test} from 'node:test'
import assert from 'node:assert/strict'
import {catalogo,comercial,porClave} from '../../src/vivero/catalogo.js'
import {rasgos} from '../../src/barrio/catalogo.js'
import {colgantes} from '../../src/aereas/catalogo.js'
import {tipoDe} from '../../src/cosechas/motor.js'
import {propagacion} from '../../src/plantipedia/propagacion.js'

const de=clave=>propagacion(porClave.get(clave))

test('Cada ficha reconoce la planta, explica su uso y conserva los rasgos que piden los clientes',()=>{
 const usos=new Set()
 for(const f of catalogo){
  const guia=propagacion(f)
  for(const campo of ['propiedades','uso','plantar','metodo','multiplicar']){
   assert.ok(guia[campo]?.trim(),f.clave+' · '+campo)
   assert.doesNotMatch(guia[campo],/undefined|null|\[object Object\]/,f.clave)
  }
  assert.ok(guia.propiedades.includes(f.adulta),f.clave)
  assert.deepEqual(guia.etiquetas,comercial(f).rasgos.map(id=>rasgos[id].nombre),f.clave)
  usos.add(guia.uso)
 }
 assert.equal(usos.size,catalogo.length)
 assert.match(de('F003').uso,/raíz/)
 assert.match(de('F101').uso,/pencas/)
})

test('Las indicaciones de la partida respetan el material inicial y el destino de la cosecha',()=>{
 for(const f of catalogo){
  const {plantar}=propagacion(f)
  if(f.sobre)assert.match(plantar,/sobre/,f.clave)
  else{
   assert.doesNotMatch(plantar,/almácigo/,f.clave)
   assert.ok(plantar.includes(f.inicio.toLowerCase()),f.clave)
  }
  const tipo=tipoDe(f)
  assert.equal(plantar.includes('repisa'),['semillas','hijuelo','esqueje'].includes(tipo),f.clave)
  if(tipo==='esqueje'||tipo==='hijuelo')assert.ok(plantar.includes('un '+tipo+' en la repisa'),f.clave)
  assert.equal(plantar.includes('compost'),colgantes.includes(f.clave),f.clave)
 }
 assert.match(de('X096').plantar,/soporte libre sin tierra/)
 assert.match(de('F019').plantar,/collar.*24 L/)
 assert.match(de('F030').plantar,/bancal.*Patio/)
 assert.match(de('O002').plantar,/ocho semillas/)
})

test('La técnica botánica puede diferir del material de venta y de la cosecha simulada',()=>{
 assert.equal(de('F019').metodo,'Semilla botánica')
 assert.match(de('F013').multiplicar,/surco.*raíces/)
 assert.equal(de('F073').metodo,'Injerto')
 assert.equal(de('F061').metodo,'Estolón')
 assert.match(de('O076').multiplicar,/nudo.*hoja aislada/)
 assert.match(de('O090').multiplicar,/fronda cortada/)
 assert.match(de('O093').multiplicar,/pecíolo/)
 assert.match(de('O098').multiplicar,/raíces propias/)
 assert.match(de('X020').multiplicar,/seque/)
 assert.match(de('X054').multiplicar,/nudo.*hoja sola/)
 assert.match(de('X097').multiplicar,/pobre en nutrientes/)
 assert.match(de('O101').propiedades,/filamentos/)
})
