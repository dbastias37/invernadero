import * as T from 'three'
import {brotes} from '../estudio/malla.js'

// Cada banda de la malla corresponde a un tallo, lámina o volumen. Buscar
// por topología y posición conserva las hojas existentes aunque entre una
// nueva entre ellas. No interpolar caras de dos órganos diferentes por índice.
function partes(geo){
 const a=geo.attributes.position,bandas=geo.userData.bandas||[]
 const lista=[],flores=brotes.get(geo)??[]
 let flor=0
 function poner(i,n){
  if(!n)return
  const medio=i+Math.floor(n/2)
  while(flor<flores.length&&flores[flor].fin<=i)flor++
  const brote=flores[flor]?.inicio<=i?flores[flor]:undefined
  const clave=brote?brote.id+'/'+n:n
  lista.push({i,n,clave,brote,x:a.getX(medio),y:a.getY(medio),z:a.getZ(medio)})
 }
 let inicio=0
 for(let j=0;j<bandas.length;j+=2){
  const i=bandas[j],n=bandas[j+1]
  poner(inicio,i-inicio);poner(i,n);inicio=i+n
 }
 poner(inicio,a.count-inicio)
 return lista
}
function tejidos(g){
 const r=[]
 g?.traverse(m=>{if(m.isMesh&&m.geometry.attributes.color&&!m.userData.retirar)r.push(m)})
 return r
}
function plegar(destino,origen,{i,n},nudo){
 const p=i*3,x=nudo?.x??origen[p],y=nudo?.y??origen[p+1],z=nudo?.z??origen[p+2]
 for(let j=p;j<p+3*n;j+=3){
  destino[j]=x;destino[j+1]=y;destino[j+2]=z
 }
}
function animar(m,pos,normal,color){
 const geo=m.geometry
 geo.morphAttributes.position=[new T.BufferAttribute(pos,3)]
 if(normal)geo.morphAttributes.normal=[new T.BufferAttribute(normal,3)]
 if(color)geo.morphAttributes.color=[new T.BufferAttribute(color,3)]
 m.updateMorphTargets()
 geo.computeBoundingSphere()
}
function enlazar(m,antes,escala,tejidosAnteriores){
 const g=m.geometry,a=g.attributes,b=antes?.geometry.attributes
 const resto=antes?.morphTargetInfluences?.[0]||0
 const previo=antes?.geometry.morphAttributes
 const pos=a.position.array.slice(),normal=a.normal.array.slice(),color=a.color.array.slice()
 const flores=brotes.get(g)
 if(flores){
  const anteriores=new Map()
  // Al principio sólo existe la malla del bulbo. Sus yemas dan el punto
  // de partida cuando aparece por primera vez la malla de la vara cortable.
  for(const previa of antes?[antes]:tejidosAnteriores){
   for(const f of brotes.get(previa.geometry)??[])anteriores.set(f.id,{f,resto:previa.morphTargetInfluences?.[0]||0})
  }
  for(const flor of flores){
   const origen=anteriores.get(flor.id),anterior=origen?.f
   flor.desde=(anterior?.nudo??flor.nudo).clone()
   if(anterior){
    // Un órgano completo conserva el orden de sus pétalos y pedicelos
    // aunque al abrirse uno quede más cerca de la antigua posición de otro.
    flor.mismoOrden=flor.fin-flor.inicio===anterior.fin-anterior.inicio
    if(origen.resto&&anterior.desde)flor.desde.lerp(anterior.desde,origen.resto)
    flor.desde.multiplyScalar(escala)
   }
  }
 }
 const grupos=new Map()
 for(const p of antes?partes(antes.geometry):[]){
  if(!grupos.has(p.clave))grupos.set(p.clave,[])
  grupos.get(p.clave).push(p)
 }
 for(const p of partes(g)){
  const posibles=grupos.get(p.clave)
  if(!posibles?.length){plegar(pos,a.position.array,p,p.brote?.desde);continue}
  let indice=0,min=Infinity
  // Las bandas se generan de la raíz a la punta. Limitar la búsqueda en
  // inflorescencias con cientos de pétalos similares.
  const cantidad=p.brote?.mismoOrden?1:Math.min(12,posibles.length)
  for(let j=0;j<cantidad;j++){
   const q=posibles[j],d=(p.x-q.x)**2+(p.y-q.y)**2+(p.z-q.z)**2
   if(d<min){min=d;indice=j}
  }
  const q=posibles.splice(indice,1)[0]
  for(let j=0;j<p.n*3;j++){
   const i=3*p.i+j,k=3*q.i+j
   pos[i]=b.position.array[k];normal[i]=b.normal.array[k];color[i]=b.color.array[k]
   if(resto){
    pos[i]+=(previo.position[0].array[k]-pos[i])*resto
    normal[i]+=(previo.normal[0].array[k]-normal[i])*resto
    color[i]+=(previo.color[0].array[k]-color[i])*resto
   }
   pos[i]*=escala
  }
 }
 animar(m,pos,normal,color)
 return [...grupos.values()].flat()
}
// Los tejidos que se retiran (por ejemplo, la cubierta de la semilla)
// se pliegan durante el mismo intervalo y se liberan al terminar.
export function transicion(anterior,actual,duracion){
 const tejidosAnteriores=tejidos(anterior),prev=[...tejidosAnteriores],nuevos=tejidos(actual),salientes=[]
 const escala=(anterior?.scale.x||1)/actual.scale.x
 for(const m of nuevos){
  const i=prev.findIndex(n=>n.name===m.name)
  const antes=i>=0?prev.splice(i,1)[0]:null
  const sobran=enlazar(m,antes,escala,tejidosAnteriores)
  if(sobran.length)retirar(antes,sobran)
 }
 for(const m of prev)retirar(m,partes(m.geometry))
 function retirar(m,lista){
  const g=m.geometry,a=g.attributes.position,usar=new Uint8Array(a.count)
  const pos=a.array.slice()
  for(const p of lista){
   usar.fill(1,p.i,p.i+p.n)
   plegar(pos,a.array,p)
  }
  const idx=[],ix=g.index.array
  const fin=g.userData.indicesCerca??ix.length
  for(let j=0;j<fin;j+=3)if(usar[ix[j]])idx.push(ix[j],ix[j+1],ix[j+2])
  if(!idx.length)return
  // Una geometría nueva evita reutilizar los destinos de una transición anterior.
  const geo=new T.BufferGeometry()
  for(const [k,attr] of Object.entries(g.attributes))geo.setAttribute(k,attr.clone())
  geo.setIndex(idx)
  const copia=new T.Mesh(geo,m.material.clone())
  copia.userData.retirar=true;copia.scale.setScalar(escala)
  actual.add(copia);salientes.push(copia);animar(copia,pos)
 }
 let t=0
 function paso(dt){
  t=Math.min(1,t+dt/duracion)
  for(const m of nuevos)m.morphTargetInfluences[0]=1-t
  for(const m of salientes)m.morphTargetInfluences[0]=t
  if(t<1)return false
  for(const m of salientes){m.removeFromParent();m.geometry.dispose();m.material.dispose()}
  salientes.length=0
  return true
 }
 paso(0)
 return paso
}
