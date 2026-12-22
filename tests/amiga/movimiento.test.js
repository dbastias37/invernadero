import {test} from 'node:test'
import assert from 'node:assert/strict'
import {animadora,acciones} from '../../src/amiga/animar.js'
import {vuelo,distancia} from '../../src/amiga/rutas.js'
import {crearAmiga} from '../../src/amiga/tienda.js'
import * as T from 'three'
test('Piel continua, cerrada y con pesos normalizados',()=>{
 const {m}=animadora(),g=m.geometry,E=new Map(),idx=g.index.array,w=g.attributes.skinWeight
 for(let i=0;i<idx.length;i+=3)for(let j=0;j<3;j++){
  let a=idx[i+j],b=idx[i+(j+1)%3],k=Math.min(a,b)*w.count+Math.max(a,b)
  E.set(k,(E.get(k)||0)+1)
 }
 assert.equal(w.count-E.size+idx.length/3,2)
 for(let n of E.values())assert.equal(n,2)
 for(let i=0;i<w.count;i++)assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<.00001)
})
test('50 gestos en sucesión a 60 Hz sin matrices inválidas ni salto entre clips',()=>{
 const a=animadora()
 assert.ok(Object.keys(acciones).length>30)
 let previo
 for(let k in acciones)for(let i=0;i<140;i++){
  const {cabeza}=a.paso(1/60,k)
  assert.ok(a.m.skeleton.bones.every(b=>b.matrix.elements.every(Number.isFinite)),k)
  if(previo)assert.ok(cabeza.distanceTo(previo)<4,k)
  previo=cabeza
 }
})
test('La trayectoria toca ambos apoyos y conserva la aceleración',()=>{
 for(const [y0,y1] of [[0,.79],[.79,.67],[1.04,0]]){
  const a={x:0,y:y0,z:2},b={x:1.3,y:y1,z:1},v=vuelo(a,b)
  assert.deepEqual(v.pos(0),a)
  assert.equal(distancia(v.pos(v.duracion),b),0)
  assert.ok(Math.abs(v.pos(v.duracion).y-b.y)<1e-6)
  for(let i=1;i<24;i++){
   const h=v.duracion/24,t=h*i
   assert.ok(Math.abs((v.pos(t-h).y-2*v.pos(t).y+v.pos(t+h).y)/h**2+9.81)<1e-6)
  }
 }
})
function crear(){
 const scene=new T.Scene(),objects=new Map(),ctrl={player:{x:5,z:5}},barrio={visitantes:[]}
 for(const [id,x,z,h] of [['a',2.7,2,.79],['b',4.5,2,.67]]){
  let node=new T.Group();node.position.set(x,0,z)
  objects.set(id,{node,id,w:.84,d:.86,h,type:'vitrina'})
 }
 const a=crearAmiga({scene,objects,ctrl,barrio,avisar:()=>{}})
 a.iniciar()
 const run=(t,terminar)=>{const ids=new Set();for(let i=0;i<60*t;i++){a.paso(1/60);ids.add(a.id);if(a.id===terminar)break}return ids}
 return {a,run,ctrl,barrio}
}
test('Sube, salta entre dos superficies y vuelve al piso',()=>{
 let {a,run}=crear()
 a.encadenar(a.excursion())
 let ids=run(26,'atenta')
 for(const k of ['subir','cruzar','bajar','recibir'])assert.ok(ids.has(k),[...ids].join())
 assert.ok(a.gato.position.y<.01)
})
test('Llamada, caricia, cliente, comida, sed y reposición',()=>{
 let {a,run,ctrl,barrio}=crear()
 a.llamar();run(14,'maullar');assert.ok(distancia(ctrl.player,a.gato.position)<1)
 a.llamar();assert.ok(run(1).has('caricia'))
 barrio.visitantes=[{x:a.gato.position.x+.14,z:a.gato.position.z}];run(.6)
 assert.equal(a.mirando,barrio.visitantes[0])
 barrio.visitantes=[];a.servir();assert.ok(run(26,'tragar').has('comer'))
 assert.equal(a.estado.comida,1);a.estado.sed=.9;a.servir()
 assert.ok(run(26,'tragar').has('beber'));assert.equal(a.estado.agua,2)
})
test('Con platos vacíos pide comida cerca del jugador y no la inventa',()=>{
 const {a,run,ctrl}=crear()
 ctrl.player.x=3.72;ctrl.player.z=4.15
 Object.assign(a.estado,{hambre:.82,comida:0,agua:0})
 a.encadenar([])
 assert.ok(run(17,'pedir').has('pedir'))
 assert.equal(a.estado.comida,0)
 a.servir()
 assert.equal(a.estado.comida,2)
})
test('Reserva la superficie y se aparta antes de mover el mueble',()=>{
 const {a,run}=crear()
 const plan=a.excursion()
 a.encadenar(plan);run(13,'vigilar')
 assert.ok(a.apoyo)
 assert.ok(a.reservado(a.gato.position,.15))
 assert.ok(a.despejar({id:a.apoyo.id}))
 assert.ok(run(8,'recibir').has('bajar'))
 run(.4)
 assert.equal(a.apoyo,null)
})
test('La mano de aseo acompaña al hocico sin atravesar el cráneo',()=>{
 const a=animadora(),v=new T.Vector3(),local=new T.Vector3()
 for(const id of ['pata','cara'])for(let i=0;i<180;i++){
  a.paso(1/60,id,{inmediato:true})
  const huesos=a.m.skeleton.bones
  v.set(-4.7,1.55,13.1).applyMatrix4(huesos[10].matrix)
  local.copy(v).applyMatrix4(huesos[4].matrix.clone().invert()).sub(new T.Vector3(0,28.5,19))
  assert.ok(local.z>7.6&&local.length()>9)
  if(id==='pata')assert.ok(Math.abs(local.x)<1)
 }
})

