import {test} from 'node:test'
import assert from 'node:assert/strict'
import {catalogo,porClave,venta,coste,codigo} from '../../src/vivero/catalogo.js'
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
  let s=ini
  function hacer(tipo,ok=true){
   const r=operar(s,{tipo,clave,lugar,id,variante},[lugar])
   assert.equal(r.ok,ok,clave+' '+tipo+' '+r.mensaje)
   if(!ok)assert.equal(r.s,s)
   s=r.s
  }
  hacer('plantar',false);hacer('comprar')
  assert.equal(s.saldo,ini.saldo-coste(e,variante))
  hacer('plantar');hacer('plantar',false);hacer('vender',false);hacer('cosechar',false)
  assert.equal(s.lotes[codigo(clave,variante)]||0,e.unidades-1)
  adelantar(s,2);assert.equal(s.plantas[lugar].edad,0)
  for(let i=0;i<40;i++){
   const p=s.plantas[lugar]
   if(p.agua<e.humedad[0]+10)hacer('regar')
   if(p.plaga)hacer('revisar')
   if(p.edad===7)break
   adelantar(s,60)
  }
  assert.equal(s.plantas[lugar].edad,7,clave)
  const vivo=operar(s,{tipo:'vender',lugar,id},[lugar])
  assert.equal(vivo.s.saldo,s.saldo+venta(e,variante))
  hacer('cosechar');hacer('cosechar',false)
  const saldo=s.saldo,cobro=s.cosecha[0].monto
  hacer('cobrar');hacer('cobrar',false);assert.equal(s.saldo,saldo+cobro);assert.equal(s.ventas.length,1);n++
 }
 console.log('Presentaciones',n)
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
