import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearIndice,buscar,consulta,parientes,listasParaVender} from '../../src/plantipedia/indice.js'
import {rasgos} from '../../src/barrio/catalogo.js'
import {compatible} from '../../src/barrio/jornada.js'
import {catalogo} from '../../src/vivero/catalogo.js'
import fotos from '../../assets/plantipedia/fotos.json' with {type:'json'}
import creditos from '../../assets/plantipedia/creditos.json' with {type:'json'}

const indice=crearIndice()
const claves=lista=>lista.map(r=>r.f.clave)
const porTexto=texto=>claves(buscar(indice,{texto}))

test('Cada nombre, taxón, familia y código del vivero se puede encontrar',()=>{
 assert.equal(indice.length,catalogo.length)
 for(const r of indice){
  const f=r.f
  for(const s of [f.nombre,f.latin,f.clave])assert.equal(porTexto(s)[0],f.clave,s)
  assert.ok(porTexto(r.taxon.familia).includes(f.clave))
  assert.ok(porTexto(r.taxon.genero).includes(f.clave))
 }
 assert.equal(porTexto('Tagete frances')[0],'O001')
 assert.equal(porTexto('flor de la pasión')[0],'O101')
 assert.equal(porTexto('campana roja')[0],'O060')
 assert.equal(porTexto('hojas vellosas')[0],'X029')
 assert.equal(porTexto('copa roja')[0],'O044')
 assert.ok(porTexto('esquejar').includes('O021'))
 assert.deepEqual(porTexto('inexistente'),[])
})

test('Los 32 rasgos del barrio, sus frases y las consultas combinadas coinciden con la caja',()=>{
 for(const [k,rasgo] of Object.entries(rasgos)){
  const esperadas=claves(indice.filter(r=>r.venta.rasgos.includes(k))).sort()
  for(const s of [rasgo.frase,rasgo.nombre])assert.deepEqual(porTexto(s).sort(),esperadas,s)
 }
 for(const q of [{id:'tagetes_patula'},{id:'X020'},{rasgos:['poco','interior']},{rasgos:['sol','ramo','flores']}]){
  const pedido=consulta({cliente:{nombre:'Julia'},mercado:{actual:q}})
  assert.deepEqual(claves(buscar(indice,{pedido})),claves(indice.filter(r=>compatible(r.venta,q))))
 }
 assert.deepEqual(porTexto('interior y poca agua').sort(),claves(buscar(indice,{filtros:['poco','interior']})).sort())
 assert.equal(consulta({cliente:{feria:true},mercado:{actual:{id:'X020'}}}),null)
 assert.equal(consulta({cliente:null}),null)
 const pedido=consulta({cliente:{especie:'o060',texto:'Una campana roja'}})
 assert.deepEqual(claves(buscar(indice,{pedido})),['O060'])
})
test('La recomendación distingue las macetas maduras de almácigos y ejemplares sin agua',()=>{
 const p={lugar:'vivero-1',edad:6,clave:'O001',agua:50}
 const conteo=listasParaVender({vivero:{plantas:{a:p,b:{...p,edad:1},c:{...p,agua:0},d:{...p,lugar:'celda-1'}}}})
 assert.equal(conteo.get('O001'),1)
})
test('La navegación por familia reúne cultivos distintos y prioriza el taxón más cercano',()=>{
 const raiz=indice.find(r=>r.f.clave==='F003')
 assert.equal(parientes(indice,raiz)[0].f.clave,'F101')
 for(const campo of ['orden','familia','genero','especie']){
  const valor=raiz.taxon[campo]
  const lista=buscar(indice,{taxon:{campo,valor}})
  assert.ok(lista.length>=2&&lista.every(r=>r.taxon[campo]===valor))
 }
})
test('Cada ficha tiene su propio WebP, el origen de la foto, la licencia y bibliografía',()=>{
 const ids=catalogo.map(f=>f.clave).sort()
 assert.deepEqual(Object.keys(fotos).sort(),ids)
 assert.deepEqual(Object.keys(creditos).sort(),ids)
 assert.equal(new Set(Object.values(fotos)).size,ids.length)
 for(const f of catalogo){
  const k=f.clave,c=creditos[k],datos=Buffer.from(fotos[k],'base64')
  assert.equal(datos.toString('ascii',8,12),'WEBP',k)
  assert.equal(datos.readUInt32LE(4)+8,datos.length)
  assert.ok(c.autor&&c.titulo&&c.sitio,k)
  assert.ok(['commons.wikimedia.org','www.inaturalist.org'].includes(new URL(c.url).hostname),k)
  assert.match(c.licencia,/^(CC BY|CC0|Dominio público)/)
  assert.doesNotMatch(c.licencia,/NC|ND/)
  if(c.licencia!=='Dominio público')assert.ok(new URL(c.licenciaUrl).hostname.endsWith('creativecommons.org'))
  const fuentes=f.fuentes||[f.fuente,f.referencia]
  assert.ok(fuentes.length&&fuentes.every(url=>/^https?:$/.test(new URL(url).protocol)),k)
 }
})
