import {Color} from 'three'

// Componente de luz difusa que queda en las hojas incluso cuando otra lámpara
// ocupa el foco dinámico. Los materiales de tejido son propios de cada ejemplar.
export function reflejos(vistos){
 const activos=new Map(),tono=new Color(),reflejo=new Color()
 function soltar(k,datos){
  for(const [m,base,tinte] of datos.materiales){
   m.emissive.copy(base);m.color.copy(tinte)
  }
  activos.delete(k)
 }
 function actualizar(fuentes){
  for(const datos of activos.values())datos.usado=false
  for(const {l,tono:color,fuerza} of fuentes){
   for(const k of l.celdas){
    const vista=vistos.get(k)
    if(!vista)continue
    let datos=activos.get(k)
    if(datos?.vista!==vista){
     if(datos)soltar(k,datos)
     const materiales=new Map()
     for(const planta of vista.ejemplares.values())planta.traverse(o=>{
      const m=o.material
      if(m?.vertexColors&&m.emissive&&!o.userData.compartido&&!materiales.has(m))
       materiales.set(m,[m,m.emissive.clone(),m.color.clone()])
     })
     datos={vista,materiales:[...materiales.values()]}
     activos.set(k,datos)
    }
    datos.usado=true
    const fuerzaLocal=fuerza*Math.min(1.4,(l.equipo==='pinza'?.44:.9)/l.altura)
    if(datos.color===color&&datos.fuerza===fuerzaLocal)continue
    datos.color=color;datos.fuerza=fuerzaLocal
    tono.setHex(color)
    for(const [m,base,tinte] of datos.materiales){
     m.emissive.copy(base).add(reflejo.copy(tono).multiplyScalar(.052*fuerzaLocal))
     m.color.copy(tinte).multiplyScalar(1-.23*fuerzaLocal).add(reflejo.copy(tono).multiplyScalar(.48*fuerzaLocal))
    }
   }
  }
  for(const [k,datos] of activos)if(!datos.usado)soltar(k,datos)
 }
 return actualizar
}
