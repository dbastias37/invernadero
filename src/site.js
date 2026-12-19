// La instalación pertenece a esta sucursal. Guardar también los apoyos evita
// reponer, al abrir el HTML, un mueble en el espacio que ocupó la pileta.
const key='invernadero.segunda-hoja.t1.instalacion.v1'
export function installation(objects,scene){
 const sink=objects.get('agua')
 const items=[...objects.values()],provisional=key+'.vivero'
 function save(){
  if(!sink.fixed&&!items.some(o=>o.sembrado))return
  const layout=items.map(({id,node,parent,level,reserva})=>[id,parent?.id??null,level,...(reserva||node).position.toArray(),(reserva||node).rotation.y])
  try{localStorage.setItem(sink.fixed?key:provisional,JSON.stringify(layout));if(sink.fixed)localStorage.removeItem(provisional)}catch{/* Archivo local sin almacenamiento. Se mantiene durante la sesión. */}
 }
 function restore(){
  let data,fija
  try{const previa=localStorage.getItem(key);fija=!!previa;data=JSON.parse(previa||localStorage.getItem(provisional))}catch{return}
  if(!Array.isArray(data)||data.length!==items.length||data.some(a=>!Array.isArray(a)||a.length!==7))return
  const graph=new Map(data.map(([id,parent])=>[id,parent]))
  if(graph.size!==items.length)return
  for(const [id,parent,level,x,y,z,angle] of data){
   const o=objects.get(id),base=objects.get(parent)
   if(!o||![x,y,z,angle].every(Number.isFinite)||!Number.isInteger(level))return
   if(parent===null){
    if(y!==0||level!==0||x<=0||x>=20.4||z<=0||z>=9.6)return
   }else if(o.kind==='large'||!base?.shelves[level]||base.shelves[level].y!==y)return
   const seen=new Set([id])
   for(let p=parent;p!=null;p=graph.get(p)){
    if(seen.has(p))return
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
  sink.fixed=fija
  scene.updateMatrixWorld(true)
 }
 restore()
 return {sink,save}
}
