// Generador ordinario de Q-Express. El par base/variante es persistente y
// no depende de lo que el visitante busca ni de si acepta una oferta.
import * as T from 'three'
import {cliente} from '../qx/persona.js'
import {nivel,material} from '../qx/forma.js'
import {nombresPorBase} from '../qx/perfiles.js'

const porNombre=new Map()
nombresPorBase.forEach((nombres,base)=>nombres.forEach((nombre,v)=>porNombre.set(nombre,base+30*v)))
export function tipo(nombre){
 return porNombre.get(nombre)??Array.from(String(nombre)).reduce((s,c)=>(s*31+c.codePointAt(0))%300,0)
}

// El probador muestra todos los detalles de la confección. Para la partida se
// agrupan las piezas en una sola pasada por vecino. Las articulaciones del
// modelo original conducen el esqueleto y solo hay que copiar los vértices
// de manga, pantalón y expresión que se deformaron en el último fotograma.
function agrupar(modelo){
 const piezas=[],huesos=[],cambios=[]
 let n=0
 modelo.root.traverse(o=>{
  if(!o.isMesh)return
  piezas.push(o)
  n+=o.geometry.attributes.position.count
 })
 const g=new T.BufferGeometry()
 for(const k of ['position','normal','color']){
  const a=new T.BufferAttribute(new Float32Array(n*3),3)
  if(k!=='color')a.setUsage(T.DynamicDrawUsage)
  g.setAttribute(k,a)
 }
 const joints=new Uint16Array(4*n),pesos=new Uint8Array(4*n),indices=[]
 let ini=0
 for(const pieza of piezas){
  const geo=pieza.geometry
  const hueso=new T.Bone()
  hueso.matrixWorld=pieza.matrixWorld
  const i=huesos.push(hueso)-1
  for(const k of ['position','normal','color']){
   const attr=geo.attributes[k],dest=g.attributes[k]
   dest.array.set(attr.array,3*ini)
   if(k!=='color'&&pieza.userData.flex)cambios.push({attr,dest,offset:3*ini,version:attr.version})
  }
  for(const id of geo.index.array)indices.push(id+ini)
  for(let j=0;j<geo.attributes.position.count;j++,ini++){joints[ini*4]=i;pesos[ini*4]=1}
  geo.dispose()
 }
 g.setIndex(indices)
 g.setAttribute('skinIndex',new T.BufferAttribute(joints,4))
 g.setAttribute('skinWeight',new T.BufferAttribute(pesos,4))
 const raiz=new T.SkinnedMesh(g,material)
 raiz.name=modelo.name
 raiz.bindMode=T.DetachedBindMode
 raiz.bind(new T.Skeleton(huesos,huesos.map(()=>new T.Matrix4())),new T.Matrix4())
 raiz.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.25)
 raiz.castShadow=raiz.receiveShadow=true
 const carga=new T.Group()
 carga.name='Maceta en manos'
 carga.matrixAutoUpdate=false
 raiz.add(carga)
 function actualizar(){
  for(const c of cambios)if(c.attr.version!==c.version){
   c.dest.array.set(c.attr.array,c.offset)
   c.dest.needsUpdate=true
   c.version=c.attr.version
  }
  carga.matrix.copy(modelo.item.matrixWorld)
  carga.matrixWorldNeedsUpdate=true
 }
 function liberar(){
  raiz.removeFromParent()
  raiz.skeleton.dispose()
  g.dispose()
 }
 return {raiz,carga,actualizar,liberar}
}
export function figura(id,operador){
 id=Number.isInteger(id)&&id>=0?id%300:0
 const modelo=nivel(.67,()=>cliente(id%30,{variante:Math.floor(id/30),medio:true,...operador}))
 const {raiz,carga,actualizar,liberar}=agrupar(modelo)
 let fase=id*.037%1,ritmo=0
 function animar(dt,t,distancia,mirada,espera=-1,lleva=0,reparto=null){
  fase=(fase+(reparto?.retrocede?-distancia:distancia)/(1.072*modelo.root.scale.x*(1-.112*lleva)))%1
  ritmo+=(Math.min(1,distancia/Math.max(.00001,dt*1.02))-ritmo)*(1-Math.exp(-dt*14))
  const saluda=!reparto&&espera>=0&&espera<1.72&&!lleva
  const habla=espera<0||lleva?0:Math.max(0,Math.min(1,Math.sin(espera*1.78)*2.8+.4))
  const entrega=carga.children.find(o=>o.name==='Planta y bolsa de trenzado')
  modelo.pose({reparto,time:t+id*.71,cycle:fase,walk:ritmo,look:mirada,own:lleva,dosBultos:!!entrega,pitch:-.23*lleva,talk:reparto?.habla??habla,
    mood:[lleva?.63:habla*.28,0,0],
    emote:saluda?{kind:'saludo',t:espera,w:Math.sin(Math.PI*espera/1.72)**2}:null})
  if(entrega){
   const [maceta,bolsa]=entrega.children
   maceta.position.copy(modelo.apoyo.position)
   bolsa.quaternion.copy(modelo.asa.quaternion)
   bolsa.position.set(0,0,.036).applyQuaternion(bolsa.quaternion).add(modelo.asa.position)
  }
  actualizar()
 }
 animar(0,0,0,0)
 return {raiz,carga,animar,liberar}
}
