import {repartir} from '../proveedor/repartir.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCampana} from '../../src/campana/index.js'
import {semillero,memoria} from '../campana/avanzada.js'
import {instruccion,trabajarCosecha} from '../../src/cosechas/motor.js'
import {porClave} from '../../src/vivero/catalogo.js'
import {diaDeFeria} from '../../src/feria/practica.js'
import {envejecer,fase,gramos,importe} from '../../src/feria/producto.js'
import {etapas,ofertasFeria,tonos,tipos,celda} from '../../src/feria/catalogo.js'
import {validarFeria,listaPuesto} from '../../src/feria/motor.js'
import {hueco,lugarValido} from '../../src/feria/espacio.js'
import {atraer} from '../../src/feria/venta.js'

function partida(e=diaDeFeria()){
 const almacen=memoria()
 almacen.dato=JSON.stringify(e)
 const j=crearCampana({almacen})
 const f=()=>j.leer().vivero.feria
 const hacer=(accion,d={})=>j.accion('puesto',{accion,cliente:j.leer().cliente?.id,...d})
 const bien=(...a)=>{const r=hacer(...a);assert.ok(r.ok,r.mensaje)}
 return {j,f,hacer,bien,almacen}
}
const naranja={puesto:'baldes',nivel:2},tomate={puesto:'inclinado',nivel:0},id='cosechera-2'

