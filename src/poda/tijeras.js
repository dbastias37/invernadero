import * as T from 'three'
import {mano20} from '../qx/manos.js'
import {anillas} from '../agarres.js'
import {grupo,caja,cil,arco,aro,soldar} from '../estudio/taller.js'

// Sección de acero desde la punta hasta la espiga. El filo biselado
// descansa en el plano de cruce y el lomo en la cara exterior.
function cuchilla(g,lado){
 const acero=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.39,roughness:.29})
 const p=[],col=[],idx=[],tono=new T.Color()
 const filas=36
 for(let i=0;i<=filas;i++){
  const u=i/filas,panza=Math.sin(Math.PI*u)
  const x=-.102+.108*u
  const filo=(1-u)**2*.009+.001+panza*.0016
  const ancho=.00048+.012*u+(lado===1?.007:.0035)*panza
  const alto=.00055+.003*u+.0011*panza
  const puntos=[[0,0,0xeaf5f2],[.19,.69,0xeffafa],[.22,.72,0x9aacab],
   [.83,1,0xb7c9ca],[.98,.86,0xe2eeea],[1,.11,0x819595],[0,0,0x94a5a5]]
  for(let j=0;j<puntos.length;j++){
   const [f,z,c]=puntos[j],k=p.length/3
   p.push(x,filo-lado*ancho*f,lado*(.00015+alto*z))
   tono.setHex(c).multiplyScalar(.83+.17*Math.cos(6*u+j*.35))
   col.push(tono.r,tono.g,tono.b)
   if(i&&j)idx.push(k-8,k-1,k,k-8,k,k-7)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 const m=new T.Mesh(geo,acero)
 m.name=lado>0?'Filo de corte':'Contrahoja curva'
 g.add(m)
}

function mango(g,d){
 const corto=d>0,x=corto?.094:.09,y=d*.024,z=d*.003
 const radio=corto?.02436:.05502,verde=0x1b514b,esmalte=0xd3613b
 const cuello=corto?.072:.037
 arco(g,0x344b49,[[-.003,0,z],[.014,0,z],[.026,.007*d,z],[cuello,.024*d,z]],.007,22)
 arco(g,esmalte,[[.019,.003*d,z],[.029,.009*d,z],[cuello,.024*d,z]],.0078,18)
 // Dos óvalos de sección constante. Escalar un toro deformaría el espesor
 // de la goma, sobre todo junto al meñique.
 function ovalo(rx,ry,dz,r,color){
  const curva=new T.CatmullRomCurve3(Array.from({length:52},(_,i)=>{
   const t=i*Math.PI/26
   return new T.Vector3(x+rx*Math.cos(t),y+ry*Math.sin(t),z+dz)
  }),true)
  g.add(new T.Mesh(new T.TubeGeometry(curva,60,r,10,true),new T.MeshStandardMaterial({color})))
 }
 ovalo(radio+.001,.022,0,.0059,verde)
 ovalo(radio+.004,.025,d*.0021,.0031,esmalte)
 ovalo(radio-.0006,.0205,d*.005,.00081,0xf0b86a)
 for(let i=0;i<5;i++){
  const a=(corto?1:-1)*Math.PI*.5+(i-2)*(corto?.23:.124)
  caja(g,0x963e2a,x+(radio+.0066)*Math.cos(a),y+.0276*Math.sin(a),z,.0017,.003,.005,.0006).rotation.z=a-Math.PI/2
 }
 soldar(g)
}

export function tijeras(){
 const g=new T.Group(),mano=mano20({largo:.34}),mitades=[]
 g.name='Tijeras de poda'
 g.add(mano.root)
 for(const d of [-1,1]){
  const a=grupo(g)
  cuchilla(a,d);mango(a,d)
  mitades.push(a)
 }
 const eje=grupo(g)
 for(const d of [-1,1]){
  cil(eje,0x253f40,0,0,d*.0045,.013,.005).rotation.x=Math.PI/2
  cil(eje,0xc58c46,0,0,d*.008,.0104,.0036).rotation.x=Math.PI/2
  aro(eje,0xf3d28a,0,0,d*.0098,.0088,.0008).rotation.x=0
  cil(eje,0x475956,0,0,d*.0104,.0054,.002,.0054,6).rotation.x=Math.PI/2
  caja(eje,0x162a29,0,0,d*.0116,.007,.0015,.0006).rotation.z=.66
 }
 soldar(eje)
 g.apretar=(u=0)=>{
  const theta=.21*(1-u)-.012*u
  mitades[0].rotation.z=-theta
  mitades[1].rotation.z=theta
  mano.update(anillas(theta))
 }
 g.apretar()
 g.position.set(.128,-.119,-.47)
 g.rotation.set(-.23,-.62,-.31)
 return g
}
