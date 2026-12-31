import * as T from 'three'
import {superficie} from './superficie.js'

// Secciones interiores [radio, altura] en metros. Las mismas cotas modelan
// la cerámica y el cristal. Los recipientes se llenan por debajo del borde.
export const taza=[[.035,.008],[.039,.01],[.041,.015],[.047,.112]]
export const vidrio=[[.068,.009],[.078,.016],[.081,.03],[.081,.082],[.078,.101],[.071,.119],[.061,.134],[.054,.141]]
export const lleno=.87,marca=.84

// Integración de segmentos circulares. Al inclinar el recipiente se conserva
// el volumen, aunque la sección llegue al fondo antes de acabar el sorbo.
export function recipiente(perfil){
 const cortes=[]
 let total=0
 for(let i=1;i<perfil.length;i++){
  const [r,y]=perfil[i-1],[r2,y2]=perfil[i]
  const n=Math.ceil((y2-y)*500),dy=(y2-y)/n
  for(let j=0;j<n;j++){
   const radio=r+(r2-r)*(j+.5)/n,peso=radio*radio*dy
   cortes.push([radio,y+(j+.5)*dy,peso,dy])
   total+=peso
  }
 }
 const [boca,alto]=perfil.at(-1)
 function volumen(h,cos,sen){
  let suma=0
  for(const [r,y,peso,dy] of cortes){
   const d=h-cos*y,a=r*sen
   if(a<dy){
    // Interpolar también en vertical para que el goteo suba sin escalones.
    suma+=peso*Math.min(1,Math.max(0,.5+d/dy))
   }else if(d>=a)suma+=peso
   else if(d> -a){
    const x=d/a
    suma+=peso*(Math.acos(-x)+x*Math.sqrt(1-x*x))/Math.PI
   }
  }
  return suma/total
 }
 function altura(fraccion,cos,sen){
  let bajo=-2*alto,altoP=2*alto
  for(let i=0;i<17;i++){
   const h=(bajo+altoP)/2
   if(volumen(h,cos,sen)<fraccion)bajo=h
   else altoP=h
  }
  return (bajo+altoP)/2
 }
 function inclinacion(fraccion){
  let a=0,b=perfil===vidrio?2.55:Math.PI/2
  for(let i=0;i<15;i++){
   const m=(a+b)/2,cos=Math.cos(m),sen=Math.sin(m)
   if(volumen(alto*cos-boca*sen,cos,sen)>fraccion)a=m
   else b=m
  }
  return (a+b)/2
 }
 return {volumen,altura,inclinacion}
}
export const vaso=recipiente(taza),jarra=recipiente(vidrio)

