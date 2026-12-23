import {test} from 'node:test'
import assert from 'node:assert/strict'
import {catalogo,porClave} from '../../src/vivero/catalogo.js'
import {colgantes} from '../../src/aereas/catalogo.js'
import {taxonomia} from '../../src/plantipedia/taxonomia.js'

const de=clave=>taxonomia(porClave.get(clave))

test('Cada ficha del vivero se puede recorrer desde su orden hasta el taxón de referencia',()=>{
 const familias=new Map()
 for(const ficha of catalogo){
  const {orden,familia,genero,especie}=taxonomia(ficha)
  assert.match(orden,/^[A-Z][a-z]+ales$/,ficha.clave)
  assert.match(familia,/^[A-Z][a-z]+aceae$/,ficha.clave)
  assert.match(especie,/^[A-Z][a-z]+ (× )?[a-z-]+$/,ficha.clave)
  assert.equal(genero,especie.split(' ')[0])
  assert.ok(ficha.latin.startsWith(especie))
  if(familias.has(familia))assert.equal(familias.get(familia),orden)
  familias.set(familia,orden)
 }
})

test('Los nombres de cultivo comparten especie y los híbridos conservan su signo',()=>{
 assert.equal(de('F003').especie,'Beta vulgaris')
 assert.deepEqual(de('F003'),de('F101'))
 assert.equal(de('F005').especie,'Brassica rapa')
 assert.deepEqual(de('F005'),de('F102'))
 assert.equal(de('F013').especie,'Daucus carota')
 assert.equal(de('F061').especie,'Fragaria × ananassa')
 assert.equal(de('F073').especie,'Citrus × limon')
 assert.equal(de('O006').especie,'Petunia × atkinsiana')
})

test('La familia botánica cruza colecciones y distingue plantas con el mismo porte',()=>{
 assert.equal(de('F001').familia,'Asteraceae')
 assert.equal(de('F001').familia,de('O002').familia)
 assert.equal(de('O101').familia,'Passifloraceae')
 assert.equal(de('O096').orden,'Polypodiales')
 assert.equal(de('O097').familia,'Pteridaceae')
 assert.equal(de('O060').familia,'Philesiaceae')
 assert.equal(de('O067').familia,'Quillajaceae')
 assert.equal(de('X096').familia,'Bromeliaceae')
 const familias=new Set(colgantes.map(clave=>de(clave).familia))
 for(const familia of ['Araceae','Crassulaceae','Asteraceae','Apocynaceae','Cactaceae','Commelinaceae']){
  assert.ok(familias.has(familia),familia)
 }
})
