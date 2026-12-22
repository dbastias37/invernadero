import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCampana,catalogo,porId,coincide,LICENCIA} from '../../src/campana/index.js'
import {plantar,hidratar,crecer} from '../../src/campana/ciclo.js'
import {balance} from '../../src/logistica/ventas.js'
import {porClave as vivero,coste,venta} from '../../src/vivero/catalogo.js'

const inicial={nombre:'Dalia & Jazmín',fuente:'jardin'}
const memoria=()=>({
 dato:null,
 getItem(){return this.dato},
 setItem(clave,valor){this.dato=valor}
})
function entorno(almacen=memoria()){
 let juego=crearCampana({almacen})
 const ver=()=>juego.leer()
 const hacer=(tipo,payload={},ok=true)=>{
  const antes=ver(),r=juego.accion(tipo,payload)
  assert.equal(r.ok,ok,tipo+' · '+r.mensaje)
  if(!ok)assert.equal(ver(),antes)
  return r
 }
 const reanudar=()=>{
  const antes=ver()
  juego=crearCampana({almacen})
  assert.deepEqual(ver(),antes)
 }
 const atender=(tipo,especie=ver().cliente.especie,ok=true)=>hacer(tipo,{cliente:ver().cliente.id,especie},ok)
 const abrir=()=>{
  hacer('nueva',inicial)
  hacer('restaurar')
  hacer('abrir')
 }
 return {ver,hacer,atender,abrir,reanudar,almacen}
}
test('Nombre inicial, licencia, caja y guardado al volver',()=>{
 const {ver,hacer,abrir,atender,reanudar,almacen}=entorno()
 assert.equal(ver(),null)
 for(const nombre of ['<Flor>','   ','&.-','a'.repeat(27)])hacer('nueva',{...inicial,nombre},false)
 hacer('nueva',{...inicial,fuente:'sin fuente'},false)
 abrir()
 const original=ver(), nueva={nombre:"El Jardín de Ñuble",fuente:'tinta'}
 assert.equal(original.saldo,35000)
 hacer('licencia',nueva,false)
 hacer('restaurar',{},false)
 atender('vender')
 atender('pasar')
 for(const especie of ['echeveria_elegans','o076','solanum_lycopersicum_cherry','tagetes_patula'])atender('vender',especie)
 const caja=ver().saldo
 assert.ok(caja>=LICENCIA)
 hacer('licencia',nueva)
 assert.equal(ver().nombre,nueva.nombre)
 assert.equal(ver().saldo,caja-LICENCIA)
 hacer('licencia',nueva,false)
 reanudar()
 const e=JSON.parse(almacen.dato)
 assert.equal(e.logistica.caja.filter(x=>x.concepto==='licencia').length,1)
 assert.ok(balance(e).conciliado)
 assert.equal(hacer('nueva',inicial,false).codigo,'OCUPADO')
 assert.equal(ver().id,original.id)
 assert.equal(ver().nombre,nueva.nombre)
 const otra=entorno()
 otra.hacer('nueva',inicial)
 assert.notEqual(otra.ver().id,original.id)
 assert.equal(otra.ver().ventas,0)
 assert.deepEqual(otra.ver().stock,[])
})
test('Venta directa, encargo, riego y retiro pospuesto, sin duplicados al recargar',()=>{
 const {ver,hacer,abrir,atender,reanudar,almacen}=entorno()
 abrir()
 const inicio=ver(), paula=inicio.cliente, lavanda=porId.get(paula.especie)
 atender('vender','o003',false)
 atender('vender')
 hacer('vender',{cliente:paula.id,especie:paula.especie},false)
 assert.equal(ver().stock.length,5)
 assert.equal(ver().saldo,inicio.saldo+lavanda.precio)
 const mateo=ver().cliente, girasol=porId.get(mateo.especie)
 atender('vender',mateo.especie,false)
 atender('encargar')
 const {id}=ver().pedidos[0]
 hacer('encargar',{cliente:mateo.id,especie:mateo.especie},false)
 reanudar()
 assert.equal(ver().saldo,inicio.saldo+lavanda.precio-girasol.costo)
 hacer('sembrar',{id},false)
 for(const tipo of ['recibir','sembrar']){
  hacer(tipo,{id});hacer(tipo,{id},false);reanudar()
 }
 if(ver().abierta)hacer('cerrar');hacer('dormir')
 assert.equal(ver().pedidos[0].dias,1)
 hacer('regar',{id})
 hacer('regar',{id},false)
 if(ver().abierta)hacer('cerrar');hacer('dormir')
 assert.equal(ver().pedidos[0].fase,'listo')
 hacer('entregar',{id},false)
 hacer('exhibir',{id},false)
 hacer('abrir')
 assert.equal(ver().cliente.pedido,id)
 assert.equal(ver().cliente.nombre,mateo.nombre)
 reanudar()
 atender('pasar')
 hacer('entregar',{id},false)
 hacer('cerrar');hacer('abrir')
 hacer('entregar',{id});reanudar()
 hacer('entregar',{id},false)
 assert.equal(ver().ventas,2)
 assert.equal(ver().pedidos.length,0)
 assert.equal(ver().saldo,inicio.saldo+lavanda.precio+girasol.precio-girasol.costo)
 const e=JSON.parse(almacen.dato)
 assert.equal(Object.values(e.logistica.encargos)[0].estado,'pagado')
 assert.equal(Object.values(e.logistica.objetos).find(x=>x.tipo==='semilla').cantidad,0)
 assert.equal(Object.values(e.logistica.ventas).length,2)
 assert.ok(balance(e).conciliado)
})
test('Cultivo de reposición con trasplantes y ocupación estable de la vitrina',()=>{
 const {ver,hacer,abrir,atender,reanudar,almacen}=entorno()
 abrir()
 const especie='x002'
 hacer('comprar',{especie},false)
 atender('vender')
 hacer('comprar',{especie})
 hacer('comprar',{especie},false)
 const {id,planta}=ver().pedidos[0]
 hacer('recibir',{id});hacer('sembrar',{id})
 for(let i=0;i<3;i++){
  hacer('exhibir',{id},false)
  hacer('regar',{id});if(ver().abierta)hacer('cerrar');hacer('dormir');reanudar()
 }
 hacer('exhibir',{id})
 assert.equal(ver().stock.length,6)
 assert.equal(ver().stock.find(o=>o.id===planta).puesto,0)
 assert.equal(ver().pedidos.length,0)
 const p=JSON.parse(almacen.dato).cultivo.plantas[planta]
 assert.equal(p.especie,especie)
 assert.equal(p.venta,'en_venta')
 for(const fase of ['lista_para_cajon','lista_para_enmacetar','apta_venta'])
  assert.ok(p.historial.some(h=>h.texto===fase))
})
test('El libro cubre el banco completo y todas las recetas de juego llegan a venta',()=>{
 assert.equal(catalogo.length,vivero.size)
 assert.equal(porId.size,catalogo.length)
 assert.equal(new Set(catalogo.map(x=>x.clave)).size,catalogo.length)
 for(const f of catalogo){
  assert.equal(vivero.get(f.clave).id,f.id)
  for(const k of ['id','nombre','latin','grupo','luz','riego','rasgo','suelo','riesgo','inicio','precio','costo','dias'])
   assert.ok(f[k],f.id+' · '+k)
  const p={planta:'planta-01',lote:'lote-01',fase:'cultivo',dias:f.dias,diasTotal:f.dias}
  plantar({sede:'segunda-hoja',semilla:74129},p,f)
  for(let i=0;i<f.dias;i++){hidratar(p);crecer(p)}
  assert.equal(p.fase,'listo',f.id)
  assert.equal(p.ciclo.cultivo.plantas[p.planta].espera,'apta_venta')
 }
})
test('Las peticiones siempre admiten oferta y los retiros conservan su orden',()=>{
 const {ver,abrir,hacer,atender}=entorno()
 abrir()
 for(let i=0;i<100;i++){
  const c=ver().cliente
  assert.ok(catalogo.some(f=>coincide(f,c)),c.texto)
  const candidata=catalogo.find(f=>coincide(f,c)&&f.dias===1&&!ver().stock.some(x=>x.especie===f.id))
  if(candidata&&ver().pedidos.length<6)atender('encargar',candidata.id)
  else atender('pasar')
 }
 assert.equal(ver().pedidos.length,6)
 const cola=ver().pedidos
 for(const {id} of cola)for(const tipo of ['recibir','sembrar','regar'])hacer(tipo,{id})
 if(ver().abierta)hacer('cerrar');hacer('dormir');hacer('abrir')
 for(const p of cola){
  assert.equal(ver().cliente.pedido,p.id)
  hacer('entregar',{id:p.id})
 }
 assert.equal(ver().ventas,6)
})
test('Una segunda pestaña no puede volver a acreditar la misma venta',()=>{
 const {almacen,abrir,atender}=entorno()
 abrir()
 const otra=entorno(almacen)
 atender('vender')
 const r=otra.atender('vender',otra.ver().cliente.especie,false)
 assert.equal(r.codigo,'REVISION')
 assert.equal(crearCampana({almacen}).leer().ventas,1)
})
test('El almacenamiento denegado deja jugar durante la sesión y lo indica',()=>{
 const bloqueado=()=>{throw new Error('Permiso denegado')}
 for(const almacen of [{getItem:bloqueado},{getItem:()=>null,setItem:bloqueado},null]){
  const juego=crearCampana({almacen})
  const r=juego.accion('nueva',inicial)
  assert.ok(r.ok)
  assert.equal(r.persistente,false)
  assert.equal(juego.persistente,false)
  assert.equal(juego.leer().nombre,inicial.nombre)
 }
})
test('Con caja agotada tras renovar, la vitrina recibe una planta para reanudar las ventas',()=>{
 const primero=entorno()
 primero.abrir()
 const e=JSON.parse(primero.almacen.dato)
 const precioVitrina=e.campana.stock.reduce((s,x)=>s+porId.get(x.especie).precio,0)
 e.logistica.inicialCLP=e.logistica.saldoCLP=LICENCIA-precioVitrina
 primero.almacen.dato=JSON.stringify(e)
 const {ver,hacer,atender}=entorno(primero.almacen)
 atender('vender')
 atender('pasar')
 for(const especie of ['echeveria_elegans','o076','solanum_lycopersicum_cherry','tagetes_patula','o003'])atender('vender',especie)
 assert.equal(ver().stock.length,0)
 assert.equal(ver().saldo,LICENCIA)
 hacer('licencia',{nombre:'Nuevo jardín',fuente:'tinta'})
 assert.equal(ver().saldo,0)
 assert.equal(ver().stock.length,1)
 for(let i=0;i<6&&!coincide(porId.get(ver().stock[0].especie),ver().cliente);i++)atender('pasar')
 atender('vender','lactuca_sativa_hoja')
 assert.ok(ver().saldo>0)
})
function viveroDe(t){
 const lugares=['azul','gris','celda-0']
 const orden=(tipo,datos={},ok=true)=>{
  const r=t.hacer('vivero',{orden:{tipo,...datos},lugares},ok)
  assert.equal(r.s,t.ver().vivero)
  assert.equal(t.ver().saldo,r.s.saldo)
  return r.s
 }
 function producir(clave,lugar='azul',meta=5){
  orden('comprar',{clave})
  const {id}=orden('plantar',{clave,lugar}).plantas[lugar]
  const datos={id,lugar}
  for(let i=0;i<40;i++){
   const p=t.ver().vivero.plantas[lugar]
   if(p.plaga)orden('revisar',datos)
   if(p.agua<vivero.get(clave).humedad[0]+10)orden('regar',datos)
   if(p.edad>=meta)return datos
   orden('tiempo',{segundos:60})
  }
  assert.fail('El cultivo no llegó a su fase de venta')
 }
 return {orden,producir}
}
test('Notebook integrado, regalo, trasplante, cobro de cosecha y partida anterior',()=>{
 const t=entorno(),{hacer,ver,almacen,reanudar}=t
 const {orden,producir}=viveroDe(t)
 hacer('nueva',inicial)
 assert.equal(ver().saldo,ver().vivero.saldo)
 assert.deepEqual(ver().vivero.plantas,{})
 const previa=JSON.parse(almacen.dato)
 delete previa.vivero
 almacen.dato=JSON.stringify(previa)
 reanudar()
 const inicio=ver().saldo
 orden('regalo')
 orden('regalo',{},false)
 orden('sustrato')
 const clave='F001',lugar='celda-0',destino='gris'
 const {id}=orden('plantar',{clave,lugar}).plantas[lugar]
 orden('regar',{id,lugar})
 orden('tiempo',{segundos:160})
 orden('trasplantar',{id,lugar,destino})
 reanudar()
 assert.equal(ver().vivero.plantas.gris.edad,3)
 assert.equal(ver().saldo,inicio-3490)
 const planta=producir('O101','azul',7)
 const cosecha=orden('cosechar',planta).cosecha[0]
 assert.equal(ver().saldo,inicio-3490-coste(vivero.get('O101'),0))
 reanudar()
 const antes=ver().saldo
 orden('cobrar',{id:cosecha.id})
 orden('cobrar',{id:cosecha.id},false)
 assert.equal(ver().saldo,antes+cosecha.monto)
 assert.equal(ver().ventas,1)
 assert.ok(balance(JSON.parse(almacen.dato)).conciliado)
 hacer('nueva',inicial,false)
 assert.equal(ver().ventas,1)
 const otra=entorno()
 otra.hacer('nueva',inicial)
 assert.equal(otra.ver().saldo,35000)
 assert.equal(otra.ver().vivero.saldo,otra.ver().saldo)
 assert.deepEqual(otra.ver().vivero.plantas,{})
 assert.deepEqual(otra.ver().vivero.ventas,[])
})
test('El mostrador toma primero la planta de vitrina y cobra el girasol de vivero al precio del libro',()=>{
 const t=entorno(),{ver,abrir,atender,reanudar,almacen}=t
 const {orden,producir}=viveroDe(t)
 abrir()
 const lavanda=producir('O021','gris')
 const girasol=producir('O002')
 assert.equal(ver().stock.length,8)
 assert.equal(ver().stock[6].origen,'vivero')
 assert.equal(ver().stock[7].especie,'helianthus_annuus')
 assert.equal(ver().stock[7].lugar,'azul')
 reanudar()
 atender('vender')
 assert.equal(ver().vivero.saldo,ver().saldo)
 assert.equal(ver().stock.length,7)
 assert.equal(ver().vivero.plantas.gris.id,lavanda.id)
 const saldo=ver().saldo,f=porId.get(ver().cliente.especie)
 atender('encargar',f.id,false)
 atender('vender')
 assert.equal(ver().ventas,2)
 assert.equal(ver().saldo,saldo+f.precio)
 assert.equal(ver().vivero.saldo,ver().saldo)
 assert.equal(ver().vivero.ventas[0].monto,f.precio)
 assert.equal(ver().vivero.plantas.azul,undefined)
 orden('vender',girasol,false)
 const base=ver().saldo
 orden('vender',lavanda)
 assert.equal(ver().saldo,base+venta(vivero.get('O021'),0))
 assert.equal(ver().ventas,3)
 assert.equal(ver().stock.length,5)
 reanudar()
 const e=JSON.parse(almacen.dato)
 assert.equal(e.logistica.caja.filter(r=>r.concepto==='venta').length,3)
 assert.ok(balance(e).conciliado)
})
