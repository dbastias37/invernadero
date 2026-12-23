import {anchoRepisa} from '../estudio/pliegos.js'
import {acelerarSeleccion} from './seleccion.js'
import {follaje,transicionGuia} from '../aereas/follaje.js'
import {ramifica,edadGuias} from '../aereas/ramas.js'
import * as T from 'three'
import {detalleCultivo,ejemplaresFoto} from './detalle.js'
import {transicion} from './transicion.js'
import {planta} from '../estudio/botanica.js'
import {crearRaiz} from '../estudio/herbario.js'
import {limpiar,limitesVisibles} from '../estudio/malla.js'
import {cargar} from '../estudio/marbetes.js'
import {artePlano,papelRaiz} from '../estudio/papelRaiz.js'
import {lamina,sobre} from '../estudio/imprenta.js'
import {porClave} from './catalogo.js'
import {sector} from '../huerto/medio.js'
import {terreno,teñir} from '../huerto/terreno.js'
import {marcador} from '../huerto/cartel.js'
import {problema} from '../cuidados/motor.js'
import {celda} from './motor.js'
import {visor} from '../estudio/visor.js'

const recipiente=o=>o.pot&&!['trenza','plato','balde'].includes(o.pot)
export function ubicaciones(objetos){
 const espacios=new Map()
 let n=1
 for(const o of objetos.values())if(recipiente(o))espacios.set(o.id,{o,y:o.bodyH-.013,x:0,z:0,r:o.w*.408,n:n++})
 const o=objetos.get('almaciguero')
 for(let i=0;i<12;i++)espacios.set('celda-'+i,{o,y:.084,x:((i%4)-1.5)*.089,z:(Math.floor(i/4)-1)*.089,r:.038,n:i+1})
 function libres(){
  return [...espacios].filter(([k,{o}])=>o.node.visible&&!recipiente(o.parent||{})&&![...objetos.values()].some(p=>p.parent===o)).map(([k])=>k)
 }
 function nombre(lugar){
  const x=espacios.get(lugar)
  if(!x)return 'Recipiente'
  const {n,o}=x
  if(sector(lugar))return 'Bancal '+(o.indiceBancal||'inicial')+' · Sector '+n
  const id=o.parent?.id??'suelo'
  let sitio=id.startsWith('repisa')?'Repisa':id.startsWith('vitrina')?'Vitrina':({meson:'Mesón negro',mostrador:'Mostrador',suelo:'Suelo',plato:'Plato',escritorio:'Escritorio','isla-1':'Isla central','isla-2':'Isla lateral'})[id]||id
  return (celda(lugar)?'Bandeja '+n:'Maceta '+n)+' · '+sitio
 }
 return {espacios,libres,nombre}
}
export function tejido(e,f,enMundo=false){
 if(e.inicial){
  const raiz=new T.Group()
  const datos=planta(raiz,e,{...f,macetaReal:enMundo,cultivar:f.variante,contexto:'estudio',corte:!enMundo})
  if(enMundo&&e.clave==='F030')raiz.userData.organos=datos.organos
  return raiz
 }
 return crearRaiz(e,{modo:'ciclo',...f,corte:false,macetaReal:enMundo}).raiz
}
// Quitar únicamente el tejido que quedaría visible por debajo del recipiente.
// Las hojas colgantes conservan su caída al exterior.
function recortar(g,r,escala){
 g.traverse(o=>{
  if(!o.isMesh)return
  const geo=o.geometry,a=geo.attributes.position,ix=geo.index
  if(!ix)return
  const quedan=[]
  const fuera=i=>a.getY(i)<-.001/escala&&Math.hypot(a.getX(i),a.getZ(i))<r/escala
  for(let i=0;i<ix.count;i+=3){
   let a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2)
   if(!(fuera(a)&&fuera(b)&&fuera(c)))quedan.push(a,b,c)
  }
  geo.setIndex(quedan)
 })
}
export function huerto(lugares){
 const vistos=new Map(),pendientes=new Map()
 function quitar(k){
  pendientes.delete(k)
  const u=vistos.get(k)
  if(u){u.g.removeFromParent();limpiar(u.g);vistos.delete(k)}
 }
 function sembrar(k,p,escalonar=false){
  const x=lugares.espacios.get(k)
  if(!x){quitar(k);return}
  const e=porClave.get(p.clave),estres=p.agua<e.humedad[0]? .63:0
  const pose=p.edad
  const cortes=p.recogida?.unidades.filter(u=>u.extraida&&u.organo).map(u=>u.organo)||[]
  const q=p.acompanante
  const cae=ramifica(p)
  const identidad=[cae?JSON.stringify([p.podas,x.altura]):'',p.id,q?.id,q?.clave,q?.variante,cortes.join(','),p.clave,p.variante,estres,p.plaga,p.cuidados?.foco,p.tratada,x.o.parent?.id,x.o.level].join('/')
  const firma=[identidad,cae?Math.floor(edadGuias(p)*25):Math.floor(pose*25),q&&Math.floor(q.edad*25)].join('/')
  const previa=vistos.get(k)
  if(previa?.identidad===identidad){
   if(previa.tierra)teñir(previa.tierra,p.agua)
   if(previa.firma===firma||cae&&!q&&previa.ejemplares.get(p.id)?.userData.completa){pendientes.delete(k);return}
   // Solo diferir el crecimiento visual, nunca una venta, corte o traslado.
   // Las nuevas revisiones reemplazan la tarea de la misma maceta.
   if(escalonar){pendientes.set(k,p);return}
  }
  const {o,y,r}=x,g=new T.Group()
  g.name='Cultivo '+e.clave+' · '+p.id
  const base=new T.Mesh(e.aerea?new T.DodecahedronGeometry(r*.78,1):sector(k)?new T.BoxGeometry(r*2,.205,r*2):new T.CylinderGeometry(r,o.aerea?r-.007:r*.95,.014,celda(k)?4:36),new T.MeshStandardMaterial({color:e.aerea?0x977048:estres?0x825239:0x503522,roughness:1}))
  if(e.aerea){base.scale.y=.45;base.position.y=-r*.33}
  else if(celda(k)){base.rotation.y=Math.PI/4;base.scale.set(1.36,1,1.36)}
  if(!e.aerea)base.position.y=sector(k)?-.1025:-.007
  g.add(base)
  const lod=1
  const sintomas=p.plaga&&!p.tratada?[{tipo:p.cuidados?.foco||problema(p),severidad01:(p.cuidados?.severidad??20)/100,organo:'brote'}]:[]
  const raiz=cae?follaje(p,x.radio,x.altura,x.pared,false,!!estres).g:tejido(e,{pose,organos:cortes.map(id=>({id,cosechado:true})),variante:p.variante,semillaVisual:p.semillaVisual,estres,lod,sintomas,recorrido:true},true)
  const limites=limitesVisibles(raiz),size=limites.getSize(new T.Vector3())
  const alto=Math.max(.063,(o.parent?.shelves[o.level]?.clear||1.25)-y-.022)
  const escala=Math.min(1,alto/Math.max(e.clave==='O101'?.46:.001,limites.max.y),r*(q?1.03:celda(k)?2.05:3.65)/Math.max(.001,size.x,size.z))
  if(!cae){recortar(raiz,r,escala);raiz.scale.setScalar(escala)}
  if(e.clave==='O101'){
   // Tutor de bambú que acompaña al esqueje, detrás del eje de los nudos.
   const alto=.46,radio=.0031
   const palo=new T.Mesh(new T.CylinderGeometry(radio*.83,radio,alto,8),new T.MeshStandardMaterial({color:0xb78d52,roughness:.94}))
   palo.position.set(.011,alto*.5,-.048)
   raiz.add(palo)
   raiz.rotation.y=-Math.PI*.5
  }
  g.add(raiz)
  raiz.userData.ejemplarId=p.id
  const ejemplares=new Map([[p.id,raiz]])
  let altoPareja=0
  if(q){
   raiz.position.x=-r*.49
   const ficha=porClave.get(q.clave)
   const segunda=tejido(ficha,{pose:q.edad,variante:q.variante,semillaVisual:q.semillaVisual,
    estres,lod:1,sintomas,recorrido:true},true)
   const caja=limitesVisibles(segunda),tam=caja.getSize(new T.Vector3())
   const factor=Math.min(1,alto/Math.max(.001,caja.max.y),r*1.03/Math.max(.001,tam.x,tam.z))
   recortar(segunda,r*.5,factor)
   segunda.scale.setScalar(factor)
   segunda.position.x=r*.49;segunda.rotation.y=Math.PI*.68
   segunda.userData.ejemplarId=q.id
   altoPareja=caja.max.y*factor
   ejemplares.set(q.id,segunda);g.add(segunda)
  }
  let tierra
  if(p.manual&&!e.aerea){
   tierra=terreno(g,k,r,p.semillaVisual)
   tierra.position.y=r*.024
   teñir(tierra,p.agua)
   if(celda(k)||sector(k))marcador(g,e.nombre,r,celda(k))
  }
  // Las uniones permanecen en coordenadas del recipiente al girar y transportar.
  g.position.set(x.x,y,x.z)
  const detalle=detalleCultivo(g)
  for(const [id,planta] of ejemplares)ejemplaresFoto.set(planta,{id,lugar:k,bancal:sector(k),vitrina:false})
  const animaciones=[],edades=new Map([[p.id,p.edad]])
  if(q)edades.set(q.id,q.edad)
  if(previa){
   if(cae&&previa.ejemplares.has(p.id)&&previa.impulso<edadGuias(p)){
    const animar=transicionGuia(previa.ejemplares.get(p.id),raiz,Math.min(5,Math.max(.8,previa.segundos)))
    if(animar)animaciones.push(animar)
   }
   for(const [id,planta] of ejemplares){
    const antes=previa.ejemplares.get(id),avance=edades.get(id)-previa.edades.get(id)
    if(antes&&avance>0&&avance<.6&&!cae){
     animaciones.push(transicion(antes,planta,Math.min(8,Math.max(.8,previa.segundos))))
    }
   }
   quitar(k)
  }
  acelerarSeleccion(g)
  o.node.add(g)
  g.updateWorldMatrix(true,true)
  // La proyección comparte los límites ya medidos al dimensionar la planta.
  const radio=limites.isEmpty()?0:Math.max(Math.abs(limites.min.x),Math.abs(limites.max.x),Math.abs(limites.min.z),Math.abs(limites.max.z))*escala
  const minimo=cae?Math.min(0,limites.min.y):0
  const copa={ancho:Math.max(.038,2.32*(q?Math.max(r*.49+radio,1.52*r):radio)),
   alto:Math.max(.018,altoPareja-minimo,limites.max.y*escala-minimo),minimo}
  vistos.set(k,{g,copa,detalle,identidad,firma,impulso:cae?edadGuias(p):0,tierra,ejemplares,edades,animaciones,segundos:0,altura:y+Math.max(altoPareja,Math.max(e.clave==='O101'?.46:0,limites.max.y)*escala)})
 }
 function alturas(){
  for(const {o}of lugares.espacios.values())o.alturaCultivo=0
  for(const [k,{altura}]of vistos){
   const x=lugares.espacios.get(k)
   if(!x)continue
   x.o.alturaCultivo=Math.max(altura,x.o.alturaCultivo);x.o.sembrado=true
  }
 }
 function paso(dt){
  for(const v of vistos.values()){
   v.segundos+=dt
   for(let i=v.animaciones.length-1;i>=0;i--)if(v.animaciones[i](dt))v.animaciones.splice(i,1)
  }
  if(pendientes.size){
   const [k,p]=pendientes.entries().next().value
   pendientes.delete(k)
   sembrar(k,p)
   alturas()
  }
 }
 function sincronizar(s,escalonar=false){
  for(const k of vistos.keys())if(!s.plantas[k])quitar(k)
  for(const [k,p]of Object.entries(s.plantas))sembrar(k,p,escalonar)
  for(const {o}of lugares.espacios.values())o.sembrado=false
  for(const k of Object.keys(s.medio?.suelos||{})){const x=lugares.espacios.get(k);if(x)x.o.sembrado=true}
  alturas()
 }
 return {vistos,paso,sincronizar,detalle(camara){for(const v of vistos.values())v.detalle(camara)}}
}
const papel=(e,v)=>({sku:e.id+'-'+v,linea:v?'seleccion':'temporada',especie:e.id})
export async function envase(g,e,v=0){
 if(e.inicial)sobre(g,papel(e,v),{abertura:0})
 else{
  await cargar(e,v)
  papelRaiz(g,e,{variante:v,serie:v?1:0})
 }
}
const miniaturas=new Map()
export function miniatura(e,v=0){
 const k=e.clave+'-'+v
 if(!miniaturas.has(k)){
  if(miniaturas.size>=64)miniaturas.delete(miniaturas.keys().next().value)
  miniaturas.set(k,imprimir(e,v).catch(err=>{miniaturas.delete(k);throw err}))
 }
 return miniaturas.get(k)
}
export async function frenteSobre(e,v=0){
 if(!e.inicial)await cargar(e,v)
 return e.inicial?lamina(papel(e,v),false,anchoRepisa):artePlano(e,v,v?1:0,false,anchoRepisa)
}
async function imprimir(e,v){
 const hoja=await frenteSobre(e,v)
 const a=document.createElement('canvas');a.width=272;a.height=374
 const b=a.getContext('2d')
 b.imageSmoothingQuality='high'
 b.drawImage(hoja,0,0,a.width,a.height)
 return a.toDataURL('image/webp',.96)
}
export function vitrina(canvas){
 const v=visor(canvas)
 v.render.setPixelRatio(Math.min(1.65,devicePixelRatio))
 v.render.shadowMap.autoUpdate=false
 let anterior,seq=0,ultimo=null
 function dibujar(){if(anterior)v.dibujar()}
 function ajustar(){if(canvas.clientWidth&&canvas.clientHeight){v.ajustar(canvas.clientWidth,canvas.clientHeight);dibujar()}}
 const obs=new ResizeObserver(ajustar);obs.observe(canvas)
 let repintado=0
 v.orbit.addEventListener('change',()=>{if(!repintado)repintado=requestAnimationFrame(()=>{repintado=0;dibujar()})})
 function quitar(){if(anterior){anterior.removeFromParent();limpiar(anterior);anterior=null}ultimo=null}
 async function mostrar(e,variante,modo,p){
  const ticket=++seq
  const pose=p?p.edad:e.clave==='O101'?6.55:7
  const key=[e.clave,variante,modo,p?.id,pose,p?.agua<e.humedad[0],p?.plaga].join('-')
  if(key===ultimo)return
  if(modo==='sobre'&&!e.inicial)await cargar(e,variante)
  if(ticket!==seq)return
  quitar()
  const f={modo,pose,variante,serie:variante?1:0,lod:0,semillaVisual:p?.semillaVisual||7481,estres:p&&p.agua<e.humedad[0]?.63:0}
  let raiz
  if(modo==='sobre'&&e.inicial){raiz=new T.Group();sobre(raiz,papel(e,variante),{abertura:0})}
  else raiz=tejido(e,f)
  ajustar();anterior=raiz;ultimo=key
  v.montar(raiz,modo==='sobre'?.3:.27,modo==='sobre'?.101:e.roca?.54:.28,true,1.02)
  v.render.shadowMap.needsUpdate=true;dibujar()
 }
 return {mostrar,quitar(){seq++;quitar()},frente(){v.direccion(.27,.28);dibujar()}}
}
