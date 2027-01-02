import {registrarFlor} from './petalos.js'
import {registrarEje} from './tallos.js'
import {volumen} from './modeladoFoliar.js'
import {preparar,revestir} from './cuticula.js'
import * as T from 'three'
export const {cos,sin,PI,pow,sqrt,abs,max,min}=Math, tau=2*PI
export const v=(...xyz)=>new T.Vector3(...xyz), y=v(0,1,0)
const ejeZ=v(0,0,1)
export const offset=(a,...pairs)=>{
 const b=a.clone()
 for(let j=0;j<pairs.length;j+=2)b.addScaledVector(pairs[j],pairs[j+1])
 return b
}
export const polar=a=>v(cos(a),0,sin(a))
export const clamp=x=>min(1,max(0,x))
export function curva(x,a=0,b=1){let u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
// La paleta es pequeña y se repite en miles de vértices. Sólo se leen los
// colores de la caché. El resultado de una mezcla siempre pertenece al llamador.
const paleta=new Map()
function colorLineal(c){
 if(typeof c!=='number')return c.isColor?c:new T.Color(c)
 let color=paleta.get(c)
 if(!color){
  color=new T.Color(c)
  if(paleta.size<512)paleta.set(c,color)
 }
 return color
}
export const tinta=(c,d,k)=>colorLineal(c).clone().lerp(colorLineal(d),clamp(k))
export function azar(semilla,clave){
 let h=2166136261
 for(let c of String(semilla)+'/'+clave) h=Math.imul(h^c.charCodeAt(0),16777619)
 h=Math.imul(h^(h>>>16),2246822507)
 return ((h^(h>>>13))>>>0)/4294967296
}
// Un lote indexado por ejemplar. Los intervalos de vértices permiten localizar
// el órgano sin reservar un material ni una llamada por cada foliolo.
export const ramasBrisa=new WeakMap()
export const cuadriculas=new WeakMap(),zonasPoda=new WeakMap(),brotes=new WeakMap(),organosPorBanda=new WeakMap()
// Las crasas cierran cada extremo con una fila de vértices coincidentes.
// Mantener sus UV independientes y una sola normal evita facetas oscuras.
const polos=new WeakMap()
export function calcularNormales(geo){
 geo.computeVertexNormals()
 const filas=polos.get(geo)
 if(!filas)return
 const normal=geo.attributes.normal,suma=v(),aux=v()
 for(let i=0;i<filas.length;i+=3){
  const c=filas[i+2]
  for(let j=i;j<i+2;j++){
   const inicio=filas[j],fin=inicio+c
   suma.set(0,0,0)
   for(let k=inicio;k<fin;k++)suma.add(aux.fromBufferAttribute(normal,k))
   suma.normalize()
   for(let k=inicio;k<fin;k++)normal.setXYZ(k,suma.x,suma.y,suma.z)
  }
 }
}
export class Malla {
 constructor(lod=0,detalle=false,plantada=false){this.plantada=plantada;if(detalle)this.laminas=[];this.lod=lod;this.pos=[];this.col=[];this.ind=[];this.organos={};this.bandas=[]}
 epidermis(clave,semilla,edad){
  preparar(this,clave,semilla,edad)
 }
 // Sólo el constructor conoce qué banda es una hoja y su identidad estable.
 limbo(id,tipo='plana',expansion=1,rejilla=this.ultima){
  if(!this.piel)return false
  const {b,n,c}=rejilla
  const r=azar(this.piel.semilla,id)
  const forma=this.piel.forma
  if(forma?.volumen&&!rejilla.modelada&&['carnosa','sedum','tubo','epidermis'].includes(tipo)){
   volumen(this.pos,b,n,c,r,forma.volumen*(.75+.25*expansion),tipo==='sedum')
  }
  this.piel.zonas.push({b,n,c,tipo,r,expansion})
  return true
 }
 punto(p,c,k=1){
  const color=colorLineal(c)
  this.col.push(color.r*k,color.g*k,color.b*k)
  return this.pos.push(p.x,p.y,p.z)/3-1
 }
 banda(n,m,fn,cerrar=true,perfil){
  const b=this.pos.length/3
  if(this.piel)this.ultima={b,n,c:m}
  this.bandas.push(b,(n+1)*m)
  if(this.lod===1||this.laminas||this.registrar)(this.rejillas??=[]).push({b,n,m,cerrar,perfil})
  // La lupa usa la cuadrícula del limbo para seguir las nervaduras.
  // No se guardan coordenadas adicionales en las plantas de la tienda.
  if(!cerrar&&this.laminas)this.laminas.push({b,n,m})
  // Las secciones del fruto avanzan desde el cáliz hacia abajo. Invertir
  // el azimut mantiene las normales hacia fuera y evita franjas de sombra.
  const vuelta=perfil==='fruto'?-tau:tau
  for(let i=0;i<=n;i++){
   const u=i/n
   for(let j=0;j<m;j++)fn(u,j/m*vuelta,j,i)
   if(!i)continue
   const fila=b+i*m,fin=fila+m-1
   for(let a=fila;a<fin;a++)this.ind.push(a-m,a,a+1,a+1,a+1-m,a-m)
   if(cerrar)this.ind.push(fin-m,fin,fila,fila,fila-m,fin-m)
  }
 }
 // La identidad floral se asigna en el generador, nunca por el color.
 floral(rol=0,doble=false,rejilla){
  registrarFlor(this,rol,doble,rejilla)
 }
 petalo(n,c,fn){
  this.banda(n,c,fn,false)
  this.floral()
 }
 tubo(n,c,fn){
  this.banda(n,c,fn)
  this.floral(1)
 }
 disco(p,rx,ry,rz,color,m=8,editar,base){
  this.huevo(p,rx,ry,rz,color,m,(q,u,a)=>{
   const tono=editar?.(q,u,a)
   if(m>=7){
    const h=sin(PI*u)
    q.y+=h*(.07*cos(5*a+u*4)+.04*sin(11*a-u*7))
   }
   return tono
  },base)
  if(this.lod!==2)this.floral(2)
 }
 antera(p,rx,ry,rz,color,m=6,editar,base){
  this.huevo(p,rx,ry,rz,color,m,(q,u,a)=>{
   const tono=editar?.(q,u,a)
   // Dos tecas con una depresión longitudinal entre ambas.
   q.z*=.72+.26*abs(sin(2*a))
   q.x*=1.08
   return tono
  },base)
  if(this.lod!==2)this.floral(3)
 }
 filamento(path,r,color,end=r*.68,m=5){
  this.tallo(path,r,color,end,m,'filamento')
  this.floral(1)
 }
 pistilo(p,axis,largo,radio,lobulos=1,tono=0xffdd81){
  if(largo<.00001||radio<.000001||!this.piel||this.lod===2)return
  const extremo=p.clone().addScaledVector(axis,largo)
  this.filamento([p,extremo],radio,0xe4db96,radio*.69,6)
  const X=v().crossVectors(axis,abs(axis.y)>.94?ejeZ:y).normalize(),Z=v().crossVectors(X,axis)
  // Los lóbulos del estigma se separan sólo en la punta del estilo.
  const N=this.lod?1:lobulos
  for(let j=0;j<N;j++){
   const a=j*tau/N,d=offset(v(),X,cos(a),Z,sin(a)),l=N>1?radio*1.37:0
   const q=offset(extremo,d,l,axis,l*.43)
   if(N>1)this.filamento([extremo,q],radio*.49,tono,radio*.32,4)
   const r=radio*(N>1?.64:1.17)
   this.disco(q,r,r*.76,r,tono,6,null,[X,axis,Z])
  }
 }
 huevo(p,rx,ry,rz,c,m=8,editar,base){
  m=max(4,Math.round(m/[1,1.45,2.5][this.lod]))
  if(this.lod===2){
   let o=this.pos.length/3
   for(const [x,y,z] of [[1,0,0],[0,0,1],[-1,0,0],[0,0,-1],[0,1,0],[0,-1,0]])
    this.punto(offset(p,v(x*rx,y*ry,z*rz),1),c,.84+y*.16)
   for(let j=0;j<4;j++)this.ind.push(o+j,o+4,o+(j+1)%4,o+j,o+(j+1)%4,o+5)
   return
  }
  this.banda(max(3,Math.round(m*.62)),m,(u,a)=>{
   let h=cos(u*PI),r=sin(u*PI),q=v(r*cos(a),h,r*sin(a))
   let col=editar?.(q,u,a)??c
   this.punto(base?offset(p,base[0],rx*q.x,base[1],ry*q.y,base[2],rz*q.z):v(p.x+q.x*rx,p.y+q.y*ry,p.z+q.z*rz),col,.86+.14*h)
  })
 }
 vaina(path,r,color){
  const {b,c}=this.ultima
  registrarEje(this.piel,path,b,c,r,r*.21,colorLineal(color),'peciolo')
 }
 // El cierre pertenece al pecíolo. Se prolonga por la nervadura al
 // revestir, sin unir dos índices que se podan por separado.
 peciolo(path,r,c,end=r*.68,m=7){
  this.tallo(path,r,c,end,m,'peciolo')
 }
 tallo(path,r,c,end=r*.68,m=7,perfil,secciones){
  // Prolongar el cuello bajo la superficie sin mover los nudos ni las hojas.
  const inicio=path[0]
  if(this.plantada&&abs(inicio.y)<.0001&&inicio.x**2+inicio.z**2<.0004&&path[1].y>inicio.y){
   path=[offset(inicio,y,-.006),...path]
   if(secciones)secciones=[secciones[0],...secciones]
  }
  m=max(3,m-this.lod*2)
  const normal=v(),axis=v(),bin=v(),punto=v(),color=colorLineal(c)
  const n=path.length-1,b=this.pos.length/3
  const eje=registrarEje(this.piel,path,b,m,r,end,color,perfil)
  const punta=perfil==='peciolo'&&eje?path[n]:null
  const cierre=punta?min(end*.18,punta.distanceTo(path[n-1])*.42):0
  // Engrosamiento del arranque en las ramas laterales. Conservar la
  // sección de los tramos basales, el raquis del fruto y los tallos finos.
  const cuello=eje&&inicio.y>.001&&n>=3&&r>.00065&&!['F001','F030','O002'].includes(this.piel.clave)
  let radio
  this.banda(n,m,(u,a,j,i)=>{
   if(!j){
    axis.subVectors(path[min(i+1,path.length-1)],path[max(0,i-1)]).normalize()
    normal.crossVectors(axis,i?bin:abs(axis.y)>.95?ejeZ:y).normalize()
    bin.crossVectors(normal,axis)
    radio=secciones?.[i].radio??(r+(end-r)*u)
    if(cuello&&i<3)radio*=1+(punta?.34:.22)*(1-i/3)**2
    if(punta&&!i&&!cuello)radio*=1.23
   }
   const ca=cos(a)
   punto.copy(path[i]).addScaledVector(normal,radio*ca).addScaledVector(bin,radio*sin(a))
   if(cierre&&i===n)punto.addScaledVector(axis,-cierre)
   const seccion=secciones?.[i]
   this.punto(punto,seccion?.color??color,(seccion?.luz??(.74+.24*u))+.04*ca)
  },true,perfil)
  if(cierre){
   const centro=this.punto(punta,color),ultimo=centro-m
   for(let j=0;j<m;j++)this.ind.push(centro,ultimo+(j+1)%m,ultimo+j)
   eje.centro=centro
   eje.radioFinal=end
  }
 }
 // Una rama puede continuar en otra malla tras la zona de cosecha.
 // La clave y el nudo son comunes a los dos tramos.
 rama(ini,id,nudo,extremo,radio,carga=0){
  const fin=this.pos.length/3
  if(fin>ini&&this.lod===1)(this.ramales??=[]).push({ini,fin,id,nudo,extremo,radio,carga})
 }
 // Un órgano abarca la lámina, sus nervios y, cuando corresponde, el
 // pecíolo completo. La clave procede del nudo, nunca del número de caras.
 foliar(ini,clave,tipo='Hoja'){
  const fin=this.pos.length/3
  if(fin<=ini)return
  const zonas=this.foliares??=[]
  // Una hoja compuesta agrupa sus foliolos en un único corte en la base.
  while(zonas.length&&zonas.at(-1).ini>=ini)zonas.pop()
  const id=typeof clave==='number'?'a'+Math.round(clave*1e5):clave
  zonas.push({ini,fin,id,tipo})
 }
 // La inserción existe antes de que aparezcan los pétalos. Una vara y su
 // umbela comparten origen durante el primer intervalo de la floración.
 brote(id,nudo,inicio=this.pos.length/3){
  (this.brotes??=[]).push({id,nudo,inicio,fin:this.pos.length/3})
 }
 organo(id,p,inicio,extra={}){
  // Un foliolo o pétalo se registra antes que la flor o rama que lo contiene.
  const claves=this.clavesBandas??=[]
  for(let j=this.bandas.length-2;j>=0&&this.bandas[j]>=inicio;j-=2)claves[j/2]??=id
  this.organos[id]={nudo:p.toArray(),inicio,fin:this.pos.length/3,...extra}
 }
 montar(g,nombre='Tejido'){
  if(!this.ind.length)return
  let geo=new T.BufferGeometry()
  const obj=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.81}))
  if(this.piel)revestir(this,obj)
  for(let [key,array] of [['position',this.pos],['color',this.col]])geo.setAttribute(key,new T.Float32BufferAttribute(array,3))
  if(this.ramales)ramasBrisa.set(geo,this.ramales)
  if(this.foliares)zonasPoda.set(geo,this.foliares)
  if(this.clavesBandas)organosPorBanda.set(geo,this.clavesBandas)
  if(this.brotes)brotes.set(geo,this.brotes)
  geo.userData.bandas=this.bandas
  if(this.rejillas)cuadriculas.set(geo,this.rejillas)
  if(this.laminas?.length)geo.userData.laminas=this.laminas
  if(this.polos)polos.set(geo,this.polos)
  geo.setIndex(this.ind);calcularNormales(geo)
  obj.name=nombre;obj.castShadow=obj.receiveShadow=true;g.add(obj)
  return obj
 }
}
export function limpiar(g){
 const recursos=new Set()
 g.traverse(o=>{
  if(!(o.isMesh||o.isPoints)||o.userData.compartido)return
  if(o.isInstancedMesh)recursos.add(o)
  recursos.add(o.geometry)
  for(let m of [].concat(o.material)){
   if(m.map&&!m.map.userData.compartido)recursos.add(m.map)
   recursos.add(m)
  }
 })
 for(let r of recursos)r.dispose()
 g.clear()
}
export function limitesVisibles(g){
 g.updateWorldMatrix(true,true)
 const box=new T.Box3(),p=v()
 g.traverseVisible(o=>{
  if(!o.isMesh||o.isInstancedMesh)return
  const a=o.geometry.attributes.position
  for(let i=0;i<a.count;i++)box.expandByPoint(p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld))
 })
 return box
}
export function medir(g){
 const box=limitesVisibles(g),usados=new Set()
 let vertices=0,triangulos=0,memoria=0,llamadas=0
 g.traverseVisible(o=>{
  if(!o.isMesh)return
  const geo=o.geometry
  llamadas++;vertices+=geo.attributes.position.count
  triangulos+=(geo.index||geo.attributes.position).count/3
  for(let a of [geo.index,...Object.values(geo.attributes)])if(a&&!usados.has(a)){memoria+=a.array.byteLength;usados.add(a)}
  for(const t of [o.material.map,o.material.normalMap,o.material.envMap]){
   if(t?.image&&!usados.has(t)){
    memoria+=t.image.data?.byteLength??t.image.width*t.image.height*4
    usados.add(t)
   }
  }
 })
 return {vertices,triangulos,llamadas,memoria,medidas:box.getSize(v()).toArray(),centro:box.getCenter(v()).toArray()}
}
