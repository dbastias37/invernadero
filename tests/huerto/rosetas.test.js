import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCampana} from '../../src/campana/index.js'
import {semillero,ampliada} from '../campana/avanzada.js'
import {nueva,operar,adelantar} from '../../src/vivero/motor.js'
import {nuevoMedio,capacidad} from '../../src/huerto/medio.js'
import {impedimento} from '../../src/bancales/rosetas.js'
import {apta,referencia} from '../../src/campana/ventas.js'

const d='pliegue-extra-1500-0',k='vivero-0',destino='vivero-1',lugares=[k,d,destino]
const planta=(lugar,id,clave='X001')=>({id,lugar,clave,edad:5,variante:0,manual:true,semillaVisual:140+id,agua:42,precio:6990,revisada:true})
const unir={tipo:'unirRosetas',lugar:k,destino:d,id:1,titular:2,manual:true}
const separar={tipo:'separarRosetas',lugar:d,destino,id:1,titular:2,manual:true}
const volumen=s=>s.sustrato+s.medio.mezcla+Object.values(s.medio.suelos).reduce((n,t)=>n+t.ml,0)+Object.keys(s.plantas).reduce((n,k)=>n+capacidad(k),0)
function dos(){
 const s=nueva()
 s.medio=nuevoMedio()
 s.medio.suelos[destino]={ml:1000,llano:true,agua:28}
 s.plantas[k]=planta(k,1,'X002');s.plantas[d]=planta(d,2)
 return s
}
test('Pliegue grande comprueba luz, agua, espacio de raíces y salud antes de liberar la maceta anterior',()=>{
 const p=planta(d,2)
 assert.match(impedimento(p,planta(k,1,'F001')),/suculentas/)
 assert.match(impedimento(planta(d,2,'X008'),planta(k,1,'X045')),/luz/)
 assert.match(impedimento(p,planta(k,1,'X038')),/raíces/)
 assert.match(impedimento(p,{...planta(k,1),agua:2}),/Hidrata/)
 assert.match(impedimento(planta('pliegue-extra-700-0',2),planta(k,1)),/1,5 L/)
 const s=dos()
 s.plantas[k].cuarentena=true
 const r=operar(s,unir,lugares)
 assert.ok(!r.ok)
 assert.strictEqual(r.s,s)
})

test('Pliegue conserva los dos IDs y la tierra al separar cualquiera de las dos rosetas',()=>{
 for(const id of [1,2]){
  const a=dos(),inicial=volumen(a)
  const r=operar(a,unir,lugares)
  assert.ok(r.ok,r.mensaje)
  const s=r.s,p=s.plantas[d]
  assert.equal(volumen(s),inicial)
  assert.equal(p.acompanante.id,1)
  assert.equal(p.precio,undefined)
  assert.ok(apta(p))
  assert.equal(referencia(p),6990+7990)
  assert.ok(!operar(s,unir,lugares).ok)
  for(const tipo of ['cosechar','trasplantar'])assert.ok(!operar(s,{tipo,lugar:d,id:2,destino},lugares).ok)
  adelantar(s,30)
  assert.ok(p.edad>5&&p.acompanante.edad>5)
  const t=operar(s,{...separar,id},lugares)
  assert.ok(t.ok,t.mensaje)
  assert.equal(t.s.plantas[d].id,3-id)
  assert.equal(t.s.plantas[destino].id,id)
  assert.equal(t.s.plantas[d].acompanante,undefined)
  assert.equal(volumen(t.s),inicial)
  assert.equal(t.s.saldo,a.saldo)
  assert.ok(!operar(t.s,separar,lugares).ok)
 }
})

function colocar(almacen){
 const a=JSON.parse(almacen.dato)
 a.campana.mundo.compras['maceta.'+d]=1
 // Usar dos IDs nuevos del propio vivero y dejar el resto de las sedes intactas.
 const s=a.vivero
 s.medio=nuevoMedio()
 s.medio.suelos[destino]={ml:1000,llano:true,agua:30}
 const id=++s.serie,titular=++s.serie
 s.plantas={[d]:planta(d,titular),[k]:planta(k,id,'X002')}
 almacen.dato=JSON.stringify(a)
 const juego=crearCampana({almacen})
 const r=juego.accion('vivero',{orden:{...unir,id,titular},lugares})
 assert.ok(r.ok,r.mensaje)
 return {juego,id,titular}
}
test('Una composición reservada no se separa y se cobra solo una vez en una misma boleta',()=>{
 const {almacen}=semillero()
 const {juego:j,id,titular}=colocar(almacen)
 const local=(tipo,extra)=>j.accion('local',{tipo,cliente:j.leer().cliente?.id,...extra})
 assert.ok(local('etiquetar',{lugar:d,id:titular,precio:4190,angulo:0}).ok)
 local('exponer',{expuestas:[titular]})
 assert.ok(j.accion('abrir').ok)
 const cliente=j.leer().cliente.id,saldo=j.leer().saldo
 const acuerdo=local('acordar',{lote:[titular],total:4190})
 assert.ok(acuerdo.ok,acuerdo.mensaje)
 assert.ok(!j.accion('vivero',{orden:{...separar,id,titular},lugares}).ok)
 const vuelta=crearCampana({almacen})
 const cobrar=()=>vuelta.accion('local',{tipo:'cobrar',cliente,mostrador:[titular]})
 const pago=cobrar()
 assert.ok(pago.ok,pago.mensaje)
 assert.ok(!cobrar().ok)
 assert.equal(vuelta.leer().saldo,saldo+4190)
 assert.equal(vuelta.leer().ventas,1)
 assert.deepEqual(vuelta.leer().vivero.plantas,{})
 const registro=Object.values(JSON.parse(almacen.dato).logistica.ventas)
 assert.equal(registro.length,1)
 assert.equal(registro[0].productos.length,1)
 assert.deepEqual(registro[0].productos[0].ejemplares.map(e=>e.id),[titular,id])
})
test('Viajar con una composición traslada y devuelve la maceta completa',()=>{
 const {almacen}=ampliada()
 const {juego:j,id,titular}=colocar(almacen)
 const saldo=j.leer().saldo
 for(const destino of ['placita','hoja']){
  const r=j.accion('viajar',{destino,lugar:d})
  assert.ok(r.ok,r.mensaje)
  const p=j.leer().vivero.plantas[d]
  assert.equal(p.id,titular)
  assert.equal(p.acompanante.id,id)
  assert.equal(p.acompanante.lugar,d)
  assert.equal(j.leer().saldo,saldo-2500000)
  const datos=JSON.parse(almacen.dato)
  for(const s of Object.values(datos.red.reposo))assert.equal(s.vivero.plantas[d],undefined)
 }
})
