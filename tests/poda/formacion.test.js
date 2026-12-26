import test from 'node:test'
import assert from 'node:assert/strict'
import {nueva,adelantar,operar} from '../../src/vivero/motor.js'
import {catalogo,porClave} from '../../src/vivero/catalogo.js'
import {copa,podarRama,podarHoja} from '../../src/poda/motor.js'
import {dia,perfil,opciones,avanzarPoda,estresPoda,progreso} from '../../src/poda/formacion.js'
import {limpiar,medir} from '../../src/estudio/malla.js'
import {zonasVisibles} from '../../src/poda/follaje.js'
import {lectura} from '../../src/inspeccion/estado.js'
import {huerto} from '../../src/vivero/escena.js'
import {Group} from 'three'

function vivero(clave='F038',edad=7){
 const s=nueva()
 s.plantas.m={lugar:'m',id:42,edad,clave,manual:true,agua:55,semillaVisual:3452,salud:100,variante:0}
 return s
}
const cortar=(s,rama='a',nudo=1)=>podarRama(s,{lugar:'m',id:42,rama,nudo})
function medirCopa(p,visor=false){
 const g=copa(p,visor)
 const zonas=zonasVisibles(g,p)
 const datos={...medir(g),ids:[...zonas.keys()],nudos:g.userData.nudos,brotes:g.userData.brotesPoda}
 limpiar(g)
 return datos
}
test('Corte apical en albahaca adulta, tiempo, ramificación local y segunda generación',()=>{
 const s=vivero(),p=s.plantas.m
 const antes=medirCopa(p)
 assert.ok(cortar(s).mensaje)
 const despues=medirCopa(p)
 assert.ok(despues.medidas[1]<antes.medidas[1])
 assert.ok(despues.ids.includes('b0.3.1')&&!despues.ids.includes('b0.4.0'))
 assert.ok(!despues.ids.some(k=>k.startsWith('y.')))
 assert.ok(cortar(s,'al').error)
 assert.equal(estresPoda(p),0)
 adelantar(s,dia/2)
 const medio=medirCopa(p)
 assert.ok(medio.ids.length>despues.ids.length)
 p.agua=60;adelantar(s,dia/2)
 const abierto=medirCopa(p)
 assert.equal(p.edad,7)
 assert.ok(abierto.ids.length>medio.ids.length)
 assert.ok(abierto.ids.some(k=>k.startsWith('y.al.')))
 assert.ok(abierto.medidas[0]>antes.medidas[0])
 assert.ok(cortar(s,'al',2).mensaje)
 assert.ok(cortar(s,'ar',2).mensaje)
 assert.ok(cortar(s,'al',2).error)
 assert.ok(cortar(s,'all',2).error)
 p.agua=60;adelantar(s,dia)
 const resultado=medirCopa(p,true)
 assert.ok(resultado.ids.some(k=>k.startsWith('y.all.')))
 assert.ok(resultado.ids.some(k=>k.startsWith('y.arr.')))
 assert.equal(resultado.llamadas,despues.llamadas)
 const hoja=resultado.ids.find(k=>k.startsWith('y.alr.'))
 assert.ok(podarHoja(s,{lugar:'m',id:42,hoja}).mensaje)
 const venta=operar(s,{tipo:'trasplantar',lugar:'m',id:42,destino:'m2'},['m','m2'])
 assert.ok(venta.ok)
 const q=JSON.parse(JSON.stringify(venta.s)).plantas.m2
 assert.deepEqual(p.formacion,q.formacion)
 assert.ok(!medirCopa(q).ids.includes(hoja))
})
test('Carga de trabajo, riego, luz, madurez, estrés acumulado y recuperación por tiempo útil',()=>{
 const s=vivero(),p=s.plantas.m
 assert.ok(cortar(s).mensaje)
 const normal=structuredClone(p)
 for(let i=1;i<=5;i++)assert.ok(cortar(s,'r'+i).mensaje)
 assert.ok(estresPoda(p)>90)
 assert.equal(lectura(p).estres,estresPoda(p))
 const q=structuredClone(p)
 p.agua=0;adelantar(s,dia)
 assert.equal(p.formacion.reloj,0)
 p.agua=72;p.factorLuz=0;adelantar(s,dia/2)
 assert.equal(p.formacion.reloj,0)
 p.factorLuz=1
 const a=avanzarPoda(p,dia)
 let b=0
 for(let i=0;i<48;i++)b+=avanzarPoda(q,60)
 assert.ok(Math.abs(a-b)<1e-6)
 assert.ok(Math.abs(p.formacion.reloj-q.formacion.reloj)<1e-10)
 assert.ok(a<avanzarPoda(normal,dia))
 assert.ok(progreso(p.formacion,p.formacion.cortes.a)<progreso(normal.formacion,normal.formacion.cortes.a))
 for(let i=0;i<3;i++)avanzarPoda(p,dia)
 assert.equal(estresPoda(p),0)
 assert.equal(p.formacion.fin,p.formacion.reloj)
 assert.equal(avanzarPoda(p,1),1)
})
test('Los nuevos brotes se podan desde el siguiente día favorable y el raleo se refleja en el recuento',()=>{
 const s=vivero(),p=s.plantas.m
 assert.ok(cortar(s).mensaje)
 assert.deepEqual(medirCopa(p,true).brotes,{visibles:0,total:2})
 avanzarPoda(p,dia-1)
 assert.ok(cortar(s,'al',2).error)
 assert.deepEqual(medirCopa(p,true).brotes,{visibles:2,total:2})
 avanzarPoda(p,1)
 assert.ok(cortar(s,'al',0).mensaje)
 assert.deepEqual(medirCopa(p,true).brotes,{visibles:1,total:1})
 assert.ok(cortar(s,'al',0).error)
})
test('Espaciar los mismos cortes conserva más yemas que sobrepodar y las decisiones persisten',()=>{
 const rapida=vivero(),gradual=vivero()
 const p=rapida.plantas.m,q=gradual.plantas.m
 for(const id of ['a','r1','r2','r3','r4']){
  assert.ok(cortar(rapida,id).mensaje)
  assert.ok(cortar(gradual,id).mensaje)
  avanzarPoda(q,dia)
 }
 assert.ok(estresPoda(p)>65&&estresPoda(q)===0)
 avanzarPoda(p,dia*5)
 const unica=p.formacion.cortes.r4.unica
 const copia=JSON.parse(JSON.stringify(p))
 const limitada=medirCopa(copia,true),plena=medirCopa(q,true)
 assert.ok(unica==='l'||unica==='r')
 assert.deepEqual(plena.brotes,{visibles:10,total:10})
 assert.ok(limitada.brotes.visibles<plena.brotes.visibles)
 assert.deepEqual(new Set(limitada.nudos.filter(z=>z.id.startsWith('r4')).map(z=>z.id)),new Set(['r4'+unica]))
 assert.ok(limitada.ids.length<plena.ids.length)
})
test('Raleo selectivo y barreras contra órdenes repetidas, intentos de venta o nudos inexistentes',()=>{
 const s=vivero(),p=s.plantas.m
 const copia=structuredClone(s)
 for(const rama of ['r88','constructor','ar','__proto__'])assert.ok(cortar(s,rama).error)
 for(const n of [-1,0,.5,3,NaN])assert.ok(cortar(s,'a',n).error)
 assert.ok(podarRama(s,{id:42,lugar:'m',rama:'a',nudo:1},[{lugar:'m'}]).error)
 assert.deepEqual(s,copia)
 assert.ok(cortar(s,'r1',0).mensaje)
 avanzarPoda(p,2*dia)
 const ids=medirCopa(p).ids
 assert.ok(!ids.some(id=>id.startsWith('b1.')||id.startsWith('y.r1')))
 assert.ok(ids.includes('b2.0.0'))
 assert.equal(s.restosOrganicos,1)
 for(const clave of ['O070','O029','X001','O044'])assert.ok(cortar(vivero(clave)).error)
 assert.ok(cortar(vivero('F038',2.8)).error)
})
test('Todas las copas de formación mantienen nudos, hojas, índices y escala finitos en ambos detalles',()=>{
 const especies=catalogo.filter(perfil)
 assert.equal(especies.length,56)
 for(const e of especies){
  const s=vivero(e.clave),p=s.plantas.m
  const b=medirCopa(p,true)
  assert.equal(b.nudos.length,opciones(p,e).length,e.clave)
  assert.ok(cortar(s).mensaje)
  avanzarPoda(p,2*dia)
  assert.ok(cortar(s,'ar').mensaje)
  avanzarPoda(p,2*dia)
  const cerca=medirCopa(p,true),mundo=medirCopa(p)
  assert.deepEqual(new Set(cerca.ids),new Set(mundo.ids),e.clave)
  assert.equal(new Set(cerca.ids).size,cerca.ids.length,e.clave)
  assert.ok(mundo.ids.some(k=>k.startsWith('y.arl.')),e.clave)
  assert.ok(cerca.nudos.every(z=>z.punto.toArray().every(Number.isFinite)),e.clave)
  assert.ok(cerca.medidas.every(n=>Number.isFinite(n)&&n>0),e.clave)
  assert.ok(cerca.llamadas<=b.llamadas,e.clave)
 }
})
test('Una maceta adulta sólo se reconstruye en la cola al cruzar el intervalo visual del rebrote',()=>{
 const s=vivero(),p=s.plantas.m
 const hu=huerto({espacios:new Map([['m',{o:{node:new Group()},x:0,y:.2,z:0,r:.11}]])})
 cortar(s)
 hu.sincronizar(s)
 const antes=hu.vistos.get('m').g
 avanzarPoda(p,dia*.451);hu.sincronizar(s,true)
 assert.ok(hu.vistos.get('m').g===antes)
 hu.paso(.01)
 const despues=hu.vistos.get('m').g
 assert.notEqual(despues,antes)
 hu.paso(10)
 avanzarPoda(p,1);hu.sincronizar(s,true);hu.paso(.01)
 assert.ok(hu.vistos.get('m').g===despues)
})
