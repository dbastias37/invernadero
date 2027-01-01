import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {catalogo} from '../../src/vivero/catalogo.js'
import {tejido} from '../../src/vivero/tejido.js'
import {organosPorBanda} from '../../src/estudio/malla.js'
import {prepararBrisa,brisaVivero} from '../../src/vivero/brisa.js'
import {puntoRoseta} from '../../src/vivero/roseta.js'
import {detalleCultivo} from '../../src/vivero/detalle.js'
import {transicion} from '../../src/vivero/transicion.js'

const lechuga=catalogo.find(e=>e.clave==='F001')
function sembrar(pose,semillaVisual=742,lod=1,mas={}){
 return tejido(lechuga,{pose,lod,semillaVisual,recorrido:lod===1,detalle:!lod,...mas},true)
}

// Prueba independiente del solucionador. Exigir un intervalo positivo
// entre las caras de dos órganos, incluso si sólo coinciden las aristas.
const eje=new Vector3(),a=new Vector3(),b=new Vector3(),normal=new Vector3()
function separados(p,q,margen){
 function separa(n){
  const d=n.length()*margen
  if(!d)return false
  const i=n.dot(p[0]),j=n.dot(p[1]),k=n.dot(p[2])
  const x=n.dot(q[0]),y=n.dot(q[1]),z=n.dot(q[2])
  return Math.max(i,j,k)+d<Math.min(x,y,z)||Math.max(x,y,z)+d<Math.min(i,j,k)
 }
 for(const t of [p,q]){
  normal.crossVectors(a.subVectors(t[1],t[0]),b.subVectors(t[2],t[0]))
  if(separa(normal))return true
  for(let i=0;i<3;i++)if(separa(eje.crossVectors(normal,a.subVectors(t[(i+1)%3],t[i]))))return true
 }
 for(let i=0;i<3;i++){
  a.subVectors(p[(i+1)%3],p[i])
  for(let j=0;j<3;j++)if(separa(eje.crossVectors(a,b.subVectors(q[(j+1)%3],q[j]))))return true
 }
 return false
}
function verificar(plantas,caso,margen=.00004){
 const caras=[]
 for(const [j,{raiz,brisa}] of plantas.entries()){
  raiz.updateMatrixWorld()
  for(const m of raiz.children){
   const g=m.geometry,nombres=organosPorBanda.get(g)
   if(!nombres)continue
   const bandas=g.userData.bandas,ids=[],puntos=[]
   for(const [k,nombre] of nombres.entries()){
    if(!/^(h\d+|cotiledon\d+)$/.test(nombre))continue
    const ini=bandas[k*2],fin=ini+bandas[k*2+1]
    for(let i=ini;i<fin;i++){
     ids[i]=j+'/'+nombre
     const p=m.getVertexPosition(i,new Vector3())
     if(brisa)puntoRoseta(brisa,p)
     puntos[i]=p.applyMatrix4(m.matrixWorld)
    }
   }
   const ix=g.index.array,fin=Math.min(ix.length,g.drawRange.start+g.drawRange.count)
   for(let i=g.drawRange.start;i<fin;i+=3){
    const id=ids[ix[i]]
    if(!id)continue
    const puntosCara=[puntos[ix[i]],puntos[ix[i+1]],puntos[ix[i+2]]]
    // Los polos forman triángulos de área nula que no se dibujan.
    const [u,v,w]=puntosCara
    if(u.equals(v)||v.equals(w)||w.equals(u))continue
    const caja=new Box3().setFromPoints(puntosCara).expandByScalar(margen*.5)
    caras.push({id,p:puntosCara,caja})
   }
  }
 }
 assert.ok(caras.length,caso)
 caras.sort((x,y)=>x.caja.min.x-y.caja.min.x)
 for(let i=0;i<caras.length;i++){
  const x=caras[i]
  for(let j=i+1;j<caras.length;j++){
   const y=caras[j]
   if(y.caja.min.x>x.caja.max.x)break
   if(x.id===y.id||!x.caja.intersectsBox(y.caja))continue
   if(!separados(x.p,y.p,margen))assert.fail(caso+' · sin margen entre '+x.id+' y '+y.id)
  }
 }
}

test('Lechuga · espacio libre desde los cotiledones hasta el rebrote, en ambos niveles de detalle',()=>{
 for(const semilla of [1,742,9821])for(const edad of [1.6,1.91,2.19,2.6,3.1,3.7,4.4,5.3,6.6,7,7.25,7.65,8]){
  const raiz=sembrar(edad,semilla)
  verificar([{raiz}],semilla+' a edad '+edad)
  const cam=new Group()
  cam.position.z=6
  detalleCultivo(raiz)(cam)
  verificar([{raiz}],'lejana '+semilla+' a edad '+edad)
 }
})
test('Lechuga · las hojas nuevas se despliegan sin tocar las adultas',()=>{
 for(const edad of [2.1,3.15,4.71,6.3,7]){
  const raiz=sembrar(edad+.35),animar=transicion(sembrar(edad),raiz,1)
  for(let i=0;i<5;i++){
   animar(.2)
   verificar([{raiz}],'crecimiento '+edad+' paso '+i)
  }
 }
})
test('Lechuga · dos macetas giradas, con brisa y a distintas escalas',()=>{
 const motor=brisaVivero(),cam=new Group(),ctrl={player:{x:1,z:4.8,yaw:0,gait:0},actuators:{calle:{t:1},servicio:{t:0}}}
 cam.position.set(1,.4,4.8)
 const plantas=[741,743].map(semilla=>{
  const raiz=sembrar(7,semilla)
  raiz.position.set(1,0,4.8)
  return {raiz,brisa:prepararBrisa(raiz,semilla)}
 })
 plantas[1].raiz.rotation.y=.8
 plantas[1].raiz.scale.setScalar(.78)
 for(const distancia of [.42,.28,.19,.13,.09,.19,.37]){
  plantas[1].raiz.position.x=1+distancia
  for(let i=0;i<4;i++){
   motor.paso(.05,ctrl)
   for(const p of plantas)motor.aplicar(p.brisa,p.raiz)
   motor.resolver(cam)
  }
  verificar(plantas,'brisa a '+distancia)
 }
})
test('Lechuga · la lupa conserva el hueco con relieve, hipoxia y hojas marchitas',()=>{
 const sintomas=[{tipo:'hipoxia',severidad01:1},{tipo:'pulgon',severidad01:1,organo:'h0'}]
 const ejemplar={clave:'F001',agua:5,salud:20,hojasCortadas:['h3'],hojasAfectadas:{h4:3,h7:2}}
 verificar([{raiz:sembrar(7,741,0,{sintomas,ejemplar})}],'lupa con estrés')
})
