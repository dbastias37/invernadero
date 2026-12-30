import test from 'node:test'
import assert from 'node:assert/strict'
import {semillero} from '../campana/avanzada.js'
import {crearCampana} from '../../src/campana/index.js'
import {catalogo,sobresCata} from '../../src/vivero/catalogo.js'
import {fichas,niveles,abreBonsais,desbloqueada,registrarVivero} from '../../src/album/progreso.js'
import {coleccion,desplegar,parentesco,pendientes} from '../../src/album/catalogo.js'
import {estampa} from '../../src/album/arte.js'
import {listado} from '../../src/prologo/ofertas.js'
import {semillas} from '../../src/prologo/pedido.js'
import {abrir,continuar,compatible,despedir,disponibles,iniciar} from '../../src/barrio/jornada.js'
import {accionBonsai,avanzarBonsais,recibirBonsai,ciclo} from '../../src/bonsai/motor.js'

test('Todas las fichas tienen número, imagen y ruta visible desde los seis sobres de Cata',()=>{
 const libro=coleccion({})
 assert.deepEqual(libro.columnas.map(f=>f.length),[6,15,32,61,88,101,8])
 assert.deepEqual(niveles[0].map(n=>n.clave),sobresCata.map(f=>f.clave))
 assert.deepEqual(new Set(fichas.keys()),new Set(catalogo.map(f=>f.clave)))
 assert.equal(new Set(libro.todas.map(n=>n.numero)).size,311)
 for(const n of libro.todas){
  assert.match(estampa(n.clave),/base64,UklGR/,n.clave)
  const {visibles,ruta}=desplegar(libro,n)
  assert.equal(ruta[n.nivel-1],n)
  for(const [i,fila] of visibles.entries()){
   if(ruta[i])assert.ok(fila.includes(ruta[i]))
   for(const q of fila)if(q.anterior)assert.ok(visibles[i-1].includes(libro.porCodigo.get(q.anterior)))
  }
  if(n.nivel===7){assert.ok(n.bonsai!=null);continue}
  assert.equal(n.hijas.length>0,n.nivel<6)
  if(n.anterior){
   const padre=libro.porCodigo.get(n.anterior)
   assert.ok(parentesco(n,padre),n.nombre)
   assert.equal(n.nivel,padre.nivel+1)
   assert.equal(desbloqueada(n.clave,{}),false)
   assert.ok(desbloqueada(n.clave,{[padre.clave]:3}))
  }
 }
})

function preparar(especies,editar){
 const {almacen}=semillero(undefined,especies),dato=JSON.parse(almacen.dato)
 editar(dato)
 almacen.dato=JSON.stringify(dato)
 return {j:crearCampana({almacen}),almacen}
}
const compra=(j,q)=>j.accion('encargarInsumos',{lineas:[q],revision:j.leer().revision})
const avanzar=j=>j.accion('vivero',{orden:{tipo:'tiempo',segundos:12}})
test('Madurar abre la rama antes de pegar. Nunca se cobra dos veces ni se pierde la pegatina al recargar',()=>{
 const {j,almacen}=preparar(['O001','O001','F001'],d=>{
  for(const p of Object.values(d.vivero.plantas))Object.assign(p,{edad:6.99999,agua:48})
 })
 const sobre=semillas(j.leer(),'O002')[0]
 assert.equal(j.leer().mercado.xp,0)
 assert.ok(sobre.bloqueada)
 assert.match(sobre.razon,/Tagete francés/)
 assert.equal(compra(j,{...sobre,bloqueada:false}).ok,false)
 assert.equal(j.accion('pegar',{clave:'O001'}).ok,false)
 assert.ok(avanzar(j).ok)
 assert.deepEqual(j.leer().pegatinas,{O001:1,F001:1})
 assert.equal(semillas(j.leer()).filter(q=>!q.bloqueada).length,11)
 assert.ok(compra(j,sobre).ok)
 assert.equal(j.leer().mercado.xp,0)
 const recarga=crearCampana({almacen})
 assert.deepEqual(pendientes(recarga.leer()),['O001','F001'])
 const saldo=recarga.leer().saldo
 assert.ok(recarga.accion('pegar',{clave:'O001'}).ok)
 for(const clave of ['O001','O002','B001','toString','__proto__'])assert.equal(recarga.accion('pegar',{clave}).ok,false)
 assert.equal(recarga.leer().saldo,saldo)
 assert.ok(avanzar(recarga).ok)
 const e=crearCampana({almacen}).leer()
 assert.deepEqual(e.pegadas,{O001:true})
 assert.deepEqual(pendientes(e),['F001'])
 assert.deepEqual(semillero().j.leer().pegatinas,{})
})

