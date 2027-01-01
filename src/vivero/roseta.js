import {Vector3} from 'three'

// Cota del radio en ambas poses de crecimiento, incluido el vaivén máximo.
// Una combinación lineal de las poses sigue dentro de la misma envolvente.
export function medirRoseta(g){
 let radio=0,alto=0,minimo=Infinity,maximo=-Infinity
 for(const a of [g.attributes.position,...g.morphAttributes.position??[]]){
  for(let i=0;i<a.count;i++){
   const y=a.getY(i)
   radio=Math.max(radio,Math.hypot(a.getX(i),a.getZ(i))+.046*Math.abs(y))
   alto=Math.max(alto,Math.abs(y))
   minimo=Math.min(minimo,y);maximo=Math.max(maximo,y)
  }
 }
 return {radio,alto,minimo,maximo}
}

const eje=new Vector3(),local=new Vector3()
// La fila cero de roces almacena la matriz simétrica de la roseta en XZ.
// Al acercar macetas cada una ocupa su lado del plano de contacto. Con
// varios vecinos, el segundo límite más exigente acota el eje transversal.
export function acomodarRosetas(plantas){
 for(const b of plantas){
  const {roseta:a,roces,mano}=b.piel
  if(!a||!a.visible)continue
  const m=a.matriz.elements
  let menor=1,otro=1,x=1,z=0
  for(const q of plantas){
   const d=q.piel.roseta
   if(!d||d===a||!d.visible||q.piel.mano!==mano)continue
   const n=d.matriz.elements
   if(a.origen.y+a.maximo*m[5]<d.origen.y+d.minimo*n[5]||
      d.origen.y+d.maximo*n[5]<a.origen.y+a.minimo*m[5])continue
   eje.subVectors(d.origen,a.origen);eje.y=0
   const distancia=eje.length()
   if(distancia<1e-6)continue
   eje.divideScalar(distancia)
   local.set(eje.x*m[0]+eje.z*m[2],eje.x*m[4]+eje.z*m[6],eje.x*m[8]+eje.z*m[10])
   const norma=Math.hypot(local.x,local.z)
   const vecino=d.radio*Math.hypot(eje.x*n[0]+eje.z*n[2],eje.x*n[8]+eje.z*n[10])
   const margen=.001+Math.abs(local.y)*a.alto+Math.abs(eje.x*n[4]+eje.z*n[6])*d.alto
   const factor=Math.max(.001,(distancia-margen)/(a.radio*norma+vecino))
   if(factor>=otro||!norma)continue
   if(factor<menor){
    otro=menor;menor=factor;x=local.x/norma;z=local.z/norma
   }else otro=factor
  }
  roces[0]=otro+(menor-otro)*x*x
  roces[1]=(menor-otro)*x*z
  roces[2]=otro+(menor-otro)*z*z
 }
}

// Mantener el orden de las capas bajo el viento mediante una cizalla común
// al limbo y su inserción. La transformación es invertible y conserva las
// separaciones tanto en las caras de la hoja como en el pase de sombras.
export const moverRoseta=`
  transformed.xz+=.045*transformed.y*aireVivero.xy/(1.+length(aireVivero.xy));
  transformed.xz=mat2(roces[0].xy,roces[0].yz)*transformed.xz;
`
export function puntoRoseta(b,p){
 const {aire,piel:{roces:r}}=b
 const f=.045*p.y/(1+Math.hypot(aire.x,aire.y))
 const x=p.x+f*aire.x,z=p.z+f*aire.y
 p.x=r[0]*x+r[1]*z;p.z=r[1]*x+r[2]*z
 return p
}
