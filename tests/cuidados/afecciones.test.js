import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3,Matrix4} from 'three'
import {malezas,malezaDe} from '../../src/cuidados/malezas.js'
import {avanzarCuidados,cuidar,broteActivo} from '../../src/cuidados/motor.js'
import {iniciarLlamado} from '../../src/agenda/vecinos.js'
import {nueva} from '../../src/vivero/motor.js'
import {huerto} from '../../src/vivero/escena.js'
import {limpiar} from '../../src/estudio/malla.js'
import {lectura} from '../../src/inspeccion/estado.js'
import {modelo} from '../../src/inspeccion/modelo.js'
import {tierraDePoda} from '../../src/poda/visor.js'
import {terreno,teñir} from '../../src/huerto/terreno.js'

const base={lugar:'greda',id:1,clave:'F001',semillaVisual:16,manual:true,edad:5,agua:61,variante:0,salud:100}
function maceta(){
 const espacio={o:{node:new Group()},x:0,y:0,z:0,r:.089}
 return huerto({espacios:new Map([['greda',espacio]])})
}
test('Las ocho malezas se conservan tras cargar y usan el mismo modelo en maceta, lupa y poda',()=>{
 const h=maceta(),vistas=new Set()
 for(let i=0;i<64&&vistas.size<malezas.length;i++){
  const p={...base,id:i,semillaVisual:3+i*13,cuidados:{maleza:true}}
  const ficha=malezaDe(p)
  if(vistas.has(ficha.id))continue
  vistas.add(ficha.id)
  assert.equal(malezaDe(JSON.parse(JSON.stringify(p))),ficha)
  h.sincronizar({plantas:{greda:p}})
  const desdeLejos=h.vistos.get('greda').hierba
  const m=modelo(lectura(p),.089),mesa=new Group()
  const suelo=tierraDePoda(mesa,p,m.r)
  assert.deepEqual(m.suelo.geometry.attributes.position.array,suelo.geometry.attributes.position.array)
  assert.equal(m.suelo.material.fragmentShader,suelo.material.fragmentShader)
  assert.ok(lectura(p).textos.suelo[1].includes(ficha.nombre))
  for(const g of [m.grupo,mesa]){
   const o=g.getObjectByName('Maleza · '+ficha.nombre)
   assert.equal(o.userData.maleza,ficha.id)
   assert.deepEqual(o.geometry.attributes.position.array,desdeLejos.geometry.attributes.position.array)
   assert.deepEqual(o.geometry.attributes.color.array,desdeLejos.geometry.attributes.color.array)
  }
  m.destruir();limpiar(mesa)
 }
 h.sincronizar({plantas:{}})
 assert.equal(vistas.size,8)
})
test('El tirón recupera el crecimiento y respeta las demás propiedades del sustrato',()=>{
 const s=nueva(),p=s.plantas.greda={...base}
 avanzarCuidados(s,{},1,12)
 const c=p.cuidados,antes=p.factorCuidados
 assert.ok(c.maleza)
 c.sales=1
 const valores=[c.aire,c.ph,c.sales,c.N,p.agua]
 const tirar=id=>cuidar(s,{lugar:p.lugar,id,accion:'desmalezar'})
 assert.ok(tirar(2).error)
 assert.ok(tirar(1).mensaje)
 assert.ok(tirar(1).error)
 assert.ok(p.factorCuidados>antes)
 assert.deepEqual([c.aire,c.ph,c.sales,c.N,p.agua],valores)
 const copia=structuredClone(s)
 avanzarCuidados(copia,{},600,12)
 assert.equal(copia.plantas.greda.cuidados.maleza,false)
})
test('El rescate vecinal permite tirar de la maleza entre los dos controles de sonda',()=>{
 const s=nueva()
 s.vecinal={dias:[1],indice:1,completados:1}
 iniciarLlamado(s,2)
 assert.ok(cuidar(s,{lugar:'vecinal',accion:'recibir',id:s.vecinal.visita.id}).mensaje)
 const p=s.vecinal.paciente
 const actuar=accion=>cuidar(s,{lugar:p.lugar,id:p.id,accion})
 assert.equal(p.caso,'maleza')
 assert.ok(actuar('desmalezar').error)
 assert.ok(actuar('sonda').mensaje)
 assert.ok(actuar('desmalezar').mensaje)
 assert.equal(p.cuidados.maleza,false)
 assert.ok(actuar('sonda').mensaje)
 assert.equal(p.alta,true)
})
function comprobarCara(plaga){
 const m=new Matrix4(),p=new Vector3()
 for(const q of plaga.parches){
  assert.ok(q.radio>0)
  if(!q.opuestos)continue
  const dentro=new Vector3()
  for(const i of q.opuestos) dentro.add(p.fromBufferAttribute(q.obj.geometry.attributes.position,i).applyMatrix4(q.matriz))
  assert.ok(dentro.divideScalar(3).sub(q.centro).dot(q.normal)<1e-7)
 }
 for(const o of plaga.base.children.filter(o=>o.isInstancedMesh)){
  const a=o.geometry.attributes.position
  for(let i=0;i<o.count;i++){
   const q=plaga.parches[Math.floor(i*plaga.parches.length/o.count)]
   o.getMatrixAt(i,m)
   for(let j=0;j<a.count;j++){
    p.fromBufferAttribute(a,j).applyMatrix4(m).sub(q.centro)
    const d=p.dot(q.normal)
    assert.ok(d>=-1e-7,'Pieza dentro de la hoja')
    assert.ok(p.addScaledVector(q.normal,-d).length()<=q.radio+1e-7,'Fuera del triángulo de apoyo')
   }
  }
 }
}
test('Patas, cuerpo y antenas quedan por fuera al caminar en lechuga, tagete y suculenta',()=>{
 for(const clave of ['F001','O001','X001'])for(const foco of ['pulgon','acaros']){
  const p={...base,clave,cuidados:{foco,extension:100}}
  const m=modelo(lectura(p),.089)
  assert.ok(m.plaga.parches.length>2)
  for(const t of [0,1.28,7.29]){
   m.plaga.animar(t)
   comprobarCara(m.plaga)
  }
  m.destruir()
 }
})
test('En el recorrido los insectos siguen la interpolación y desaparecen tras tratar',()=>{
 const h=maceta(),p={...base,edad:4.15,sintomaLuz:-.8,plaga:true,cuidados:{foco:'acaros',extension:65}}
 const sincronizar=()=>h.sincronizar({plantas:{greda:p}})
 sincronizar()
 h.paso(1)
 p.edad+=.09
 sincronizar()
 const v=h.vistos.get('greda')
 assert.ok(v.animaciones.length)
 for(const dt of [.01,.4,1]){
  h.paso(dt)
  comprobarCara(v.colonia)
 }
 p.tratada=true
 sincronizar()
 assert.ok(!h.vistos.get('greda').colonia)
 h.sincronizar({plantas:{}})
})
test('Los tres focos avanzan a otras hojas y a la vecina, respetan las repisas y el aislamiento',()=>{
 for(const foco of ['acaros','pulgon','oidio']){
  const s=nueva()
  const p=s.plantas.greda={...base,pos:{x:1,y:.8,z:2}}
  const q=s.plantas.vecina={...base,id:2,lugar:'vecina',pos:{x:1.2,y:.8,z:2}}
  const r=s.plantas.arriba={...base,id:3,lugar:'arriba',pos:{x:1,y:1.25,z:2}}
  avanzarCuidados(s,{},.01,12)
  Object.assign(p.cuidados,{foco,extension:18,severidad:60,barrera:true})
  const m=modelo(lectura(p),.089),inicio=m.plaga.parches.map(q=>q.organo)
  m.destruir()
  avanzarCuidados(s,{},300,12)
  assert.equal(q.cuidados.exposicion[foco],0)
  p.cuidados.barrera=false
  for(let j=0;j<5;j++)avanzarCuidados(s,{},300,12)
  assert.equal(q.cuidados.foco,foco)
  assert.equal(r.cuidados.exposicion[foco],0)
  assert.ok(broteActivo(p).intensidad>40)
  const n=modelo(lectura(p),.089),final=n.plaga.parches.map(q=>q.organo)
  assert.ok(new Set(final).size>inicio.length)
  assert.deepEqual(final.slice(0,inicio.length),inicio)
  n.destruir()
 }
})
test('La humedad modula las grietas sin reconstruir la malla ni afectar los terrones',()=>{
 const g=new Group(),o=terreno(g,'greda',.09,42),a=o.geometry.attributes.arcilla
 teñir(o,5)
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#define STANDARD\n#include <color_fragment>'}
 o.material.onBeforeCompile(shader)
 assert.match(shader.fragmentShader,/\n#define STANDARD/)
 assert.equal(shader.uniforms.humedadSuelo.value,.05)
 assert.equal(a.getZ(0),1)
 assert.equal(a.getZ(a.count-1),0)
 teñir(o,74)
 assert.equal(shader.uniforms.humedadSuelo.value,.74)
 assert.equal(o.geometry.attributes.arcilla,a)
 limpiar(g)
})
