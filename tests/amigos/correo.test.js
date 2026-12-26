import test from 'node:test'
import assert from 'node:assert/strict'
import {iniciar} from '../../servidor/index.js'
import {semillero} from '../campana/avanzada.js'
import {crearCampana} from '../../src/campana/index.js'
import {repartir} from '../proveedor/repartir.js'
import {identificador} from '../../src/amigos/pasaporte.js'
import {entregas} from '../../src/amigos/cliente.js'

const local=(titulo,caso)=>test(titulo,{skip:parseInt(process.versions.node)<24},async t=>{
 const servidor=await iniciar({puerto:0,archivo:':memory:'})
 t.after(()=>servidor.close())
 const url='http://127.0.0.1:'+servidor.address().port+'/correo'
 async function cuenta(nombre){
  let sesion
  async function pedir(accion,d={}){
   const headers={'Content-Type':'application/json'}
   if(sesion)headers.Authorization='Bearer '+sesion.token
   const r=await fetch(url,{method:'POST',headers,body:JSON.stringify({accion,...d})})
   const b=await r.json()
   if(!r.ok)throw Error(b.error)
   return b
  }
  sesion=await pedir('registro',{nombre,avatar:2,frase:'Me gustan las flores'})
  return {pedir,...sesion,id:sesion.perfil.id}
 }
 const a=await cuenta('Alba'),b=await cuenta('Nico'),c=await cuenta('Javi')
 const amigos=async()=>{
  await a.pedir('invitar',{otro:b.id})
  await b.pedir('aceptar',{otro:a.id})
 }
 await caso({a,b,c,amigos,url})
})
const carta=otro=>({otro,op:identificador(),asunto:'Una flor',cuerpo:'Va con cariño 🌻'})
local('Privacidad, invitaciones en ambos sentidos, bloqueo, correo privado y cierre de sesión',async({a,b,c,url})=>{
 const tarjeta=(await b.pedir('perfil',{otro:a.id})).perfil
 assert.deepEqual(Object.keys(tarjeta).sort(),['avatar','frase','id','nombre'])
 await assert.rejects(b.pedir('acceso',{clave:a.id}))
 await assert.rejects(b.pedir('google',{credencial:'falsa'}))
 await assert.rejects(a.pedir('invitar',{otro:a.id}))
 await a.pedir('invitar',{otro:b.id})
 await assert.rejects(a.pedir('aceptar',{otro:b.id}))
 await assert.rejects(b.pedir('invitar',{otro:a.id}))
 await assert.rejects(b.pedir('escribir',carta(a.id)))
 await b.pedir('rechazar',{otro:a.id})
 await b.pedir('invitar',{otro:a.id})
 await a.pedir('aceptar',{otro:b.id})
 const datos=carta(b.id)
 const {id}=await a.pedir('escribir',datos)
 assert.equal((await a.pedir('escribir',datos)).id,id)
 assert.equal((await b.pedir('estado')).nuevas,1)
 await assert.rejects(c.pedir('leer',{id}))
 assert.equal((await b.pedir('leer',{id})).cuerpo,datos.cuerpo)
 assert.equal((await b.pedir('estado')).nuevas,0)
 await b.pedir('bloquear',{otro:a.id})
 await assert.rejects(a.pedir('escribir',carta(b.id)))
 await assert.rejects(a.pedir('invitar',{otro:b.id}))
 assert.equal((await a.pedir('estado')).amigos.length,0)
 await b.pedir('salir')
 await assert.rejects(b.pedir('estado'))
 assert.equal((await b.pedir('acceso',{clave:b.clave})).perfil.id,b.id)
 const r=await fetch(url,{method:'POST',headers:{Origin:'https://ajeno.example','Content-Type':'application/json'},body:'{}'})
 assert.equal(r.status,403)
})
function abrir(j){
 repartir(j)
 const {numero}=j.leer().envios.at(-1)
 assert.equal(j.accion('devolverEnvio',{numero}).ok,false)
 for(let paso=0;paso<3;paso++)assert.ok(j.accion('recibirEnvio',{numero,paso}).ok)
 const sacar=lugares=>j.accion('recibirEnvio',{numero,paso:3,lugares})
 assert.equal(sacar(['vivero-1']).ok,false)
 assert.equal(j.leer().envios.at(-1).paso,3)
 assert.ok(sacar(['negra']).ok)
 assert.equal(sacar(['surco']).ok,false)
 return j.leer().vivero.plantas.negra
}
const envios=(j,api)=>entregas({...j,espacio:1},api)
local('Regalo y vuelta. Se conserva el pasaporte, cambia el número local y no se duplica con reintentos',async({a,b,c,amigos})=>{
 await amigos()
 const A=semillero(undefined,['O001']),B=semillero()
 const planta=A.j.leer().vivero.plantas['vivero-0']
 const saldo=A.j.leer().saldo
 await envios(A.j,a).escribir(carta(b.id),'vivero-0')
 assert.equal(A.j.leer().vivero.plantas['vivero-0'],undefined)
 assert.equal(A.j.leer().saldo,saldo)
 const [{id}]=(await b.pedir('buzon')).cartas
 await assert.rejects(c.pedir('recibir',{id,recibo:identificador()}))
 await assert.rejects(a.pedir('recibir',{id,recibo:identificador()}))
 await assert.rejects(a.pedir('escribir',{...carta(b.id),planta}))
 const recibida=await b.pedir('leer',{id})
 await envios(B.j,b).recibir(recibida)
 assert.equal((await b.pedir('recibir',{id,recibo:identificador()})).ocupada,true)
 const j=crearCampana({almacen:B.almacen})
 const p=abrir(j)
 assert.equal(p.pasaporte.uid,planta.pasaporte.uid)
 assert.equal(p.semillaVisual,planta.semillaVisual)
 assert.notEqual(p.id,planta.id)
 assert.equal(p.precio,undefined)
 assert.deepEqual(p.pasaporte.duenos.map(v=>v.nombre),['Alba','Nico'])
 await envios(j,b).escribir(carta(a.id),'negra')
 const [vuelta]=(await a.pedir('buzon')).cartas
 await envios(A.j,a).recibir(await a.pedir('leer',vuelta))
 const devuelta=abrir(A.j)
 assert.deepEqual(devuelta.pasaporte.duenos.map(v=>v.nombre),['Alba','Nico','Alba'])
 assert.equal(devuelta.pasaporte.uid,p.pasaporte.uid)
 await assert.rejects(a.pedir('escribir',{...carta(b.id),planta}))
})
local('Los cortes de red después de guardar y reclamar se recuperan sin enviar dos veces',async({a,b,amigos})=>{
 await amigos()
 const A=semillero(),B=semillero()
 const fallo=(api,k)=>({...api,async pedir(op,d){
  const r=await api.pedir(op,d)
  if(op===k)throw Error('Respuesta perdida')
  return r
 }})
 await assert.rejects(envios(A.j,fallo(a,'despachar')).escribir(carta(b.id),'vivero-0'),/perdida/)
 const origen=crearCampana({almacen:A.almacen})
 assert.ok(origen.leer().correspondencia.salida)
 await envios(origen,a).reanudar()
 const {cartas}=await b.pedir('buzon')
 assert.equal(cartas.length,1)
 const recibida=await b.pedir('leer',cartas[0])
 await assert.rejects(envios(B.j,fallo(b,'recibir')).recibir(recibida),/perdida/)
 const destino=crearCampana({almacen:B.almacen})
 assert.ok(destino.leer().correspondencia.entrada)
 await envios(destino,b).reanudar()
 assert.equal(destino.leer().envios.length,1)
 await assert.rejects(envios(destino,b).reanudar())
 assert.equal(abrir(destino).pasaporte.uid,recibida.regalo.uid)
})
local('Sin espacio de guardado una carta con planta nunca se publica',async({a,b,amigos})=>{
 await amigos()
 const A=semillero()
 A.almacen.setItem=()=>{throw Error('Sin almacenamiento')}
 await assert.rejects(envios(A.j,a).escribir(carta(b.id),'vivero-0'),/espacio/)
 assert.ok(A.j.leer().vivero.plantas['vivero-0'])
 assert.equal((await b.pedir('buzon')).cartas.length,0)
})