// Intersecar un plano de gravedad con todas las aristas, incluidas las
// del fondo. La tapa y la pared se recortan en el
// mismo contorno. No hay un disco que atraviese la loza al levantarla.
export function liquido(g,perfil,espuma){
 const cristal=perfil===vidrio,medida=cristal?jarra:vaso,n=72
 const anillos=[[0,perfil[0][1]],...perfil].map(([r,y])=>
  Array.from({length:n},(_,i)=>new T.Vector3(r*Math.sin(i*2*Math.PI/n),y,r*Math.cos(i*2*Math.PI/n))))
 const max=anillos.length*n*2
 function malla(tamano,material){
  const geo=new T.BufferGeometry()
  const pos=new T.BufferAttribute(new Float32Array(tamano*3),3)
  geo.setAttribute('position',pos)
  const objeto=new T.Mesh(geo,material)
  objeto.frustumCulled=false
  g.add(objeto)
  return {objeto,geo,pos}
 }
 // Cada radio comparte vértices con su vecino, incluido el de cierre.
 // Las subdivisiones permiten ondular el interior sin mover el menisco.
 const centro=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3()
 const agua=superficie(espuma,u,v),pasos=cristal?8:18
 const tamano=1+max*pasos
 const piel=malla(tamano,agua.material)
 const uv=new T.BufferAttribute(new Float32Array(tamano*2),2)
 const normales=new T.BufferAttribute(new Float32Array(tamano*3),3)
 const indices=new T.BufferAttribute(new Uint16Array(max*(2*pasos-1)*3),1)
 piel.geo.setAttribute('uv',uv);piel.geo.setAttribute('normal',normales)
 piel.geo.setIndex(indices)
 let radios=0
 function unir(n){
  if(radios===n)return
  radios=n
  let k=0
  for(let i=0;i<n;i++){
   let a=1+i*pasos,b=1+(i+1)%n*pasos
   indices.setXYZ(k,0,a,b);k+=3
   for(let j=1;j<pasos;j++,a++,b++){
    indices.setXYZ(k,a,a+1,b+1);k+=3
    indices.setXYZ(k,a,b+1,b);k+=3
   }
  }
  piel.geo.setDrawRange(0,k)
  escribir(indices,k)
 }
 function escribir(atributo,cantidad){
  atributo.clearUpdateRanges()
  atributo.addUpdateRange(0,cantidad*atributo.itemSize)
  atributo.needsUpdate=true
 }
 const pared=cristal?malla(max*5,new T.MeshStandardMaterial({color:0x301108,roughness:.29,side:T.DoubleSide})):null
 const puntos=Array.from({length:max},()=>new T.Vector3())
 const auxiliar=[new T.Vector3(),new T.Vector3()],poligono=[],borde=[],previa=new T.Vector3()
 let anterior=-1
 function actualizar(fraccion,normal,t=0,fuerza=0,flujo=0,x=0,z=0){
  agua.mover(t,fuerza,flujo,x,z)
  if(anterior===fraccion&&previa.distanceToSquared(normal)<1e-10)return
  anterior=fraccion;previa.copy(normal)
  piel.objeto.visible=fraccion>0
  if(pared)pared.objeto.visible=fraccion>0
  if(fraccion<=0)return
  const h=medida.altura(fraccion,normal.y,Math.hypot(normal.x,normal.z))
  let usados=0,repetidos=0
  borde.length=0
  centro.setScalar(0)
  function arista(a,b,unica){
   const da=a.dot(normal)-h,db=b.dot(normal)-h
   if(pared&&da<=0)poligono.push(a)
   if((da<=0)===(db<=0))return
   const p=(unica?puntos[borde.length]:auxiliar[repetidos++]).lerpVectors(a,b,da/(da-db))
   if(unica){centro.add(p);borde.push(p)}
   if(pared)poligono.push(p)
  }
  for(let k=1;k<anillos.length;k++){
   const f=anillos[k-1],s=anillos[k]
   for(let i=0;i<n;i++){
    const j=(i+1)%n
    poligono.length=repetidos=0
    // Una sola copia de cada cruce en el contorno.
    if(pared)arista(f[i],f[j],false)
    arista(f[j],s[j],true)
    arista(s[j],s[i],true)
    if(!pared)continue
    arista(s[i],f[i],false)
    for(let t=2;t<poligono.length;t++){
     for(const p of [poligono[0],poligono[t-1],poligono[t]])pared.pos.setXYZ(usados++,p.x,p.y,p.z)
    }
   }
  }
  if(pared){
   pared.geo.setDrawRange(0,usados)
   pared.pos.needsUpdate=true
   pared.geo.computeVertexNormals()
  }
  const l=borde.length
  unir(l)
  if(!l)return
  centro.divideScalar(l)
  u.set(1,0,0)
  if(cristal)u.set(0,0,1)
  v.crossVectors(normal,u).normalize()
  u.crossVectors(v,normal)
  for(const p of borde)p.angulo=Math.atan2(p.dot(v)-centro.dot(v),p.dot(u)-centro.dot(u))
  borde.sort((a,b)=>a.angulo-b.angulo)
  // computeVertexNormals recorrería también los índices que sobraron del
  // cuadro anterior. Todo el plano parte de la misma normal de gravedad.
  piel.pos.setXYZ(0,centro.x,centro.y,centro.z);uv.setXY(0,.5,.5)
  normales.setXYZ(0,normal.x,normal.y,normal.z)
  let k=1
  for(const p of borde){
   const x=.5*Math.cos(p.angulo),y=.5*Math.sin(p.angulo)
   for(let j=1;j<=pasos;j++,k++){
    const s=j/pasos
    piel.pos.setXYZ(k,centro.x+(p.x-centro.x)*s,centro.y+(p.y-centro.y)*s,centro.z+(p.z-centro.z)*s)
    uv.setXY(k,.5+s*x,.5+s*y)
    normales.setXYZ(k,normal.x,normal.y,normal.z)
   }
  }
  escribir(piel.pos,k);escribir(uv,k);escribir(normales,k)
 }
 return actualizar
}
