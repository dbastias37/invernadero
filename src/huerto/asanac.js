import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {kraft} from '../proveedor/kraft.js'
import {jiffy} from './jiffy.js'

// Tres por cuatro pastillas de Ø 42 mm, una cuna de pulpa y cartón de 1,4 mm.
// La huella reserva también el doblez exterior de las solapas abiertas.
const ancho=.141,fondo=.186,alto=.044,e=.0014,paso=.045,pi=Math.PI
export const medidaTurba={w:.156,d:.198,h:.048}
const centros=Array.from({length:12},(_,i)=>[(i%3-1)*paso,(Math.floor(i/3)-1.5)*paso])
const verde='#174934'
let mapa
function impresion(){
 if(mapa||typeof document==='undefined')return mapa||null
 const papel=document.createElement('canvas')
 papel.width=papel.height=1024
 const c=papel.getContext('2d')
 if(!c?.createImageData||!c?.bezierCurveTo)return null
 kraft(c,1024)
 // El logotipo y la cenefa son tinta sobre el propio cartón.
 function brote(x,y,r){
  c.save();c.translate(x,y);c.scale(r,r)
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-3,-15,-23,-27,-34,-25)
  c.bezierCurveTo(-30,-10,-18,0,0,0);c.fill()
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-5,-27,17,-44,36,-44)
  c.bezierCurveTo(34,-20,18,-1,0,0);c.fill()
  c.beginPath();c.ellipse(0,8,31,5,0,0,2*pi);c.fill()
  c.restore()
 }
 function marca(x,y,r){
  c.save();c.translate(x,y);c.scale(r,r)
  c.fillStyle=verde;brote(47,-13,1.16)
  c.font='italic 700 88px JardinHoja,Georgia,serif';c.fillText('Asanac',98,0,300)
  c.restore()
 }
 c.globalAlpha=.95
 // Frente corto, cara superior, cara interior de las pestañas y franja del zócalo.
 marca(24,155,1.22)
 c.fillStyle=verde;c.fillRect(0,193,640,19)
 for(let i=0,x=447;x<613;i++){
  const n=1+(i*31%7)%4
  c.fillRect(x,22,n,41);x+=n+(i%3?2:4)
 }
 c.save();c.translate(110,719);c.rotate(-pi/2);marca(0,0,1.1);c.restore()
 c.fillStyle=verde;c.fillRect(0,772,1024,52)
 // La cuna conserva la huella de cada hueco al levantar el disco.
 c.fillStyle='#38200f4a';c.fillRect(640,0,384,510)
 for(const [x,z] of centros){
  const u=832+x/ancho*384,v=255+z/fondo*510
  const sombra=c.createRadialGradient(u,v,0,u,v,65)
  sombra.addColorStop(0,'#32170759');sombra.addColorStop(.74,'#32170740')
  sombra.addColorStop(.85,'#3217078a');sombra.addColorStop(1,'#32170700')
  c.fillStyle=sombra;c.fillRect(u-65,v-65,130,130)
 }
 // Fibra y el canto ondulado del cartón.
 for(let i=0;i<41500;i++){
  const x=(i*457.68+i*i*.314)%1024,y=(i*37.19+i*i*.9487)%1024
  c.fillStyle=i%2?'#ffe4b62b':'#42210825'
  c.fillRect(x,y,1,1+i%5)
 }
 c.strokeStyle='#764e31';c.lineWidth=1.5;c.beginPath()
 for(let i=0;i<1024;i++)c.lineTo(i,1006+7*Math.sin(i*.32))
 c.stroke()
 mapa=new T.CanvasTexture(papel);mapa.colorSpace=T.SRGBColorSpace
 mapa.userData.compartido=true;mapa.anisotropy=4
 return mapa
}

const liso=[320,242,310,480],canto=[1,997,1022,18],zócalo=[1,785,1022,25]
function panel(w,h,d,x,y,z,caras={}){
 const geo=new RoundedBoxGeometry(w,h,d,1,.00038)
 const {position:p,normal:n,uv}=geo.attributes
 for(let i=0;i<p.count;i++){
  const [a,b,c]=[n.getX(i),n.getY(i),n.getZ(i)]
  const eje=Math.abs(a)>.7?'x':Math.abs(b)>.7?'y':'z'
  const X=p.getX(i)/w,Y=p.getY(i)/h,Z=p.getZ(i)/d
  const u=.5+(eje==='x'?-Math.sign(a)*Z:eje==='z'?Math.sign(c)*X:X)
  const v=.5+(eje==='y'?Math.sign(b)*Z:-Y)
  const signo=Math.sign(eje==='x'?a:eje==='y'?b:c)
  const [izq,arr,an,al]=caras[eje+signo]||caras[eje]||caras.base||liso
  uv.setXY(i,(izq+an*u)/1024,1-(arr+al*v)/1024)
 }
 return geo.translate(x,y,z)
}

function lote(g,mat,geos){
 const geo=mergeGeometries(geos)
 geos.forEach(o=>o.dispose())
 const m=new T.Mesh(geo,mat)
 m.castShadow=m.receiveShadow=true;g.add(m)
 return m
}
function bisagra(g,x,y,z){
 const p=new T.Group();p.position.set(x,y,z);g.add(p);return p
}

