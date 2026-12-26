import {pilasValidas} from './feria/pilas.js'
import {clavePlano} from './campana/espacios.js'
import {esExterior} from './feria/catalogo.js'
import {cambiarLocal,fijos,footprint,overlap,rect,validGround} from './physics.js'
import {locales,nombreSede,ubicar} from './barrios/plantas.js'
// El recorrido conserva su distribución de prueba. Cada licencia inicial
// obtiene su propia planta del local, aun antes de conectar el lavadero.
export function installation(objects,scene){
 const sink=objects.get('agua'),items=[...objects.values()]
 let id='',clave='',sede='hoja'
 const plantilla=()=>items.map(({id,node,parent,level})=>[id,parent?.id??null,level,...node.position.toArray(),node.rotation.y])
 const inicio=plantilla()
 let memoria=null
 function save(){
  if(!sink.fixed&&!id&&!items.some(o=>o.sembrado))return
  const plano=plantilla()
  memoria=id?{plano,fija:!!sink.fixed,planta:sede}:plano
  if(id.startsWith('ensayo-feria'))return
  try{
   if(!id&&!sink.fixed)localStorage.setItem(clave+'.vivero',JSON.stringify(memoria))
   else {localStorage.setItem(clave,JSON.stringify(memoria));if(!id)localStorage.removeItem(clave+'.vivero')}
  }catch{return false}
 }
 function aplicar(data,fija){
  if(!Array.isArray(data)||data.some(a=>!Array.isArray(a)||a.length!==7))return false
  if(data.length<items.length){
   // Los objetos adquiribles del taller no figuraban en los planos antiguos.
   // Preservar los apoyos registrados y completar solo las piezas opcionales.
   const ids=new Set(data.map(a=>a[0]))
   data=data.concat(inicio.filter(([id])=>objects.get(id).ampliable&&!ids.has(id)))
  }
  if(data.length!==items.length)return false
  const graph=new Map(data.map(([id,parent])=>[id,parent]))
  if(graph.size!==items.length||!pilasValidas(data))return false
  for(const [id,parent,level,x,y,z,angle] of data){
   const o=objects.get(id),base=objects.get(parent)
   if(!o||![x,y,z,angle].every(Number.isFinite)||!Number.isInteger(level))return false
   if(parent===null){
    if(y!==0||level!==0||(x<=0&&(!esExterior(id)||x< -4.65))||x>=30||z<=0||z>=9.6)return false
   }else if(o.kind==='large'||!base?.shelves[level]||base.shelves[level].y!==y)return false
   const seen=new Set([id])
   for(let p=parent;p!=null;p=graph.get(p)){
    if(seen.has(p))return false
    seen.add(p)
   }
  }
  for(const o of items)o.node.removeFromParent()
  for(const [id,parent,level,x,y,z,angle] of data){
   const o=objects.get(id)
   o.parent=objects.get(parent)??null;o.level=level
   ;(o.parent?.node||scene).add(o.node)
   o.node.position.set(x,y,z);o.node.rotation.set(0,angle,0)
  }
  sink.fixed=fija;scene.updateMatrixWorld(true)
  return true
 }
 // Si había objetos sueltos en el sitio de una obra nueva, desplazarlos
 // junto con sus cargas al primer espacio libre de la misma habitación.
 function despejarObras(){
  const bases=items.filter((o,i)=>{
   if(o.parent||!(o.w>0&&o.d>0))return false
   // Las bases opcionales sin comprar comparten una posición de reserva.
   return !o.ampliable||o.node.position.x!==inicio[i][3]||o.node.position.z!==inicio[i][5]
  })
  const movidas=bases.filter(o=>Object.hasOwn(locales[sede].muebles,o.id)).map(footprint)
  for(const o of bases){
   if(Object.hasOwn(locales[sede].muebles,o.id))continue
   const b=footprint(o)
   if(![...fijos,...movidas].some(t=>overlap(t,b)))continue
   const resto=bases.filter(t=>t!==o).map(footprint),agua=footprint(sink)
   buscar:for(let i=1;i<70;i++)for(let j=0;j<32;j++){
    const a=j*Math.PI/16,x=b.x+.1*i*Math.cos(a),z=b.z+.1*i*Math.sin(a)
    if((x<8.4)!==(b.x<8.4))continue
    const lugar=rect(x,z,b.w,b.d,b.a)
    if(!validGround(lugar,resto,null,o===sink?lugar:agua))continue
    o.node.position.set(x,0,z)
    o.node.updateWorldMatrix(true,true)
    break buscar
   }
  }
 }
 const copias=new Map()
 function seleccionar(nuevo=''){
  if(clave&&memoria&&!id.startsWith('ensayo-feria'))copias.set(clave,{memoria,fija:!!sink.fixed})
  id=nuevo
  sede=nombreSede(id)
  cambiarLocal(sede,!!id)
  scene.plantaLocal?.(sede)
  objects.get('mostrador')?.dimensionar?.(sede)
  clave=id?clavePlano(id):'invernadero.segunda-hoja.t1.instalacion.v1'
  const copia=copias.get(clave)
  memoria=copia?.memoria
  let fija=copia?.fija
  if(!memoria&&!id.startsWith('ensayo-feria'))try{
   const previa=localStorage.getItem(clave)
   fija=!!previa
   memoria=JSON.parse(previa||(!id?localStorage.getItem(clave+'.vivero'):null))
  }catch{}
  let guardado=id?memoria?.plano:memoria
  // Las sedes antiguas usaban el plano de la primera tienda. Reubicar solo
  // sus ocho bases de venta. Las cargas, las macetas y el invernadero se
  // conservan. Las distribuciones nuevas respetan los cambios al volver.
  const anterior=id&&Array.isArray(guardado)&&memoria.planta!==sede&&guardado.every(Array.isArray)
  if(anterior)guardado=ubicar(guardado,sede)
  if(!aplicar(guardado,id?!!memoria?.fija:fija))aplicar(ubicar(inicio,sede),false)
  else if(anterior)despejarObras()
 }
 seleccionar()
 return {sink,save,seleccionar}
}
