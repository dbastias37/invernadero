import test from 'node:test'
import assert from 'node:assert/strict'
import { frase, tipos, totales } from '../../src/barrio/voces.js'

const pedido = Object.freeze({
  planta: 'Lavanda', anterior: 'Lechuga de hoja', ofrecida: 'Tagete francés',
  cantidad: 4, presupuesto: '$31.200', rasgos: 'que tenga flores y que tolere sol directo',
})
const opciones = tipo => Array.from({ length: totales[tipo] }, (_, i) => frase(tipo, pedido, i))

test('todas las situaciones tienen alternativas completas, distintas y sin marcadores sueltos', () => {
  const lineas = tipos.flatMap(opciones)
  assert.ok(tipos.length >= 19)
  assert.ok(tipos.every(tipo => totales[tipo] >= 8))
  assert.ok(lineas.length >= 200)
  assert.equal(new Set(lineas).size, lineas.length)
  for (const texto of lineas) {
    assert.doesNotMatch(texto, /[{}]|undefined|null|NaN|\s{2}|«…»| …/)
    assert.match(texto, /[.!?…]$/)
    for (const [abrir, cerrar] of ['¿?', '¡!', '«»']) {
      assert.equal(texto.split(abrir).length, texto.split(cerrar).length, texto)
    }
  }
})

test('un encargo siempre dice qué y cuánto, sin adelantar respuestas en las consultas', () => {
  for (const tipo of ['exacta', 'lote', 'consulta', 'loteConsulta']) {
    for (const texto of opciones(tipo)) {
      const abierta = tipo === 'consulta' || tipo === 'loteConsulta'
      assert.equal(texto.includes(pedido.rasgos), abierta, texto)
      assert.equal(texto.includes(pedido.planta), !abierta, texto)
      assert.equal(texto.includes(String(pedido.cantidad)), tipo.startsWith('lote'), texto)
      assert.ok(!texto.includes(pedido.ofrecida), texto)
    }
  }
})

test('el recuerdo y cada corrección remiten al dato real del pedido', () => {
  for (const [tipo, clave] of Object.entries({
    regreso: 'anterior', equivocada: 'planta', rasgos: 'rasgos', precio: 'presupuesto', cantidad: 'cantidad',
  })) {
    for (const texto of opciones(tipo)) assert.ok(texto.includes(pedido[clave]), texto)
  }
})

test('el mismo índice reproduce la visita tras guardar y al completar una vuelta', () => {
  const copia = JSON.parse(JSON.stringify(pedido))
  for (const tipo of tipos) {
    const n = totales[tipo]
    assert.equal(frase(tipo, copia, -1), frase(tipo, pedido, n - 1))
    assert.equal(frase(tipo, copia, 3 + n), frase(tipo, pedido, 3))
    assert.equal(frase(tipo, copia), frase(tipo, pedido, 0))
  }
  assert.throws(() => frase('constructor', pedido), RangeError)
})

test('los valores se insertan como texto y no se vuelven a interpretar', () => {
  const planta = 'Flor {anterior} · $&'
  assert.ok(frase('exacta', { ...pedido, planta }, 0).includes(planta))
})

test('las seis especies de Cata tienen motivos y recuerdos propios sin revelar las consultas', () => {
  for (const planta of ['Lechuga de hoja', 'Tagete francés', 'Papa TPS', 'Tomate cherry compacto', 'Echeveria elegans', 'Lavanda inglesa']) {
    const contexto = { ...pedido, planta, anterior: planta }
    for (const tipo of ['exacta', 'regreso']) {
      for (let i = 0; i < 2; i++) {
        const texto = frase(tipo, contexto, i)
        assert.ok(texto.includes(planta))
        assert.notEqual(texto.replace(planta, 'X'), frase(tipo, { ...pedido, planta: 'X', anterior: 'X' }, i))
        assert.doesNotMatch(texto, /[{}]|undefined| …/)
      }
    }
    assert.equal(frase('consulta', contexto), frase('consulta', pedido))
  }
})

import {detalles} from '../../src/barrio/detalles.js'
import {rasgos} from '../../src/barrio/catalogo.js'
test('Cada rasgo tiene una pregunta y dos respuestas sin repetir',()=>{
  assert.deepEqual(Object.keys(detalles).sort(),Object.keys(rasgos).sort())
  const lineas=Object.values(detalles).flat()
  assert.equal(new Set(lineas).size,3*Object.keys(rasgos).length)
  for(const [pregunta,a,b] of Object.values(detalles)){
    assert.match(pregunta,/^¿.+\?$/)
    assert.ok(a&&b&&a!==b)
  }
})
