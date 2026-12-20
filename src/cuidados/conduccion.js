import {T,group,cyl,ball,batch} from '../art.js'
import {porClave} from '../vivero/catalogo.js'

// El tendido parte del distribuidor y llega a cada mesa o bancal activo.
// Al mover un recipiente se vuelve a trazar desde su posición real.
export function redDeAgua(ctx,unidad){
 const raiz=group(ctx.scene),azul=0x347481,bronce=0xb9804e
 raiz.name='Red de goteo'
 let firma=''
 function limpiar(){
  for(const n of raiz.children){
   n.geometry?.dispose()
   if(n.material?.vertexColors)n.material.dispose()
  }
  raiz.clear();firma=''
 }
 function tramo(a,b,r=.011){
  const eje=b.clone().sub(a),h=eje.length()
  if(h<.009)return
  const centro=a.clone().lerp(b,.5)
  const tubo=cyl(raiz,azul,...centro.toArray(),r,h,r,8)
  tubo.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),eje.normalize())
 }
 function trazar(v){
  if(!unidad.visible){if(firma)limpiar();return}
  const equipos=new Map()
  for(const [k,p] of Object.entries(v.plantas)){
   const a=ctx.vivero.lugares.espacios.get(k)
   if(!a||porClave.get(p.clave).aerea||!a.o.node.visible)continue
   let base=a.o
   while(base.parent)base=base.parent
   if(equipos.has(base)||base===ctx.ctrl.moving||base.node.position.x<8.5)continue
   const pos=base.node.localToWorld(new T.Vector3(-base.w*.5+.024,.03,0))
   pos.y=.024
   const altura=Math.max(.086,a.o.node.localToWorld(new T.Vector3(0,a.y,0)).y-.05)
   const punto=pos.clone()
   punto.y=altura
   equipos.set(base,{pos,punto})
  }
  const inicio=unidad.position.clone().add(new T.Vector3(.25,.019,.247))
  const sello=JSON.stringify([inicio,...equipos.values()])
  if(sello===firma)return
  limpiar();firma=sello
  const a=inicio.clone()
  a.z=7.78
  tramo(inicio,a,.017)
  let izq=a.x,der=a.x
  for(const {pos,punto} of equipos.values()){
   const codo=new T.Vector3(pos.x,a.y,a.z)
   izq=Math.min(izq,codo.x);der=Math.max(der,codo.x)
   tramo(codo,pos);tramo(pos,punto)
   ball(raiz,bronce,...codo.toArray(),.018)
   ball(raiz,bronce,...pos.toArray(),.014)
   ball(raiz,bronce,...punto.toArray(),.021)
  }
  tramo(new T.Vector3(izq,a.y,a.z),new T.Vector3(der,a.y,a.z),.015)
  batch(raiz);raiz.traverse(o=>{o.raycast=()=>{}})
 }
 return {trazar,limpiar}
}
