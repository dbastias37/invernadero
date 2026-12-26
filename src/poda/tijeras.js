import * as T from 'three'
import {mano20} from '../qx/manos.js'
import {grupo,caja,cil,arco,aro,bola,soldar} from '../estudio/taller.js'

// Tijera de paso. La cuchilla y el gancho ocupan caras opuestas del perno.
// Las filas de la sección forman el bisel, el lomo y el canto de acero.
function cuchilla(g,d){
 const filo=d<0,acero=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.31,roughness:.28})
 const p=[],col=[],idx=[],tono=new T.Color()
 const aceroClaro=[0xdfe5e2,0xffffff,0x9facaa,0xbcc6c2,0xe3e4d9,0x8e9897,0x657072]
 const gancho=[0xa3a99c,0x718580,0x344240,0x303735,0x59635e,0x212a28,0x111d1c]
 const seccion=[[0,0],[.15,.49],[.19,.61],[.86,1],[.98,.84],[1,.12],[0,0]]
 for(let i=0;i<=38;i++){
  const u=i/38,b=Math.sin(Math.PI*u),x=-.078+.087*u
  const y=.016*(1-u)**3-.007*b+(filo?-.002:.001)*b
  const w=.00059+.013*u+(filo?.014:.004)*b
  const h=.00074+.0034*u+.0017*b
  for(let j=0;j<7;j++){
   const [l,z]=seccion[j],k=p.length/3
   p.push(x,y-d*w*l,-d*(.00013+h*z))
   tono.setHex((filo?aceroClaro:gancho)[j]).multiplyScalar(.88+.12*Math.cos(8*u+j*.39))
   col.push(tono.r,tono.g,tono.b)
   if(i&&j)idx.push(k-8,k-1,k,k-8,k,k-7)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 const m=new T.Mesh(geo,acero)
 m.name=filo?'Filo biselado':'Contrahoja curva'
 g.add(m)
 if(filo)bola(g,0x37433f,-.033,.009,.00472,.0028,.0028,.00083)
}

const goma=0x232d2b,gris=0x454f4b,ambar=0xff951e
const curva=(x,d)=>d*(.016+.006*Math.sin((x-.042)*31)+.006*Math.max(0,(x-.117)/.027))
function mango(g,d){
 const z=-d*.0028
 arco(g,gris,[[-.009,0,z],[.011,.003*d,z],[.023,.009*d,z],[.045,.016*d,z],[.058,.018*d,z]],.0095,16)
 const linea=Array.from({length:18},(_,i)=>{
  const x=.039+.104*i/17
  return [x,curva(x,d),z]
 })
 arco(g,goma,linea,.0107,25)
 for(const i of [0,17])bola(g,goma,...linea[i],.01075)
 arco(g,gris,linea.map(([x,y])=>[x,y+d*.005,z+.0068]),.0038,22)
 arco(g,ambar,linea.slice(0,5).map(([x,y])=>[x,y,z+.009]),.0024,8)
 for(let j=0;j<11;j++){
  const x=.067+j*.0062
  caja(g,gris,x,curva(x,d),z+.0106,.0014,.009,.0014,.0006).rotation.z=-d*.29
 }
 cil(g,0x909994,.028,d*.009,z,.004,.009)
 cil(g,0xb6beb6,.028,d*.012,.008,.0036,.003).rotation.x=Math.PI/2
 soldar(g)
}

// El pulgar descansa sobre el lomo. Los otros cuatro dedos se cierran
// alrededor del mango inferior, con menor alcance en el meñique.
export function agarrePoda(theta){
 const cos=Math.cos(theta),sin=Math.sin(theta)
 function junto(x,d,y,z){
  const h=curva(x*.01,d)*100+y
  return [x*cos-d*h*sin,x*d*sin+h*cos,z-.28*d]
 }
 const digits=[]
 for(let j=0;j<4;j++){
  const x=5.28+2.34*j,k=[.95,1,.94,.77][j]
  digits.push([junto(x+.36,-1,1.46,3.69),junto(x,-1,-1.65,1.68),
   junto(x,-1,-1.94,-1.29*k),junto(x+.12,-1,.32,-2.24*k)])
 }
 digits.push([[13.37,2.1,3.86],junto(10.7,1,1.13,2.19),junto(8.24,1,1.7,.9),junto(6.19,1,1.16,-.85)])
 return {wrist:[16.76,.55,4.97],arm:[.93,-.37,.69],digits}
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
  cil(eje,goma,0,0,d*.0049,.016,.006).rotation.x=Math.PI/2
  cil(eje,gris,0,0,d*.008,.0126,.0039).rotation.x=Math.PI/2
  aro(eje,0x171e1e,0,0,d*.0092,.0114,.00135).rotation.x=0
  bola(eje,ambar,0,0,d*.0103,.0099,.0099,.0028)
 }
 soldar(eje)
 const espiral=Array.from({length:101},(_,i)=>{
  const a=i*Math.PI*.14
  return [.0043*Math.cos(a),.02*(i/100-.5),.0043*Math.sin(a)]
 })
 const resorte=arco(g,0xa7b4ae,espiral,.0011,112)
 resorte.name='Resorte de retorno'
 g.apretar=(u=0)=>{
  const theta=.21*(1-u)-.012*u
  mitades[0].rotation.z=-theta
  mitades[1].rotation.z=theta
  resorte.position.x=.028*Math.cos(theta)-.009*Math.sin(theta)
  resorte.scale.y=(.009*Math.cos(theta)+.028*Math.sin(theta))/.01
  mano.update(agarrePoda(theta))
 }
 g.apretar()
 g.position.set(.128,-.119,-.47)
 g.rotation.set(-.23,-.62,-.31)
 return g
}
