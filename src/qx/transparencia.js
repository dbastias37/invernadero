import * as T from 'three'

// Los tintes del guante y la manga comparten material con el barrio.
// Aislarlo una vez por acabado, también para las manos que se crean al equipar.
export function crearTransparenciaBrazos(){
 const copias=new Map()
 const profundidad=new T.MeshBasicMaterial({transparent:true,colorWrite:false,visible:false})
 let opacidad=1
 function aplicar(mat){
  mat.visible=opacidad>0
  mat.opacity=opacidad
  if(mat.transparent!==profundidad.visible){
   mat.transparent=profundidad.visible
   mat.needsUpdate=true
  }
 }
 function ajustar(porcentaje){
  opacidad=(100-porcentaje)/100
  profundidad.visible=opacidad>0&&opacidad<1
  for(const mat of copias.values())aplicar(mat)
 }
 function vincular(malla){
  const original=malla.material
  if(!copias.has(original)){
   const copia=original.clone()
   aplicar(copia)
   copias.set(original,copia)
  }
  malla.material=copias.get(original)
  // Primero guardar solo la superficie más próxima. Así los dedos, puños
  // y codos superpuestos no oscurecen la imagen al mezclar varias capas.
  const frente=new T.Mesh(malla.geometry,profundidad)
  frente.frustumCulled=malla.frustumCulled
  frente.raycast=()=>{}
  frente.renderOrder=20
  malla.renderOrder=21
  malla.add(frente)
 }
 return {vincular,ajustar}
}

export const brazosJugador=crearTransparenciaBrazos()
