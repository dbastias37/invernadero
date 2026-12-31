import * as T from 'three'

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
// del fondo. La tapa es un abanico plano y la pared se recorta en el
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
 const piel=malla(max+2,new T.MeshStandardMaterial({map:espuma,roughness:.18,side:T.DoubleSide}))
 const uv=new T.BufferAttribute(new Float32Array((max+2)*2),2)
 piel.geo.setAttribute('uv',uv)
 const indices=[]
 for(let i=1;i<=max;i++)indices.push(0,i,i+1)
 piel.geo.setIndex(indices)
 const pared=cristal?malla(max*5,new T.MeshStandardMaterial({color:0x301108,roughness:.29,side:T.DoubleSide})):null
 const centro=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3()
 const puntos=Array.from({length:max},()=>new T.Vector3())
 const auxiliar=[new T.Vector3(),new T.Vector3()],poligono=[],borde=[],previa=new T.Vector3()
 let anterior=-1
 function actualizar(fraccion,normal){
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
  piel.geo.setDrawRange(0,l*3)
  if(!l)return
  centro.divideScalar(l)
  u.set(1,0,0)
  if(Math.abs(normal.x)>.95)u.set(0,0,1)
  v.crossVectors(normal,u).normalize()
  u.crossVectors(v,normal)
  for(const p of borde)p.angulo=Math.atan2(p.dot(v)-centro.dot(v),p.dot(u)-centro.dot(u))
  borde.sort((a,b)=>a.angulo-b.angulo)
  piel.pos.setXYZ(0,centro.x,centro.y,centro.z);uv.setXY(0,.5,.5)
  for(let i=0;i<=l;i++){
   const p=borde[i%l]
   piel.pos.setXYZ(i+1,p.x,p.y,p.z)
   uv.setXY(i+1,.5+.5*Math.cos(p.angulo),.5+.5*Math.sin(p.angulo))
  }
  piel.pos.needsUpdate=uv.needsUpdate=true
  piel.geo.computeVertexNormals()
 }
 return actualizar
}
