import {CatmullRomCurve3,Vector3} from 'three'

// La junta y la silicona comparten los mismos anillos de la curva. Guardar
// cobertura por tramo permite empezar por cualquier extremo y repasar huecos.
export const tramos=64
export const fisura=new CatmullRomCurve3([
 [-.205,.022],[-.179,.015],[-.139,-.024],[-.115,-.006],[-.099,-.009],
 [-.074,.054],[-.056,.032],[-.04,.033],[0,0],[.031,.012],
 [.042,-.015],[.064,-.022],[.079,-.052],[.121,-.024],
 [.139,-.028],[.152,-.017],[.194,-.052]
].map(([x,z])=>new Vector3(x,0,z)),false,'catmullrom',.14)
export const muestras=fisura.getSpacedPoints(tramos)
export const vacia='0'.repeat(tramos),completa='1'.repeat(tramos)
export function cobertura(t){
 if(t.sello)return completa
 return typeof t.trazo==='string'&&t.trazo.length===tramos?t.trazo:vacia
}
export function avance(t){
 const estado=cobertura(t)
 let n=0
 for(let i=0;i<tramos;i++)if(estado[i]==='1')n++
 return n
}

// Distancia al segmento dibujado entre dos eventos consecutivos, en píxeles
// de la pantalla. No unir dos arrastres ni rellenar lo que se saltó en un giro.
export function trazar(t,puntos,desde,hasta,radio){
 const dx=hasta.x-desde.x,dy=hasta.y-desde.y,l2=dx*dx+dy*dy
 if(t.sello||!l2)return false
 const estado=cobertura(t).split('')
 let cambio=false
 for(let i=0;i<tramos;i++){
  if(estado[i]==='1')continue
  const a=puntos[i],b=puntos[i+1]
  const x=(a.x+b.x)/2-desde.x,y=(a.y+b.y)/2-desde.y
  const u=Math.max(0,Math.min(1,(x*dx+y*dy)/l2))
  if((x-u*dx)**2+(y-u*dy)**2>radio*radio)continue
  estado[i]='1';cambio=true
 }
 if(cambio)t.trazo=estado.join('')
 return cambio
}
