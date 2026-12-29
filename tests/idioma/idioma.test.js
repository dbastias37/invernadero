import test from 'node:test'
import assert from 'node:assert/strict'
import {alCambiar,cambiarIdioma,idioma,ingles,traducir} from '../../src/idioma/texto.js'
import especies from '../../src/idioma/en/especies.json' with {type:'json'}
import formatos from '../../src/idioma/en/formatos.json' with {type:'json'}
import {catalogo} from '../../src/vivero/catalogo.js'
import {cuidados} from '../../src/plantipedia/cultivo.js'
import {propagacion} from '../../src/plantipedia/propagacion.js'
import {crearIndice,buscar} from '../../src/plantipedia/indice.js'
import {detalles} from '../../src/barrio/detalles.js'
import {tipos,totales,frase} from '../../src/barrio/voces.js'
import {describe} from '../../src/barrio/jornada.js'
import {letra} from '../../src/menu/opciones.js'

test('el selector conserva los originales y solo avisa cuando cambia el idioma',()=>{
 const cambios=[],fin=alCambiar(c=>cambios.push(c))
 assert.equal(idioma(),'es')
 assert.equal(traducir('Girasol'),'Girasol')
 cambiarIdioma('en')
 cambiarIdioma('en')
 assert.equal(traducir('Girasol'),'Sunflower')
 assert.equal(traducir('Partida guardada · Girasol · Espacio 2'),'Game saved · Girasol · Slot 2')
 assert.equal(letra('Space'),'Space')
 assert.equal(traducir('Invernadero'),'Invernadero')
 assert.equal(traducir('Enter · Guardar y cerrar'),'Enter · Save and close')
 assert.equal(traducir('Miércoles 5 de agosto'),'Wednesday, August 5')
 cambiarIdioma('es')
 assert.equal(letra('Space'),'Espacio')
 assert.equal(traducir('Enter · Guardar y cerrar'),'Enter · Guardar y cerrar')
 assert.deepEqual(cambios,['en','es'])
 fin()
})
test('las especies tienen nombres en inglés y conservan sus nombres científicos',()=>{
 for(const f of catalogo){
  assert.ok(especies[f.nombre],f.nombre)
  assert.equal(ingles(f.nombre),especies[f.nombre])
  if(f.latin!==f.nombre)assert.equal(ingles(f.latin),f.latin)
 }
})
test('los formatos no pierden ni duplican valores, incluso con moneda chilena',()=>{
 const campos=s=>[...s.matchAll(/\{(\d+)\}/g)].map(m=>m[1]).sort()
 for(const [s,t] of Object.entries(formatos))assert.deepEqual(campos(t),campos(s),s)
 assert.equal(ingles('¿Te acuerdas de la repisa vacía? Ya sé con qué podríamos llenarla. ¿Me encargas un sobre de Rúcula? Sale $2.190.'),
  'Remember that empty shelf? I know just what to put there. Could you order a packet of Arugula seeds for me? It’s $2.190.')
 assert.equal(ingles('Vi «Sabor a huerta» en Casa&Jardín. 7% de descuento. Solo hoy.'),
  'I spotted “Fresh from the garden” at Casa&Jardín. 7% off. Today only.')
})
test('cada diálogo del barrio, incluidos los de las seis semillas de Cata, tiene versión inglesa',()=>{
 const rasgos=describe(['sol','poco','compacta'])
 assert.equal(ingles(rasgos),'that can handle direct sun, that only needs watering now and then and that doesn’t take up much space')
 function revisar(tipo,i,nombre){
  const s=frase(tipo,{planta:nombre,anterior:nombre,ofrecida:'Girasol',cantidad:3,presupuesto:'$19.900',rasgos},i)
  const t=ingles(s)
  assert.notEqual(t,s)
  assert.doesNotMatch(t,/Girasol|que aguante|que pueda regar| y que |[¿¡]/)
  if(s.includes('$19.900'))assert.ok(t.includes('$19.900'))
  if(s.includes(nombre))assert.ok(t.includes(especies[nombre]),t)
 }
 for(const tipo of tipos)for(let i=0;i<totales[tipo];i++)revisar(tipo,i,'Girasol')
 for(const nombre of ['Lechuga de hoja','Tagete francés','Papa TPS','Tomate cherry compacto','Echeveria elegans','Lavanda inglesa']){
  for(const tipo of ['exacta','regreso'])for(let i=0;i<2;i++)revisar(tipo,i,nombre)
 }
})

test('Plantipedia encuentra por nombre común, científico y por cuidados',()=>{
 cambiarIdioma('en')
 try{
  const indice=crearIndice()
  const buscarPor=texto=>buscar(indice,{texto})[0].f.clave
  assert.equal(buscarPor('sunflower'),buscarPor('Girasol'))
  assert.equal(buscarPor('sunflower'),buscarPor('Helianthus annuus'))
  const lista=buscar(indice,{texto:'low water'})
  assert.ok(lista.length&&lista.every(r=>r.venta.rasgos.includes('poco')))
 }finally{cambiarIdioma('es')}
})
test('las preguntas y las dos posibles respuestas de cada rasgo están localizadas',()=>{
 for(const lineas of Object.values(detalles)){
  for(const linea of lineas)assert.notEqual(ingles(linea),linea)
 }
})

test('las fichas de cuidados y propagación conservan los valores del simulador',()=>{
 for(const f of catalogo){
  for(const [k,s] of Object.entries({...cuidados(f),...propagacion(f)})){
   if(typeof s!=='string')continue
   const t=ingles(s)
   assert.notEqual(t,s,f.nombre+' · '+k)
   if(['riego','nutricion','explicacion','ambiente','suelo'].includes(k)){
    assert.deepEqual(t.match(/[0-9]+/g),s.match(/[0-9]+/g),f.clave+' · '+k)
   }
  }
 }
 assert.equal(ingles('Follaje'),'Foliage')
 assert.equal(ingles('Copa abierta'),'Open canopy')
 assert.equal(ingles('Oídio'),'Powdery mildew')
 assert.equal(ingles('Arañita roja, chanchito blanco'),'Spider mites and mealybugs')
 assert.equal(ingles('Regadera'),'Watering can')
})
