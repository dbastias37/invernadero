import {precioVenta} from '../agenda/comercio.js'
import {presentarLote} from '../feria/cosecha2.js'
import {tipos,contenido} from '../cosechas/modelos.js'
import {T,box,group,tube,ball,batch,sign,writing,ivory,green} from '../art.js'
import {crearEtiqueta} from '../precios/etiqueta.js'
import {precioValido} from '../precios/mercado.js'

export function soporte(o){while(o?.parent)o=o.parent;return o}
export function mostrada(o){
 if(o?.jardin)return o.parent.node.visible&&o.parent.node.position.x<8.4
 if(o?.aerea)return o.salon&&o.slot.visible
 const raiz=soporte(o)
 return !!o?.parent&&raiz.node.visible&&['exhibidor','repisa','vitrina','caja'].includes(raiz.type)&&raiz.node.position.x<8.4
}
export function angulo(o,camara){
 const pos=o.node.getWorldPosition(new T.Vector3())
 let giro=0
 if(o.aerea&&!o.jardin)giro=o.slot.parent.rotation.y
 else for(let p=o;p;p=p.parent)giro+=p.node.rotation.y
 return Math.atan2(camara.position.x-pos.x,camara.position.z-pos.z)-giro
}
export function acercarse(o){
 if(o?.jardin){
  const g=o.parent.node,p=g.localToWorld(new T.Vector3(0,0,.85))
  return {lugar:o.id,x:p.x,z:p.z,angulo:g.rotation.y+Math.PI}
 }
 if(o?.aerea){
  const p=o.node.getWorldPosition(new T.Vector3()),d=p.z>4.8?-1:1
  return {lugar:o.id,x:p.x,z:p.z+d*.83,angulo:d>0?Math.PI:0}
 }
 const m=soporte(o),p=o.parent.node.localToWorld(o.node.position.clone())
 const centro=m.node.position,a=m.node.rotation.y
 const dx=p.x-centro.x,dz=p.z-centro.z
 const x=dx*Math.cos(a)-dz*Math.sin(a),z=dx*Math.sin(a)+dz*Math.cos(a)
 const largo=m.w>m.d
 const lado=largo?Math.sign(z||1):Math.sign(x||1)
 const local=new T.Vector3(largo?x:(m.w/2+.5)*(m.type==='vitrina'?1:lado),0,
  largo?(m.d/2+.5)*(m.type==='repisa'?1:lado):z)
 const mundo=m.node.localToWorld(local)
 return {lugar:o.id,x:mundo.x,z:mundo.z,angulo:Math.atan2(p.x-mundo.x,p.z-mundo.z)}
}
// El plano guarda la transformación local de la maceta. El anclaje de las
// manos la compensa sin cambiar esas coordenadas, la poda ni el recipiente.
export function llevarMaceta(o,carga,renderer){
 const origen=o.node.parent
 const inicio=o.node.getWorldPosition(new T.Vector3())
 const giro=o.node.getWorldQuaternion(new T.Quaternion())
 const agarre=new T.Group(),base=new T.Group(),neutro=new T.Quaternion()
 carga.add(agarre);agarre.add(base)
 base.matrixAutoUpdate=false
 base.matrix.copy(o.node.matrix).invert()
 base.add(o.node)
 o.enConsulta=true
 const sombra=o.shade.visible
 o.shade.visible=false
 renderer.shadowMap.needsUpdate=true
 let avance=0
 function paso(dt){
  if(avance===1)return
  avance=Math.min(1,avance+dt/.45)
  const t=avance*avance*(3-2*avance)
  carga.worldToLocal(agarre.position.copy(inicio)).multiplyScalar(1-t)
  carga.getWorldQuaternion(agarre.quaternion).invert().multiply(giro).slerp(neutro,t)
  agarre.updateWorldMatrix(true,true)
 }
 return {paso,devolver(){
  origen.add(o.node);agarre.removeFromParent()
  delete o.enConsulta
  o.shade.visible=sombra
  o.node.updateWorldMatrix(true,true)
  renderer.shadowMap.needsUpdate=true
 }}
}
export function rotulos(objects){
 const tags=new Map()
 let anterior=null,descuento=false
 function limpiar(){
  for(const v of tags.values())v.tag.destruir()
  tags.clear()
  anterior=null
 }
 function actualizar(vivero,rebaja=false){
  if(vivero===anterior&&descuento===rebaja)return
  anterior=vivero;descuento=rebaja
  const plantas=vivero.plantas
  for(const [lugar,v] of tags)if(!plantas[lugar]||v.id!==plantas[lugar].id||
    v.precio!==precioVenta(plantas[lugar].precio,rebaja)||v.angulo!==plantas[lugar].angulo){
   v.tag.destruir()
   tags.delete(lugar)
  }
  for(const {lugar,id,precio:base,angulo=0} of Object.values(plantas)){
   const precio=precioVenta(base,rebaja)
   const o=objects.get(lugar)
   if(!o?.pot||!precioValido(precio)||tags.has(lugar))continue
   const radio=(o.w-(o.pot==='patio'?.022:0))/2
   const tag=crearEtiqueta({radio,altura:o.bodyH,precio,angulo,tipo:o.pot})
   o.node.add(tag.raiz)
   tag.raiz.updateWorldMatrix(true,true)
   tags.set(lugar,{tag,id,precio,angulo})
  }
 }
 return {actualizar,limpiar}
}

