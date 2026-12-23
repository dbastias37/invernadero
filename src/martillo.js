import {T,geom,box,cyl,metal,standard,wood,pi} from './art.js'

// La pieza descansa sobre el costado de la cabeza y el ensanche del mango.
// Eje X a lo largo del mango. Z positivo hacia la cara de golpe.
export const ejeMango=.026
export const apoyoMango=-.101
export const radioMango=.0186
export function martillo(g){
 const acero=metal(0x485459,.49,.44)
 const pulido=metal(0x9eafb3,.57,.27)
 const goma=standard(0x1c5146,{roughness:.84})
 const oscuro=standard(0x163832,{roughness:.82})
 const cobre=metal(0xe8a74f)
 const fresno=wood(0xd49556)
 function mango(material,perfil,factor=.9){
  const geo=new T.LatheGeometry(perfil.map(([x,r])=>new T.Vector2(r,x)),32)
  geo.rotateZ(-pi/2);geo.scale(1,1,factor)
  if(material===fresno){
   const {position,uv}=geo.attributes
   for(let i=0;i<uv.count;i++)uv.setXY(i,position.getX(i)*3.6,position.getY(i)*9+.5)
  }
  return geom(g,geo,material,0,ejeMango,0)
 }
 mango(fresno,[[-.182,0],[-.182,.016],[-.051,.0168],[-.017,.018],[.028,.0165],
  [.069,.0145],[.094,.0155],[.115,.0178],[.164,.0178],[.164,0]],.82)
 mango(goma,[[-.186,0],[-.186,.023],[-.161,.022],[-.141,.0198],[-.117,.0189],
  [-.074,.0184],[-.045,.0191],[-.038,.0208],[-.034,.0208],[-.032,.017],[-.032,0]])
 mango(oscuro,[[-.194,0],[-.194,.02],[-.192,.024],[-.188,.026],[-.179,.026],[-.177,.023],[-.177,.022]])
 for(let j=0;j<8;j++){
  const x=-.145+j*.0125,r=radioMango+.0012*Math.pow((j-4)/4,2)
  mango(oscuro,[[x,r-.0004],[x+.0009,r+.0008],[x+.0026,r+.0008],[x+.0035,r-.0004]])
 }
 for(const [x,r] of [[-.179,.0255],[-.043,.0208],[.091,.0166]])
  mango(cobre,[[x-.001,r-.002],[x,r],[x+.0032,r],[x+.0042,r-.002]])
 mango(oscuro,[[.095,.015],[.096,.0184],[.113,.021],[.117,.02],[.117,.014]])
 const cx=.137
 box(g,acero,cx,ejeMango,0,.057,.052,.071,.008)
 // Ojo encastrado con cuña, canto biselado y cara plana para golpear.
 box(g,pulido,.1655,ejeMango,0,.002,.032,.041,.0008)
 box(g,fresno,.1665,ejeMango,0,.002,.024,.034,.0009)
 box(g,acero,.1678,ejeMango,0,.001,.003,.031)
 for(const a of [-1,1]){
  box(g,pulido,cx,ejeMango+a*.0258,-.002,.029,.00035,.035,.00015)
  box(g,acero,cx,ejeMango+a*.0261,-.002,.023,.00035,.029,.00015)
  cyl(g,cobre,cx,ejeMango+a*.0263,-.002,.005,.0004)
 }
 const nuca=(material,perfil)=>{
  const geo=new T.LatheGeometry(perfil.map(([z,r])=>new T.Vector2(r,z)),40)
  geom(g,geo,material,cx,ejeMango,0).rotation.x=pi/2
 }
 nuca(acero,[[.025,.025],[.033,.024],[.037,.021],[.043,.016],[.049,.015],[.055,.017],[.061,.021]])
 nuca(pulido,[[.057,.017],[.06,.021],[.062,.0225],[.074,.0225],[.077,.0205],[.077,0]])
 for(const signo of [-1,1])garra(g,acero,signo)
 return {x:apoyoMango,y:ejeMango,r:radioMango}
}

// Dos uñas curvas de sección decreciente. El hueco se ensancha hacia las puntas.
function garra(g,material,signo){
 const vertices=[],indices=[]
 // Z, lomo, cara interior, mitad de la ranura, borde exterior
 const secciones=[
  [-.022,.165,.111,0,.022],[-.036,.164,.117,0,.022],
  [-.046,.161,.122,0,.021],[-.058,.156,.124,.0009,.0205],
  [-.07,.149,.123,.0018,.020],[-.082,.138,.118,.0032,.019],
  [-.092,.124,.109,.0057,.0178],[-.099,.109,.101,.008,.0165],
  [-.102,.098,.096,.0096,.0155]]
 for(const [z,alto,bajo,interno,externo] of secciones){
  const b=Math.min(.0018,(alto-bajo)*.24,(externo-interno)*.23)
  for(const [x,y] of [[alto-b,interno],[alto,interno+b],[alto,externo-b],[alto-b,externo],
    [bajo+b,externo],[bajo,externo-b],[bajo,interno+b],[bajo+b,interno]])
   vertices.push(x,ejeMango+signo*y,z)
 }
 for(let i=0;i<secciones.length-1;i++)for(let j=0;j<8;j++){
  const a=i*8+j,b=i*8+(j+1)%8
  indices.push(a,a+8,b,b,a+8,b+8)
 }
 const n=(secciones.length-1)*8
 for(let j=1;j<7;j++)indices.push(0,j,j+1,n,n+j+1,n+j)
 if(signo<0)indices.reverse()
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 const uv=[]
 for(let i=0;i<vertices.length;i+=3)uv.push(vertices[i+2]/.38,(vertices[i]+vertices[i+1])/.19)
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 geom(g,geo,material)
}
