import {puntoRoseta} from '../src/vivero/roseta.js'
import * as T from 'three'
import {catalogo} from '../src/vivero/catalogo.js'
import {tejido} from '../src/vivero/tejido.js'
import {prepararBrisa,brisaVivero} from '../src/vivero/brisa.js'
// Ensayo fuera del juego. Comparar triángulos de los limbos seleccionados
// antes y después de aplicar en CPU el mismo peso del programa de vértices.
// Se cuentan parejas de caras, no píxeles visibles ni penetración en mm.
const cam=new T.Group(),ray=new T.Ray(),inter=new T.Vector3(),tmp=new T.Vector3()
function corta(a,b){
 for(let k=0;k<3;k++){
  ray.origin.copy(a[k]);ray.direction.subVectors(a[(k+1)%3],a[k])
  const d=ray.direction.lengthSq()
  if(ray.intersectTriangle(...b,false,inter)&&inter.distanceToSquared(ray.origin)<d)return true
 }
 return false
}
function contar(lista){
 const t=[]
 for(const [j,b] of lista.entries())for(const m of new Set(b.piel.hojas.map(h=>h.grupo.m))){
  const g=m.geometry,{position:a,foliar:u,flexibilidad:f}=g.attributes
  const pts=Array.from({length:a.count},(_,i)=>{
   const p=new T.Vector3().fromBufferAttribute(a,i)
   const id=f.array[i*3+2]
   if(b.piel.roseta)puntoRoseta(b,p)
   else if(id)p.addScaledVector(tmp.fromArray(b.piel.roces,Math.abs(id)*3),Math.max(0,((id<0?(u.getZ(i)*255-128)/126:u.getY(i))-.012)/.988))
   return p.applyMatrix4(m.matrixWorld)
  })
  const ix=g.index.array
  for(let i=0;i<ix.length;i+=3){
   const id=Math.abs(f.array[ix[i]*3+2])
   if(!id||!u.getZ(ix[i]))continue
   const p=[pts[ix[i]],pts[ix[i+1]],pts[ix[i+2]]]
   const box=new T.Box3().setFromPoints(p)
   t.push({p,box,x:box.min.x,id:id+100*j,j})
  }
 }
 t.sort((a,b)=>a.x-b.x)
 let n=0,inter=0,pares=new Set()
 for(let i=0;i<t.length;i++){
  const a=t[i]
  for(let j=i+1;j<t.length;j++){
   const b=t[j]
   if(b.x>a.box.max.x)break
   if(a.id===b.id||!a.box.intersectsBox(b.box))continue
   if(corta(a.p,b.p)||corta(b.p,a.p)){
    n++
    pares.add(Math.min(a.id,b.id)*1000+Math.max(a.id,b.id))
    if(a.j!==b.j)inter++
   }
  }
 }
 return [n,inter,pares.size]
}
if(process.argv.includes('--cpu')){
 rendimiento(Array(12).fill(catalogo[0]),'12 lechugas')
 rendimiento(catalogo.slice(0,12),'12 especies')
 process.exit(0)
}
console.log('Especie · antes y después [cruces totales, entre plantas, pares de limbos afectados]')
const total=[0,0,0,0,0,0]
for(const j of [0,4,9,12,1,5,6,8,10,15,18,24]){
 const e=catalogo[j],lista=[]
 for(const i of [-1,1]){
  const g=tejido(e,{pose:7,lod:1,recorrido:true,semillaVisual:742+i,variante:0},true)
  const b=prepararBrisa(g,742+i,e.clave.startsWith('X'))
  lista.push(b)
  const caja=new T.Box3().setFromObject(g),ancho=caja.getSize(new T.Vector3()).x
  g.position.x=ancho*.30*i;g.updateMatrixWorld()
 }
 const motor=brisaVivero(),antes=contar(lista)
 motor.paso(1/60,{player:{x:0,z:0,gait:0,yaw:0},actuators:{calle:{t:0},servicio:{t:0}}},true)
 lista.forEach(b=>motor.aplicar(b,{}))
 motor.resolver(cam)
 const despues=contar(lista)
 console.log(e.clave,antes,despues)
 ;[...antes,...despues].forEach((x,i)=>total[i]+=x)
}
console.log('Total',total.slice(0,3),total.slice(3))

// Coste incremental del paso, sin incluir renderizado ni generación inicial.
// Usar tiempo de CPU del hilo principal para excluir la espera del planificador.
function rendimiento(especies,nombre){
 const motor=brisaVivero()
 const ctrl={player:{x:1,z:4.8,yaw:0,gait:0,phase:0},actuators:{calle:{t:1},servicio:{t:0}}}
 cam.position.set(1,.6,4.8)
 const plantas=especies.map((e,i)=>{
  const g=tejido(e,{pose:7,lod:1,recorrido:true,semillaVisual:742+i,variante:0},true)
  g.position.set(1+(i%4)*.24,.2,4.8+Math.floor(i/4)*.24)
  return prepararBrisa(g,742+i,e.clave.startsWith('X'))
 })
 function muestra(quieto,contacto){
  const vueltas=quieto||plantas.every(b=>b.piel.roseta)?4800:360
  const inicio=process.threadCpuUsage()
  for(let i=0;i<vueltas;i++){
   motor.paso(1/60,ctrl,quieto)
   for(const b of plantas)motor.aplicar(b,b.raiz)
   if(contacto)motor.resolver(cam)
  }
  const {user,system}=process.threadCpuUsage(inicio)
  return (user+system)/1000/vueltas
 }
 for(const quieto of [true,false]){
  muestra(quieto,true);muestra(quieto,false)
  const sin=[],con=[]
  for(let i=0;i<5;i++){
   sin.push(muestra(quieto,false))
   con.push(muestra(quieto,true))
  }
  const mediana=x=>x.sort((a,b)=>a-b)[2].toFixed(4)
  console.log(nombre,quieto?'reposo':'brisa','ms/frame sin resolver',mediana(sin),'con contacto',mediana(con))
 }
}
