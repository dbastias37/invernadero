import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {crc32,inflateRawSync} from 'node:zlib'
import {paqueteTaller} from '../scripts/taller.js'

test('Taller · el ZIP de GitHub y el ZIP directo abren el mismo juego publicado',async()=>{
  const juego=await readFile('jugar/Invernadero.html')
  assert.ok(juego.equals(await readFile('dist/index.html')),'Sincroniza las dos entradas con npm run taller')
  const zip=paqueteTaller(juego)
  const fin=zip.length-22
  assert.equal(zip.readUInt32LE(fin),0x06054b50)
  assert.equal(zip.readUInt16LE(fin+10),1)
  const indice=zip.readUInt32LE(fin+16)
  assert.equal(indice+zip.readUInt32LE(fin+12),fin)
  assert.equal(zip.readUInt32LE(indice),0x02014b50)
  assert.equal(zip.readUInt32LE(indice+42),0)
  assert.equal(zip.toString('utf8',indice+46,fin),'index.html')
  assert.equal(zip.readUInt32LE(0),0x04034b50)
  assert.equal(zip.readUInt16LE(8),8)
  const inicio=30+zip.readUInt16LE(26)
  assert.equal(zip.toString('utf8',30,inicio),'index.html')
  assert.equal(zip.readUInt32LE(indice+20),indice-inicio)
  const html=inflateRawSync(zip.subarray(inicio,indice))
  assert.equal(zip.readUInt32LE(indice+24),html.length)
  assert.equal(zip.readUInt32LE(indice+16),crc32(html))
  assert.ok(html.equals(juego))
})

test('Taller · rechaza páginas de diagnóstico y archivos incompletos',()=>{
  for(const pagina of ['','<!doctype html><p>Invernadero</p>',
    '<!doctype html><script id="bancoHTML"></script><script>window.lab={}</script>'])
    assert.throws(()=>paqueteTaller(Buffer.from(pagina)),/producción/)
})

test('El programa incrustado conserva todos los bytes, incluso el último bloque parcial',async()=>{
  const {alfabeto,codificar,decodificar}=await import('../scripts/base85.js')
  assert.equal(new Set(alfabeto).size,85)
  assert.doesNotMatch(alfabeto,/[<>'"\\]/)
  for(let i=0;i<4;i++){
    const datos=Buffer.from(Array.from({length:260+i},(_,n)=>n<256?n:255))
    const texto=codificar(datos)
    assert.equal(texto.length,Math.ceil(datos.length/4)*5)
    assert.ok(datos.equals(decodificar(texto,alfabeto,datos.length)))
  }
})
