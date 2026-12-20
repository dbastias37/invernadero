// El recorrido conserva su distribución de prueba. Cada licencia inicial
// obtiene su propia planta del local, aun antes de conectar el lavadero.
const prefijo='invernadero.segunda-hoja.'
export function installation(objects,scene){
 const sink=objects.get('agua'),items=[...objects.values()]
 let id='',clave=''
 const plantilla=()=>items.map(({id,node,parent,level})=>[id,parent?.id??null,level,...node.position.toArray(),node.rotation.y])
 const inicio=plantilla()
 let memoria=null
 function save(){
  if(!sink.fixed&&!id&&!items.some(o=>o.sembrado))return
  const plano=plantilla()
  memoria=id?{plano,fija:!!sink.fixed}:plano
  try{
   if(!id&&!sink.fixed)localStorage.setItem(clave+'.vivero',JSON.stringify(memoria))
   else {localStorage.setItem(clave,JSON.stringify(memoria));if(!id)localStorage.removeItem(clave+'.vivero')}
  }catch{/* Disponible durante esta visita. */}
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
  if(graph.size!==items.length)return false
  for(const [id,parent,level,x,y,z,angle] of data){
   const o=objects.get(id),base=objects.get(parent)
   if(!o||![x,y,z,angle].every(Number.isFinite)||!Number.isInteger(level))return false
   if(parent===null){
    if(y!==0||level!==0||x<=0||x>=30||z<=0||z>=9.6)return false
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
   o.node.position.set(x,y,z);o.node.rotation.y=angle
  }
  sink.fixed=fija;scene.updateMatrixWorld(true)
  return true
 }
 const copias=new Map()
 function seleccionar(nuevo=''){
  if(clave&&memoria)copias.set(clave,{memoria,fija:!!sink.fixed})
  id=nuevo
  clave=prefijo+(id?'local.'+id:'t1.instalacion.v1')
  const copia=copias.get(clave)
  memoria=copia?.memoria
  let fija=copia?.fija
  if(!memoria)try{
   const previa=localStorage.getItem(clave)
   fija=!!previa
   memoria=JSON.parse(previa||(!id?localStorage.getItem(clave+'.vivero'):null))
  }catch{}
  if(!aplicar(id?memoria?.plano:memoria,id?!!memoria?.fija:fija))aplicar(inicio,false)
 }
 seleccionar()
 return {sink,save,seleccionar}
}
