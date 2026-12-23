import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3,Vector3,Scene,PerspectiveCamera} from 'three'
import {colgantes} from '../../src/aereas/catalogo.js'
import {estructura,cortar,avanzarGuias,perfiles} from '../../src/aereas/ramas.js'
import {follaje,transicionGuia} from '../../src/aereas/follaje.js'
import {limpiar} from '../../src/estudio/malla.js'
import {detalleCultivo} from '../../src/vivero/detalle.js'
import {huerto} from '../../src/vivero/escena.js'
import {detalleFotografico} from '../../src/vivero/fotografia.js'
import {adelantar} from '../../src/vivero/motor.js'
import {porClave} from '../../src/vivero/catalogo.js'

const lugar='aerea-1-0'
const planta=(clave,impulso=12)=>({id:1,lugar,clave,edad:7,impulso,agua:52,semillaVisual:493})

test('Ritmo de colgantes · esqueje, enraizamiento, agua, luz y pausas',()=>{
 const crear=lugar=>({segundos:0,plantas:{p:{id:1,clave:'O082',lugar,edad:0,agua:70,manual:true}}})
 const colgada=crear(lugar),mesa=crear('vivero-1'),partida=crear(lugar)
 const p=colgada.plantas.p,dt=porClave.get(p.clave).segundos/5
 const esqueje=estructura(p)[0]
 assert.ok(esqueje.puntos[0].y<0&&esqueje.puntos[1].y>0)
 adelantar(mesa,2*dt);adelantar(colgada,2*dt)
 for(let i=0;i<4;i++)adelantar(partida,dt/2)
 assert.equal(mesa.plantas.p.edad,2)
 assert.equal(p.edad,1.3)
 assert.ok(Math.abs(p.impulso-.3)<1e-8)
 assert.ok(Math.abs(partida.plantas.p.impulso-p.impulso)<1e-8)
 assert.deepEqual(estructura(p)[0].puntos[1],esqueje.puntos[1])
 p.factorLuz=.5;adelantar(colgada,dt)
 assert.ok(Math.abs(p.impulso-.625)<1e-8)
 const antes=estructura(p)
 for(const freno of [{agua:0},{agua:60,cuarentena:true},{cuarentena:false,muerta:true}]){
  Object.assign(p,freno);adelantar(colgada,dt)
  assert.deepEqual(estructura(p),antes)
 }
})

test('Nueve especies · más guías, ramas unidas y escala limitada tanto en techo como en pared',()=>{
 for(const clave of colgantes)for(const semillaVisual of [493,74129,905]){
  const p={...planta(clave),semillaVisual}
  for(const pared of [true,false]){
   const ramas=estructura(p,.111,1.65,pared)
   assert.ok(ramas.length>2*perfiles[clave].total,clave)
   assert.equal(new Set(ramas.map(r=>r.id)).size,ramas.length)
   assert.ok(ramas.every(r=>r.completa))
   for(const r of ramas){
    if(r.padre!=null)assert.equal(r.puntos[0],ramas.find(q=>q.id===r.padre).puntos[r.nudo])
    for(const v of r.puntos){
     assert.ok(v.y>-.9&&Math.hypot(v.x,v.z)<.21,clave)
     if(pared)assert.ok(v.z>=-.044001)
    }
   }
  }
 }
})

test('Poda de dos laterales · el superior permanece, el inferior se retira y rebrota desde su origen',()=>{
 const p=planta('O082'),ramas=estructura(p)
 const [alta,baja]=ramas.filter(r=>r.padre===0).sort((a,b)=>a.nudo-b.nudo)
 assert.ok(cortar(p,ramas,baja.id,1))
 assert.ok(cortar(p,estructura(p),0,alta.nudo))
 const tras=estructura(JSON.parse(JSON.stringify(p)))
 assert.deepEqual(tras.find(r=>r.id===alta.id),alta)
 assert.ok(!tras.some(r=>r.id===baja.id))
 assert.ok(!p.podas[baja.id])
 avanzarGuias(p,560,140)
 const nuevo=estructura(p).find(r=>r.id===baja.id)
 assert.ok(nuevo.puntos.length>2)
 assert.deepEqual(nuevo.puntos[0],baja.puntos[0])
})

