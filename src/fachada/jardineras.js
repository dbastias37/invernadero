// Vegetación ornamental de la arquitectura, separada de los ejemplares en
// venta. Cada lámina tiene dos vertientes a partir de la nervadura central.
import {T,geom,standard,pi} from '../art.js'

function jardin(g,semilla){
 const posiciones=[],colores=[],corolas=[]
 const azar=()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296)
 function triangulo(a,b,c,tinta,luz){
  posiciones.push(...a,...b,...c)
  const {r,g,b:azul}=tinta
  for(let k of [luz*.73,luz,luz*1.18])colores.push(r*k,g*k,azul*k)
 }
 // Eje de crecimiento, curvatura y apertura del pecíolo en el eje vertical.
 function lamina(x,y,z,angulo,inclinacion,largo,ancho,tono,copa=.16){
  const u=Math.cos(angulo),v=Math.sin(angulo),h=Math.sin(inclinacion),d=Math.cos(inclinacion)
  const p=(avance,lateral,altura)=>{
   const t=avance*largo,a=t*d-altura*h*largo
   return [x+u*a-v*lateral*ancho,y+h*t+altura*d*largo,z+v*a+u*lateral*ancho]
  }
  const base=[x,y,z],punta=p(1,0,-.08),medio=p(.45,0,copa)
  const color=new T.Color(tono)
  for(let lado of [-1,1]){
   const borde=p(.5,lado,copa*.49)
   const k=lado<0?.88:1.1
   triangulo(base,borde,medio,color,k)
   triangulo(medio,borde,punta,color,k)
  }
 }
 function mata(x,y,z,r,tonos,n=9){
  let a=azar()*2*pi
  for(let j=0;j<n;j++){
   const l=r*(.56+azar()*.52)
   lamina(x,y,z,a+j*2.4,.05+azar()*1.39,l,l*(.21+azar()*.17),tonos[j%tonos.length])
  }
 }
 const verdeTallo=new T.Color(0x648348)
 function tallo(pie,punta,radio){
  const direccion=new T.Vector3().fromArray(punta).sub(new T.Vector3().fromArray(pie)).normalize()
  const lado=direccion.clone().cross(Math.abs(direccion.y)<.9?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize()
  const frente=direccion.clone().cross(lado)
  const base=Array.from({length:3},(_,j)=>new T.Vector3().fromArray(pie)
   .addScaledVector(lado,radio*Math.cos(j*2*pi/3)).addScaledVector(frente,radio*Math.sin(j*2*pi/3)).toArray())
  for(let j=0;j<3;j++)triangulo(base[j],base[(j+1)%3],punta,verdeTallo,.93)
 }
 function flor(pie,x,y,z,r,tono){
  tallo(pie,[x,y,z],r*.065)
  const a=azar()*2*pi,inicio=posiciones.length
  for(let j=0;j<6;j++)lamina(x,y,z,a+j*pi/3,.43+azar()*.34,r,r*.49,tono,-.06)
  for(let j=0;j<3;j++)lamina(x,y,z,j*2.094,.85,r*.54,r*.27,0xfcc259)
  corolas.push({x,y,z,inicio,fin:posiciones.length})
 }
 function volcar(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(posiciones,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colores,3))
  geo.computeVertexNormals()
  if(corolas.length){
   const noche=posiciones.slice()
   for(const {x,y,z,inicio,fin} of corolas)for(let i=inicio;i<fin;i+=3){
    const dx=noche[i]-x,dz=noche[i+2]-z
    noche[i]=x+dx*.29;noche[i+2]=z+dz*.29
    noche[i+1]=y+Math.hypot(dx,noche[i+1]-y,dz)*.94
   }
   geo.morphAttributes.position=[new T.Float32BufferAttribute(noche,3)]
  }
  const planta=geom(g,geo,standard(0xffffff,{vertexColors:true,side:T.DoubleSide}))
  planta.name='Jardineras y glicinas ornamentales'
  // Las hojas de los adornos no interceptan la selección de macetas.
  planta.raycast=()=>{}
  return planta
 }
 return {azar,mata,lamina,tallo,flor,volcar}
}
const verde=[0x6b944b,0x355f38,0x527840,0x88ab4e,0x34665a]
const sombra=[0x3d593b,0x54733e,0x737c38,0x8c863f,0x7b5b3b]
const ocre=[0x866140,0xc49654,0xb78048,0x857439,0xb1a370]
export function vegetacion(g,abandonada){
 const {azar,mata,lamina,tallo,flor,volcar}=jardin(g,abandonada?5431:3305)
 const hojas=abandonada?sombra:verde
 for(let lado of [-1,1]){
  const extremo=4.8+lado*4.57
  const centro=4.8+lado*2.86
  // Las guías salen de la jardinera de la cornisa y caen sobre los pilares.
  for(let i=0;i<18;i++){
   let z=extremo-lado*i*.105
   let r=.35-i*.009
   const pie=[-.16-azar()*.12,3.38,z]
   mata(...pie,r,hojas,12)
   if(!abandonada&&i%3===0)flor(pie,-.29,3.53,z,.118,i%2?0xe5bcff:0xfbe3d1)
  }
  for(let i=0;i<12;i++){
   let largo=i<3?(abandonada?2.33:1.1):(.16+azar()*.68)*(1-i/16)
   let z=extremo-lado*i*.135
   let fondo=i<3?-.39:-.35
   let anterior=[-.24,3.38,z]
   for(let j=0;j<largo;j+=.065){
    let t=1-j/largo
    const x=fondo-.056*Math.cos(j*9),u=z+.061*Math.sin(j*7+i)
    const nudo=[x,3.39-j,u]
    tallo(anterior,nudo,.006)
    anterior=nudo
    const r=.085+t*.11
    const tono=hojas[(i+Math.round(j*31))%hojas.length]
    for(const s of [-1,1])lamina(x,3.39-j,u,pi+s*(.6+azar()),-1+azar()*.9,r,r*.4,tono)
    if(!abandonada&&i%2===0&&j>.16){
     const l=.033+.056*t
     tallo(nudo,[x-.082,3.37-j,u],.0035)
     for(let k=0;k<3;k++)lamina(x-.082,3.37-j,u,k*2.09,-.83,l,l*.5,k===1?0xc7a2e1:0x8f69b6)
    }
   }
  }
  for(let i=0;i<26;i++){
   const z=centro-1.285+i*.103
   const r=.18+azar()*.087
   mata(-.2,.348,z,r,abandonada&&i%3?ocre:hojas,8)
   if(abandonada){
    if(azar()<.38)mata(-.286-azar()*.19,.012,z,.087+azar()*.12,ocre,4)
    continue
   }
   const color=[0xf2b349,0xe97574,0xffefe2,0xe9809c][Math.floor(i/4)%4]
   const pie=[-.2,.348,z]
   flor(pie,-.24,.349+r*.74,z,.075+azar()*.032,color)
   if(i%3===1)flor(pie,-.33,.452,z+.042,.067,0xffeee5)
   if(azar()<.28){
    const n=2+Math.floor(azar()*3)
    for(let j=0;j<n;j++)lamina(-.345,.322-j*.05,z,pi+.59*(j%2?1:-1),-.88,.118,.042,hojas[j])
   }
  }
  if(abandonada){
   for(let i=0;i<26;i++){
    const z=centro-1.5+azar()*3
    const x=-.9-azar()*.67
    lamina(x,.015,z,azar()*6.28,.044,.077+azar()*.09,.043,ocre[i%4],.03)
   }
  }
 }
 return volcar()
}