test('La XP determina las visitas y no abre semillas ni permite pedir especies inaccesibles',()=>{
 const {j}=preparar([],d=>{d.campana.mercado.xp=980})
 const e=j.leer(),s=iniciar(13,true)
 s.xp=e.mercado.xp
 const lista=disponibles(s,e.pegatinas)
 assert.equal(lista.length,6)
 assert.equal(semillas(e).filter(q=>!q.bloqueada).length,6)
 assert.equal(compra(j,semillas(e,'F002')[0]).ok,false)
 assert.equal(j.accion('vivero',{orden:{tipo:'comprar',clave:'F002',variante:0}}).ok,false)
 for(let i=1;i<=10;i++){
  abrir(s,i,e.pegatinas)
  assert.equal(s.cupo,8)
  for(let n=1;n<=s.cupo;n++){
   assert.ok(lista.some(f=>compatible(f,s.actual)))
   despedir(s)
   if(n<s.cupo)continuar(s,e.pegatinas)
  }
 }
})

test('Se recupera el herbario antiguo. No cuentan las compras, las plantas muertas ni los regalos ya maduros',()=>{
 const {j}=preparar([],d=>{
  delete d.pegatinas
  d.herbario.F002={dia:1,variantes:[0],madura:2}
  d.herbario.X001.venta={dia:3}
  d.herbario.O001.edad=5
 })
 assert.deepEqual(j.leer().pegatinas,{F002:2})
 const e={campana:{dia:4},pegatinas:{}}
 const s={plantas:{a:{edad:7,clave:'X001',acompanante:{edad:7,clave:'X002'}},
  b:{clave:'O021',edad:7,recibidaMadura:true},c:{clave:'O001',edad:7,muerta:true}}}
 registrarVivero(e,s)
 e.campana.dia=5
 registrarVivero(e,s)
 assert.deepEqual(e.pegatinas,{X001:4,X002:4})
})

test('Solo una madurez de nivel 6 abre los ocho bonsáis. El material se mantiene disponible',()=>{
 const {j}=preparar(['O060'],d=>{
  Object.assign(d.vivero.plantas['vivero-0'],{edad:6.99999,agua:48})
  d.pegatinas.O076=1
 })
 const antes=listado(j.leer()),arboles=antes.filter(q=>q.joven!=null)
 assert.equal(arboles.length,16)
 assert.ok(antes.filter(q=>q.id.startsWith('bonsai.')&&q.joven==null).every(q=>!q.bloqueada))
 assert.ok(arboles.every(q=>q.bloqueada))
 assert.equal(compra(j,arboles[0]).ok,false)
 assert.equal(compra(j,arboles.find(q=>!q.joven)).ok,false)
 assert.ok(avanzar(j).ok)
 assert.ok(abreBonsais(j.leer().pegatinas))
 assert.ok(listado(j.leer()).filter(q=>q.joven!=null).every(q=>!q.bloqueada))
 const libro=coleccion(j.leer())
 assert.ok(libro.columnas[6].every(n=>n.estado==='abierta'))
 assert.equal(desplegar(libro,libro.columnas[6][2],libro.columnas[5][0]).ruta[5].clave,'O060')
 assert.ok(compra(j,arboles[0]).ok)
})
test('El árbol colocado gana una sola pegatina tras tres ciclos sanos, también si llegó preformado',()=>{
 const s={plantas:{}},e={campana:{dia:7},pegatinas:{O060:3}}
 recibirBonsai(s,'bonsai.arbol-1',1)
 recibirBonsai(s,'bonsai.planton-0',1)
 accionBonsai(s,{unidad:1,accion:'colocar',posicion:{padre:null,nivel:0,p:[2,0,4],a:.3}})
 avanzarBonsais(s,ciclo*2,true);registrarVivero(e,s)
 assert.equal(e.pegatinas.B002,undefined)
 avanzarBonsais(s,ciclo,true);registrarVivero(e,s)
 assert.equal(e.pegatinas.B002,7)
 assert.equal(e.pegatinas.B001,undefined)
})
