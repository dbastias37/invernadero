// Cada malla botánica conserva su propia pigmentación. Sólo se alteran los
// vértices verdes. Retirar la causa permite ver cómo recupera el color.
const anteriores=new WeakMap()
export function mostrarSintomas(raiz,grado){
 if(!raiz)return
 const paso=Math.round(grado*20)/20||0
 const actual=anteriores.get(raiz)
 if((actual?.grado||0)===paso)return
 const datos=actual||{escala:raiz.scale.clone(),tejidos:[]}
 if(!actual){
  raiz.traverse(o=>{
   if(o.isInstancedMesh||o.userData.zona)return
   const atributo=o.geometry?.attributes?.color
   if(!atributo||atributo.itemSize!==3)return
   datos.tejidos.push({atributo,pos:o.geometry.attributes.position,base:atributo.array.slice()})
  })
  anteriores.set(raiz,datos)
 }
 datos.grado=paso
 raiz.scale.copy(datos.escala)
 if(paso<0)raiz.scale.multiply({x:1+paso*.15,y:1-paso*.19,z:1+paso*.15})
 for(const {atributo,pos,base} of datos.tejidos){
  const c=atributo.array
  c.set(base)
  if(paso)for(let i=0;i<c.length;i+=3){
   if(c[i+1]<c[i]*1.03||c[i+1]<c[i+2]*1.05)continue
   const j=i/3,y=pos.getY(j)
   if(y<0)continue
   if(paso<0){
    // Falta de luz. El follaje se vuelve menos saturado y el tallo se estira.
    c[i]+=(.15-c[i])*(-paso)
    c[i+1]+=(.32-c[i+1])*(-paso)
    c[i+2]+=(.13-c[i+2])*(-paso)
   }else{
    // Primero palidez y después manchas secas en las zonas expuestas.
    const mancha=Math.sin(pos.getX(j)*127+y*65)+Math.cos(pos.getZ(j)*115-y*40)
    const seco=paso>.57&&mancha>2.36-paso*1.9
    const k=seco?paso:Math.min(.75,paso)
    c[i]+=((seco?.34:.82)-c[i])*k
    c[i+1]+=((seco?.11:.75)-c[i+1])*k
    c[i+2]+=((seco?.015:.34)-c[i+2])*k
   }
  }
  atributo.needsUpdate=true
 }
 if(!paso)anteriores.delete(raiz)
}
