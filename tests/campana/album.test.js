import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCampana} from '../../src/campana/index.js'
import {albumValido,mismaPlanta} from '../../src/campana/herbario.js'
import {exportarRespaldo} from '../../src/respaldo.js'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}

const jpeg='data:image/jpeg;base64,/9j/AA=='
function preparar(){
 const almacen={
  texto:JSON.stringify(ejemplo.estado),
  getItem(k){return k==='invernadero.campana.v1'?this.texto:JSON.stringify(ejemplo.planos.hoja)},
  setItem(k,v){this.texto=v}
 }
 const cargar=()=>crearCampana({almacen})
 const juego=cargar()
 const {lugar,id}=juego.leer().vivero.plantas['sector-3']
 return {almacen,juego,cargar,planta:{id,lugar},foto:datos=>juego.accion('fotografiar',{jpeg,...datos})}
}

test('Una escena y un conjunto se guardan sin inventar ejemplares ni alterar el cultivo',()=>{
 const {almacen,juego,cargar,foto}=preparar()
 const antes=juego.leer()
 const escena={tipo:'escena',apertura:2.8,exposicion:0,original:1798028200000}
 const conjunto={tipo:'conjunto',cantidad:6,apertura:8,exposicion:-.5,original:1798028201000}
 assert.ok(foto(escena).ok)
 assert.ok(foto(conjunto).ok)
 const despues=cargar().leer()
 const fotos=[escena,conjunto].map(d=>({...d,dia:antes.dia,jpeg}))
 assert.deepEqual(despues.album,fotos)
 assert.deepEqual(despues.herbario,antes.herbario)
 assert.deepEqual(despues.vivero,antes.vivero)
 assert.equal(despues.saldo,antes.saldo)
 assert.deepEqual(JSON.parse(exportarRespaldo(almacen,despues,{teclas:{}})).estado.album,fotos)
})

test('Solo se emparejan las dos últimas tomas del mismo ejemplar, incluso si la primera no tenía datos de cámara',()=>{
 const {cargar,foto,planta}=preparar()
 assert.ok(foto(planta).ok)
 assert.ok(foto({tipo:'escena'}).ok)
 assert.ok(foto({...planta,original:1}).ok)
 const fotos=cargar().leer().album
 assert.ok(mismaPlanta(fotos[0],fotos[2]))
 assert.equal(fotos[0].clave,'F001')
 assert.equal(fotos[0].original,undefined)
 assert.ok(foto({tipo:'conjunto'}).ok)
 assert.ok(foto({tipo:'escena'}).ok)
 assert.ok(foto({...planta,original:2}).ok)
 const album=cargar().leer().album
 assert.deepEqual(album.map(f=>f.tipo||f.original),['escena',1,'conjunto','escena',2])
 assert.equal(mismaPlanta(album[0],album[3]),false)
 assert.ok(mismaPlanta(album[1],album[4]))
})

test('Un disparo inválido o sin espacio deja intacta la partida y su revisión',()=>{
 const {juego,almacen,planta,foto}=preparar()
 const antes=juego.leer(),texto=almacen.texto
 assert.equal(foto({...planta,id:-1}).codigo,'ETAPA')
 for(const datos of [{tipo:'otra'},{tipo:'conjunto',cantidad:1},{tipo:'escena',apertura:0},
  {tipo:'escena',exposicion:Infinity},{tipo:'escena',original:'1'},{tipo:'escena',jpeg:'otra cosa'}]){
  assert.equal(foto(datos).codigo,'FOTO')
  assert.equal(albumValido([{jpeg,...datos}]),false)
 }
 almacen.setItem=()=>{throw new Error('Sin espacio')}
 assert.equal(foto({tipo:'escena'}).codigo,'ESPACIO')
 assert.equal(juego.leer(),antes)
 assert.equal(almacen.texto,texto)
})

test('El álbum recorta las miniaturas más antiguas por cantidad y tamaño',()=>{
 const {cargar,foto}=preparar()
 for(let original=1;original<=22;original++)assert.ok(foto({tipo:'escena',original}).ok)
 const album=cargar().leer().album
 assert.equal(album.length,20)
 assert.equal(album[0].original,3)
 const grande=jpeg.slice(0,-2).padEnd(30000,'A')
 for(let original=23;original<=32;original++)assert.ok(foto({tipo:'conjunto',jpeg:grande,original}).ok)
 const recientes=cargar().leer().album
 assert.equal(recientes.length,9)
 assert.equal(recientes[0].original,24)
 assert.equal(recientes.at(-1).original,32)
})
