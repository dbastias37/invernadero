import {Vector3} from 'three'

// El visor, el autofoco y el negativo comparten el mismo campo óptico.
export const formato=vertical=>vertical?3/4:4/3
export const recorte=(aspecto,vertical)=>.8*Math.min(1,aspecto/formato(vertical))
export function camaraFoto(cam,vertical=false,h=recorte(cam.aspect,vertical)){
 const foto=cam.clone()
 foto.aspect=formato(vertical)
 foto.zoom=cam.zoom/h
 foto.updateProjectionMatrix()
 foto.updateMatrixWorld()
 return foto
}
// El centro de la toma debe mirar hacia dentro del salón, también
// cuando la cámara está junto al ventanal o la puerta de la calle.
export function vistaSalon(cam,p){
 const dentro=({x,z})=>x>=0&&x<8.4&&z>=0&&z<=9.6
 if(!p||!dentro(p))return false
 const eje=cam.getWorldDirection(new Vector3())
 return Math.abs(eje.y)<.86&&dentro(eje.multiplyScalar(.9).add(cam.position))
}
const libre={tipo:'escena',desde:0,hasta:0}
export function encuadrar(cam,plantas,apuntada,distancia,modo='auto',vertical=false,h=recorte(cam.aspect,vertical)){
 if(modo==='escena'||!plantas.length)return libre
 const w=h*formato(vertical)/cam.aspect
 const eje=cam.getWorldDirection(new Vector3())
 const vistas=[]
 for(const p of plantas){
  const q=p.centro.clone().applyMatrix4(cam.matrixWorldInverse)
  const z=-q.z
  if(z<=cam.near)continue
  q.applyMatrix4(cam.projectionMatrix)
  const x=q.x/w,y=q.y/h,radio=Math.max(Math.abs(x),Math.abs(y))
  const directa=!p.vitrina&&p.id===apuntada?.id
  if(!directa&&radio>1)continue
  const t=p.tamano
  const fondo=(Math.abs(eje.x)*t.x+Math.abs(eje.y)*t.y+Math.abs(eje.z)*t.z)*.5
  const alto=Math.max(t.x,t.y,t.z)*cam.projectionMatrix.elements[5]/(2*z*h)
  // No elegir las plantas del otro lado de una pared o un mueble.
  if(!directa&&distancia<z-fondo-.32)continue
  vistas.push({p,z,fondo,alto,radio,directa})
 }
 const centro=vistas.find(v=>v.directa)??vistas.sort((a,b)=>a.radio-b.radio)[0]
 if(!centro||(!centro.directa&&modo==='auto'&&(centro.radio>.53||centro.alto<.055)))return libre
 const {p,z,alto}=centro
 // Un cultivo que llena el encuadre tiene prioridad sobre los ejemplares
 // que apenas asoman. En un plano abierto enfocar ambas filas del bancal.
 const grupo=vistas.filter(v=>v===centro||modo==='conjunto'||
  (v.radio<=.92&&Math.abs(v.z-z)<Math.max(.65,z*.32)&&v.alto>=.045))
 const conjunto=grupo.length>1&&(modo==='conjunto'||(modo==='auto'&&
  (!centro.directa||alto<.5&&(grupo.length>=3||grupo.some(v=>v!==centro&&v.radio<.66)))))
 // En las vistas de la tienda, una maceta pequeña al fondo no debe
 // adueñarse de la foto ni añadir una entrada al historial de la especie.
 if(modo==='auto'&&!conjunto&&!centro.directa&&(alto<.15||centro.radio>alto*1.2))return libre
 const elegidas=conjunto?grupo:[centro]
 let desde=Infinity,hasta=0
 for(const v of elegidas){
  const mitad=Math.max(.02,v.fondo*(conjunto?.94:.76))
  desde=Math.min(desde,v.z-mitad)
  hasta=Math.max(hasta,v.z+mitad)
  // Incluir el pie del tiesto, con su orientación real respecto del sensor.
  if(!v.p.bancal){
   const base=v.p.raiz.parent?.parent
   if(base){
    const pie=base.getWorldPosition(new Vector3()).sub(cam.position).dot(eje)
    if(Math.abs(pie-v.z)<.75){
     desde=Math.min(desde,pie-.032);hasta=Math.max(hasta,pie+.032)
    }
   }
  }
 }
 return {tipo:conjunto?'conjunto':'planta',cantidad:elegidas.length,planta:p,
  desde:Math.max(cam.near,desde),hasta}
}
