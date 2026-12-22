import assert from 'node:assert/strict'
import test from 'node:test'
import {semillero,ampliada} from './avanzada.js'
import {crearCampana} from '../../src/campana/index.js'
import {balance} from '../../src/logistica/ventas.js'
import {intervalo,comparador,interesa} from '../../src/campana/delegacion.js'

const ejecutar=(j,tipo,d)=>{
 const r=j.accion(tipo,d)
 assert.ok(r.ok,tipo+' · '+r.mensaje)
 return j.leer()
}
const autorizar=(j,d={})=>ejecutar(j,'delegar',{modo:'vender',expuestas:[4,5],...d})
const ir=(j,destino='placita',lugar)=>ejecutar(j,'viajar',{destino,lugar})
const avanzar=(j,segundos=intervalo,hora=9)=>ejecutar(j,'vivero',{orden:{tipo:'tiempo',segundos,hora}})
const contable=almacen=>{
 const e=JSON.parse(almacen.dato)
 assert.ok(balance(e).conciliado)
 return e.logistica
}

test('Una maceta real y una boleta, descuento cero y reserva de una, incluso tras recargar',()=>{
 const {j,almacen}=ampliada()
 const saldo=autorizar(j,{reserva:1}).saldo
 assert.equal(saldo,11916580)
 const x=ir(j)
 assert.equal(x.saldo,saldo-2500000)
 assert.equal(x.balance.aportado,3*633)
 assert.equal(avanzar(j,intervalo-1).saldo,x.saldo)
 const copia=crearCampana({almacen})
 const a=avanzar(copia,1),s=a.balance.sedes.hoja
 assert.equal(s.delegadas,1)
 assert.equal(s.stock,1)
 assert.equal(s.comision,175)
 assert.equal(s.recaudado,2190)
 assert.equal(s.margen,3*633+633-175)
 assert.equal(a.saldo,9418595)
 assert.equal(a.ventas,0)
 assert.equal(a.balance.ventas,4)
 assert.equal(j.accion('vivero',{orden:{tipo:'tiempo',segundos:1}}).codigo,'REVISION')
 assert.equal(avanzar(copia,3600).saldo,a.saldo)
 const boleta=Object.values(contable(almacen).ventas).at(-1)
 assert.deepEqual(boleta.productos.map(p=>p.id),['vivero-4'])
 assert.equal(boleta.sede,'segunda-hoja')
 assert.ok(boleta.delegada)
 const nueva=crearCampana({almacen}),vuelta=ir(nueva,'hoja')
 assert.equal(vuelta.balance.sedes.hoja.modo,'cerrar')
 assert.deepEqual(Object.values(vuelta.vivero.plantas).map(p=>p.id),[5])
 assert.equal(nueva.destino('hoja').informe.recaudado,2190)
 assert.equal(nueva.destino('hoja').informe.comision,175)
 ir(nueva)
 assert.equal(avanzar(nueva,300).saldo,a.saldo)
})
test('La ausencia real y la noche dentro del juego no venden ni facturan',()=>{
 const {j,almacen}=ampliada()
 autorizar(j)
 const {saldo,mundo,id}=ir(j)
 ejecutar(j,'bitacora',{id,mundo,salir:true})
 const copia=crearCampana({almacen})
 const e=ejecutar(copia,'reanudar',{ahora:Date.now()+86400000})
 assert.equal(e.saldo,saldo)
 assert.equal(avanzar(copia,480,21).saldo,saldo)
 assert.equal(copia.leer().balance.sedes.hoja.delegadas,0)
 assert.ok(avanzar(copia,90,10).saldo>saldo)
 contable(almacen)
})
test('Debe quedar stock en la vitrina tras un traslado. Un fallo revierte también el depósito',()=>{
 const {j,almacen}=ampliada()
 const saldo=autorizar(j,{reserva:1}).saldo
 const intento=j.accion('viajar',{destino:'placita',lugar:'vivero-3'})
 assert.equal(intento.codigo,'STOCK')
 assert.equal(j.leer().saldo,saldo)
 assert.ok(!j.destino('placita').alquilada)
 assert.equal(j.leer().vivero.plantas['vivero-3'].id,4)
 autorizar(j)
 const e=ir(j,'placita','vivero-3')
 assert.equal(avanzar(j,420).saldo,e.saldo+2015)
 const l=contable(almacen)
 assert.equal(l.caja.filter(c=>c.concepto==='deposito').length,1)
 assert.equal(Object.values(l.ventas).at(-1).productos[0].id,'vivero-5')
 assert.equal(j.leer().vivero.plantas['vivero-3'].id,4)
})
test('La vecina puede cuidar sin goteo, nunca trata el aislamiento ni vende en modo riego',()=>{
 const {j,cerrar,almacen}=semillero()
 for(let i=0;i<3;i++){cerrar(i);if(i<2)assert.ok(j.accion('amanecer').ok)}
 assert.match(j.destino('placita').pendiente,/goteo/)
 const d=JSON.parse(almacen.dato)
 d.vivero.plantas['vivero-4'].agua=2
 d.vivero.plantas['vivero-3'].agua=3
 d.vivero.plantas['vivero-3'].cuarentena=true
 almacen.dato=JSON.stringify(d)
 const c=crearCampana({almacen})
 ejecutar(c,'delegar',{modo:'cuidar'})
 const e=ir(c)
 assert.equal(avanzar(c,300).saldo,e.saldo)
 const vuelta=ir(c,'hoja')
 assert.ok(vuelta.vivero.plantas['vivero-4'].agua>35)
 assert.equal(vuelta.vivero.plantas['vivero-3'].agua,3)
 assert.ok(c.destino('hoja').informe.mlManual>0)
 assert.equal(c.destino('hoja').informe.delegadas,0)
})
test('Ni un anticipo ni una reserva pendiente se convierten en ingresos de la vecina',()=>{
 // La semilla fija un pedido de una unidad para comprobar la otra.
 const {almacen}=ampliada(),base=JSON.parse(almacen.dato)
 base.campana.mercado.semilla=0
 almacen.dato=JSON.stringify(base)
 const j=crearCampana({almacen})
 ejecutar(j,'dormir')
 ejecutar(j,'local',{tipo:'exponer',expuestas:[4,5]})
 ejecutar(j,'abrir')
 ejecutar(j,'local',{tipo:'encargar',cliente:j.leer().cliente.id})
 ejecutar(j,'cerrar')
 const abono=j.leer().balance.anticipos
 assert.ok(abono>0)
 assert.equal(j.leer().balance.sedes.hoja.stock,1)
 assert.ok(!j.accion('delegar',{modo:'vender',expuestas:[4,5],reserva:1}).ok)
 autorizar(j)
 const e=ir(j)
 const despues=avanzar(j,600)
 assert.equal(despues.saldo,e.saldo+2015)
 assert.equal(despues.balance.anticipos,abono)
 const regreso=ir(j,'hoja')
 assert.equal(regreso.mercado.encargos.length,1)
 assert.equal(Object.keys(regreso.vivero.plantas).length,1)
 contable(almacen)
})
test('Se rechazan etiquetas cambiadas, plantas enfermas, precios a pérdida y tasas no autorizadas',()=>{
 const {j,almacen}=ampliada()
 for(const d of [{descuento:89},{reserva:-1},{expuestas:[]},{modo:'magia'}])
  assert.ok(!j.accion('delegar',{modo:'vender',expuestas:[4,5],...d}).ok)
 autorizar(j)
 ejecutar(j,'local',{tipo:'etiquetar',lugar:'vivero-3',id:4,precio:1000,angulo:0})
 const dato=JSON.parse(almacen.dato)
 dato.vivero.plantas['vivero-4'].plaga=true
 almacen.dato=JSON.stringify(dato)
 const copia=crearCampana({almacen})
 assert.equal(copia.accion('viajar',{destino:'pasaje'}).codigo,'STOCK')
 autorizar(copia)
 const e=ir(copia)
 assert.equal(avanzar(copia,500).saldo,e.saldo)
 assert.equal(copia.leer().balance.sedes.hoja.delegadas,0)
})
test('El descuento máximo limita lo negociado y jamás se aplica de oficio a precio de lista',()=>{
 for(const descuento of [0,10]){
  const {j,almacen}=ampliada()
  ejecutar(j,'local',{tipo:'etiquetar',lugar:'vivero-3',id:4,precio:2540,angulo:0})
  autorizar(j,{descuento,expuestas:[4]})
  ir(j)
  const e=avanzar(j)
  const precio=e.balance.sedes.hoja.recaudado
  if(!descuento)assert.equal(precio,0)
  else assert.ok(precio>=2540*.9&&precio<2540)
  contable(almacen)
 }
})
test('Ahorro y operación se pueden redistribuir sin mover ni duplicar dinero real',()=>{
 const {j,almacen}=ampliada(),e=j.leer(),n=contable(almacen).caja.length
 assert.equal(e.balance.ahorro,10500000)
 assert.equal(e.balance.operacion,1416580)
 for(const operacion of [0,500000,e.saldo]){
  const r=ejecutar(j,'delegar',{operacion})
  assert.equal(r.saldo,e.saldo)
  assert.equal(r.balance.operacion,operacion)
  assert.equal(r.balance.ahorro,e.saldo-operacion)
 }
 assert.equal(contable(almacen).caja.length,n)
 assert.equal(j.accion('delegar',{operacion:-1}).ok,false)
 assert.equal(j.accion('delegar',{operacion:e.saldo+1}).ok,false)
 ejecutar(j,'delegar',{operacion:400000})
 const c=crearCampana({almacen}),d=ir(c)
 assert.equal(d.balance.operacion,400000)
 assert.equal(d.balance.ahorro,d.saldo-400000)
 assert.equal(d.balance.obras,2500000)
 assert.equal(d.balance.aportado,1899)
})

