import {test} from 'node:test'
import assert from 'node:assert/strict'
import {catalogo,porClave,venta,coste,codigo,comercial} from '../../src/vivero/catalogo.js'
import * as J from '../../src/barrio/jornada.js'
import {operar,adelantar,nueva} from '../../src/vivero/motor.js'
import {huerto} from '../../src/vivero/escena.js'
import {Group} from 'three'
import atlas from '../../src/estudio/estampas.json' with {type:'json'}

test('La lista conserva las 300 claves, la pasiflora, la acelga y la mizuna',()=>{
 assert.equal(porClave.size,303)
 for(const c of 'FOX')for(let n=1;n<=100;n++)assert.ok(porClave.has(c+String(n).padStart(3,'0')))
 for(const e of catalogo){
  assert.ok(e.nombre&&e.latin&&e.suelo&&e.inicio&&e.riesgo&&e.formas.every(Boolean),e.clave)
  if(e.familia!==undefined)assert.equal(atlas[e.clave].length,2)
 }
 assert.equal(porClave.get('O101').latin,'Passiflora caerulea')
 assert.equal(porClave.get('F101').nombre,'Acelga');assert.equal(porClave.get('F102').nombre,'Mizuna')
})
test('Cada presentación se compra, crece, se cosecha y se cobra una sola vez',()=>{
 let n=0
 for(const e of catalogo)for(const [variante] of e.formas.entries()){
  const clave=e.clave,lugar='maceta',ini=nueva(),id=1
  ini.barrio.xp=J.etapas.at(-1).xp
  let s=ini
  function hacer(tipo,ok=true){
   const r=operar(s,{tipo,clave,lugar,id,variante},[lugar])
   assert.equal(r.ok,ok,clave+' '+tipo+' '+r.mensaje)
   if(!ok)assert.equal(r.s,s)
   s=r.s
   assert.equal(s.barrio.saldo,s.saldo)
  }
  hacer('plantar',false);hacer('comprar')
  assert.equal(s.saldo,ini.saldo-coste(e,variante))
  hacer('plantar');hacer('plantar',false);hacer('vender',false);hacer('cosechar',false)
  assert.equal(s.lotes[codigo(clave,variante)]||0,e.unidades-1)
  adelantar(s,2);assert.equal(s.plantas[lugar].edad,0)
  for(let i=0;i<40;i++){
   const p=s.plantas[lugar]
   if(p.agua<(e.humedad[0]+e.humedad[1])/2)hacer('regar')
   if(p.plaga)hacer('revisar')
   if(p.edad===7)break
   adelantar(s,60)
  }
  assert.equal(s.plantas[lugar].edad,7,clave)
  const vivo=operar(s,{tipo:'vender',lugar,id},[lugar])
  assert.equal(vivo.s.saldo,s.saldo+venta(e,variante))
  assert.equal(vivo.s.barrio.saldo,vivo.s.saldo)
  assert.equal(vivo.s.barrio.xp,s.barrio.xp+6)
  const vitrina=operar(s,{tipo:'exhibir',lugar,id},[lugar])
  const ficha=comercial(e)
  assert.ok(vitrina.ok,e.clave)
  assert.equal(J.listos(vitrina.s.barrio,ficha.id,100),J.listos(s.barrio,ficha.id,100)+1)
  assert.equal(vitrina.s.saldo,s.saldo)
  assert.equal(vitrina.s.barrio.xp,s.barrio.xp)
  hacer('cosechar');hacer('cosechar',false)
  assert.equal(s.barrio.xp,ini.barrio.xp)
  const saldo=s.saldo,cobro=s.cosecha[0].monto
  hacer('cobrar');hacer('cobrar',false);assert.equal(s.saldo,saldo+cobro);assert.equal(s.ventas.length,1);n++
  assert.equal(s.barrio.xp,ini.barrio.xp+6)
 }
 console.log('Presentaciones',n)
})
test('El vivero comparte caja y conserva la visita y la semilla al reanudar',()=>{
 const inicio=nueva()
 assert.equal(inicio.saldo,12000000)
 assert.equal(inicio.barrio.saldo,inicio.saldo)
 assert.equal(inicio.barrio.stock.length,6)
 const datos=JSON.parse(JSON.stringify(inicio))
 const compra=operar(datos,{tipo:'sustrato'},[])
 assert.ok(compra.ok)
 assert.equal(compra.s.saldo,inicio.saldo-3490)
 assert.deepEqual(compra.s.barrio,{...inicio.barrio,saldo:compra.s.saldo})
 assert.deepEqual(datos,inicio)
})
test('El banco y la tienda respetan el umbral incluso si ya hay semillas de esa variedad',()=>{
 const s=nueva()
 for(const e of catalogo){
  const p=comercial(e),umbral=J.etapas[p.nivel-1].xp
  if(!umbral)continue
  for(const [variante] of e.formas.entries()){
   const orden={tipo:'comprar',clave:e.clave,variante}
   s.barrio.xp=umbral-1
   const baja=operar(s,orden,[])
   assert.equal(baja.ok,false,e.clave)
   assert.equal(baja.s,s)
   assert.ok(baja.mensaje.includes('nivel '+p.nivel))
   s.barrio.xp=umbral
   const alta=operar(s,orden,[])
   assert.ok(alta.ok,e.clave)
   alta.s.barrio.xp=0
   assert.equal(operar(alta.s,orden,[]).ok,false)
  }
 }
})
test('Una variedad antigua aún se planta y se vende, pero su exhibición espera al nivel correcto',()=>{
 const e=catalogo.find(f=>comercial(f).nivel===6), lugar='maceta', s=nueva()
 s.lotes[codigo(e.clave,0)]=2
 const cultivo=operar(s,{tipo:'plantar',clave:e.clave,lugar},[lugar])
 assert.ok(cultivo.ok)
 const p=cultivo.s.plantas[lugar]
 p.edad=5;p.agua=e.humedad[0]
 // El nivel procede de la planta real y no de la ficha abierta en el banco.
 const orden={tipo:'exhibir',clave:'F001',lugar,id:p.id}
 assert.equal(operar(cultivo.s,orden,[lugar]).ok,false)
 assert.equal(cultivo.s.lotes[codigo(e.clave,0)],1)
 assert.ok(operar(cultivo.s,{...orden,tipo:'vender'},[lugar]).ok)
 cultivo.s.barrio.xp=J.etapas.at(-1).xp
 const exhibida=operar(cultivo.s,orden,[lugar])
 assert.ok(exhibida.ok)
 assert.equal(J.listos(exhibida.s.barrio,comercial(e).id),1)
})
test('La vitrina recibe solo la planta sana, lista y en rango, sin doble venta ni doble cobro',()=>{
 const e=porClave.get('O001'),[min,max]=e.humedad,lugar='maceta',inicial=nueva()
 const orden={tipo:'exhibir',lugar,id:1}
 const intento=s=>operar(s,orden,[lugar])
 inicial.plantas[lugar]={id:1,lugar,clave:e.clave,variante:0,edad:5,plaga:false,agua:min}
 for(const diferencia of [{id:2},{edad:4.99},{plaga:true},{agua:min-1},{agua:max+1}]){
  const s=structuredClone(inicial)
  Object.assign(s.plantas[lugar],diferencia)
  const r=intento(s)
  assert.equal(r.ok,false)
  assert.equal(r.s,s)
  assert.deepEqual(s.barrio,inicial.barrio)
 }
 for(const agua of [min,max]){
  inicial.plantas[lugar].agua=agua
  const r=intento(inicial)
  assert.ok(r.ok)
  assert.ok(!r.s.plantas[lugar])
  assert.equal(r.s.saldo,inicial.saldo)
  assert.equal(r.s.ventas.length,0)
  assert.equal(r.s.cosecha.length,0)
  assert.equal(r.s.barrio.xp,0)
  for(const tipo of ['exhibir','vender','cosechar'])assert.equal(operar(r.s,{...orden,tipo},[lugar]).ok,false)
  const p=comercial(e)
  assert.equal(J.listos(r.s.barrio,p.id),2)
  assert.ok(J.ofrecer(r.s.barrio,p.id))
  assert.equal(J.ofrecer(r.s.barrio,p.id),false)
  assert.equal(J.listos(r.s.barrio,p.id),1)
  assert.equal(r.s.barrio.saldo,inicial.saldo+p.precio)
 }
})
test('El secado relativo aumenta con la dificultad y permite revisar cada minuto',()=>{
 const factores=new Map()
 for(const e of catalogo){
  const s=nueva(),[min,max]=e.humedad
  const p=s.plantas.maceta={lugar:'maceta',clave:e.clave,edad:0,agua:(min+max)/2}
  adelantar(s,60)
  assert.ok(p.agua>min,e.clave)
  const normalizado=((min+max)/2-p.agua)/(max-min)*e.segundos/60
  factores.set(comercial(e).dificultad,normalizado)
 }
 for(let d=2;d<=5;d++)assert.ok(factores.get(d)>factores.get(d-1))
})
test('Regalo de Cata, bloqueo por agua, capacidad de celda y cepellón',()=>{
 const l=['celda-0','destino'],act=(s,t)=>operar(s,{tipo:t,clave:'F001',id:1,lugar:l[0],destino:l[1]},l)
 let s=act(nueva(),'regalo').s
 assert.equal(Object.keys(s.lotes).length,6);assert.equal(act(s,'regalo').ok,false)
 s=act(s,'plantar').s
 assert.equal(s.sustrato,9900);assert.equal(s.lotes['F001-0'],19)
 assert.equal(act(s,'trasplantar').ok,false)
 s=act(s,'regar').s;adelantar(s,160)
 const p=s.plantas[l[0]]
 assert.equal(p.edad,3)
 const cambio=act(s,'trasplantar')
 assert.equal(cambio.s.sustrato,9000)
 assert.deepEqual(cambio.s.plantas.destino,{...p,lugar:l[1]})
})
test('Los modelos de las 303 fichas se anclan a la misma maceta del recorrido y se retiran',()=>{
 const o={node:new Group(),level:0},espacios=new Map([['sitio',{o,y:.14,x:0,z:0,r:.068}]])
 const vista=huerto({espacios})
 for(const [i,e]of catalogo.entries()){
  const p={id:i+1,lugar:'sitio',agua:45,edad:7,variante:0,semillaVisual:74129,clave:e.clave}
  vista.sincronizar({plantas:{sitio:p}})
  assert.equal(o.node.children.length,1)
  const g=o.node.children[0]
  assert.equal(g.children[1].parent,g)
  assert.ok(o.alturaCultivo>.14,e.clave)
  let n=0;g.children[1].traverse(t=>{if(t.isMesh)n+=t.geometry.index.count})
  assert.ok(n>0,e.clave)
 }
 vista.sincronizar({plantas:{}})
 assert.equal(o.node.children.length,0);assert.ok(!o.sembrado)
})
