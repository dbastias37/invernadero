import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCampana} from '../../src/campana/index.js'
import {apta} from '../../src/campana/ventas.js'
import {catalogo,porClave} from '../../src/vivero/catalogo.js'
import {adelantar,nueva} from '../../src/vivero/motor.js'
import {nuevoMedio} from '../../src/huerto/medio.js'
import {tipoDe,piezas,instruccion,faseCosecha,limiteCosecha,trabajarCosecha} from '../../src/cosechas/motor.js'
import {balance} from '../../src/logistica/ventas.js'

const lugar='sector-0'
function entorno(clave='F019',lugar='sector-0'){
 const e={logistica:{saldoCLP:150000,reservadoCLP:0,anticiposCLP:0,caja:[]},campana:{ventas:1},vivero:nueva()}
 const s=e.vivero
 s.medio=nuevoMedio();s.medio.mezcla=40000;s.medio.apertura=true
 const p=s.plantas[lugar]={id:13,clave,lugar,variante:0,edad:7,agua:porClave.get(clave).humedad[0]+4,semillaVisual:52,manual:true}
 const ejecutar=(pedido,datos={})=>trabajarCosecha({e,c:{opId:'prueba'}},{pedido,id:p.id,lugar,...datos})
 const recoger=datos=>ejecutar('recoger',{...instruccion(p),...datos})
 return {e,s,p,ejecutar,recoger}
}

test('Cada órgano usa su protocolo y los seis cultivos respetan los hitos acumulados',()=>{
 for(const f of catalogo)assert.ok(instruccion({clave:f.clave}).eje)
 for(const [clave,minutos]of Object.entries({F001:9,F019:24,F030:24,O001:15,O021:30,X001:30})){
  const f=porClave.get(clave)
  assert.equal(f.segundos+faseCosecha({clave},5)+faseCosecha({clave},6),minutos*60)
  const {s,p}=entorno(clave)
  Object.assign(p,{edad:4,agua:f.humedad[1],aporcada:clave==='F019'})
  adelantar(s,minutos*60-f.fasesSeg.slice(0,4).reduce((a,b)=>a+b,0)-1)
  assert.ok(p.edad<7)
  adelantar(s,1)
  assert.equal(p.edad,7)
 }
 assert.equal(limiteCosecha({clave:'F030',lugar:'vivero-1'}),5)
 assert.equal(limiteCosecha({clave:'F030',lugar:'patio-extra-20000-1'}),7)
})

test('El collar y 24 L habilitan tres tubérculos distintos que sólo se pueden extraer una vez',()=>{
 const {e,s,p,ejecutar,recoger}=entorno()
 assert.equal(limiteCosecha(p),5)
 assert.throws(()=>recoger())
 ejecutar('collar')
 assert.equal(e.logistica.saldoCLP,146510)
 assert.throws(()=>ejecutar('collar'))
 ejecutar('aporcar')
 assert.equal(s.medio.mezcla,16000)
 assert.equal(limiteCosecha(p),7)
 p.cuidados={N:12,P:25,K:29,micro:1,ph:6,aire:92,sales:15,maleza:false}
 assert.throws(()=>recoger({pala:false}))
 recoger();recoger()
 const u=p.recogida.unidades
 assert.deepEqual(u,piezas(p))
 assert.equal(new Set(u.map(x=>x.id)).size,3)
 recoger({unidad:u[2].id})
 assert.throws(()=>recoger({unidad:u[2].id}))
 assert.equal(s.cosecha.length,0)
 recoger({unidad:u[1].id});recoger({unidad:u[0].id})
 assert.ok(!s.plantas[lugar])
 assert.equal(s.medio.suelos[lugar].fertilidad.P,25)
 assert.equal(s.medio.suelos[lugar].llano,false)
 assert.ok(s.cosechado)
 const lote=s.cosecha[0]
 assert.equal(lote.gramos,u.reduce((s,x)=>s+x.gramos,0))
 assert.equal(lote.monto,4490)
 assert.equal(lote.origen,p.id)
 assert.throws(()=>recoger())
})

test('El mismo tomate se gira y desprende, el siguiente racimo conserva la planta y tiene IDs propios',()=>{
 const {s,p,recoger}=entorno('F030')
 const u=piezas(p)
 recoger({unidad:u[1].id})
 assert.throws(()=>recoger({unidad:u[2].id}))
 recoger({unidad:u[1].id})
 assert.throws(()=>recoger({unidad:u[1].id}))
 for(let n=0;n<4;n++)recoger()
 assert.equal(s.cosecha[0].monto,2490)
 assert.equal(p.edad,5)
 assert.notEqual(piezas(p)[0].id,u[0].id)
 assert.equal(faseCosecha(p,5)+faseCosecha(p,6),480)
 assert.throws(()=>recoger())
})

