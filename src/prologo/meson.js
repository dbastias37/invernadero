import {T,group,geom} from '../art.js'
import {house} from '../level.js'
import {rect,overlap,footprint,touches,servicePoint,validGround,connected} from '../physics.js'
import {letra} from '../menu/opciones.js'
import {tipos,valido} from '../bancales/planos.js'

// El plano tiene las piezas del mueble, sin sombras, macetas ni paquete.
// Vive fuera de objects para que nunca colisione ni se guarde como un apoyo.
function proyeccion(scene,mesa){
 const g=group(scene),{w,d,h}=mesa
 g.name='Plano del mesón negro';g.visible=false
 const azul=new T.MeshBasicMaterial({transparent:true,opacity:.47,depthWrite:false})
 const tinta=new T.LineBasicMaterial()
 for(const o of mesa.node.children){
  if(!o.isMesh||o.material.transparent)continue
  const pieza=geom(g,o.geometry,azul)
  pieza.position.copy(o.position);pieza.quaternion.copy(o.quaternion)
  pieza.add(new T.LineSegments(new T.EdgesGeometry(o.geometry,45),tinta))
 }
 const lineas=[]
 for(const y of [.009,h+.003]){
  for(let i=0;i<=6;i++)lineas.push(-w/2+i*w/6,y,-d/2,-w/2+i*w/6,y,d/2)
  for(let i=0;i<=12;i++)lineas.push(-w/2,y,-d/2+i*d/12,w/2,y,-d/2+i*d/12)
 }
 const trama=new T.BufferGeometry()
 trama.setAttribute('position',new T.Float32BufferAttribute(lineas,3))
 g.add(new T.LineSegments(trama,new T.LineBasicMaterial({color:0xeafaff,transparent:true,opacity:.46,depthWrite:false})))
 const marcas=[]
 for(const s of [-1,1])for(const t of [-1,1]){
  const x=s*(w/2+.03),z=t*(d/2+.03)
  marcas.push(x-s*.12,.012,z,x,.012,z,x,.012,z,x,.012,z-t*.12)
 }
 const esquinas=new T.BufferGeometry()
 esquinas.setAttribute('position',new T.Float32BufferAttribute(marcas,3))
 g.add(new T.LineSegments(esquinas,tinta))
 return (b,error)=>{
  g.visible=!!b
  if(!b)return
  g.position.set(b.x,0,b.z);g.rotation.y=b.a
  azul.color.set(error?0xcf3926:0x006aca)
  tinta.color.set(error?0xff976c:0x93faff)
 }
}

export function planoMeson(ctx,mesa,alInstalar){
 const {ctrl,objects,datos,avisar}=ctx,p=ctrl.player,agua=objects.get('agua')
 const tecla=k=>letra(ctx.prefs.teclas[k]||k)
 let mostrar,angulo=0
 const pendiente=()=>!!datos.compras.meson&&!datos.prologo.instalado
 function iniciar(){
  angulo=0
  // Al rescatar una partida, mantener fija la instalación de agua y todos
  // los objetos que cuelgan del mesón. Solo se vuelve a elegir su base.
  if(datos.compras.meson&&datos.prologo.instalado){
   const b=footprint(mesa),grifo=footprint(agua)
   if(overlap(b,grifo)||overlap(b,servicePoint(grifo)))datos.prologo.instalado=false
  }
 }
 function validar(b,confirmar){
  if(b.x-(Math.abs(b.cos)*b.w+Math.abs(b.sin)*b.d)/2<=house.x+.095)return 'Dentro del invernadero'
  if(touches(b,p.x,p.z,.28))return 'Retrocede un paso'
  const grifo=footprint(agua)
  if(overlap(b,grifo,.02)||overlap(b,servicePoint(grifo),.02))return 'Despeja el lavadero y su frente'
  for(const k of tipos){
   const q=datos[k]
   if(valido(q,k)&&overlap(b,rect(q.x,q.z,q.w*.4,q.d*.4),.02))return 'Hay otro plano aquí'
  }
  const otros=ctrl.obstaculos(mesa)
  if(otros.some(o=>overlap(b,o,.015)))return 'Espacio ocupado'
  if(!validGround(b,otros,p,grifo))return 'Deja libres muros y accesos'
  if(confirmar&&!connected([...otros,b],p,grifo))return 'El mesón cortaría el paso'
  return ''
 }
 function proyectar(confirmar=false){
  const r=ctx.ray.ray,{x,y,z}=r.direction
  const horizontal=Math.max(1e-6,Math.hypot(x,z))
  const distancia=y<0?Math.min(3.35,-r.origin.y*horizontal/y):3.35
  const b=rect(r.origin.x+distancia*x/horizontal,r.origin.z+distancia*z/horizontal,mesa.w,mesa.d,angulo)
  const error=validar(b,confirmar)
  mostrar??=proyeccion(ctx.scene,mesa)
  mostrar(b,error)
  return {b,error}
 }
 function instalar(){
  const {b,error}=proyectar(true)
  if(error){avisar(error);ctx.sonido('error');return}
  const anterior=mesa.node.position.clone(),giro=mesa.node.rotation.y
  mesa.node.position.set(b.x,0,b.z);mesa.node.rotation.y=b.a
  // Persistir primero la base. Un plano pendiente puede recuperarse si
  // se interrumpe el guardado entre la distribución y la campaña.
  if(ctrl.guardarDistribucion()===false&&ctx.juego.persistente){
   mesa.node.position.copy(anterior);mesa.node.rotation.y=giro
   avisar('No se pudo guardar el mesón. Libera espacio y vuelve a intentar.')
   return
  }
  datos.prologo.instalado=true;mostrar(null)
  alInstalar()
  ctx.sonido('elegir')
 }
 function foco(){
  const accion=tecla('KeyE'),puerta=ctx.hit()?.door
  if(puerta||p.x<house.x+.1){
   mostrar?.(null)
   const texto=puerta?accion+' · '+(ctrl.actuators[puerta].target?'Cerrar':'Abrir')+' puerta':ctx.prologo?.llevando?'Lleva la caja y el plano al invernadero':'Lleva el plano del mesón al invernadero'
   return {id:'llevar-meson',texto,usar:()=>puerta?ctrl.dispatch({door:puerta}):avisar(texto)}
  }
  if(ctx.ray.ray.direction.y>.12){
   mostrar?.(null)
   return {id:'buscar-piso',movimiento:globalThis.document?.pointerLockElement?'mirar':'abajo',texto:'Baja la mirada para colocar el mesón'}
  }
  const {error}=proyectar()
  return {id:'instalar-meson',usar:instalar,
   texto:(error?'Busca piso libre':'Apunta al piso')+'  ·  '+tecla('KeyR')+' girar'+(error?'':'  ·  '+accion+' instalar'),
   plano:{nombre:'Mesón negro',medidas:'120 × 60 cm',capacidad:'Invernadero',detalle:error||'Espacio libre',error:!!error}}
 }
 return {iniciar,pendiente,foco,girar(){angulo=(angulo+Math.PI/2)%(2*Math.PI)},salir(){mostrar?.(null)}}
}
