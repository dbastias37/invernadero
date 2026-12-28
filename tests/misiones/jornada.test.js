import test from 'node:test'
import assert from 'node:assert/strict'
import {semillero} from '../campana/avanzada.js'
import {crearCampana} from '../../src/campana/index.js'
import {jornada} from '../../src/misiones/jornada.js'
import {cultivo,paquetes} from '../../src/misiones/cultivo.js'
import {comercio,rescate} from '../../src/misiones/ventas.js'
import {nuevoMedio} from '../../src/huerto/medio.js'
import {nueva} from '../../src/vivero/motor.js'
import {cuidar} from '../../src/cuidados/motor.js'
import {pasoVecinal,iniciarLlamado} from '../../src/agenda/vecinos.js'

const contexto=(datos={},extra={})=>({datos:{compras:{},prologo:{},...datos},accion:'E',expuestas:[],enCaja:[],hora:8,caja:true,acceso:true,obras:[],...extra})
const buscar=(lista,id)=>lista.find(g=>g.id===id)
function floreria(){
 const {j,almacen}=semillero()
 const leer=j.leer
 const accion=(tipo,d)=>{const r=j.accion(tipo,d);assert.ok(r.ok,r.mensaje);return leer()}
 const local=(tipo,d)=>accion('local',{tipo,cliente:leer().cliente?.id,...d})
 const cita=(tipo,dia,n=1)=>accion('agenda',{accion:'cita',tipo,dia,n,especie:'lactuca_sativa_hoja'})
 const evento=tipo=>accion('agenda',{accion:'evento',tipo,dia:1})
 const lista=(extra={})=>jornada(leer(),contexto(leer().mundo,{expuestas:[1,2,3,4,5],...extra}))
 local('exponer',{expuestas:[1,2,3,4,5]})
 return {almacen,leer,accion,local,cita,evento,lista}
}

test('El pedido, la llamada, la entrega y la instalación son hitos diferentes',()=>{
 const e={envios:[],vivero:nueva()},c=contexto({prologo:{correo:true}})
 const inicio=()=>paquetes(e,c)[0]
 assert.equal(inicio().hechos,1)
 e.envios.push({items:['meson','bandeja','discos'].map(id=>({id})),paso:0})
 assert.equal(inicio().hechos,2)
 c.datos.prologo.llamada=3
 assert.equal(inicio().actual,3)
 e.envios[0].suelo={x:1};e.envios[0].paso=2
 assert.match(inicio().pasos[3].ayuda,/derecha/)
 assert.equal(inicio().pasos[3].partes.filter(p=>p.hecho).length,2)
 e.envios[0].recibido=true
 assert.equal(inicio().pasos[1].hecho,false)
 Object.assign(c.datos.compras,{meson:1,bandeja:1,discos:1})
 const q={cata:true,items:[{id:'cata'}],suelo:{x:-2,z:7}}
 e.envios.push(q)
 assert.equal(inicio().actual,4)
 assert.match(inicio().pasos[4].ayuda,/Concepción/)
 delete q.suelo;q.ubicacion='manos'
 assert.equal(inicio().actual,5)
 c.datos.prologo.instalado=true
 assert.equal(inicio().actual,6)
 q.ubicacion='meson'
 assert.equal(inicio().actual,7)
 e.vivero.regalo=true
 assert.equal(inicio(),undefined)
})

