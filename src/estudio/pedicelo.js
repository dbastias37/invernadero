import {v,y,offset,cos,sin,PI} from './malla.js'
import {eje} from './organos.js'

// Un cuarto de elipse con una pequeña elevación en la base. La curvatura
// empieza en el propio nudo y la tangente termina vertical sobre el cáliz.
// El giro lateral reparte la flexión en dos planos. Se anula junto con
// su derivada en la punta para no desviar la inserción en el fruto.
export function pedicelo(m,p,q,radio,color,alzada=.18,pasos=8,giro=.075,tangente){
 const d=q.clone().sub(p),alto=d.y
 d.y=0
 const arco=d.length()*alzada,normal=v(-d.z,0,d.x)
 // La última baya es la continuación del raquis y hereda su tangente.
 const control=tangente?.clone().normalize().multiplyScalar(p.distanceTo(q)*.4)
 const guia=eje(pasos,u=>{
  if(!u)return p
  if(u===1)return q
  if(control){
   const w=1-u
   return offset(p.clone().lerp(q,u*u*(3-2*u)),control,3*u*w*w,y,-alto*u*u*w)
  }
  const a=u*PI/2,s=sin(a),c=cos(a)
  return offset(p,d,s,y,alto*(1-c)+arco*s*c,normal,giro*2.598*s*c*c)
 })
 m.tallo(guia.path,radio,color,radio*.72,7,'pedicelo')
 return guia
}

// El fruto cuelga desde su polo superior. Se muestrea el ecuador incluso
// en las bayas pequeñas para conservar el diámetro al cambiar de distancia.
export function baya(m,q,R,H,color,lados=12){
 m.banda(lados===8?6:8,lados,(u,a)=>{
  const h=cos(PI*u),r=R*sin(PI*u)
  m.punto(v(q.x+r*cos(a),q.y-H*(1-h),q.z+r*sin(a)),color,.86+.14*h)
 },true,'fruto')
}