test('El despacho cobra materiales y bandeja. Ubicación libre, reubicación previa y cuatro golpes',()=>{
 const {j,almacen}=semillero()
 const opciones=ofertasFeria(j.leer())
 assert.equal(Object.keys(tonos).length,6)
 assert.ok(tipos.baldes.precio>tipos.inclinado.precio)
 const lineas=opciones.filter(o=>['cosechera.azul','feria.inclinado'].includes(o.id))
 const saldo=j.leer().saldo
 const compra=()=>j.accion('encargarInsumos',{revision:j.leer().revision,lineas})
 const r=compra()
 assert.ok(r.ok,r.mensaje)
 assert.equal(compra().ok,false)
 assert.equal(j.leer().saldo,saldo-64980)
 assert.ok(j.accion('vivero',{orden:{tipo:'tiempo',segundos:180}}).ok)
 repartir(j)
 for(const q of j.leer().envios)for(let paso=0;paso<4;paso++)assert.ok(j.accion('recibirEnvio',{numero:q.numero,paso}).ok)
 const {f,bien,hacer}=partida(JSON.parse(almacen.dato))
 const d={puesto:'inclinado',a:0,x:-1.45,z:1}
 assert.equal(f().bandejas[0].color,'azul')
 assert.ok(f().puestos.inclinado.x<0)
 assert.equal(hacer('clavar',{...d,paso:-1}).ok,false)
 for(const v of [{x:1},{z:4.8},{x:-4.1}])assert.equal(hacer('ubicar',{...d,...v}).ok,false)
 bien('ubicar',d)
 bien('ubicar',{...d,x:-2.65,a:Math.PI/2})
 for(const paso of etapas.keys())bien('clavar',{...d,paso})
 assert.equal(f().puestos.inclinado.paso,4)
 assert.equal(hacer('ubicar',d).ok,false)
 assert.equal(hacer('clavar',{...d,paso:3}).ok,false)
 assert.equal(lugarValido({tipo:'baldes',x:-2.65,z:1,a:0},Object.values(f().puestos)),false)
})
test('Doce macetas de greda pequeñas. El diámetro y el límite de 12 impiden superponer o exceder',()=>{
 for(const w of [.171,.179,.27]){
  const usadas=[]
  for(let i=0;i<12;i++){
   const q=hueco({pot:'greda',w,d:w},usadas,celda(i))
   if(q)usadas.push({...q,r:w/2})
  }
  if(w<.18)assert.equal(usadas.length,12)
  else assert.ok(usadas.length>0&&usadas.length<12)
  for(const a of usadas)for(const b of usadas)if(b!==a)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=w)
 }
 const {bien,hacer}=partida()
 bien('macetas',{id,n:12})
 assert.equal(hacer('macetas',{id,n:13}).ok,false)
 assert.equal(hacer('apoyar',{id,...tomate}).ok,false)
 assert.equal(hacer('trasvasar',{id,desde:{...naranja,unidad:'practica-F075-0'}}).ok,false)
})
test('Cosecha directa de tomates. Cada fruto conserva su identidad del cultivo hasta la exhibición',()=>{
 const e=diaDeFeria(),s=e.vivero,lugar='sector-0'
 const p=s.plantas[lugar]={id:123,clave:'F030',lugar,variante:0,edad:7,agua:porClave.get('F030').humedad[0]+4,semillaVisual:52,manual:true}
 const b=s.feria.bandejas[2]
 for(let k=0;!p.cortes&&k<12;k++)trabajarCosecha({e},{pedido:'recoger',lugar,id:p.id,...instruccion(p),bandeja:id})
 assert.equal(b.unidades.length,3)
 assert.equal(new Set(b.unidades.map(u=>u.id)).size,3)
 assert.ok(b.unidades.every(u=>u.origen===p.id&&u.vida===1&&u.gramos>0))
 assert.equal(gramos(b.unidades),s.historialCosecha[0].gramos)
 validarFeria(s)
})
test('No se aceptan bandejas en los baldes ni alimentos en una bandeja guardada adentro',()=>{
 const {f,hacer,bien}=partida()
 const u=f().puestos.baldes.cubos[2][0],desde={...naranja,unidad:u.id}
 bien('trasvasar',{id,desde})
 assert.deepEqual(f().bandejas[2].unidades,[u])
 assert.equal(hacer('trasvasar',{id,desde}).ok,false)
 assert.equal(hacer('macetas',{id,n:1}).ok,false)
 assert.equal(hacer('apoyar',{id,...naranja}).ok,false)
 assert.equal(hacer('apoyar',{id,dentro:true}).ok,false)
 assert.equal(hacer('apoyar',{id,...tomate}).ok,false)
 bien('volcar',{id,...naranja})
 assert.deepEqual(f().puestos.baldes.cubos[2].at(-1),u)
 assert.equal(f().bandejas[2].unidades.length,0)
 bien('apoyar',{id,dentro:true})
 bien('apoyar',{id:'cosechera-0'})
 bien('apoyar',{id,...tomate})
 assert.equal(listaPuesto(f(),'inclinado',0).length,0)
})
test('La visita pide una bolsa. Devolver invalida el peso, recargar conserva el pedido y solo se permite un cobro',()=>{
 const {j,f,hacer,bien,almacen}=partida()
 assert.ok(j.accion('abrir').ok)
 const c=j.leer().cliente,antes=j.leer().saldo
 assert.ok(c.feria)
 assert.equal(c.n,4)
 for(let i=0;i<c.n;i++)bien('embolsar',naranja)
 assert.equal(hacer('embolsar',tomate).ok,false)
 assert.equal(hacer('cobrar').ok,false)
 bien('pesar')
 assert.equal(f().bolsa.peso,628)
 assert.equal(f().bolsa.total,1061)
 bien('devolver',naranja)
 assert.equal(f().bolsa.peso,undefined)
 bien('pesar')
 assert.equal(hacer('cobrar').ok,false)
 bien('embolsar',naranja)
 bien('pesar')
 const b=f().bolsa,recarga=crearCampana({almacen})
 const cobrar=()=>recarga.accion('puesto',{accion:'cobrar',cliente:c.id})
 assert.deepEqual(recarga.leer().vivero.feria.bolsa,b)
 assert.ok(cobrar().ok)
 assert.equal(cobrar().ok,false)
 assert.equal(recarga.leer().saldo,antes+importe(b.unidades))
 assert.equal(recarga.leer().vivero.feria.bolsa,undefined)
 assert.equal(recarga.leer().vivero.feria.puestos.baldes.cubos[2].length,8)
 assert.equal(recarga.leer().cliente?.feria,undefined)
})
test('El interior acelera el deterioro, el compost conserva las piezas sanas y el descarte impide cobrar',()=>{
 const e=diaDeFeria(),s=e.vivero,b=s.feria.bandejas[0],u=b.unidades[0],l=u.duracion
 for(const [tiempo,f] of [[.49,1],[.30,2],[.22,3]]){
  envejecer(s,l*tiempo/6,{id:b.id,dentro:true})
  assert.equal(fase(u),f)
 }
 assert.ok(s.feria.bandejas[1].unidades.every(u=>u.vida>.7))
 const p=diaDeFeria()
 p.vivero.feria.puestos.baldes.cubos[2][0].vida=0
 const {j,f,hacer,bien}=partida(p)
 const restos=j.leer().vivero.restosOrganicos||0
 assert.equal(hacer('embolsar',naranja).ok,false)
 bien('separar',naranja)
 assert.equal(f().bolsa.unidades.length,1)
 assert.equal(hacer('pesar').ok,false)
 bien('compostar',{id:'bolsa'})
 assert.equal(f().bolsa,undefined)
 assert.equal(j.leer().vivero.restosOrganicos,restos+1)
 assert.equal(f().puestos.baldes.cubos[2].length,11)
 assert.equal(hacer('compostar',{id:'bolsa'}).ok,false)
})
test('Fruta echada a perder en una bolsa ya pesada. La caja rehúsa el cobro al volver',()=>{
 const {j,hacer,bien,almacen}=partida()
 j.accion('abrir')
 for(let i=0;i<4;i++)bien('embolsar',naranja)
 bien('pesar')
 const e=JSON.parse(almacen.dato)
 envejecer(e.vivero,3600)
 const otra=partida(e)
 assert.equal(otra.f().bolsa.total,undefined)
 assert.equal(otra.hacer('cobrar').ok,false)
 assert.equal(hacer('compostar',{id:'bolsa'}).ok,false)
})
test('La capacidad de una caja es doce y la visita prefiere el puesto de baldes en las mismas jornadas',()=>{
 const {f,hacer}=partida()
 const b=f().bandejas[0]
 assert.equal(hacer('trasvasar',{id:b.id,desde:{...naranja,unidad:'practica-F075-0'}}).ok,false)
 assert.equal(b.unidades.length,12)
 const visitar=tipo=>{
  const e=diaDeFeria(),a=e.campana,s=a.mercado,f=e.vivero.feria
  a.abierta=true;s.actual={npc:5};s.fin=null
  delete f.puestos[tipo==='baldes'?'inclinado':'baldes']
  let n=0
  for(let i=0;i<200;i++){
   delete f.visita;f.consulta='otro';s.numero=i
   if(atraer(e))n++
  }
  return n
 }
 assert.ok(visitar('baldes')>visitar('inclinado')+40)
})