test('La siembra admite sustrato o turba y el marco conserva cada golpe al recargar',()=>{
 const m=nuevoMedio(),e={envios:[],vivero:{...nueva(),regalo:true,medio:m},hitos:{}}
 const c=contexto({compras:{discos:1}})
 const pasos=()=>cultivo(e,c)[0]
 assert.match(pasos().pasos[0].texto,/disco/)
 m.suelos['celda-0']={disco:true,ml:10,llano:false}
 assert.equal(pasos().actual,1)
 m.suelos['celda-0']={disco:true,ml:100,llano:true}
 assert.match(pasos().pasos[pasos().actual].texto,/Siembra/)
 m.suelos={}
 c.datos.compras={tierra:1}
 assert.match(pasos().pasos[0].texto,/saco/)
 m.apertura=true
 m.suelos['celda-0']={ml:100,llano:false}
 assert.match(pasos().pasos[pasos().actual].texto,/Aplana/)
 e.vivero.plantas['celda-0']={lugar:'celda-0',edad:1,agua:0,clave:'F001'}
 assert.equal(pasos().id,'riego')
 e.vivero.plantas['celda-0'].agua=68
 assert.equal(pasos().id,'marco')
 c.datos.compras.kit=1
 c.datos.planoCajon={entregado:true}
 assert.equal(pasos().actual,2)
 delete c.datos.planoCajon
 for(let i=0;i<6;i++){
  m.kit=i
  const marco=cultivo(structuredClone(e),c)[0].pasos[3]
  assert.equal(marco.partes.filter(p=>p.hecho).length,i)
  assert.equal(marco.hecho,false)
 }
 m.kit=6;e.hitos.cajon=true
 assert.equal(pasos().id,'trasplante')
 m.bancales=[{n:1,w:4,d:2,paso:3}]
 assert.match(pasos().titulo,/bancal/)
 assert.match(pasos().pasos[4].texto,/3\/6/)
})

test('Prioriza las tareas según el útil y exige el mismo paso libre y caja que el letrero',()=>{
 const {lista}=floreria()
 const obras=Array.from({length:7},()=>[{texto:'prueba',hecho:false}])
 assert.equal(lista({obras,salon:true})[0].id,'obras')
 assert.equal(lista({obras,enObras:true,util:'rodillo'})[0].actual,6)
 const abrir=lista({acceso:false,caja:false})[0]
 assert.equal(abrir.id,'abrir')
 assert.match(abrir.pasos[abrir.actual].texto,/caja/)
 assert.equal(abrir.pasos.some(p=>!p.hecho&&p.texto.includes('Despeja')),true)
})

test('Ordena por fecha, aparta una sola vez cada maceta y no mezcla lotes por rasgos',()=>{
 const {leer,cita,lista}=floreria()
 cita('pedido',1,3);cita('retiro',1,3);cita('pedido',3,1)
 const filas=lista()
 const hoy=buscar(filas,'citas')
 assert.equal(hoy.pasos.length,2)
 assert.match(hoy.pasos[0].texto,/Retiro/)
 assert.match(hoy.pasos[0].ayuda,/En vitrina/)
 assert.match(hoy.pasos[1].ayuda,/2\/3.*Falta 1/)
 assert.equal(buscar(filas,'proximas').pasos.length,1)
 const e=structuredClone(leer())
 const q=e.mercado.encargos[0]
 Object.assign(q,{id:null,rasgos:[],n:3})
 e.mercado.encargos=[q]
 e.vivero.plantas['vivero-0'].clave='O001'
 e.vivero.plantas['vivero-1'].clave='O001'
 delete e.vivero.plantas['vivero-4']
 const f=buscar(comercio(e,contexto(e.mundo,{expuestas:[1,2,3,4]})),'citas')
 assert.match(f.pasos[0].ayuda,/2\/3/)
})

test('Ninguna entrega se completa sin boleta y la lista sobrevive al cierre y recarga',()=>{
 const {leer,almacen,accion,cita,local,lista}=floreria()
 cita('retiro',1,2);accion('abrir',{retiros:true})
 assert.equal(lista()[0].id,'cliente')
 assert.equal(buscar(lista(),'citas'),undefined)
 assert.equal(lista()[0].actual,1)
 local('acordar',{lote:[1,2],total:4380})
 assert.equal(lista({enCaja:[1]})[0].actual,2)
 assert.equal(lista({enCaja:[1,2]})[0].actual,3)
 assert.equal(buscar(lista(),'cobros'),undefined)
 local('cobrar',{mostrador:[1,2]})
 assert.equal(buscar(lista(),'cobros').hechos,1)
 assert.equal(buscar(lista(),'publico').actual,1)
 accion('cerrar')
 const copia=crearCampana({almacen}).leer()
 assert.deepEqual(copia.mercado.cobrosHoy,leer().mercado.cobrosHoy)
 accion('amanecer')
 assert.equal(buscar(lista(),'cobros'),undefined)
})

