import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogo,porId,rasgos} from '../../src/barrio/catalogo.js'
import {fichas} from '../../src/estudio/fichas.js'
import {cultivos} from '../../src/estudio/cultivos.js'

test('Cada ficha botánica tiene una sola oferta y conserva su material de inicio',()=>{
  assert.equal(catalogo.length,303)
  assert.equal(Object.keys(porId).length,catalogo.length)
  for (const e of [...fichas,...cultivos]) {
    const p = porId[e.clave || e.id]
    assert.equal(p.nombre,e.nombre)
    assert.equal(p.inicio,e.inicio || 'Semilla')
    assert.equal(p.rasgos.includes('chilena'),e.origen?.endsWith('de Chile') || false)
    assert.ok(p.grupo && p.consejo.length>20)
  }
  assert.equal(porId.O044.inicio,'Bulbo')
  assert.equal(porId.O076.inicio,'Esqueje')
  assert.equal(porId.O101.nombre,'Pasiflora azul')
  assert.equal(porId.O101.inicio,'Esqueje')
  assert.equal(porId.O101.nivel,5)
  assert.ok(porId.O101.rasgos.includes('trepadora') && porId.O101.rasgos.includes('flores'))
})

test('El primer surtido respeta los sobres de Cata y su balance de referencia',()=>{
  const iniciales = catalogo.filter(p=>p.nivel===1)
  assert.deepEqual(iniciales.map(p=>p.id),fichas.slice(0,6).map(e=>e.id))
  assert.deepEqual(iniciales.map(p=>p.precio),fichas.slice(0,6).map(e=>e.precioVivoCLP))
  assert.deepEqual(iniciales.map(p=>p.costo),[1557,1557,1897,1680,1940,1794])
  assert.deepEqual(iniciales.map(p=>p.demanda),[80,70,60,50,40,35])
  assert.deepEqual(iniciales.filter(p=>p.riego==='poco').map(p=>p.id),
    ['echeveria_elegans','lavandula_angustifolia'])
})

test('Cada tanda aumenta la exigencia media, los costos y los precios y reduce la demanda media',()=>{
  const media = (lista,k)=>lista.reduce((s,p)=>s+p[k],0)/lista.length
  let anterior
  for (let nivel=1;nivel<=6;nivel++) {
    const nuevas = catalogo.filter(p=>p.nivel===nivel)
    assert.ok(nuevas.length)
    assert.ok(new Set(nuevas.map(p=>p.grupo)).size>=3)
    if (anterior) {
      for (const k of ['precio','costo','dificultad']) assert.ok(media(nuevas,k)>media(anterior,k),k+' '+nivel)
      assert.ok(media(nuevas,'demanda')<media(anterior,'demanda'))
    }
    anterior=nuevas
  }
})

test('Las plantas más caras son las más delicadas y tienen el público más reducido',()=>{
  const orden = [...catalogo].sort((a,b)=>a.precio-b.precio)
  for (const [i,p] of orden.entries()) {
    assert.ok([p.nivel,p.dificultad,p.costo,p.precio,p.demanda].every(Number.isInteger))
    assert.ok(p.nivel>=1 && p.nivel<=6 && p.dificultad>=1 && p.dificultad<=5)
    assert.ok(p.costo>0 && p.costo<p.precio && p.demanda>=5 && p.demanda<=80)
    if (i) {
      assert.ok(p.dificultad>=orden[i-1].dificultad)
      assert.ok(p.demanda<=orden[i-1].demanda)
    }
    assert.equal(p.dificultad===5,p.nivel===6)
  }
  assert.equal(orden.at(-1).precio,porId.O060.precio)
  assert.equal(porId.O060.demanda,5)
})

test('Se pueden encargar hasta tres rasgos con luz y riego inequívocos y alternativas reales',()=>{
  for (const p of catalogo) {
    assert.equal(new Set(p.rasgos).size,p.rasgos.length)
    assert.ok(p.rasgos.length>=3 && p.rasgos.every(k=>Object.hasOwn(rasgos,k)))
    assert.deepEqual(p.rasgos.filter(k=>['sol','suave','indirecta'].includes(k)),[p.luz])
    assert.deepEqual(p.rasgos.filter(k=>['poco','regular','frecuente'].includes(k)),[p.riego])
  }
  for (const [k,r] of Object.entries(rasgos)) {
    assert.match(r.frase,/^que [^.!?]+$/)
    assert.ok(r.nombre && catalogo.filter(p=>p.rasgos.includes(k)).length>=2)
  }
  const opciones = (nivel,...pedido)=>catalogo.filter(p=>p.nivel<=nivel && pedido.every(k=>p.rasgos.includes(k)))
  assert.equal(opciones(1,'flores').length,2)
  assert.ok(opciones(3,'colgante','indirecta').length>=2)
  assert.ok(opciones(5,'trepadora','flores','aroma').length>=2)
  assert.ok(opciones(6,'chilena','cactus','poco').length>=2)
})