test('Las seis rutas conservan sus tiempos, márgenes e intereses de los cien perfiles de referencia',()=>{
 assert.deepEqual(comparador.map(v=>v.minutos),[6,9,12,15,18,22])
 assert.deepEqual(comparador.map(v=>v.margen),[633,1933,3093,4310,5050,6196])
 const muestras=comparador.map(v=>Array.from({length:100},(_,i)=>interesa(v.clave,i)).filter(Boolean).length)
 assert.deepEqual(muestras,[80,70,60,50,40,35])
})
test('El margen invertido no se vuelve a atribuir a cada obra futura',()=>{
 const {j}=ampliada()
 ir(j)
 const b=ir(j,'pasaje').balance
 assert.equal(b.obras,5000000)
 assert.equal(b.aportado,1899)
 assert.deepEqual(b.inversiones.map(v=>v.aporte),[0,1899])
 assert.equal(b.ahorro+b.operacion,b.disponible)
})
test('Tres vitrinas de cinco macetas, diez minutos de atención y los mismos perfiles del barrio',()=>{
 // El ensayo comienza al exponer, sin acortar ciclos de crecimiento en la partida.
 // Se compara con una segunda sesión repartida en pasos desiguales de 17 s.
 function observar(estrategia,paso){
  const {almacen}=ampliada(),e=JSON.parse(almacen.dato),s=e.vivero,base=s.plantas['vivero-3']
  s.plantas={}
  e.campana.mercado.foco=[]
  const expuestas=[]
  for(const [i,m] of estrategia.entries()){
   const f=comparador[m],lugar='vivero-'+i,id=++s.serie
   expuestas.push(id)
   s.plantas[lugar]={...base,id,lugar,agua:45,clave:f.clave,precio:f.precio,costoCLP:f.costo}
  }
  almacen.dato=JSON.stringify(e)
  const j=crearCampana({almacen})
  autorizar(j,{expuestas})
  const antes=ir(j).balance
  for(let n=0;n<600;n+=paso)avanzar(j,Math.min(paso,600-n),9+n/120)
  const b=j.leer().balance
  const ventas=Object.values(contable(almacen).ventas).filter(v=>v.delegada)
  const lugares=ventas.flatMap(v=>v.productos.map(p=>p.id))
  assert.equal(lugares.length,new Set(lugares).size)
  return {primera:Math.round(ventas[0].seg),margen:b.margen-antes.margen,vendidas:b.sedes.hoja.delegadas,quedan:b.sedes.hoja.stock}
 }
 for(const segundos of [600,17]){
  assert.deepEqual(observar([0,0,0,0,0],segundos),{primera:90,margen:1832,vendidas:4,quedan:1})
  assert.deepEqual(observar([5,5,5,5,5],segundos),{primera:180,margen:5557,vendidas:1,quedan:4})
  assert.deepEqual(observar([0,5,3,1,2],segundos),{primera:90,margen:4806,vendidas:3,quedan:2})
 }
})