export function modeloCesta(){
 const g=new T.Group()
 g.name='Canasto de cosecha'
 const mimbre=0xd39d5b
 box(g,0x8e593c,0,.02,0,.38,.026,.29,.008)
 for(let i=0;i<4;i++){
  const y=.037+.033*i
  for(const lado of [-1,1]){
   box(g,i%2?mimbre:0xb97a45,0,y,lado*.138,.388,.027,.01,.004)
   box(g,i%2?0xb97a45:mimbre,lado*.19,y,0,.01,.026,.29,.004)
  }
 }
 for(const x of [-.172,.172])for(const z of [-.13,.13])box(g,0x925a34,x,.087,z,.027,.17,.027,.004)
 tube(g,mimbre,[[0,.07,-.14],[0,.28,-.112],[0,.324,0],[0,.28,.112],[0,.07,.14]],.014)
 box(g,0x683c2e,0,.318,0,.032,.038,.126,.014)
 box(g,ivory,0,.102,.15,.183,.055,.01,.004)
 sign(g,0,.102,.156,.164,.039,0,writing('COSECHA','#215243'))
 batch(g)
 for(const tipo of tipos)contenido(g,tipo)
 mostrarCesta(g,{})
 return g
}
export function mostrarCesta(g,lote,vacia=false){
 const real=presentarLote(g,vacia?null:lote)
 const nombre='producto-'+(lote.cerrado?'paquete':lote.tipo||'hojas')
 for(const a of g.children)if(a.name.startsWith('producto-'))a.visible=!real&&!vacia&&a.name===nombre
}

export function impresora(objects){
 const {papel,imprimir,accion}=objects.get('caja').registro
 let nombre='',importe=-1,reloj=-1
 function mostrar(progreso){
  papel.visible=progreso!=null
  if(papel.visible)papel.scale.y=.19+.81*progreso
 }
 function pantalla(tienda,monto){
  if(tienda===nombre&&monto===importe)return
  nombre=tienda;importe=monto
  imprimir(nombre,'$'+importe.toLocaleString('es-CL'))
 }
 function confirmar(tienda,monto){
  mostrar(null)
  pantalla(tienda,monto)
  reloj=0
 }
 function paso(dt,tienda,monto){
  if(reloj>=0){
   reloj+=dt
   const t=Math.min(1,reloj/.24,Math.max(0,(1.55-reloj)/.32))
   accion(t*t*(3-2*t))
   if(reloj<1.55)return
   reloj=-1
  }
  pantalla(tienda,monto)
 }
 function reiniciar(){
  reloj=-1;accion(0);mostrar(null);pantalla('',0)
 }
 return {mostrar,confirmar,paso,reiniciar}
}

// El indicador se enciende sólo al acercar a la caja un lote preparado.
export function telefonoFeria(caja){
 const g=group(caja.node,.058,.015,-.277)
 g.name='Línea de pedidos de La Placita'
 g.rotation.y=Math.PI/2
 box(g,green,0,.026,0,.136,.072,.225,.015)
 box(g,0x202e33,0,.077,-.021,.112,.056,.081,.008).rotation.x=-.35
 const pantalla=sign(g,0,.105,-.01,.102,.047,0,writing('FERIA','#b8ff9c'))
 pantalla.rotation.x=-1.15
 for(let n=0;n<3;n++)for(let j=0;j<3;j++)box(g,ivory,.029*(j-1),.066,.037+.026*n,.02,.014,.016,.004)
 tube(g,0x973d26,[[-.047,.083,-.074],[-.047,.115,-.083],[.047,.115,-.083],[.047,.083,-.074]],.014)
 for(const n of [-1,1])ball(g,0xb04a32,n*.05,.099,-.08,.022,.019,.022)
 batch(g)
 g.visible=false
 return g
}
