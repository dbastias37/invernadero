import {Vector3,BufferAttribute} from 'three'
import {cuadriculas} from '../estudio/malla.js'

// Un segundo intervalo de índices reutiliza los vértices, colores y destinos
// de crecimiento. Cambiar de distancia no crea mallas ni dispara subidas a GPU.
function preparar(geo){
 const bandas=cuadriculas.get(geo)
 if(!bandas)return
 cuadriculas.delete(geo)
 const cerca=geo.index.array
 if(cerca.length<1800)return
 const lejos=[]
 let i=0
 for(const {b,n,m,cerrar,fin=b+(n+1)*m,simplificar} of bandas){
  // Conservar cualquier triángulo hecho a mano y los bordes recortados
  // contra el sustrato. Solo simplificamos cuadrículas completas.
  while(i<cerca.length&&cerca[i]<b)lejos.push(cerca[i++],cerca[i++],cerca[i++])
  const inicio=i,columnas=cerrar?m:m-1
  while(i<cerca.length&&cerca[i]<fin)i+=3
  if(simplificar){
   simplificar(lejos,b,fin)
   continue
  }
  if(i-inicio!==n*columnas*6||n<2){
   for(let j=inicio;j<i;j++)lejos.push(cerca[j])
   continue
  }
  const filas=Math.ceil(n/3),cols=Math.min(columnas,Math.max(cerrar?4:2,Math.ceil(columnas/2)))
  for(let y=0;y<filas;y++){
   const a=b+Math.round(y*n/filas)*m,d=b+Math.round((y+1)*n/filas)*m
   for(let x=0;x<cols;x++){
    const u=Math.round(x*columnas/cols),v=Math.round((x+1)*columnas/cols)%m
    lejos.push(a+u,d+u,d+v,d+v,a+v,a+u)
   }
  }
 }
 while(i<cerca.length)lejos.push(cerca[i++])
 if(lejos.length>cerca.length*.8)return
 const ambos=new cerca.constructor(cerca.length+lejos.length)
 ambos.set(cerca);ambos.set(lejos,cerca.length)
 geo.setIndex(new BufferAttribute(ambos,1))
 geo.userData.indicesCerca=cerca.length
 geo.setDrawRange(0,cerca.length)
 return geo
}
const centro=new Vector3()
export function detalleCultivo(grupo){
 const mallas=[]
 grupo.traverse(n=>{if(n.isMesh&&preparar(n.geometry))mallas.push(n.geometry)})
 let lejano=false
 return camara=>{
  if(!mallas.length)return
  // Dos umbrales evitan alternar en el borde con el vaivén al caminar.
  const d=grupo.getWorldPosition(centro).distanceToSquared(camara.position)
  if(lejano?d>2.15**2:d<2.6**2)return
  lejano=!lejano
  for(const geo of mallas){
   const total=geo.userData.indicesCerca
   if(lejano)geo.setDrawRange(total,geo.index.count-total)
   else geo.setDrawRange(0,total)
  }
 }
}