test('Varias bandejas del mismo color se despachan juntas y cada una tiene identidad propia',()=>{
 const {j}=semillero()
 const linea={id:'cosechera.bosque',precio:9990}
 const r=j.accion('encargarInsumos',{lineas:[linea,linea,{...linea,id:'cosechera.coral'}],revision:j.leer().revision})
 assert.ok(r.ok,r.mensaje)
 j.accion('vivero',{orden:{tipo:'tiempo',segundos:181}})
 repartir(j)
 const {numero}=j.leer().envios[0]
 for(let paso=0;paso<4;paso++)assert.ok(j.accion('recibirEnvio',{numero,paso}).ok)
 const bandejas=j.leer().vivero.feria.bandejas
 assert.deepEqual(bandejas.map(b=>b.color),['bosque','bosque','coral'])
 assert.equal(new Set(bandejas.map(b=>b.id)).size,3)
})
test('El canasto admite compost antes de comprar puestos y permite transferir el resto',()=>{
 const e=diaDeFeria(),s=e.vivero
 const unidades=s.feria.bandejas[0].unidades.slice(0,3)
 unidades[0].vida=0
 s.cosecha=[{id:'prueba',alimento:true,apta:false,clave:'F030',monto:1250,gramos:gramos(unidades),unidades}]
 delete s.feria
 const {j,bien,almacen}=partida(e)
 bien('compostar',{id:'canasto'})
 const resto=j.leer().vivero.cosecha[0]
 assert.equal(resto.unidades.length,2)
 assert.equal(resto.gramos,gramos(unidades.slice(1)))
 assert.ok(resto.apta)
 const copia=JSON.parse(almacen.dato)
 copia.vivero.feria.bandejas=[{color:'carbon',id:'cosechera-0',macetas:0,dentro:true,unidades:[]}]
 const k=partida(copia)
 for(let i=0;i<2;i++)k.bien('cargar',{id:'cosechera-0'})
 assert.equal(k.j.leer().vivero.cosecha.length,0)
 assert.deepEqual(k.f().bandejas[0].unidades,unidades.slice(1))
})
