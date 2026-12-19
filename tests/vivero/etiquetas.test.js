import {test} from 'node:test'
import assert from 'node:assert/strict'
import {nueva,operar,aptaVenta,prepararVentas} from '../../src/vivero/motor.js'
import {catalogo,porClave,venta} from '../../src/vivero/catalogo.js'

const lugares=['negra','cacao-1','marron-1','extra','celda-0']
const orden=(s,tipo,datos={})=>operar(s,{tipo,lugar:'negra',id:1,...datos},lugares)
function aceptar(s,tipo,datos){
 const r=orden(s,tipo,datos)
 assert.ok(r.ok,tipo+' · '+r.mensaje)
 assert.equal(r.s.revision,s.revision+1)
 return r.s
}
function rechazar(s,tipo,datos){
 const antes=structuredClone(s)
 const r=orden(s,tipo,datos)
 assert.equal(r.ok,false,tipo)
 assert.equal(r.s,s)
 assert.deepEqual(s,antes)
}
const inicio=()=>aceptar(nueva(),'muestras')
const oferta={precio:6853,angulo:-1.72}

test('Las muestras son plantas reales, sin cargo y una sola vez',()=>{
 const s=inicio()
 assert.deepEqual(Object.keys(s.plantas),lugares.slice(0,3))
 assert.deepEqual(Object.values(s.plantas).map(p=>p.clave),['O021','O002','O001'])
 for(const [i,p] of Object.values(s.plantas).entries()){
  assert.equal(p.id,i+1);assert.equal(p.edad,7)
  assert.ok(aptaVenta(p)&&p.revisada&&!p.plaga)
  assert.equal(p.precio,undefined)
 }
 assert.equal(s.saldo,nueva().saldo);assert.equal(s.sustrato,nueva().sustrato)
 assert.equal(s.regalo,false);assert.equal(s.muestras,true)
 rechazar(s,'muestras')
 rechazar(aceptar(s,'vender'),'muestras')
})
test('Las muestras respetan macetas ocupadas y lugares bloqueados',()=>{
 let s=aceptar(nueva(),'regalo')
 s=aceptar(s,'plantar',{clave:'F001'})
 const bloqueada=operar(s,{tipo:'muestras'},['negra','celda-0'])
 assert.equal(bloqueada.ok,false);assert.equal(bloqueada.s.muestras,false)
 const r=operar(s,{tipo:'muestras'},['negra','marron-1','extra','celda-0'])
 assert.ok(r.ok);assert.equal(r.s.serie,2)
 assert.deepEqual(r.s.plantas.negra,s.plantas.negra)
 assert.equal(r.s.plantas['marron-1'].clave,'O001')
 assert.equal(r.s.plantas['marron-1'].id,2)
 assert.deepEqual(Object.keys(r.s.plantas),['negra','marron-1'])
 rechazar(r.s,'muestras')
})
test('La oferta es por ejemplar. Se puede editar y retirar sin cambiar su saldo',()=>{
 const s=inicio()
 for(const precio of [0,-1,1000000,2.5,'100',NaN,Infinity,undefined])rechazar(s,'etiquetar',{precio})
 for(const angulo of [NaN,Infinity,'0'])rechazar(s,'etiquetar',{...oferta,angulo})
 rechazar(s,'etiquetar',{...oferta,id:2})
 rechazar(s,'etiquetar',{...oferta,lugar:'extra'})
 let t=aceptar(s,'etiquetar',{...oferta,precio:1})
 assert.equal(t.plantas.negra.precio,1);assert.equal(s.plantas.negra.precio,undefined)
 t=aceptar(t,'etiquetar',{precio:999999})
 assert.equal(t.plantas.negra.precio,999999)
 assert.equal(t.plantas.negra.angulo,oferta.angulo)
 assert.equal(t.saldo,s.saldo)
 assert.equal(t.plantas['cacao-1'].precio,undefined)
 rechazar(t,'vender')
 t.plantas.negra.plaga=true
 const sin=aceptar(t,'etiquetar',{precio:null})
 assert.equal(sin.plantas.negra.precio,undefined)
 assert.equal(sin.plantas.negra.angulo,undefined)
 rechazar(sin,'cobrarLocal',{precio:999999})
})
test('La venta se valida al colgar el precio y de nuevo en caja',()=>{
 for(const cambios of [{edad:4.999},{plaga:true},{agua:11},{agua:54},{lugar:'celda-0'}]){
  const t=aceptar(inicio(),'etiquetar',oferta)
  const p=t.plantas.negra
  Object.assign(p,cambios)
  if(cambios.lugar){delete t.plantas.negra;t.plantas[p.lugar]=p}
  assert.equal(aptaVenta(p),false)
  for(const tipo of ['etiquetar','cobrarLocal'])rechazar(t,tipo,{...oferta,lugar:p.lugar})
 }
 const s=inicio()
 s.plantas.negra.edad=5;s.plantas.negra.agua=12
 const t=aceptar(s,'etiquetar',oferta)
 const nuevo=aceptar(t,'etiquetar',{precio:8800})
 rechazar(nuevo,'cobrarLocal',oferta)
 const traslado=aceptar(t,'trasplantar',{destino:'extra'})
 assert.equal(traslado.plantas.extra.id,1)
 assert.equal(traslado.plantas.extra.precio,undefined)
 assert.equal(traslado.plantas.extra.angulo,undefined)
 rechazar(traslado,'cobrarLocal',oferta)
 rechazar(traslado,'cobrarLocal',{...oferta,lugar:'extra'})
})
test('Un cobro exacto por planta, con cliente y ranking independiente de la cosecha',()=>{
 const inicioCaja=aceptar(inicio(),'cosechar',{id:2,lugar:'cacao-1'})
 rechazar(inicioCaja,'cobrarLocal',oferta)
 const t=aceptar(inicioCaja,'etiquetar',oferta)
 const compra={precio:oferta.precio,cliente:'Claudia'}
 rechazar(t,'cobrarLocal',{...compra,id:3})
 const s=aceptar(t,'cobrarLocal',compra)
 assert.deepEqual(s.cosecha,t.cosecha)
 assert.equal(s.saldo,t.saldo+oferta.precio)
 assert.equal(s.plantas.negra,undefined)
 assert.deepEqual(s.ventas[0],{id:1,clave:'O021',variante:0,nombre:porClave.get('O021').nombre,monto:oferta.precio,seg:0,tipo:'planta',cliente:'Claudia'})
 rechazar(s,'cobrarLocal',compra)
 const caja=aceptar(s,'cobrar',{id:2})
 assert.deepEqual(caja.vendidas,{O021:1})
 assert.equal(caja.ingresosPlantas,oferta.precio)
 assert.equal(caja.saldo,s.saldo+s.cosecha[0].monto)
 assert.equal(caja.ventas[0].tipo,'cosecha')
 const vivo=aceptar(caja,'vender',{id:3,lugar:'marron-1'})
 assert.deepEqual(vivo.vendidas,{O021:1,O001:1})
 assert.equal(vivo.ingresosPlantas,oferta.precio+venta(porClave.get('O001'),0))
})
test('Partidas antiguas conservan el saldo y los totales sobreviven al recorte de recibos',()=>{
 const s=nueva()
 delete s.vendidas;delete s.ingresosPlantas;delete s.muestras
 const e=porClave.get('O021')
 s.ventas=[{id:10,clave:e.clave,nombre:e.nombre,monto:8900},{id:11,clave:e.clave,nombre:e.producto,monto:12300}]
 const antigua=structuredClone(s)
 const t=aceptar(s,'muestras')
 assert.deepEqual(s,antigua)
 assert.equal(t.saldo,antigua.saldo)
 assert.deepEqual(t.vendidas,{O021:1})
 assert.equal(t.ingresosPlantas,8900)
 t.ventas=Array.from({length:40},()=>s.ventas[1])
 const u=prepararVentas(aceptar(aceptar(t,'etiquetar',oferta),'cobrarLocal',oferta))
 assert.deepEqual(u.vendidas,{O021:2})
 assert.equal(u.ingresosPlantas,8900+oferta.precio);assert.equal(u.ventas.length,40)
})
test('Las 303 especies y todas sus variantes admiten un precio distinto al sugerido',()=>{
 for(const e of catalogo)for(const [variante] of e.formas.entries()){
  const s=nueva(),precio=venta(e,variante)+123
  s.plantas.negra={id:1,lugar:'negra',clave:e.clave,variante,edad:5,plaga:false,agua:e.humedad[1]}
  const t=aceptar(s,'etiquetar',{precio})
  const r=aceptar(t,'cobrarLocal',{precio})
  assert.equal(r.saldo,s.saldo+precio)
  assert.equal(r.vendidas[e.clave],1);assert.equal(r.ventas[0].variante,variante)
 }
})
