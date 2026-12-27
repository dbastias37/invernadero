import {Vector3,BufferAttribute} from 'three'
import {cuadriculas} from '../estudio/malla.js'

// Referencias débiles. Las hojas reutilizan la descripción de su contorno
// para el modo foto, sin generar vértices ni texturas durante el recorrido.
export const ejemplaresFoto=new WeakMap(),laminasFoto=new WeakMap()

// Un segundo intervalo de índices reutiliza los vértices, colores y destinos
// de crecimiento. Cambiar de distancia no crea mallas ni dispara subidas a GPU.
function preparar(geo){
 const bandas=cuadriculas.get(geo)
 if(!bandas)return
 cuadriculas.delete(geo)
 const hojas=bandas.filter(b=>!b.ocupada&&(b.cerrar?b.n>=4&&b.m>=6&&b.n<=18&&b.m<=14:b.n>=3&&b.m>=3))
 if(hojas.length)laminasFoto.set(geo,hojas)
 const cerca=geo.index.array
 if(cerca.length<1800)return
 const lejos=[]
 let i=0
 for(const {b,n,m,cerrar,perfil,manual,ocupada,fin=b+(n+1)*m,simplificar} of bandas){
  if(manual)continue
  // Conservar cualquier triángulo hecho a mano y los bordes recortados
  // contra el sustrato. Solo simplificamos cuadrículas completas.
  while(i<cerca.length&&cerca[i]<b)lejos.push(cerca[i++],cerca[i++],cerca[i++])
  const inicio=i
  while(i<cerca.length&&cerca[i]<fin)i+=3
  if(simplificar){
   simplificar(lejos,b,fin,bandas.retirados)
   continue
  }
  const columnas=cerrar?m:m-1
  if(ocupada||i-inicio!==n*columnas*6||n<2){
   for(let j=inicio;j<i;j++)lejos.push(cerca[j])
   continue
  }
  // Los anillos intermedios definen la silueta del fruto y la curvatura
  // de su pedicelo. La reducción de hojas omitiría su zona más ancha.
  const fruto=perfil==='fruto',ramal=perfil==='pedicelo'
  const filas=ramal?n:fruto?Math.min(n,Math.max(10,2*Math.ceil(n/6))):Math.ceil(n/3)
  const cols=Math.min(columnas,Math.max(fruto?16:cerrar?4:2,Math.ceil(columnas/2)))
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
 grupo.traverse(n=>{if(n.isMesh&&!n.isInstancedMesh&&!n.userData.maleza&&preparar(n.geometry))mallas.push(n.geometry)})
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