test('Secuencia lateral, trote diagonal y ausencia de patinaje longitudinal en línea recta',()=>{
 const a=animadora()
 for(const id of ['paso','prisa','trote','carrera']){
  a.reiniciar()
  const velocidad=acciones[id][1].vel,contactos=[]
  let ant,vuelo=0,bipedo=0
  for(let j=0;j<193;j++){
   const r=a.paso(1/120,id,{inmediato:true})
   if(r.apoyos.every(k=>!k))vuelo++
   if(r.apoyos[0]&&r.apoyos[3]||r.apoyos[1]&&r.apoyos[2])bipedo++
   if(ant)for(let i=0;i<4;i++){
    if(!ant.apoyos[i]&&r.apoyos[i])contactos.push(i)
    if(ant.apoyos[i]&&r.apoyos[i]){
     assert.ok(Math.abs(r.pies[i].z-ant.pies[i].z+100*velocidad/120)<1e-6,id)
     assert.ok(Math.abs(r.pies[i].y-1.55)<1e-6,id)
    }
   }
   ant=r
  }
  if(id==='paso'){
   const i=contactos.indexOf(2)
   assert.deepEqual(contactos.slice(i,i+4),[2,0,3,1])
   assert.equal(vuelo,0)
  }
  if(id==='trote')assert.ok(bipedo>155)
  if(id==='carrera')assert.ok(vuelo>7)
 }
})

test('Mentón, cráneo y nariz sobre el plano de apoyo durante los cambios de pose',()=>{
 const a=animadora(),g=a.m.geometry.attributes,v=new T.Vector3()
 // Comprobar los vértices de la superficie animada, además del pivote cervical.
 const indices=[]
 for(let j=0;j<g.position.count;j++){
  const h=g.skinIndex.getX(j)
  if(h>=4&&h<=6)indices.push(j)
 }
 let menor=Infinity
 for(const id of ['siesta','descansar','estirar','comer','beber','pata','cara','costado','pecho','pan','rastro','siesta','despertar','bostezo','acecho','carrera','recibir']){
  for(let k=0;k<90;k++){
   const r=a.paso(1/60,id)
   assert.ok(r.cabeza.distanceTo(r.pecho)>9,id)
   a.gato.updateMatrixWorld(true)
   // Muestra intercalada de toda la superficie. Al estabilizar la pose, barrido completo.
   for(let i=k===89?0:k%26;i<indices.length;i+=k===89?1:26){
    a.m.getVertexPosition(indices[i],v)
    menor=Math.min(menor,v.y)
    assert.ok(v.y>0,id+' altura '+v.y)
   }
  }
 }
 console.log('Menor altura craneal muestreada en cm',menor)
})

