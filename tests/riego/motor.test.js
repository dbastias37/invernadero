import test from 'node:test'
import assert from 'node:assert/strict'
import {nuevaRed,distribuir,configurar,meta,duracion,impedimento,kits,redDe} from '../../src/riego/motor.js'
import {cuidar,avanzarCuidados} from '../../src/cuidados/motor.js'
import {equipos,recibirEquipo} from '../../src/expansion/tienda.js'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
function jardin(nivel){
 const plantas={}
 for(const [i,clave] of ['F001','X001','X096'].entries()){
  const lugar='sector-'+i
  plantas[lugar]={id:i+1,lugar,clave,agua:4,pos:{x:12+i,z:5,y:.28},edad:4,manual:true,semillaVisual:79}
 }
 return {plantas,segundos:0,riego:true,cuidados:{red:nuevaRed(nivel),abierto:true,ml:0,tic:0}}
}
test('Instalar una sola vez y conservar la progresión en la sede',()=>{
 const e=structuredClone(ejemplo.estado),antes=e.logistica.saldoCLP
 delete e.vivero.riego;delete e.campana.mundo.compras['salud.goteo']
 assert.throws(()=>recibirEquipo(e,kits[2].sku))
 for(const kit of kits){
  assert.ok(!equipos({vivero:e.vivero,mundo:e.campana.mundo}).find(q=>q.id===kit.sku).bloqueada)
  recibirEquipo(e,kit.sku)
  assert.equal(redDe(e.vivero).nivel,kit.nivel)
  assert.equal(e.vivero.cuidados.abierto,false)
  assert.throws(()=>recibirEquipo(e,kit.sku))
 }
 assert.equal(e.logistica.saldoCLP,antes)
})
test('Tambor con llave simple, sin temporizador. Solo las salidas conectadas reciben agua',()=>{
 const s=jardin(1)
 assert.ok(configurar(s,{accion:'programar',inicio:1,horas:1,caudal:3}).error)
 distribuir(s,{},1,14)
 assert.equal(s.cuidados.ml,22)
 assert.equal(s.plantas['sector-2'].agua,4)
 cuidar(s,{accion:'riego'});distribuir(s,{},3,14);assert.equal(s.cuidados.ml,22)
 configurar(s,{accion:'tender',cercanas:false})
 const p=s.plantas['sector-0']
 configurar(s,{accion:'conexion',lugar:p.lugar,id:p.id})
 cuidar(s,{accion:'riego'});distribuir(s,{},2,6)
 assert.equal(s.cuidados.ml,44)
 p.id=101;distribuir(s,{},2,6)
 assert.equal(s.cuidados.ml,44)
})
test('Mover el equipo, levantar una maceta y salir del invernadero modifican la cobertura',()=>{
 const s=jardin(1),p=s.plantas['sector-1'],r=redDe(s)
 assert.match(impedimento(r,p,{x:19,z:7}),/alcance/)
 assert.match(impedimento(r,p,{x:12,z:7,moviendo:true}),/disponible/)
 assert.equal(impedimento(r,p,{x:19,z:7},{x:16,z:7}),'')
 assert.match(impedimento(nuevaRed(3),p,{x:7,z:7}),/invernadero/)
 assert.equal(impedimento(nuevaRed(3),p,{x:26,z:7},undefined,8),'')
})
test('La línea a presión llega a aéreas y computa solo el tramo dentro del horario, incluso a medianoche',()=>{
 const s=jardin(2)
 const programa={accion:'programar',inicio:23,horas:2,caudal:3,aereo:true}
 assert.ok(configurar(s,{...programa,automatico:true}).error)
 assert.ok(configurar(s,{...programa,caudal:-1}).error)
 assert.ok(configurar(s,programa).mensaje)
 const r=redDe(s)
 assert.equal(duracion(r,3,2880),240)
 assert.equal(duracion(r,22.75,60),30)
 assert.equal(duracion(r,.75,60),30)
 distribuir(s,{},60,12);assert.equal(s.cuidados.ml,0)
 distribuir(s,{},60,22.75);assert.equal(s.cuidados.ml,270)
 assert.ok(s.plantas['sector-2'].agua>4)
 configurar(s,{...programa,aereo:false,caudal:6});distribuir(s,{},1,0)
 assert.ok(Math.abs(s.cuidados.ml-282)<1e-8)
})
test('La cortina cierra cada salida por separado, respeta la especie y no suma el agua dos veces',()=>{
 const s=jardin(3),seca=s.plantas['sector-0'],sana=s.plantas['sector-1']
 sana.agua=meta(sana)
 avanzarCuidados(s,{},18,22,true)
 assert.equal(sana.agua,meta(sana))
 assert.ok(seca.agua>4&&seca.agua<meta(seca))
 const copia=JSON.parse(JSON.stringify(s))
 avanzarCuidados(copia,{},600,1,true)
 for(const p of Object.values(copia.plantas))assert.ok(Math.abs(p.agua-meta(p))<1e-6)
 const ml=copia.cuidados.ml
 distribuir(copia,{},10,14);assert.equal(copia.cuidados.ml,ml)
})
test('Cada patrón de techo varía la entrega y puede seguir el reloj',()=>{
 const volumen=[]
 for(const patron of ['bruma','rocio','llovizna','lluvia']){
  const s=jardin(3)
  assert.ok(configurar(s,{accion:'programar',inicio:9,horas:2,caudal:9,automatico:false,patron}).mensaje)
  distribuir(s,{},10,8);assert.equal(s.cuidados.ml,0)
  distribuir(s,{},10,9);volumen.push(s.cuidados.ml)
 }
 assert.ok(volumen.every((v,i)=>!i||v>volumen[i-1]))
})
