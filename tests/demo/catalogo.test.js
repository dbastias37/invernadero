import test from 'node:test'
import assert from 'node:assert/strict'

// El cargador de pruebas ejecuta cada archivo en un proceso independiente.
globalThis.__DEMO__=true
const {incluyeEspecie,incluyeEspecieBarrio,incluyeAerea}=await import('../../src/demo/catalogo.js')
const {semillas}=await import('../../src/prologo/pedido.js')
const {listado}=await import('../../src/prologo/ofertas.js')
const {producto,macetas,decodificar}=await import('../../src/aereas/catalogo.js')
const {tipoDe}=await import('../../src/cosechas/motor.js')
const {agendarCita}=await import('../../src/agenda/comercio.js')
const {iniciar,disponibles,compatible,tendencias,abrir,despedir,continuar}=await import('../../src/barrio/jornada.js')
const {nueva,operar}=await import('../../src/vivero/motor.js')
const {semillero}=await import('../campana/avanzada.js')
const {diaDePoda}=await import('../../src/aereas/practica.js')
const {diaDeFeria}=await import('../../src/feria/practica.js')
const {validarFeria}=await import('../../src/feria/motor.js')

test('Casa&Jardín conserva todos los tipos de cosecha, el cuenco doble y cuatro soportes',()=>{
 const {j}=semillero(),e=j.leer()
 const surtido=semillas({...e,mercado:{xp:1000}})
 assert.equal(surtido.length,20)
 assert.equal(new Set(surtido.map(tipoDe)).size,10)
 assert.equal(surtido.filter(f=>!f.bloqueada).length,6)
 const pegatinas={}
 for(let i=1;i<=6;i++)for(const q of semillas({...e,pegatinas})){
  if(!q.bloqueada)pegatinas[q.clave]=i
 }
 assert.equal(Object.keys(pegatinas).length,20)
 assert.equal(pegatinas.O060,6)
 const maceteros=listado(e).filter(q=>q.categoria==='Maceteros'&&q.id!=='maceta.cacao.9u')
 assert.equal(maceteros.length,7)
 assert.ok(maceteros.some(q=>q.id.startsWith('maceta.pliegue-extra-1500')))
 assert.equal(macetas.filter(q=>incluyeAerea(q.i)).length,4)
 assert.equal(new Set(macetas.filter(q=>incluyeAerea(q.i)).map(q=>q.pared+'-'+q.n)).size,4)
})
test('Una cesta mixta rechazada conserva saldo y revisión y el vivero acepta existencias antiguas',()=>{
 const {j}=semillero(),e=j.leer()
 const pedir=lineas=>j.accion('encargarInsumos',{lineas,revision:e.revision})
 const fuera=semillas(e,'O101',{},true)[0]
 assert.ok(fuera.bloqueada)
 for(const articulo of [fuera,producto(4),{id:'maceta.basalto-extra-1000-0',precio:3490}]){
  assert.equal(pedir([{id:'discos',precio:3000},articulo]).ok,false)
  assert.equal(j.leer().revision,e.revision)
  assert.equal(j.leer().saldo,e.saldo)
 }
 assert.ok(pedir([producto(0)]).ok)
 const estado=nueva()
 estado.lotes['O101-0']=1
 assert.equal(operar(estado,{tipo:'comprar',clave:'O101',variante:0},[]).ok,false)
 assert.ok(operar(estado,{tipo:'plantar',clave:'O101',variante:0,lugar:'vivero-0'},['vivero-0']).ok)
})
test('Cada nivel genera visitas, tendencias y citas que pueden abastecerse',()=>{
 for(const xp of [0,50,150,320,560,880]){
  const s=iniciar(193,true)
  s.xp=xp
  s.foco=tendencias(s)
  const surtido=disponibles(s)
  assert.ok(s.foco.every(incluyeEspecieBarrio))
  assert.throws(()=>agendarCita({dia:1,mercado:s},{tipo:'pedido',dia:2,especie:'O101'}))
  for(let dia=1;dia<=20;dia++){
   abrir(s,dia)
   for(let n=1;n<=s.cupo;n++){
    assert.ok(surtido.some(f=>compatible(f,s.actual)),JSON.stringify(s.actual))
    despedir(s)
    if(n<s.cupo)continuar(s)
   }
  }
 }
})
test('Las prácticas permiten usar plantas, recipientes y cosechas del surtido',()=>{
 const a=diaDePoda().vivero,f=diaDeFeria().vivero
 assert.ok(Object.values(a.plantas).every(p=>incluyeEspecie(p.clave)))
 assert.ok(a.aereas.every(q=>incluyeAerea(decodificar(q.sku).i)))
 validarFeria(f)
 const unidades=f.feria.bandejas.flatMap(q=>q.unidades).concat(f.feria.puestos.baldes.cubos.flat())
 assert.ok(unidades.every(u=>incluyeEspecie(u.clave)))
})
test('Un retiro antiguo fuera del surtido permite devolver el abono íntegro sin perder XP',async()=>{
 const {crearCampana}=await import('../../src/campana/index.js')
 const {j,almacen}=semillero()
 assert.ok(j.accion('local',{tipo:'exponer',expuestas:[1]}).ok)
 assert.ok(j.accion('abrir').ok)
 const antes=j.leer()
 assert.ok(j.accion('local',{tipo:'encargar',cliente:antes.cliente.id}).ok)
 assert.ok(j.accion('cerrar').ok)
 assert.ok(j.accion('amanecer').ok)
 const partida=JSON.parse(almacen.dato)
 partida.campana.mercado.encargos[0].id='O101'
 almacen.dato=JSON.stringify(partida)
 const recarga=crearCampana({almacen})
 assert.ok(recarga.accion('abrir',{retiros:true}).ok)
 const retiro=recarga.leer()
 assert.equal(retiro.mercado.actual.id,'O101')
 assert.ok(retiro.balance.anticipos>0)
 assert.ok(recarga.accion('local',{tipo:'pasar',cliente:retiro.cliente.id}).ok)
 assert.equal(recarga.leer().balance.anticipos,0)
 assert.equal(recarga.leer().saldo,antes.saldo)
 assert.equal(recarga.leer().mercado.xp,antes.mercado.xp)
})