test('Extensión, contacto y retracción de la lengua en el bebedero',()=>{
 const a=animadora(),lengua=a.cara.children[6],v=new T.Vector3()
 let contactos=0,hundida=false
 for(let k=0;k<60;k++){
  a.paso(1/60,'beber',{inmediato:true})
  lengua.updateMatrix()
  const punta=lengua.getVertexPosition(18*16,v).applyMatrix4(lengua.matrix).applyMatrix4(a.huesos[4].matrix)
  assert.ok(punta.y>4.32)
  if(punta.y<=4.45){
   assert.ok(Math.hypot(punta.z-29,punta.x)<.5)
   if(!hundida)contactos++
  }
  hundida=punta.y<=4.45
 }
 assert.equal(contactos,4)
})
test('La punta de la cola se mueve en reposo, responde al ánimo y admite rebobinado',()=>{
 const a=animadora(),muestra=(n,emocion)=>{let r;for(let i=0;i<n;i++)r=a.paso(1/60,'quieta',{emocion});return r}
 const inicial=muestra(60,'alegre'),estado=a.guardar(),feliz=muestra(60,'alegre')
 assert.ok(inicial.cola.distanceTo(feliz.cola)>1)
 assert.equal(inicial.fase,feliz.fase)
 a.restaurar(estado)
 assert.deepEqual(muestra(60,'alegre'),feliz)
 a.restaurar(estado)
 assert.ok(muestra(60,'molesta').cola.y<feliz.cola.y-12)
})
test('El apoyo conserva su posición en el suelo al acelerar en curva abierta',()=>{
 const a=animadora(),suelo={x:0,z:0,rumbo:0}
 let prev,contactos=0
 for(let j=0;j<100;j++){
  const vel=.49+.11*j/100
  suelo.rumbo+=.15/60
  const s=Math.sin(suelo.rumbo),c=Math.cos(suelo.rumbo)
  suelo.x+=s*vel/60;suelo.z+=c*vel/60
  const r=a.paso(1/60,'paso',{vel,giro:.15,suelo,inmediato:true})
  const pies=r.pies.map(p=>new T.Vector3(suelo.x*100+c*p.x+s*p.z,p.y,suelo.z*100-s*p.x+c*p.z))
  if(prev)for(let i=0;i<4;i++)if(r.apoyos[i]&&prev.apoyos[i]){
   assert.ok(pies[i].distanceTo(prev.pies[i])<1e-5)
   contactos++
  }
  prev={pies,apoyos:r.apoyos}
 }
 assert.ok(contactos>170)
})

test('La línea superior del hocico sigue la piel sin flotar de perfil',()=>{
 const {m,cara}=animadora()
 for(const bone of m.skeleton.bones)bone.matrix.identity()
 m.updateMatrixWorld(true)
 const p=cara.children[2].geometry.attributes.position
 for(let i=0;i<p.count;i++){
  const o=new T.Vector3(p.getX(i),p.getY(i),34)
  const hit=new T.Raycaster(o,new T.Vector3(0,0,-1)).intersectObject(m)[0]
  assert.ok(hit&&Math.abs(hit.point.z-p.getZ(i))<.14,'labio '+i)
 }
})
test('Amiga reparte un tirón de 100 ms y recupera el tiempo sin congelarse',()=>{
 const {a,run}=crear()
 a.encadenar([{id:'paso',destino:{x:2,z:7.7}}])
 run(1)
 const p=a.gato.position.clone()
 a.paso(.1)
 const avance=p.distanceTo(a.gato.position)
 assert.ok(avance>0&&avance<.03, String(avance))
 for(let i=0;i<16;i++){
  p.copy(a.gato.position)
  a.paso(1/60)
  const d=p.distanceTo(a.gato.position)
  assert.ok(d>0&&d<.012,String(d))
  if(i===15)assert.ok(Math.abs(d-.55/60)<.0001)
 }
})