test('El crecimiento solo actualiza los tramos en movimiento y continúa desde el cuadro visible',()=>{
 const generar=t=>follaje(planta('O082',t),.111,1.65,false)
 const a=generar(2.1),b=generar(2.15),c=generar(2.2)
 const pos=g=>g.mesh.geometry.attributes.position
 const fin=pos(c).array.slice()
 const animar=transicionGuia(a.g,b.g,1)
 assert.equal(animar(.4),false)
 assert.ok(pos(b).updateRanges.reduce((s,r)=>s+r.count,0)<pos(b).array.length/2)
 const seguir=transicionGuia(b.g,c.g,1)
 for(const t of b.tramos){
  const q=c.tramos.find(o=>o.rama.id===t.rama.id&&o.n===t.n)
  assert.deepEqual(pos(b).array.subarray(3*t.ini,3*t.fin),pos(c).array.subarray(3*q.ini,3*q.fin))
 }
 assert.ok(seguir(1));assert.deepEqual(pos(c).array,fin)
 for(const f of [a,b,c])limpiar(f.g)
})

test('Presupuesto · una malla por planta y menos de 190 mil caras cerca y 85 mil lejos para nueve adultas',()=>{
 let cerca=0,lejos=0
 for(const clave of colgantes){
  const {g,mesh}=follaje(planta(clave),.111,1.65,false)
  const geo=mesh.geometry,vertices=geo.attributes.position
  const caja=new Box3().setFromObject(g),tam=caja.getSize(new Vector3())
  assert.ok(tam.y<1&&Math.max(tam.x,tam.z)<.55,clave)
  assert.equal(g.children.length,1)
  const max=geo.index.count,detalle=detalleCultivo(g)
  cerca+=max/3
  detalle({position:new Vector3(10,0,0)})
  assert.equal(geo.drawRange.start,max,clave)
  assert.ok(geo.drawRange.count<max,clave)
  assert.ok(geo.index.array.every(i=>i<vertices.count))
  lejos+=geo.drawRange.count/3
  detalle({position:new Vector3()})
  assert.equal(geo.attributes.position,vertices)
  assert.deepEqual(geo.drawRange,{start:0,count:max})
  limpiar(g)
 }
 assert.ok(cerca<190000&&lejos<85000)
})

test('Una planta completa conserva la malla hasta el siguiente cambio de poda',()=>{
 const p=planta('X020',8),s={plantas:{[lugar]:p}}
 const node=new Group(),h=huerto({espacios:new Map([[lugar,{o:{node,aerea:true},x:0,y:.14,z:0,r:.098,radio:.111,altura:1.65}]])})
 const ver=()=>{h.sincronizar(s);return h.vistos.get(lugar).ejemplares.get(p.id)}
 const adulta=ver()
 assert.ok(adulta.userData.completa)
 avanzarGuias(p,140,140)
 assert.equal(ver(),adulta)
 assert.ok(cortar(p,estructura(p),0,4))
 assert.notEqual(ver(),adulta)
 h.sincronizar({plantas:{}})
})

test('Modo foto · las nueve colgantes vuelven a su nivel de detalle y conservan los tramos',()=>{
 const escena=new Scene(),cam=new PerspectiveCamera(50,1.5,.01,20),node=new Group()
 escena.add(node);cam.position.set(0,0,4)
 const h=huerto({espacios:new Map([[lugar,{o:{node,aerea:true},x:0,y:.14,z:0,r:.098,radio:.111,altura:1.65}]])})
 const foto=detalleFotografico()
 for(const clave of colgantes){
  h.sincronizar({plantas:{[lugar]:planta(clave)}})
  h.detalle(cam)
  const mesh=node.getObjectByName('Guías colgantes'),geo=mesh.geometry
  const {start,count}=geo.drawRange,tramos=mesh.userData.tramos
  assert.ok(start>count&&count>0,clave)
  foto.dibujar(escena,cam,lista=>{
   assert.equal(lista.length,1,clave)
   const g=mesh.geometry
   assert.equal(g.drawRange.start,0)
   assert.ok(g.index.count>=start,clave)
   assert.ok(g.index.array.every(i=>i<g.attributes.position.count))
   assert.ok(g.attributes.position.array.every(Number.isFinite))
  })
  assert.equal(mesh.geometry,geo)
  assert.deepEqual(geo.drawRange,{start,count})
  assert.equal(mesh.userData.tramos,tramos)
 }
 foto.soltar()
 h.sincronizar({plantas:{}})
})
