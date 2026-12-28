import {T,pi,geom,group,metal,wood,cyl,ring,tube,green,iron} from './art.js'

export {regadera} from './agua/regadera.js'
const laton=metal(0xe7ad60)
const acero=metal(0x95a8a5,.5,.35)
acero.side=T.DoubleSide
const madera=wood(0xc88646)

export function empunadura(g,x,y,largo){
 const eje=group(g,x,y,0)
 eje.rotation.z=-pi/2
 cyl(eje,madera,0,0,0,.0195,largo,.0195,26)
 for(const s of [-1,1]){
  cyl(eje,laton,0,s*largo*.456,0,.0207,.006)
  for(const f of [.31,.36])ring(eje,0x784732,0,s*largo*f,0,.0195,.0009,22)
 }
}

export function trasplantador(g){
 const perfil=[[-.2,0],[-.2,.014],[-.196,.021],[-.184,.024],[-.161,.023],
  [-.139,.02],[-.06,.019],[-.018,.021],[.006,.025],[.014,.024],[.024,.017],[.024,0]]
 const geo=new T.LatheGeometry(perfil.map(([x,r])=>new T.Vector2(r,x)),28)
 const {uv,position}=geo.attributes
 for(let i=0;i<uv.count;i++)uv.setXY(i,position.getY(i)/.84,uv.getX(i))
 geom(g,geo,madera,0,.032,0).rotation.z=-pi/2
 for(const [x,r] of [[-.18,.023],[-.17,.023],[.008,.025]])ring(g,green,x,.032,0,r,.0016).rotation.z=pi/2
 cyl(g,laton,.026,.032,0,.014,.032,.02).rotation.z=-pi/2
 cyl(g,iron,-.181,.032,0,.005,.047).rotation.x=pi/2
 tube(g,acero,[[.034,.032,0],[.054,.031,0],[.079,.012,0],[.114,.006,0]],.007,10)
 // Secciones en U de la chapa, con un pequeño pliegue en ambos cantos.
 const cortes=[[.057,.009,.021,.005],[.066,.037,.014,.023],[.084,.056,.007,.035],
  [.109,.061,.003,.037],[.154,.052,.003,.029],[.187,.037,.006,.019],[.211,.014,.012,.007],[.218,.001,.015,0]]
 const pos=[],ind=[],textura=[]
 for(const [i,[x,w,b,h]] of cortes.entries())for(let j=0;j<=12;j++){
  const u=j/6-1,k=pos.length/3
  pos.push(x,b+h*u*u,u*w)
  textura.push(x/.38,u*w/.19)
  if(j&&i)ind.push(k-14,k-1,k,k-14,k,k-13)
 }
 const hoja=new T.BufferGeometry()
 hoja.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 hoja.setAttribute('uv',new T.Float32BufferAttribute(textura,2))
 hoja.setIndex(ind);hoja.computeVertexNormals()
 geom(g,hoja,acero)
 for(const s of [-1,1])tube(g,acero,cortes.map(([x,w,b,h])=>[x,b+h,s*w]),.0019,18)
 for(const x of [.081,.097])cyl(g,laton,x,x===.081?.018:.014,0,.003,.006)
 for(let i=0;i<7;i++){
  const x=.121+i*.01
  tube(g,iron,[[x,.004,0],[x,.0046,.007],[x,.006,.014],[x,i%2?.006:.009,i%2?.0145:.023]],.0006,5)
 }
}
