import {Box3,Matrix4,Mesh,Ray,Vector3} from 'three'

// Las bandas botánicas ya están ordenadas por órgano. Descartar bloques
// contiguos conserva tanto los índices de cosecha como el orden de los impactos.
const bloque=48*3
export function acelerarSeleccion(raiz){
 raiz.traverse(m=>{
  if(!m.isMesh||m.raycast!==Mesh.prototype.raycast||m.isInstancedMesh)return
  const geo=m.geometry,ix=geo.index
  if(!ix||ix.count<12*bloque||geo.morphTargetsRelative)return
  const posiciones=[geo.attributes.position,...(geo.morphAttributes.position||[])]
  // El crecimiento interpola entre dos posiciones absolutas. La envolvente
  // de ambos extremos cubre también las poses intermedias.
  if(posiciones.length>2)return
  const punto=new Vector3(),cajas=[],limite=geo.userData.indicesCerca??ix.count
  for(let i=0;i<limite;i+=bloque){
   const caja=new Box3(),fin=Math.min(i+bloque,limite)
   for(const a of posiciones)for(let j=i;j<fin;j++)
    caja.expandByPoint(punto.fromBufferAttribute(a,ix.getX(j)))
   cajas.push(caja)
  }
  // Las guías colgantes actualizan solo algunos tramos de la misma malla.
  // Una punta debe seguir siendo seleccionable después de desplegarse.
  for(const {cara,hasta,destino} of m.userData.tramos||[]){
   if(!destino)continue
   for(let i=Math.floor(cara*3/bloque);i<Math.ceil(hasta*3/bloque);i++)cajas[i].union(destino)
  }
  const entrada=new Vector3(),local=new Ray(),inversa=new Matrix4(),total=new Box3()
  for(const caja of cajas)total.union(caja)
  const original=m.raycast
  m.raycast=function(ray,hits){
   const {start,count}=geo.drawRange
   if(this.geometry!==geo||start!==0||count!==(geo.userData.indicesCerca??Infinity))return original.call(this,ray,hits)
   local.copy(ray.ray).applyMatrix4(inversa.copy(this.matrixWorld).invert())
   if(!total.containsPoint(local.origin)){
    if(!local.intersectBox(total,entrada))return
    if(entrada.applyMatrix4(this.matrixWorld).distanceToSquared(ray.ray.origin)>ray.far**2)return
   }
   try{
    for(let i=0;i<cajas.length;i++){
     if(!local.intersectsBox(cajas[i]))continue
     const inicio=i
     while(i+1<cajas.length&&local.intersectsBox(cajas[i+1]))i++
     geo.setDrawRange(inicio*bloque,Math.min((i-inicio+1)*bloque,limite-inicio*bloque))
     original.call(this,ray,hits)
    }
   }finally{geo.setDrawRange(start,count)}
  }
 })
}