test('La noche y las rebajas contabilizan las visitas resueltas, no la que acaba de entrar',()=>{
 for(const [modo,n] of [['nocturna',3],['rebajas',2]]){
  const {leer,evento,accion,local,lista}=floreria()
  evento(modo)
  const especial=()=>buscar(lista(),'evento')
  if(modo==='nocturna')assert.match(especial().pasos[0].texto,/19:00/)
  accion('abrir')
  for(let i=0;i<3;i++)local('pasar')
  if(modo==='nocturna'){
   assert.equal(especial().actual,0)
   accion('bitacora',{id:leer().id,mundo:{...leer().mundo,visita:{hora:19,dia:1}}})
  }
  assert.equal(especial().actual,1)
  for(let i=0;i<n;i++){
   assert.ok(especial().pasos[1].texto.endsWith(i+'/'+n))
   local('pasar')
  }
  assert.equal(especial().hechos,2)
  assert.equal(lista()[0].id,'cierre')
  assert.equal(buscar(lista(),'cobros'),undefined)
 }
})

test('El rescate sigue al paciente activo y marca el alta solo tras devolver la planta',()=>{
 const v=nueva(),e={vivero:v,dia:1,abierta:true,cliente:{rescate:true},mundo:{compras:{'salud.carro':1}},agenda:{eventos:{1:{tipo:'vecinal'}}}}
 iniciarLlamado(v,1)
 for(let i=0;i<3;i++){
  assert.match(rescate(e,'E').pasos[i].texto,/Recibe/)
  assert.match(rescate(e,'E',{util:'cuidados-vecinal'}).pasos[i].texto,/Rescate/)
  assert.ok(cuidar(v,{lugar:'vecinal',id:v.vecinal.visita.id,accion:'recibir'}).mensaje)
  for(let j=0;j<12;j++){
   const g=rescate(e,'E'),p=v.vecinal.paciente
   const {accion,util,guia}=pasoVecinal(p)
   assert.equal(g.hechos,i)
   assert.ok(g.pasos[g.actual].ayuda.includes(guia))
   assert.ok(cuidar(v,{lugar:'vecinal',id:p.id,accion,producto:util}).mensaje)
   if(accion==='devolver')break
  }
 }
 assert.equal(rescate(e,'E').hechos,3)
})

test('La demanda usa el foco guardado y detecta precio, estado y exposición reales',()=>{
 const {leer,lista}=floreria()
 const original=JSON.stringify(leer())
 assert.equal(buscar(lista(),'demanda').pasos.length,5)
 assert.equal(JSON.stringify(leer()),original)
 const e=structuredClone(leer())
 e.ventas=1
 e.mercado.foco=['lactuca_sativa_hoja']
 const demanda=()=>comercio(e,contexto(e.mundo,{expuestas:[1]})).find(g=>g.id==='demanda').pasos[0]
 assert.equal(demanda().hecho,true)
 for(const p of Object.values(e.vivero.plantas))delete p.precio
 assert.match(demanda().ayuda,/Pulsa T/)
 for(const p of Object.values(e.vivero.plantas))p.agua=0
 assert.match(demanda().ayuda,/riego/)
})

test('Acercarse al carro con la planta del vecino no cambia la guía por la de la compostera cercana',()=>{
 const e=structuredClone(floreria().leer())
 Object.assign(e.mundo.compras,{compostera:1,'salud.carro':1})
 iniciarLlamado(e.vivero,1)
 e.abierta=true
 e.cliente={rescate:true}
 for(const util of ['cuidados-vecinal',null]){
  const lista=jornada(e,contexto(e.mundo,{juntoCompost:true,util}))
  assert.equal(lista[0].id,'vecinal')
  assert.ok(buscar(lista,'compost'))
 }
})
