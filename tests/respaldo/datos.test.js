import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCampana} from '../../src/campana/index.js'
import {validarRespaldo,exportarRespaldo,restaurarRespaldo} from '../../src/respaldo.js'

const partida='invernadero.campana.v1'
const preferencias='invernadero.preferencias.v2'
const prefijo='invernadero.segunda-hoja.local.'
function licencia(nombre){
 const datos=new Map()
 const a={getItem:k=>datos.get(k)??null,setItem:(k,v)=>datos.set(k,v),removeItem:k=>datos.delete(k)}
 const j=crearCampana({almacen:a})
 assert.ok(j.accion('nueva',{fisica:true,nombre,fuente:'jardin'}).ok)
 const id=j.leer().id
 assert.ok(j.accion('bitacora',{id,mundo:{compras:{},prologo:{album:'data:image/jpeg;base64,QUJD'}}}).ok)
 const vista=j.leer()
 datos.set(prefijo+id,JSON.stringify({plano:[['mesa',null,0,9,0,4,0],['maceta','mesa',0,.1,.8,0,.3]],fija:true}))
 datos.set(preferencias,JSON.stringify({teclas:{KeyR:'KeyV'},musica:35}))
 datos.set('ajena','Nunca tocar esta clave')
 const copia=exportarRespaldo(a,vista)
 return {datos,a,j,vista,copia}
}
test('El respaldo conserva la transparencia de brazos y sigue aceptando partidas anteriores',()=>{
 const {a,vista,copia}=licencia('Helechos')
 assert.equal(validarRespaldo(copia).preferencias.transparenciaBrazos,undefined)
 for(const n of [0,37,100]){
  const texto=exportarRespaldo(a,vista,{teclas:{},transparenciaBrazos:n})
  assert.equal(validarRespaldo(texto).preferencias.transparenciaBrazos,n)
 }
 for(const n of [-1,101,'20'])assert.throws(()=>exportarRespaldo(a,vista,{teclas:{},transparenciaBrazos:n}))
})
test('Una licencia nueva conserva el plano y permite recuperar la anterior',()=>{
 const uno=licencia('La Huerta'),dos=licencia('El Vivero')
 const id=restaurarRespaldo(uno.a,dos.copia,uno.vista)
 assert.notEqual(id,uno.vista.id)
 assert.notEqual(id,dos.vista.id)
 const j=crearCampana({almacen:uno.a})
 assert.equal(j.leer().nombre,'El Vivero')
 assert.equal(uno.datos.get(prefijo+id),dos.datos.get(prefijo+dos.vista.id))
 assert.ok(uno.datos.has(prefijo+uno.vista.id))
 assert.equal(uno.datos.get('ajena'),'Nunca tocar esta clave')
 const previa=uno.datos.get('invernadero.copia-previa.v1.'+id)
 restaurarRespaldo(uno.a,previa,j.leer())
 assert.equal(crearCampana({almacen:uno.a}).leer().nombre,'La Huerta')
})
test('Rechaza archivos incompletos, caja ajena, un ciclo en el plano y claves de almacenamiento inesperadas',()=>{
 const {datos,a,vista,copia}=licencia('Pradera')
 const original=new Map(datos)
 for(const corromper of [c=>c.version++,c=>c.estado.logistica.saldoCLP++,c=>delete c.estado.campana,
  c=>c.planos.hoja.plano[0][1]='maceta',c=>c.planos.ajena=c.planos.hoja,
  c=>c.estado.campana.mundo.compras.constructor={},c=>c.estado.campana.mundo.prueba='<script>',
  c=>c.preferencias.teclas.KeyR='letra desconocida',c=>c.estado.red={reposo:{pasaje:null}}]){
  const c=JSON.parse(copia)
  corromper(c)
  assert.throws(()=>restaurarRespaldo(a,JSON.stringify(c),vista))
  assert.deepEqual(datos,original)
 }
 assert.throws(()=>validarRespaldo('partida dañada'))
 assert.throws(()=>validarRespaldo(' '.repeat(6*1024*1024)))
})
test('La importación no pisa cambios de otra pestaña',()=>{
 const {datos,a,vista,copia,j}=licencia('Copia')
 j.accion('amanecer')
 const antes=new Map(datos)
 assert.throws(()=>restaurarRespaldo(a,copia,vista),/otra pestaña/)
 assert.deepEqual(datos,antes)
})
test('Falta de espacio durante la última escritura revierte datos y preferencias',()=>{
 const {datos,a,vista}=licencia('Original')
 const c=JSON.parse(licencia('Importada').copia)
 c.preferencias.musica=100
 const antes=new Map(datos)
 const limitado={...a,setItem(k,v){if(k===partida)throw Error('cuota');a.setItem(k,v)}}
 assert.throws(()=>restaurarRespaldo(limitado,JSON.stringify(c),vista),/espacio/)
 assert.deepEqual(datos,antes)
})
test('Conserva los planos de todas las sucursales sin reutilizar las claves de origen',()=>{
 const {a,vista,datos}=licencia('Centro')
 const importada=licencia('La Plaza')
 const copia=JSON.parse(importada.copia)
 const e=copia.estado
 e.red={reposo:{}}
 for(const [sede,k] of [['placita','la-placita'],['pasaje','pasaje-claro']]){
  e.logistica.sedes[k]={...e.logistica.sedes[e.sede],id:k,protegida:true}
  e.red.reposo[sede]={campana:{...e.campana,sede},vivero:e.vivero}
  copia.planos[sede]=structuredClone(copia.planos.hoja)
  copia.planos[sede].plano[0][3]=sede==='pasaje'?14:11
 }
 const id=restaurarRespaldo(a,JSON.stringify(copia),vista)
 const guardada=JSON.parse(datos.get(partida))
 assert.equal(guardada.red.reposo.pasaje.campana.id,id)
 assert.equal(guardada.red.reposo.placita.campana.id,id)
 for(const sede of ['placita','pasaje']){
  assert.equal(datos.get(prefijo+id+'.'+sede),JSON.stringify(copia.planos[sede]))
  assert.equal(datos.has(prefijo+importada.vista.id+'.'+sede),false)
 }
})
