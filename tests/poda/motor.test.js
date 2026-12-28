import test from 'node:test'
import assert from 'node:assert/strict'
import {nueva,operar} from '../../src/vivero/motor.js'
import {iniciarLlamado,pasoVecinal} from '../../src/agenda/vecinos.js'
import {cuidar,rescate} from '../../src/cuidados/motor.js'
import {diaDePoda} from '../../src/aereas/practica.js'
import {accionAerea} from '../../src/aereas/motor.js'
import {estructura} from '../../src/aereas/ramas.js'
import {limpiar} from '../../src/estudio/malla.js'
import {copa,podarHoja} from '../../src/poda/motor.js'
import {zonasVisibles} from '../../src/poda/follaje.js'
import {firmaPoda} from '../../src/poda/estado.js'
import {Group} from 'three'
import {prepararMesa} from '../../src/poda/visor.js'

const orden=(p,hoja)=>({lugar:p.lugar,id:p.id,hoja})
const ejemplar=(extra={})=>({id:1,lugar:'maceta',semillaVisual:3452,edad:4,agua:62,clave:'F001',salud:100,...extra})
function ver(p){
 const g=copa(p,true),zonas=zonasVisibles(g,p)
 const estados=Object.fromEntries([...zonas].map(([k,z])=>[k,z.grado]))
 limpiar(g)
 return estados
}

test('Un vecino conserva diagnóstico y controles aunque se retiren todas las hojas dañadas',()=>{
 const s=nueva()
 iniciarLlamado(s,1)
 assert.ok(cuidar(s,{lugar:'vecinal',accion:'recibir',id:s.vecinal.visita.id}).mensaje)
 const p=s.vecinal.paciente,antes=ver(p)
 assert.deepEqual([antes.h0,antes.h1,antes.h2],[3,2,1])
 for(const [hoja,salud] of [['h0',82],['h1',86],['h2',88]]){
  assert.ok(podarHoja(s,orden(p,hoja)).mensaje)
  assert.equal(p.salud,salud)
  assert.equal(ver(p)[hoja],undefined)
  const esperado=structuredClone(s)
  assert.ok(podarHoja(s,orden(p,hoja)).error)
  assert.deepEqual(s,esperado)
 }
 for(const [k,grado] of Object.entries(ver(p)))if(grado)assert.ok(podarHoja(s,orden(p,k)).mensaje)
 assert.equal(p.salud,88)
 assert.equal(p.cuarentena,true)
 assert.equal(p.cuidados.foco,'acaros')
 assert.equal(pasoVecinal(p).accion,'sonda')
 assert.ok(cuidar(s,{...orden(p),accion:'devolver'}).error)
 for(let i=0;i<8&&p===s.vecinal.paciente;i++){
  const {accion,util}=pasoVecinal(p)
  assert.ok(cuidar(s,{...orden(p),accion,producto:util}).mensaje)
 }
 assert.equal(s.vecinal.completados,1)
 assert.ok(!s.vecinal.visita.hojasCortadas)
 assert.ok(podarHoja(s,orden(p,'h3')).error)
 assert.ok(!rescate(s).hojasCortadas)
})

test('Una hoja seca retirada no cambia el tamaño ni la posición de las demás',()=>{
 const s=nueva()
 iniciarLlamado(s,1)
 assert.ok(cuidar(s,{lugar:'vecinal',accion:'recibir',id:s.vecinal.visita.id}).mensaje)
 const p=s.vecinal.paciente
 const antes=new Group(),despues=new Group()
 const a=prepararMesa(antes,p)
 assert.ok(podarHoja(s,orden(p,'h0')).mensaje)
 const b=prepararMesa(despues,p)
 assert.equal(a.scale.x,b.scale.x)
 assert.deepEqual(a.children[0].geometry.attributes.position.array,b.children[0].geometry.attributes.position.array)
 assert.ok(a.children[0].geometry.index.count>b.children[0].geometry.index.count)
 limpiar(antes);limpiar(despues)
})

