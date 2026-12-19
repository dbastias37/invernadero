import {doors,shop} from '../level.js'
import {walls,footprint,touches,leafRect} from '../physics.js'

const calle=doors.find(d=>d.id==='calle')
const hojas=doors.flatMap(d=>d.bisagrasZ.map((z,i)=>
 leafRect({x:d.x,z,s:i?-1:1,w:(d.zFin-d.zInicio)/d.hojas},d===calle?1:0)))
const centro={x:calle.x,z:(calle.zInicio+calle.zFin)/2}
const umbral={x:calle.x+.96,z:centro.z}
const paso=.12,columnas=Math.round(shop.anchoX/paso)+1,filas=Math.round(shop.fondoZ/paso)+1
const distancia=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
const punto=i=>({x:i%columnas*paso,z:Math.floor(i/columnas)*paso})

// Proyectar cada obstáculo solo sobre las casillas que puede ocupar.
// El margen de 27 cm también protege los tramos entre centros contiguos.
function cuadricula(bloques){
 const anterior=new Int32Array(columnas*filas)
 for(let j=0;j<filas;j++)anterior[j*columnas]=anterior[j*columnas+columnas-1]=-2
 for(const b of bloques){
  const dx=(Math.abs(b.cos)*b.w+Math.abs(b.sin)*b.d)/2+.27
  const dz=(Math.abs(b.sin)*b.w+Math.abs(b.cos)*b.d)/2+.27
  const x0=Math.max(1,Math.ceil((b.x-dx)/paso)),x1=Math.min(columnas-2,Math.floor((b.x+dx)/paso))
  const z0=Math.max(0,Math.ceil((b.z-dz)/paso)),z1=Math.min(filas-1,Math.floor((b.z+dz)/paso))
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)
   if(touches(b,x*paso,z*paso,.27))anterior[z*columnas+x]=-2
 }
 return anterior
}

// Conservar el margen de la cápsula del jugador en las esquinas al
// simplificar la ruta. Para la mirada basta comprobar el rayo central.
function libre(a,b,bloques,radio=.26){
 const n=Math.max(1,Math.ceil(distancia(a,b)/.04))
 for(let i=0;i<=n;i++){
  const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
  if(bloques.some(o=>touches(o,x,z,radio)))return false
 }
 return true
}

function interior(bloques,inicio,meta){
 const {frente=0,caja,exacto}=meta
 if(exacto&&libre(inicio,meta,bloques))return distancia(inicio,meta)>1e-6?[meta]:[]
 // La tabla que sostiene el ejemplar no interrumpe la mirada.
 const opacos=bloques.filter(o=>!touches(o,meta.x,meta.z,.001))
 const fx=Math.sin(frente),fz=Math.cos(frente)
 const indice=Math.round(inicio.x/paso)+Math.round(inicio.z/paso)*columnas
 const anterior=cuadricula(bloques),cola=[]
 function visitar(i,padre){
  if(anterior[i]!==0)return
  if(padre===-1&&!libre(inicio,punto(i),bloques))return
  anterior[i]=padre
  cola.push(i)
 }
 for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)visitar(indice+j*columnas+k,-1)
 let mejor=Infinity,fin=-1
 for(let i=0;i<cola.length;i++){
  const a=cola[i],p=punto(a),d=distancia(p,meta)
  if(exacto){
   if(d<.18&&libre(p,meta,bloques)){fin=a;break}
  }else if(d>=.7&&d<=1.2){
   const alineacion=((p.x-meta.x)*fx+(p.z-meta.z)*fz)/d
   const costo=Math.abs(d-(caja ? .82 : .93))+1-alineacion
   if(alineacion>(caja ? .7 : .18)&&costo<mejor&&libre(p,meta,opacos,.01)){
    mejor=costo;fin=a
   }
  }
  for(const b of [a+1,a-1,a+columnas,a-columnas])visitar(b,a)
 }
 if(fin<0)return null
 const camino=[]
 if(exacto&&distancia(punto(fin),meta)>1e-6)camino.push(meta)
 for(let i=fin;i!==-1;i=anterior[i])camino.push(punto(i))
 const ruta=[]
 let origen=inicio
 for(let i=camino.length-1;i>=0;i--){
  while(i>0&&libre(origen,camino[i-1],bloques))i--
  if(distancia(origen,camino[i])>1e-6)ruta.push(camino[i])
  origen=camino[i]
 }
 return ruta
}

// Recalcular al elegir un destino para respetar la distribución de la partida.
// La entrada se cruza entre ambos batientes abiertos. La mampara de servicio
// permanece fuera del recorrido de los clientes.
export function trazar(objects,desde,objetivo){
 const bloques=[...walls,...hojas]
 for(const o of objects.values())if(!o.parent&&!o.retirado)bloques.push(footprint(o))
 const entra=desde.x<calle.x,sale=objetivo.exacto&&objetivo.x<calle.x
 const destino={x:objetivo.x,z:objetivo.z}
 if(entra&&sale)return libre(desde,destino,bloques)?[destino]:null
 if(!objetivo.exacto&&(objetivo.x<=calle.x||objetivo.x>=shop.anchoX))return null
 const acceso=[]
 if(entra||sale){
  const fuera=entra?desde:destino
  const vereda={x:Math.min(fuera.x,calle.x-.36),z:centro.z}
  if(!libre(fuera,vereda,bloques)||!libre(vereda,umbral,bloques))return null
  if(distancia(fuera,vereda)>1e-6)acceso.push(vereda)
  acceso.push({...centro})
 }
 const ruta=interior(bloques,entra?umbral:desde,sale?{...umbral,exacto:true}:objetivo)
 if(!ruta)return null
 if(entra)ruta.unshift(...acceso,{...umbral})
 if(sale)ruta.push(...acceso.reverse(),destino)
 return ruta.map(({x,z})=>({x,z}))
}