test('Cosecha y venta comparten los bloqueos sanitarios. Hijuelos y esquejes producen material de plantación',()=>{
 for(const bloqueo of ['tratada','plaga','cuarentena']){
  const {p,recoger}=entorno('F001','vivero-0')
  assert.ok(apta(p))
  p[bloqueo]=true
  assert.ok(!apta(p))
  assert.throws(()=>recoger())
 }
 for(const clave of ['X001',catalogo.find(x=>tipoDe(x)==='esqueje').clave]){
  const {p,s,recoger}=entorno(clave)
  recoger();recoger()
  assert.equal(s.lotes[clave+'-0'],1)
  assert.equal(p.edad,5)
  assert.equal(s.cosecha.length,0)
 }
})

test('Campaña persistente, venta de planta, lavado, balanza, envoltorio y cobro físico por lote',()=>{
 let dato
 const almacen={getItem:()=>dato||null,setItem:(_,v)=>dato=v}
 let j=crearCampana({almacen})
 function hacer(tipo,datos){
  const r=j.accion(tipo,datos)
  assert.ok(r.ok,tipo+' · '+r.mensaje)
 }
 const local=(tipo,d={})=>hacer('local',{tipo,cliente:j.leer().cliente?.id,...d})
 const trabajo=(pedido,d={})=>local('huerta',{pedido,...d})
 hacer('nueva',{nombre:'Lima',fuente:'jardin',fisica:true})
 local('preparar')
 hacer('restaurar',{fisica:true})
 assert.equal(j.accion('local',{tipo:'huerta',pedido:'lavable'}).ok,false)
 // Guardado de una partida con dos lechugas adultas.
 const guardado=JSON.parse(dato)
 const k='vivero-1'
 guardado.vivero.plantas[k]=entorno('F001',k).p
 guardado.vivero.plantas[lugar]={...entorno('F001').p,id:14}
 guardado.vivero.serie=14
 guardado.vivero.medio=nuevoMedio()
 dato=JSON.stringify(guardado)
 j=crearCampana({almacen})
 local('etiquetar',{id:13,lugar:k,precio:2190,angulo:0})
 local('exponer',{expuestas:[13]})
 hacer('abrir')
 local('acordar',{lote:[13],total:2190})
 local('cobrar',{mostrador:[13]})
 for(const paso of [0,1])trabajo('recoger',{id:14,lugar,pala:false,tomados:0,paso})
 const {saldo,vivero}=j.leer()
 const lote=vivero.cosecha[0],{id}=lote
 assert.equal(lote.monto,1490)
 assert.equal(j.accion('local',{tipo:'cosecha',id}).ok,false)
 trabajo('lavable');trabajo('balanza')
 assert.equal(j.accion('local',{tipo:'huerta',pedido:'pesar',id}).ok,false)
 trabajo('limpiar',{id});trabajo('pesar',{id})
 j=crearCampana({almacen})
 assert.equal(j.leer().vivero.cosecha[0].pesado,lote.gramos)
 assert.equal(j.accion('local',{tipo:'cosecha',id}).ok,false)
 trabajo('cerrar',{id})
 assert.equal(j.accion('vivero',{orden:{tipo:'cobrar',id}}).ok,false)
 assert.equal(j.accion('local',{tipo:'cosecha',id}).ok,false)
 local('feria',{id,respuesta:'negociar'})
 assert.ok(j.leer().vivero.cosecha[0].feria.oferta>lote.monto)
 local('feria',{id,respuesta:'rechazar'})
 assert.equal(j.leer().ventas,1)
 assert.equal(j.leer().vivero.cosecha[0].feria,undefined)
 local('feria',{id,respuesta:'aceptar'})
 j=crearCampana({almacen})
 assert.ok(j.leer().vivero.cosecha[0].feria.acordado)
 local('cosecha',{id})
 assert.equal(j.leer().saldo,saldo-69990-29990+1490)
 assert.equal(j.leer().ventas,2)
 assert.equal(j.accion('local',{tipo:'cosecha',id}).ok,false)
 assert.equal(Object.values(JSON.parse(dato).logistica.ventas).at(-1).cliente,'feria-la-placita')
 const cuenta=balance(JSON.parse(dato))
 assert.equal(cuenta.conciliado,true)
 assert.equal(cuenta.productos.at(-1).cantidad,lote.gramos)
 assert.equal(cuenta.productos.at(-1).lote,id)
 assert.equal(cuenta.productos.at(-1).unidad,'g')
})