test('Dos cortes distintos dejan siluetas distintas y sobreviven al crecimiento y trasplante',()=>{
 const s=nueva(),p=s.plantas.maceta=ejemplar()
 const otra=structuredClone(s),original=ver(p)
 assert.ok(podarHoja(s,orden(p,'h3')).mensaje)
 assert.ok(podarHoja(otra,orden(p,'h4')).mensaje)
 assert.notDeepEqual(ver(p),ver(otra.plantas.maceta))
 assert.equal(p.sanadaPorPoda,undefined)
 assert.equal(p.salud,100)
 const r=operar(s,{...orden(p),tipo:'trasplantar',destino:'mesa'},['maceta','mesa'])
 assert.ok(r.ok,r.mensaje)
 const q=JSON.parse(JSON.stringify(r.s)).plantas.mesa
 q.edad=6.25
 const nuevas=ver(q)
 assert.ok(Object.keys(nuevas).length>Object.keys(original).length)
 assert.equal(nuevas.h3,undefined)
 assert.equal(nuevas.h4,0)
 assert.ok(podarHoja(r.s,orden(p,'h4')).error)
})

test('La sequía daña el tejido existente y los brotes nuevos responden al riego actual',()=>{
 const s=nueva(),p=s.plantas.maceta=ejemplar({edad:4.6,agua:0,salud:81,cuidados:{estres:39}})
 const dano=ver(p),primera=Object.keys(dano).find(k=>dano[k]>0)
 assert.ok(primera)
 assert.ok(podarHoja(s,orden(p,primera)).mensaje)
 assert.ok(p.salud>81&&p.cuidados.estres<39)
 p.agua=62;p.salud=100;p.cuidados.estres=0;p.edad=6.4
 const ahora=ver(p)
 for(const [k,grado] of Object.entries(ahora))assert.equal(grado,dano[k]||0,k)
})

test('Protege reservas, plantines y última hoja y distingue la segunda roseta',()=>{
 const s=nueva(),p=s.plantas.maceta=ejemplar({clave:'X001',agua:36})
 const q=p.acompanante={...p,id:2}
 const inicio=firmaPoda(p)
 assert.ok(podarHoja(s,orden(q,'h0'),[{lugar:p.lugar}]).error)
 assert.ok(podarHoja(s,orden(q,'h0')).mensaje)
 assert.equal(firmaPoda(p),inicio)
 assert.deepEqual(q.hojasCortadas,['h0'])
 assert.ok(podarHoja(s,orden(p,'flor-falsa')).error)
 for(const extra of [{edad:1.8},{muerta:true},{recogida:{}}]){
  const t=nueva(),a=t.plantas.maceta=ejemplar(extra)
  assert.ok(podarHoja(t,orden(a,'h0')).error)
 }
 const a=s.plantas.maceta=ejemplar()
 a.hojasCortadas=Object.keys(ver(a)).slice(1)
 assert.ok(podarHoja(s,orden(a,'h0')).error)
 assert.deepEqual(ver(a),{h0:0})
})

test('Rescate de campaña persiste desde el primer corte y el llamado lo mantiene separado',()=>{
 const s=nueva(),p=rescate(s)
 assert.ok(podarHoja(s,orden(p,'h0')).mensaje)
 assert.equal(rescate(s).salud,78)
 iniciarLlamado(s,2)
 assert.ok(podarHoja(s,orden(p,'h1')).error)
 assert.deepEqual(rescate(s).hojasCortadas,['h0'])
})

test('El rebrote de una guía empieza sin heredar los cortes de la sección retirada',()=>{
 const s=diaDePoda().vivero,p=s.plantas['aerea-1-0']
 const rama=estructura(p).find(r=>r.id===0)
 assert.ok(rama.puntos.length>=6)
 for(const k of [2,5])assert.ok(podarHoja(s,orden(p,'g0.'+k+'.0')).mensaje)
 assert.ok(accionAerea(s,{...orden(p),tipo:'podar',rama:0,nudo:3}))
 assert.deepEqual(p.hojasCortadas,['g0.2.0'])
 assert.ok(podarHoja(s,orden(p,'g0.5.0')).error)
 p.impulso+=3
 assert.ok(podarHoja(s,orden(p,'g0.5.0')).mensaje)
})
