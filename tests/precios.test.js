import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group} from 'three'
import {atencion} from '../src/precios/clientes.js'
import {especies,precioValido,leerPrecio,pesos,clasificacion,estadoInicial,
 perfil,evaluar,pensamiento,anotar} from '../src/precios/mercado.js'

function cobrar(estado,id,oferta){
 const p=estado.puestos[id]
 if(!p||p.vendido||p.precio!==oferta.precio||p.i!==oferta.i||!oferta.compra||!precioValido(p.precio))return false
 estado.ingresos+=p.precio
 estado.unidades[p.i]++
 p.vendido=true
 p.precio=null
 return true
}

test('Precio en pesos enteros, sin decimales, campos vacíos ni aproximaciones',()=>{
 for(const n of [1,350,2190,15990,999999]){
  assert.ok(precioValido(n))
  assert.equal(leerPrecio(pesos(n)),n)
  assert.equal(leerPrecio(String(n)),n)
 }
 assert.equal(leerPrecio('  $ 3.790 '),3790)
 for(const s of ['',null,undefined,'$','0','-1','+25','1.5','21,90','2,190','3.00','1..200',
  '10 000','2e3','1000000','1.000.000','3000 CLP','NaN','Infinity'])assert.equal(leerPrecio(s),null)
 for(const n of [0,-1,3.14,NaN,Infinity,'2500',1e6,null])assert.equal(precioValido(n),false)
})

test('El presupuesto, la tolerancia y la preferencia cambian el juicio ante un mismo precio',()=>{
 const cliente=perfil(0),i=1
 assert.equal(especies[i].mercado,3490)
 for(const [precio,estado,compra] of [[3000,'oferta',true],[3490,'justo',true],[3700,'duda',true],
   [3990,'caro',false],[12000,'presupuesto',false]]){
  const d=evaluar(cliente,i,precio)
  assert.equal(d.estado,estado)
  assert.equal(d.compra,compra)
  assert.ok(pensamiento(cliente,d).trim())
 }
 assert.equal(evaluar(perfil(4),i,3700).compra,false)
 assert.equal(evaluar({...cliente,favorita:i},i,3900).compra,true)
 assert.equal(evaluar(cliente,i,3900).compra,false)
 assert.equal(evaluar(cliente,i,null),null)
 assert.equal(evaluar(cliente,303,1000),null)
})

test('El cobro exige la misma planta, el mismo precio y una compra aceptada',()=>{
 const e=estadoInicial(),d=evaluar(perfil(0),1,3700)
 e.puestos.a={i:1,precio:3700,vendido:false}
 for(const oferta of [{...d,compra:false},{...d,i:0},{...d,precio:3490}]){
  assert.equal(cobrar(e,'a',oferta),false)
  assert.equal(e.ingresos,0)
 }
 assert.equal(cobrar(e,'a',d),true)
 assert.equal(cobrar(e,'a',d),false)
 assert.equal(e.ingresos,3700)
 assert.equal(e.unidades[1],1)
 assert.equal(e.puestos.a.precio,null)
 assert.equal(e.puestos.a.vendido,true)
})

test('Las unidades cobradas ordenan el ranking y la demanda solo desempata',()=>{
 const e=estadoInicial()
 assert.ok(clasificacion(e).every(f=>f.vendidas===0))
 assert.equal(clasificacion(e)[0].i,0)
 for(const [id,i] of [['a',5],['b',1],['c',5]]){
  const precio=especies[i].mercado
  e.puestos[id]={i,precio}
  assert.ok(cobrar(e,id,evaluar(perfil(0),i,precio)))
 }
 assert.deepEqual(clasificacion(e).slice(0,3).map(p=>[p.i,p.vendidas]),[[5,2],[1,1],[0,0]])
 for(let i=0;i<27;i++)anotar(e,perfil(0),1,3490,String(i),'justo')
 assert.equal(e.notas.length,24)
 assert.equal(e.notas[0].texto,'26')
 assert.equal(clasificacion(e)[0].vendidas,2)
})

// Usar el cliente, la animación y las rutas reales. La escena solo necesita
// los apoyos con su volumen y el macetero que cambia de manos.
function salon(precio){
 const scene=new Scene(),objects=new Map(),estado=estadoInicial(),avisos=[]
 const ctrl={distribucion:0,actuators:{calle:{target:0,t:1}}}
 function pieza(id,type,x,y,z,w,h,d,parent=null){
  const node=new Group()
  node.position.set(x,y,z)
  ;(parent?.node||scene).add(node)
  const o={id,type,parent,node,w,h,d,shade:{visible:true}}
  objects.set(id,o)
  return o
 }
 const isla=pieza('isla-1','exhibidor',3.71,0,2.67,2.12,.79,1.06)
 const mostrador=pieza('mostrador','caja',6.67,0,4.85,.78,1.04,2.78)
 const caja=pieza('caja','registro',0,1.04,.42,.39,.39,.41,mostrador)
 const macetas=[]
 function colocar(id,i,valor,x){
  const o=pieza(id,'basalto',x,.79,.18,.23,.203,.23,isla)
  o.conPlanta=true
  estado.puestos[id]={i,apta:true,precio:valor,vendido:false,angulo:0}
  macetas.push(o)
  return o
 }
 const maceta=colocar('a',1,precio,-.51)
 const tienda={estado,macetas,guardar(){},pagar(o,d){return cobrar(estado,o.id,d)},liberar(o){
  if(!estado.puestos[o.id].vendido){o.retirado=false;o.parent.node.add(o.node);return}
  assert.ok(estado.puestos[o.id].vendido)
  o.node.removeFromParent()
  o.retirado=true
 }}
 const juego=atencion({scene,ctrl,objects,tienda,avisar:m=>avisos.push(m)})
 juego.abrir(true)
 function hasta(fase){
  for(let i=0;i<600;i++){
   juego.paso(.05)
   if((juego.visita?.fase??null)===fase)return juego.visita
  }
  assert.fail('Fase esperada '+fase+' desde '+juego.visita?.fase+' '+avisos.join(' '))
 }
 return {juego,hasta,estado,maceta,isla,ctrl,caja,avisos,colocar}
}

