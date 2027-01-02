import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {cliente} from '../../src/qx/persona.js'
import {perfil} from '../../src/personas/apariencia.js'
import {crearPano,crearPrenda,desdeManiqui,lectorVivero,referencias,patrones,tejidos} from '../../src/personas/textil/index.js'

function muestra(gramaje=180){
 const base=[],libertad=[]
 for(let j=0;j<6;j++)for(let i=0;i<8;i++){
  base.push(i*.04,.7,j*.04);libertad.push(j===0?0:.25)
 }
 const p=crearPano({base,libertad,columnas:8,filas:6,cerrado:false,tejido:{...tejidos.punto,gramaje}})
 return {base,p}
}
const cerca=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,a+' ≠ '+b)

test('Las 20 fichas tienen molde, tejido y observación',()=>{
 assert.deepEqual(referencias.map(r=>r.id),Array.from({length:20},(_,i)=>i+1))
 for(const r of referencias)assert.ok(patrones[r.molde]&&tejidos[r.tejido]&&r.nota)
 assert.equal(new Set(referencias.map(r=>r.molde)).size,Object.keys(patrones).length)
})
test('Masa por área, caída por gravedad, peso y paso fijo a 30, 60 y 120 Hz',()=>{
 function caida(g,gramaje,fps){
  const {p,base}=muestra(gramaje)
  cerca(p.masaKg,.28*.20*gramaje/1000)
  for(let i=0;i<fps*2;i++)p.paso(1/fps,base,{gravedad:g})
  for(let i=0;i<24;i++)cerca(p.posiciones[i],base[i])
  return .7-p.posiciones.at(-2)
 }
 cerca(caida(0,180,60),0)
 const ligera=caida(9.81,180,60),pesada=caida(9.81,540,60)
 assert.ok(ligera>.05&&pesada>ligera+.005)
 for(const fps of [30,120])cerca(caida(9.81,540,fps),pesada)
})
test('Más resistencia a la flexión conserva más altura con igual masa y gravedad',()=>{
 const alturas=[]
 for(const k of [.25,4]){
  const {p,base}=muestra()
  p.calibrar({...tejidos.punto,gramaje:180,flexion:tejidos.punto.flexion/k})
  for(let i=0;i<120;i++)p.paso(1/60,base)
  alturas.push(p.posiciones.at(-2))
 }
 assert.ok(alturas[1]>alturas[0]+.008)
})
test('Una frenada conserva inercia, el paño se asienta y el reinicio borra velocidad',()=>{
 const {p,base}=muestra()
 const meta=base.map((v,i)=>i%3?v:v+.1)
 const paso=()=>p.paso(1/60,meta,{gravedad:0})
 paso()
 const dx=()=>p.posiciones.at(-3)-base.at(-3),primero=dx()
 cerca(p.posiciones[0],.1)
 assert.ok(primero<.05)
 paso();assert.ok(dx()>primero)
 for(let i=0;i<240;i++)paso()
 cerca(dx(),.1,.001)
 p.paso(.5,base)
 assert.deepEqual([...p.posiciones],base)
 assert.throws(()=>p.paso(-1,base))
 assert.throws(()=>p.calibrar({...tejidos.punto,gramaje:0}))
})
test('Contacto con cápsula y suelo, incluso con un nodo centrado en el eje',()=>{
 const {p,base}=muestra()
 const a=new Vector3(0,.7,.16),b=new Vector3(.28,.7,.16)
 p.paso(1/60,base,{gravedad:0,suelo:.69,cuerpos:[{a,b,radio:.035}]})
 for(let i=24;i<p.posiciones.length;i+=3){
  const v=new Vector3().fromArray(p.posiciones,i)
  assert.ok(v.y>=.69)
  assert.ok(v.distanceTo(new Vector3(Math.min(.28,Math.max(0,v.x)),.7,.16))>=.035)
 }
})
function maniqui(){
 const B={},f={chest:1,shoulder:1,waist:1,hips:1,depth:1,belly:1,seat:1,biceps:1,foreW:1,elbow:1,wrist:1,thigh:1,calf:1}
 for(const [s,d] of [['L',1],['R',-1]]){
  for(const [id,x,y] of [['hip',9,89],['knee',8,48],['ankle',9,7],['shoulder',17,139],['elbow',46,139],['wrist',70,139]]){
   B[id+s]={world:[x*d,y,0]}
  }
 }
 return desdeManiqui(B,{b:1,h:22.93,H:172,f,chin:149,sh:139},1)
}
function finita(p){
 for(const o of p.grupo.children){
  for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite),o.name)
 }
}
test('Maniquí en T, centímetros a metros, giros y cambio de tela sin alterar el patrón UV',()=>{
 const pose=maniqui(),root=new Group()
 cerca(pose.lados[0].muneca.x,-.7);cerca(pose.lados[1].tobillo.y,.06)
 for(const id of Object.keys(patrones)){
  const prenda=crearPrenda(root,id,pose)
  const uv=prenda.grupo.children[0].geometry.attributes.uv.array.slice()
  const masa=prenda.masaKg
  assert.ok(prenda.nodos<=1100&&masa>.05&&masa<2)
  prenda.ajustar({gramaje:2*tejidos[prenda.tejido].gramaje})
  cerca(prenda.masaKg,2*masa)
  for(let i=0;i<30;i++){
   root.rotation.y=i*.055
   prenda.paso(1/60,pose)
  }
  finita(prenda)
  assert.deepEqual(prenda.grupo.children[0].geometry.attributes.uv.array,uv)
  prenda.retirar();prenda.retirar()
  assert.equal(root.children.length,0)
 }
 assert.throws(()=>crearPrenda(root,'otra',pose))
 assert.throws(()=>crearPrenda(root,'polar',pose,{tejido:'otro'}))
})

test('Ambos jardineros conservan sus mallas al caminar y saludar con las prendas de prueba',()=>{
 for(const base of [0,1]){
  const modelo=cliente(base,{oficio:'operador',variante:1,apariencia:perfil({base})})
  const leer=lectorVivero(modelo)
  modelo.pose({walk:0})
  const previos=[...modelo.root.children]
  const prendas=['cardigan','falda','barril'].map(id=>crearPrenda(modelo.root,id,leer()))
  for(let i=0;i<54;i++){
   const t=i/54
   modelo.pose({time:t,cycle:t,walk:1,emote:i>36?{kind:'saludo',t,w:1}:null})
   const pose=leer(),original=modelo.root.getObjectByName('Manga1').geometry.attributes.position.array
   const copia=original.slice()
   for(const p of prendas)p.paso(1/54,pose)
   assert.deepEqual(original,copia)
   // El centro del frente del paño queda por delante de ambas rodillas.
   const falda=prendas[1].grupo.children[0].geometry.attributes.position
   for(const {rodilla} of pose.lados){
    let z=-Infinity
    for(let k=0;k<falda.count;k++)if(Math.abs(falda.getY(k)-rodilla.y)<.043&&Math.abs(falda.getX(k)-rodilla.x)<.067)z=Math.max(z,falda.getZ(k))
    assert.ok(z>rodilla.z+.047,'Falda en fase '+i+', base '+base)
   }
  }
  for(const p of prendas){finita(p);p.retirar()}
  assert.deepEqual(modelo.root.children,previos)
 }
})
