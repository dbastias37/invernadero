import * as T from 'three'
import {animadora} from './movimiento.js'
import {rasgos} from './escultura.js'
import {pielActiva} from './pielActiva.js'
import {volumen} from './volumen.js'
import {fibras} from './fibras.js'

// Los subpasos resuelven los contactos a 60 Hz. Sólo la última pose de
// cada cuadro necesita deformar la malla visible y transportar el pelo.
export function equilibrio(densidad=1){
 const rig=animadora(),rostro=rasgos(rig),{cuerpo,aplicar}=pielActiva(rig)
 const caras=rig.m.geometry.index.array
 rig.volumen=(a,p,post)=>volumen(a,p,post,caras)
 const {fibras:pelo,peinar}=fibras(rig,cuerpo,densidad)
 const total=pelo.geometry.instanceCount
 const matriz=new T.Matrix4(),vista=new T.Frustum(),zona=new T.Sphere(new T.Vector3(),.68)
 const centro=zona.center
 cuerpo.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,20,0),68)
 pelo.geometry.boundingSphere=cuerpo.geometry.boundingSphere
 cuerpo.frustumCulled=pelo.frustumCulled=true
 let ultima,actual,peinada
 function paso(dt,id,ctx){
  actual=rig.paso(dt,id,ctx)
  return actual
 }
 function actualizar(cam,alto=720){
  if(!actual)return
  let d=0
  if(cam){
   cam.updateWorldMatrix(true,false)
   centro.copy(rig.gato.position);centro.y+=.2
   d=centro.distanceTo(cam.position)
   vista.setFromProjectionMatrix(matriz.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  }
  const visible=!cam||vista.intersectsSphere(zona)
  cuerpo.castShadow=d<7&&(visible||d<3)
  // Una fibra mide sólo milímetros. Con un encuadre amplio la textura
  // conserva las manchas y el pelo de la silueta sería subpíxel.
  const pixeles=cam?.isPerspectiveCamera ? .22*alto*Math.abs(cam.projectionMatrix.elements[5])/Math.max(.1,d):Infinity
  const detalle=T.MathUtils.smoothstep(pixeles,95,380)
  rig.cara.visible=pixeles>14
  pelo.visible=visible&&detalle>.006
  pelo.geometry.instanceCount=Math.floor(total*detalle)
  if(!visible&&!cuerpo.castShadow)return
  if(ultima!==actual){
   rostro()
   aplicar(actual)
   ultima=actual
  }
  if(pelo.visible&&peinada!==actual){
   peinar(actual);peinada=actual
  }
 }
 return {...rig,paso,cuerpo,actualizar,pelo}
}
