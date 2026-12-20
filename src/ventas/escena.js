import {T,box,group,tube,ball,batch,sign,writing,ivory,green} from '../art.js'
import {crearEtiqueta} from '../precios/etiqueta.js'
import {precioValido} from '../precios/mercado.js'

export function soporte(o){while(o?.parent)o=o.parent;return o}
export function mostrada(o){
 const raiz=soporte(o)
 return !!o?.parent&&raiz.node.visible&&['exhibidor','repisa','vitrina','caja'].includes(raiz.type)&&raiz.node.position.x<8.4
}
export function angulo(o,camara){
 const pos=o.node.getWorldPosition(new T.Vector3())
 let giro=0
 for(let p=o;p;p=p.parent)giro+=p.node.rotation.y
 return Math.atan2(camara.position.x-pos.x,camara.position.z-pos.z)-giro
}
export function acercarse(o){
 const m=soporte(o),p=o.node.getWorldPosition(new T.Vector3())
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
export function rotulos(objects){
 const tags=new Map()
 let anterior=null
 function limpiar(){
  for(const v of tags.values())v.tag.destruir()
  tags.clear()
  anterior=null
 }
 function actualizar(vivero){
  if(vivero===anterior)return
  anterior=vivero
  const plantas=vivero.plantas
  for(const [lugar,v] of tags)if(!plantas[lugar]||v.id!==plantas[lugar].id||
    v.precio!==plantas[lugar].precio||v.angulo!==plantas[lugar].angulo){
   v.tag.destruir()
   tags.delete(lugar)
  }
  for(const {lugar,id,precio,angulo=0} of Object.values(plantas)){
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
 for(const x of [-1,1])for(const z of [-1,1]){
  const rama=group(g,x*.083,.06,z*.054)
  for(let i=0;i<9;i++){
   const a=i*Math.PI*2/9
   ball(rama,i%2?0x608235:0x95ae41,.034*Math.sin(a),.07,.03*Math.cos(a),.027,.09,.022).rotation.set(.38*Math.cos(a),0,-.38*Math.sin(a))
  }
 }
 box(g,ivory,0,.102,.15,.183,.055,.01,.004)
 sign(g,0,.102,.156,.164,.039,0,writing('COSECHA','#215243'))
 return batch(g)
}

export function impresora(objects){
 const grupo=group(objects.get('caja').node,-.087,.344,0)
 grupo.name='Salida de la boleta'
 const tira=group(grupo)
 box(tira,ivory,0,.1,0,.003,.2,.146)
 for(let i=0;i<7;i++){
  box(tira,i===0?green:0x976950,.002,.177-.022*i,0,.001,i===0?.015:.005,i%2?.089:.121)
 }
 tira.rotation.z=-.58
 batch(tira)
 grupo.visible=false
 function mostrar(porcentaje){
  grupo.visible=porcentaje!=null
  if(grupo.visible)tira.scale.y=.19+.81*porcentaje
 }
 return {mostrar}
}