test('No entra nadie por una planta sin precio, y al etiquetar se habilita la visita',()=>{
 const {juego,hasta,estado,maceta}=salon(null)
 for(let i=0;i<100;i++)juego.paso(.05)
 assert.equal(estado.visitas,0)
 assert.equal(estado.ingresos,0)
 assert.ok(!juego.disponible(maceta))
 estado.puestos.a.precio=3490
 juego.interes(maceta)
 hasta('leer')
 assert.equal(estado.visitas,1)
 assert.equal(estado.notas[0].tipo,'justo')
 juego.abrir(false)
 hasta(null)
 assert.equal(estado.ingresos,0)
})

test('La visita mira, duda, recoge el ejemplar y paga el valor de la etiqueta una sola vez',()=>{
 const {juego,hasta,estado,maceta,avisos}=salon(3700)
 hasta('observar')
 assert.equal(estado.notas.length,0)
 const visita=hasta('leer')
 assert.equal(visita.emocion,'duda')
 assert.equal(visita.texto,estado.notas[0].texto)
 assert.equal(estado.notas[0].precio,3700)
 hasta('irCaja')
 assert.ok(maceta.reservado)
 assert.equal(maceta.node.parent,visita.actor.manos)
 assert.ok(!juego.disponible(maceta))
 hasta('pagar')
 assert.equal(estado.ingresos,0)
 hasta('despedir')
 assert.equal(estado.ingresos,3700)
 hasta(null)
 assert.ok(maceta.retirado)
 assert.equal(maceta.node.parent,null)
 assert.equal(estado.unidades[1],1)
 assert.equal(avisos.length,1)
 assert.ok(avisos[0].includes(pesos(3700)))
 assert.deepEqual(estado.notas.map(n=>n.tipo),['pagada','elegida','duda'])
})

test('Si está cara se queja al mirar y deja la maceta en su sitio',()=>{
 const {hasta,estado,maceta,isla}=salon(4900)
 const visita=hasta('leer')
 assert.equal(visita.emocion,'caro')
 assert.equal(estado.notas[0].tipo,'caro')
 hasta(null)
 assert.equal(estado.notas[0].tipo,'rechazo')
 assert.equal(estado.ingresos,0)
 assert.equal(estado.puestos.a.precio,4900)
 assert.equal(maceta.node.parent,isla.node)
 assert.equal(maceta.shade.visible,true)
})

test('Una rebaja a tiempo cambia el pensamiento del mismo cliente y su pago',()=>{
 const {hasta,estado}=salon(5900)
 const cliente=hasta('decidir')
 assert.equal(cliente.decision.compra,false)
 estado.puestos.a.precio=3200
 assert.equal(hasta('leer'),cliente)
 assert.equal(cliente.decision.compra,true)
 assert.ok(cliente.texto.includes(pesos(3200)))
 hasta(null)
 assert.equal(estado.visitas,1)
 assert.equal(estado.ingresos,3200)
})

test('Subir el precio o retirar la etiqueta antes de la recogida anula la compra',()=>{
 for(const valor of [99999,null]){
  const {hasta,estado,maceta,isla}=salon(3490)
  assert.ok(hasta('decidir').decision.compra)
  estado.puestos.a.precio=valor
  hasta(null)
  assert.equal(estado.ingresos,0)
  assert.equal(estado.puestos.a.vendido,false)
  assert.equal(maceta.node.parent,isla.node)
 }
})

test('Después de un rechazo puede comprar otra especie en la misma visita',()=>{
 const {juego,hasta,estado,maceta,colocar}=salon(99999)
 const alternativa=colocar('b',0,2100,.4)
 juego.interes(maceta)
 assert.equal(hasta('leer').o,maceta)
 hasta('decidir')
 assert.equal(hasta('leer').o,alternativa)
 hasta(null)
 assert.equal(estado.visitas,1)
 assert.equal(estado.ingresos,2100)
 assert.equal(estado.puestos.a.vendido,false)
 assert.equal(estado.puestos.b.vendido,true)
})

test('Si se retira la caja durante el traslado, vuelve el ejemplar sin cobrar',()=>{
 const {hasta,estado,ctrl,caja,maceta,isla}=salon(3490)
 const base=maceta.node.position.clone()
 hasta('irCaja')
 caja.parent=null
 ctrl.distribucion++
 hasta(null)
 assert.equal(estado.ingresos,0)
 assert.equal(maceta.reservado,false)
 assert.equal(maceta.retirado,false)
 assert.equal(maceta.node.parent,isla.node)
 assert.ok(maceta.node.position.equals(base))
})

test('Un cambio de distribución después del pago no obliga a volver a caja',()=>{
 const {hasta,estado,ctrl,juego}=salon(3490)
 hasta('despedir')
 ctrl.distribucion++
 juego.paso(.05)
 assert.ok(['despedir','salir'].includes(juego.visita?.fase))
 hasta(null)
 assert.equal(estado.ingresos,3490)
 assert.equal(estado.notas.filter(n=>n.tipo==='pagada').length,1)
})