// Precinto continuo con pestaña, dos cantos y una punta que se curva al tirar.
function precinto(g){
 const n=112,geo=new T.PlaneGeometry(.021,1,1,n)
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({roughness:.29,
  side:T.DoubleSide,vertexColors:true}))
 const p=geo.attributes.position,colores=[]
 for(let i=0;i<=n;i++)for(let j=0;j<2;j++){
  const c=new T.Color(i<5?verde:i===5?0xe8cb88:0xca9550).multiplyScalar(.99+.01*Math.cos(i*71))
  colores.push(c.r,c.g,c.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colores,3))
 g.add(m)
 return t=>{
  m.visible=t<1
  if(!m.visible)return
  const frente=fondo/2+.00045,doble=.02,largo=frente*2+doble*2
  const avance=t*largo,origen=T.MathUtils.clamp(avance-doble,0,frente*2)
  for(let i=0;i<=n;i++){
   const s=i*largo/n,libre=Math.max(0,avance-s)
   let z=T.MathUtils.clamp(s-doble,0,frente*2)-frente
   let y=alto+.00315-Math.max(0,doble-s,s-frente*2-doble)
   if(libre>0){
    // El extremo suelto se enrolla sobre sí mismo para no cruzar la cámara.
    const tenso=Math.min(libre,.044),arco=(libre-tenso)/.021
    const r=.021-arco*.00068
    z=origen-frente-.004*Math.sin(tenso/.044*pi)+.50*tenso+.021-r*Math.cos(arco)
    y=alto+.00315-Math.max(0,doble-avance,avance-frente*2-doble)+tenso*.87+r*Math.sin(arco)
   }
   for(let j=0;j<2;j++)p.setXYZ(2*i+j,(j-.5)*.021,y,z)
  }
  p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
 }
}

export function cajaAsanac(g){
 const map=impresion(),mat=new T.MeshStandardMaterial({map,color:map?0xffffff:0xbf9462,roughness:.95})
 const base=[panel(ancho,.005,fondo,0,.0025,0,{base:zócalo}),
  panel(ancho-2*e,.002,fondo-2*e,0,.030,0,{y:[641,1,382,508]})]
 const alas=[],testeros=[]
 for(const s of [-1,1]){
  base.push(panel(ancho,alto-.005,e,0,(alto+.005)/2,s*(fondo-e)/2,
   {y:canto,['z'+s]:[0,10,640,202]}),
   panel(e,alto-.005,fondo-2*e,s*(ancho-e)/2,(alto+.005)/2,0,{y:canto}))
  const tapa=bisagra(g,s*ancho/2,alto+.002,0),l=.036
  const punta=bisagra(tapa,-s*l,0,0),b=ancho/2-l-.0005
  lote(tapa,mat,[panel(l,e,fondo-.001,-s*l/2,0,0,{x:canto,z:canto,y1:s<0?[10,225,132,532]:liso})])
  lote(punta,mat,[panel(b,e,fondo-.001,-s*b/2,0,0,
   {x:canto,z:canto})])
  alas.push({s,tapa,punta})
  const corta=bisagra(g,0,alto,s*fondo/2)
  lote(corta,mat,[panel(ancho-.003,e,.034,0,0,-s*.017,{x:canto,z:canto,'y-1':s>0?[0,21,640,169]:liso})])
  testeros.push({s,corta})
 }
 lote(g,mat,base)
 const cinta=precinto(g)
 // Un único lote dibuja sólo las pastillas que todavía están en la caja.
 let discos
 function llenar(){
  const piezas=new T.Group()
  const geos=centros.map(([x,z],i)=>{
   const {disco}=jiffy(piezas,.008,0,i)
   if(i)disco.material.dispose()
   disco.position.set(x,.031,z);disco.updateMatrix()
   return disco.geometry.applyMatrix4(disco.matrix)
  })
  discos=lote(g,piezas.children[0].material,geos)
  discos.name='Discos de turba'
 }
 let previo,restantes
 function mostrar(p,n=12){
  if(p===previo&&n===restantes)return
  previo=p;restantes=n
  cinta(Math.min(p,1))
  const suavizar=T.MathUtils.smoothstep
  for(const {tapa,punta,s} of alas){
   const u=T.MathUtils.clamp(p-(s<0?1:2),0,1)
   // Pliegue a la mitad antes de bajar: el borde nunca atraviesa el apoyo.
   const doble=suavizar(u,.34,.71)
   tapa.rotation.z=-s*(pi*suavizar(u,0,.46)+(pi/2-.06)*suavizar(u,.58,.87))
   punta.position.y=-.0017*doble
   punta.rotation.z=s*pi*doble
  }
  for(const {s,corta} of testeros)corta.rotation.x=s*(1.5*pi-.087)*suavizar(p,2.66,3)
  if(p>1&&!discos)llenar()
  if(discos){
   discos.visible=p>1&&n>0
   discos.geometry.setDrawRange(0,n*discos.geometry.index.count/12)
  }
 }
 mostrar(0)
 return {mostrar}
}
