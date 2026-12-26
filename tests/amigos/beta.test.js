import test from 'node:test'
import assert from 'node:assert/strict'
import {cierreBeta} from '../../servidor/beta.js'
import {escritorio} from '../../servidor/base.js'
import {entorno} from './entorno-beta.js'
import {sesiones} from '../../src/campana/sesiones.js'
import {abrirFloreria} from '../../src/amigos/floreria.js'
import {identificador} from '../../src/amigos/pasaporte.js'
import {entregas} from '../../src/amigos/cliente.js'
import {repartir} from '../proveedor/repartir.js'

test('La beta comienza al arrancar y los reinicios no alargan su plazo', {skip:parseInt(process.versions.node)<24},async t=>{
 const db=await escritorio(':memory:')
 t.after(db.cerrar)
 const inicio=Date.UTC(2030,0,1,12)
 const fin='2030-01-29T12:00:00.000Z',antes='2030-01-27T00:00:00.000Z'
 assert.equal(await cierreBeta(db,'automatico',inicio),fin)
 assert.equal(await cierreBeta(db,'automatico',inicio+86400000),fin)
 assert.equal(await cierreBeta(db,antes,inicio),antes)
 assert.equal(await cierreBeta(db,fin,inicio+30*86400000),antes)
 await assert.rejects(cierreBeta(db,'sin fecha',inicio),/inválida/)
})
function floreria(perfil){
 const m=new Map(),almacen={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}
 const j=sesiones(almacen)
 const abrir=()=>abrirFloreria(j,perfil,almacen)
 assert.ok(abrir().ok)
 const id=j.leer().id
 j.cerrar()
 assert.ok(abrir().ok)
 assert.equal(j.leer().id,id)
 assert.equal(j.listar().filter(q=>q.ocupado).length,1)
 return j
}
const beta=(nombre,caso)=>test(nombre,{skip:parseInt(process.versions.node)<24},async t=>{
 const env=await entorno()
 t.after(env.cerrar)
 async function invitado(i){
  const {headers}=await env.enviar('/invitacion',{codigo:env.claves[i]})
  const cookie=headers['set-cookie'][0]
  assert.match(cookie,/Secure; HttpOnly; SameSite=Lax/)
  let token,perfil
  const pedir=async(accion,d={})=>{
   const {status,body}=await env.enviar('/correo',{accion,...d},cookie.split(';')[0],env.origen,token)
   if(status!==200)throw Object.assign(Error(body.error),{status})
   return body
  }
  const google=async(nombre,nonce)=>{
   nonce??=(await pedir('desafio')).nonce
   const credencial=JSON.stringify({nonce,sub:nombre})
   const r=await pedir('google',{nombre,avatar:1,frase:'Hola',nonce,credencial})
   token=r.token;perfil=r.perfil
   return r.perfil
  }
  return {get perfil(){return perfil},pedir,google}
 }
 await caso({...env,invitado})
})
beta('Solo una cuenta puede reclamar una invitación y los desafíos se vinculan con ella',async({enviar,invitado,claves})=>{
 assert.match((await enviar('/')).body,/Abrir mi invitación/)
 assert.equal((await enviar('/salud')).body.ok,true)
 assert.equal((await enviar('/correo',{accion:'conexion'})).status,403)
 assert.equal((await enviar('/invitacion',{codigo:claves[0]},'','null')).status,403)
 assert.equal((await enviar('/invitacion',{codigo:claves[0]},'','https://otro.example')).status,403)
 assert.equal((await enviar('/invitacion',{codigo:'invalido'})).status,403)
 const a=await invitado(0),b=await invitado(1),c=await invitado(0)
 await assert.rejects(a.pedir('registro',{nombre:'Sol',avatar:1}),{status:403})
 await assert.rejects(a.pedir('perfil',{otro:'ABCDABCDABCD'}),{status:401})
 const {nonce}=await a.pedir('desafio')
 await assert.rejects(b.google('Nico',nonce),{status:401})
 const r=await Promise.allSettled([a.google('Alba',nonce),c.google('Sol')])
 assert.equal(r.filter(v=>v.status==='fulfilled').length,1)
 const titular=r.find(v=>v.status==='fulfilled').value
 await assert.rejects(a.google('Alba',nonce),{status:401})
 await assert.rejects(b.google(titular.nombre),{status:403})
 assert.deepEqual(await c.google(titular.nombre),titular)
 await c.pedir('salir')
 await assert.rejects(c.pedir('estado'),{status:401})
})
beta('Dos jardineros de la beta envían y reciben un regalo en florerías con IDs propios',async({invitado})=>{
 const a=await invitado(0),b=await invitado(1)
 const A=floreria(await a.google('Alba')),B=floreria(await b.google('Nico'))
 const uno=A.leer().vivero.plantas['vivero-3'].pasaporte
 assert.notEqual(uno.uid,B.leer().vivero.plantas['vivero-3'].pasaporte.uid)
 await a.pedir('invitar',{otro:b.perfil.id})
 assert.equal((await b.pedir('estado')).recibidas[0].nombre,'Alba')
 await b.pedir('aceptar',{otro:a.perfil.id})
 await entregas(A,a).escribir({op:identificador(),otro:b.perfil.id,asunto:'Mi primera planta',cuerpo:'Un abrazo.'},'vivero-3')
 assert.equal((await b.pedir('estado')).nuevas,1)
 const [recibo]=(await b.pedir('buzon')).cartas
 assert.equal(recibo.contacto.nombre,'Alba')
 const carta=await b.pedir('leer',{id:recibo.id})
 await entregas(B,b).recibir(carta)
 repartir(B)
 const {numero}=B.leer().envios.find(q=>q.regalo)
 for(let paso=0;paso<4;paso++){
  const r=B.accion('recibirEnvio',{numero,paso,lugares:['vivero-0','negra']})
  assert.ok(r.ok,r.mensaje)
 }
 const p=Object.values(B.leer().vivero.plantas).find(p=>p.pasaporte.uid===uno.uid)
 assert.deepEqual(p.pasaporte.duenos.map(d=>d.nombre),['Alba','Nico'])
 await b.pedir('bloquear',{otro:a.perfil.id})
 assert.equal((await b.pedir('estado')).bloqueados[0].nombre,'Alba')
 await assert.rejects(a.pedir('escribir',{otro:b.perfil.id,op:identificador(),asunto:'Uno',cuerpo:'Dos'}))
})
