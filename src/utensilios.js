import {T,pi,geom,group,metal,esmaltado,wood,box,cyl,ring,ball,tube,green,ivory,pine,iron} from './art.js'

import {roseta,anguloRoseta} from './agua/chorros.js'
const laton=metal(0xe7ad60)
const acero=metal(0x95a8a5,.5,.35)
acero.side=T.DoubleSide
const madera=wood(0xc88646),esmalte=esmaltado(0x377467)

export function empunadura(g,x,y,largo){
 const eje=group(g,x,y,0)
 eje.rotation.z=-pi/2
 cyl(eje,madera,0,0,0,.0195,largo,.0195,26)
 for(const s of [-1,1]){
  cyl(eje,laton,0,s*largo*.456,0,.0207,.006)
  for(const f of [.31,.36])ring(eje,0x784732,0,s*largo*f,0,.0195,.0009,22)
 }
}

export function regadera(g){
 const perfil=[[0,0],[.101,0],[.107,.006],[.109,.02],[.111,.169],[.111,.18],[.104,.21],
  [.099,.219],[.082,.225],[.078,.222],[.079,.215],[.101,.18],[.1,.013],[0,.013]]
 const cuerpo=geom(g,new T.LatheGeometry(perfil.map(p=>new T.Vector2(...p)),48),esmalte)
 cuerpo.material.side=T.DoubleSide
 for(const [y,r] of [[.013,.109],[.169,.111],[.217,.1]])ring(g,green,0,y,0,r,.0045,48)
 for(const [y,r] of [[.022,.109],[.161,.111],[.223,.08]])ring(g,laton,0,y,0,r,.0019,48)
 // Nervios embutidos y placa de esmalte por las dos caras del depósito.
 for(let j=0;j<18;j++){
  const a=j*pi/9
  if(Math.abs(Math.cos(a))>.78)ball(g,pine,.109*Math.cos(a),.09,.109*Math.sin(a),.004,.056,.004,8)
 }
 for(const s of [-1,1]){
  const placa=group(g,0,.091,s*.11);placa.rotation.y=s<0?pi:0
  cyl(placa,laton,0,0,0,.049,.005,.049,32).rotation.x=pi/2
  cyl(placa,green,0,0,.003,.045,.003,.045,32).rotation.x=pi/2
  tube(placa,ivory,[[-.012,-.029,.005],[0,0,.005],[.005,.024,.005]],.0018,6)
  for(const [x,y,a] of [[-.01,.003,.86],[.013,-.006,-.93],[.009,.02,-.43]])
   ball(placa,ivory,x,y,.005,.007,.016,.002,10).rotation.z=a
 }
 tube(g,esmalte,[[.085,.045,0],[.139,.072,0],[.256,.233,0]],.017)
 cyl(g,green,.113,.058,0,.024,.031,.032).rotation.z=-1.09
 const boca=group(g,.256,.231,0)
 boca.rotation.z=anguloRoseta
 cyl(boca,green,0,-.014,0,.02,.023)
 cyl(boca,laton,0,.002,0,.042,.037,.019,36)
 ring(boca,laton,0,.021,0,.041,.003,36)
 cyl(boca,0xd18b4d,0,.021,0,.04,.003,.04,36)
 for(const [x,z] of roseta)cyl(boca,iron,x,.023,z,.0019,.001,.0019,6)
 tube(g,green,[[-.09,.18,0],[-.123,.308,0],[-.086,.331,0],[.024,.331,0],[.07,.302,0],[.082,.21,0]],.011)
 tube(g,green,[[-.098,.04,0],[-.198,.05,0],[-.187,.16,0],[-.10,.17,0]],.015)
 for(const y of [.041,.17])cyl(g,laton,-.11,y,0,.021,.009).rotation.z=pi/2
 empunadura(g,-.035,.331,.111)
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
