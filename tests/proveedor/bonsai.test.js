import test from 'node:test'
import assert from 'node:assert/strict'
import {semillero} from '../campana/avanzada.js'
import {crearCampana} from '../../src/campana/index.js'
import {repartir} from './repartir.js'
import {catalogoBonsai,porId} from '../../src/bonsai/catalogo.js'
import {ciclo,accionBonsai,recibirBonsai,avanzarBonsais} from '../../src/bonsai/motor.js'
import {gauge} from '../../src/bonsai/model.js'
const articulo=sku=>porId.get('bonsai.'+sku)
const pos={padre:null,nivel:0,p:[2,0,4],a:.3}
const pedir=(j,lineas)=>j.accion('encargarInsumos',{lineas,revision:j.leer().revision})
const acto=(j,accion,op={})=>j.accion('vivero',{orden:{tipo:'bonsai',unidad:1,accion,...op}})
const tiempo=(j,segundos)=>j.accion('vivero',{orden:{tipo:'tiempo',segundos}})
const ok=r=>assert.equal(r.ok,true,r.mensaje)
test('Bonsáis · Casa&Jardín, Q-Express, maceta reutilizable, poda y guardado por ejemplar',()=>{
 const {almacen}=semillero()
 const partida=JSON.parse(almacen.dato)
 partida.pegatinas.O060=1
 almacen.dato=JSON.stringify(partida)
 const j=crearCampana({almacen})
 const inicial=j.leer()
 assert.equal(inicial.vivero.bonsai,undefined)
 assert.equal(catalogoBonsai.filter(q=>q.clase==='maceta').length,20)
 assert.equal(new Set(catalogoBonsai.map(q=>q.id)).size,catalogoBonsai.length)
 const orden=['planton-0','planton-0','kit-0','maceta-6','mezcla-0','alambre-2','musgo-0','piedra-3'].map(articulo)
 assert.equal(pedir(j,[{...orden[0],precio:1}]).ok,false)
 ok(pedir(j,orden))
 assert.equal(j.leer().saldo,inicial.saldo-orden.reduce((t,q)=>t+q.precio,0))
 assert.equal(j.leer().vivero.bonsai,undefined)
 ok(tiempo(j,180));repartir(j)
 for(const q of j.leer().envios.filter(q=>!q.recibido)){
  for(const paso of [0,1,2,3])ok(j.accion('recibirEnvio',{numero:q.numero,paso}))
  assert.equal(j.accion('recibirEnvio',{numero:q.numero,paso:3}).ok,false)
 }
 const b=()=>j.leer().vivero.bonsai
 assert.equal(b().arboles.length,2)
 ok(acto(j,'colocar',{posicion:pos}))
 assert.equal(acto(j,'trasplantar',{pot:8,mix:0}).ok,false)
 ok(acto(j,'trasplantar',{pot:6,mix:0,raices:true}))
 assert.equal(b().stock['bonsai.maceta-10'],1)
 assert.equal(b().stock['bonsai.mezcla-0'],1)
 ok(acto(j,'paisaje',{stone:3,moss:true,x:.67,z:.12}))
 ok(acto(j,'pinch',{i:0}))
 assert.equal(b().arboles[1].S.cut[0].pinched,undefined)
 ok(tiempo(j,ciclo))
 assert.equal(b().arboles[0].S.time,1)
 assert.equal(b().arboles[1].S.time,0)
 const k=crearCampana({almacen})
 assert.deepEqual(k.leer().vivero.bonsai,b())
 assert.deepEqual(k.leer().vivero.plantas,j.leer().vivero.plantas)
})
test('Bonsáis · el tiempo de la campaña fija la curva, el alambre se cobra una vez y solo crecen los árboles colocados',()=>{
 const s={}
 for(const sku of ['planton-1','arbol-2','alambre-1'])recibirBonsai(s,articulo(sku).id,1)
 const {arboles,stock}=s.bonsai,S=arboles[0].S
 const actuar=(accion,o)=>assert.equal(accionBonsai(s,{unidad:1,accion,i:1,...o}).error,undefined)
 actuar('colocar',{posicion:pos})
 const curva={bend:20,tip:9,turn:-15,sku:'bonsai.alambre-1',mm:gauge(S)(1)}
 actuar('guiar',curva);actuar('guiar',{...curva,bend:22})
 assert.equal(stock[curva.sku],7)
 avanzarBonsais(s,ciclo-1)
 assert.equal(S.time,0)
 avanzarBonsais(s,1+ciclo*2)
 assert.equal(S.time,3)
 assert.equal(arboles[1].S.time,0)
 assert.ok(S.mass>1.65)
 actuar('retirar',{})
 assert.equal(S.cut[1].bend,22)
 assert.equal(S.cut[1].wire,null)
})

test('Bonsáis · el riego consume el depósito real y se detiene al alcanzar el límite de humedad',()=>{
 const s={medio:{agua:{regadera:240,spray:0}}}
 recibirBonsai(s,'bonsai.planton-4',1)
 accionBonsai(s,{unidad:1,accion:'colocar',posicion:pos})
 const S=s.bonsai.arboles[0].S
 const regar=(herramienta,ml)=>accionBonsai(s,{unidad:1,accion:'regar',herramienta,ml})
 assert.ok(regar('spray',15).error)
 assert.ok(regar('regadera',-30).error)
 assert.equal(regar('regadera',30).error,undefined)
 assert.equal(s.medio.agua.regadera,210)
 assert.equal(S.water,77)
 assert.equal(regar('regadera',120).error,undefined)
 assert.equal(S.water,92)
 assert.ok(regar('regadera',30).error)
 assert.equal(s.medio.agua.regadera,165)
})
