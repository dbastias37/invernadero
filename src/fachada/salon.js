import {ampolletas} from '../fotones/ampolletas.js'
import {circuitosTecho} from '../fotones/filas.js'
import {rotular} from '../idioma/impresion.js'
import {T,group,geom,box,cyl,texture,sign,standard,writing,pi,batch,wood,pine,green,copper,iron} from '../art.js'

function lamina(indice){
 const paleta=[
  ['#e8d7ac','#394e3e','#9a4831','#edb25b','Calendula officinalis'],
  ['#d9dcc0','#3b5843','#726197','#af9dcc','Lavandula angustifolia'],
  ['#f5e8cd','#4d623c','#9f354b','#e89888','Cosmos bipinnatus']
 ][indice]
 return (b,w,h)=>{
  const [papel,tallo,petalo,claro,nombre]=paleta
  b.fillStyle=papel;b.fillRect(0,0,w,h)
  b.strokeStyle=tallo;b.lineWidth=3;b.strokeRect(31,31,w-62,h-62)
  b.strokeStyle='#a48351';b.lineWidth=1;b.strokeRect(42,42,w-84,h-84)
  b.fillStyle=tallo;b.textAlign='center'
  b.font='italic 49px JardinHoja, Georgia,serif';b.fillText(rotular(nombre),w*.5,h*.912,w*.85)
  b.font='bold 22px JardinHoja, Georgia,serif';b.fillText(rotular('HERBARIO   ·   '+['I','II','III'][indice]),w/2,h*.105)
  b.translate(w*.5,h*.805)
  const s=h/860
  b.scale(s,s)
  function hoja(x,y,a,l,g,color){
   b.save();b.translate(x,y);b.rotate(a)
   b.fillStyle=color;b.beginPath()
   b.moveTo(0,0);b.bezierCurveTo(-g,-l*.36,-g,-l*.69,0,-l)
   b.bezierCurveTo(g,-l*.69,g,-l*.36,0,0);b.fill()
   b.strokeStyle=papel;b.lineWidth=.94
   b.beginPath();b.moveTo(0,0);b.lineTo(0,-l*.84);b.stroke();b.restore()
  }
  for(let i=-2;i<=2;i++){
   b.save()
   b.rotate(i*.27)
   const lon=446-25*Math.abs(i)+24*Math.sin(i)
   b.beginPath();b.moveTo(0,8);b.quadraticCurveTo(29,-lon*.51,0,-lon)
   b.strokeStyle=tallo;b.lineWidth=5;b.stroke()
   for(let j=0;j<6;j++){
    const k=.15+j*.086
    hoja(58*k*(1-k),-lon*k,(j%2?1:-1)*(.64-j*.043),117-j*6,indice===1?8:24,j%2?tallo:'#73834c')
   }
   if(indice===1){
    for(let j=0;j<14;j++)hoja(9-j*.72,-lon+103-j*12,j%2?.65:-.65,46-j,17,j%3?petalo:claro)
   }else{
    const n=indice===0?18:9
    for(let j=0;j<n;j++)hoja(0,-lon,j*pi*2/n,77,indice===0?15:32,j%2?claro:petalo)
    b.fillStyle='#bb8137';b.beginPath();b.arc(0,-lon,23,0,2*pi);b.fill()
    b.fillStyle='#6f512c';b.beginPath();b.arc(0,-lon,12,0,2*pi);b.fill()
   }
   b.restore()
  }
 }
}
function alfombra(){
 const map=texture(512,256,(b,w,h)=>{
  b.fillStyle='#b3824d';b.fillRect(0,0,w,h)
  for(let y=0;y<h;y+=2){
   b.strokeStyle=y%4?'#623b2435':'#fff0a830'
   b.lineWidth=1.35;b.beginPath()
   for(let x=0;x<=w;x+=3)b.lineTo(x,y+Math.sin(x*.37+y*2))
   b.stroke()
  }
  b.strokeStyle='#513c26';b.lineWidth=4;b.strokeRect(14,14,w-28,h-28)
  b.strokeStyle='#edd095';b.lineWidth=2;b.strokeRect(23,23,w-46,h-46)
  b.fillStyle='#422e21';b.font='italic bold 62px JardinHoja, Georgia,serif'
  b.textAlign='center';b.textBaseline='middle';b.fillText(rotular('Bienvenidos'),w/2,h*.52)
 })
 return standard(0xffffff,{map,bumpMap:map,bumpScale:.005})
}
export function salonRestaurado(scene,lamps){
 const g=group(scene),cuadros=group(scene)
 const mat=geom(g,new T.PlaneGeometry(1.67,.835),alfombra(),1.602,.0048,4.8)
 mat.rotation.set(-pi/2,-pi/2,0,'YXZ')
 mat.castShadow=false
 for(const [i,[x,z,s,w]] of [[3.77,.012,1,.98],[2.1,9.588,-1,1.1],[5.63,9.588,-1,1.62]].entries()){
  // El marco queda dentro del espesor de la moldura de protección.
  box(cuadros,wood(0x985c38),x,1.96,z+.013*s,w+.075,.928,.048,.013)
  box(cuadros,0xd6a967,x,1.96,z+.041*s,w+.027,.877,.01)
  sign(cuadros,x,1.96,z+.048*s,w,.85,s===1?0:pi,lamina(i))
 }
 // En la mampara de servicio, fondo y tipografía se leen desde el salón.
 box(g,green,8.315,2.637,8.6,.051,.283,1.42,.021)
 for(const y of [2.529,2.744])box(g,0xd5a964,8.286,y,8.6,.018,.013,1.356)
 sign(g,8.274,2.638,8.6,1.25,.18,-pi/2,writing('Invernadero','#ffdfa5'))
 for(const z of [.067,9.533]){
  const s=z>5?-1:1
  for(let [y,h] of [[.166,.036],[.939,.037],[2.886,.04],[3.061,.033]]){
   box(g,y===.939?0xd4ae74:pine,4.2,y,z,8.37,h,.038)
  }
  for(let j=0;j<12;j++){
   const centro=.35+j*.7
   for(const a of [-1,1]){
    box(g,pine,centro+.298*a,.566,z-.011*s,.019,.646,.027)
    box(g,pine,centro,.566+.321*a,z-.011*s,.597,.019,.027)
   }
  }
 }
 // Una guirnalda de bombillas entre las vigas acompaña el recorrido.
 const filas=circuitosTecho(lamps).tienda
 const centros=[[],[]]
 for(const [i,z] of [1.7,7.9].entries())for(const x of [1.55,4.2]){
  const cable=new T.QuadraticBezierCurve3(new T.Vector3(x,3.025,z),
   new T.Vector3(x+1.325,2.555,z),new T.Vector3(x+2.65,3.025,z))
  geom(g,new T.TubeGeometry(cable,24,.008,6),iron)
  for(let k=1;k<6;k++){
   const p=cable.getPoint(k/6)
   cyl(g,copper,p.x,p.y-.009,z,.014,.025,.018,12)
   centros[i].push([p.x,p.y-.104,z])
  }
 }
 // En campaña se cuelgan piezas individuales con su propia ubicación.
 batch(g)
 centros.forEach((p,i)=>ampolletas(g,filas[i],p,.036,'guirnalda'))
 g.cuadros=batch(cuadros)
 g.add(cuadros)
 return g
}
