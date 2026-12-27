import {Matrix4} from 'three'
import {v,cuadriculas,zonasPoda} from '../estudio/malla.js'

// Conservar el triángulo de apoyo, no una posición aproximada en la copa.
// El incírculo sigue dentro de la misma cara al interpolar el crecimiento.
const a=v(),b=v(),c=v(),u=v(),w=v(),N=v(),opuesto=v(),aux=v()
function enfrentado(f,t){
 const col=(t-f.b)%f.m
 return t-col+(f.doble?f.m-1-col:(col+(f.m>>1))%f.m)
}
function medir(){
 u.subVectors(b,a);w.subVectors(c,a);N.crossVectors(u,w)
 const area=N.length()
 if(area<1e-16)return 0
 N.divideScalar(area)
 return area/(a.distanceTo(b)+b.distanceTo(c)+c.distanceTo(a))
}
export function anclar(q,animada=false){
 const {obj,j,k,l,matriz,signo}=q
 const leer=(p,i)=>(animada?obj.getVertexPosition(i,p):p.fromBufferAttribute(obj.geometry.attributes.position,i)).applyMatrix4(matriz)
 leer(a,j);leer(b,k);leer(c,l)
 q.radio=medir()
 if(!q.radio)return q
 const A=b.distanceTo(c),B=w.length(),C=u.length()
 q.centro.copy(a).multiplyScalar(A).addScaledVector(b,B).addScaledVector(c,C).divideScalar(A+B+C)
 let lado=signo
 if(animada&&q.opuestos){
  const [i1,i2,i3]=q.opuestos
  opuesto.copy(leer(aux,i1)).sub(a)
  opuesto.add(leer(aux,i2)).sub(b)
  opuesto.add(leer(aux,i3)).sub(c)
  lado=N.dot(opuesto)>0?-1:1
 }
 q.normal.copy(N).multiplyScalar(lado)
 q.x.copy(u).normalize()
 q.z.crossVectors(q.x,q.normal).normalize()
 return q
}

// En las hojas finas se puede escoger el lado. En las hojas dobles y los
// órganos cerrados hay que escoger la cara correspondiente, nunca invertirla
// hacia el interior. Usar la sección opuesta evita depender del giro del tallo.
export function superficies(raiz,enves,limite=8,local=false){
 raiz.updateWorldMatrix(true,true)
 const inversa=local?new Matrix4().copy(raiz.matrixWorld).invert():new Matrix4()
 const elegidas=[]
 raiz.traverseVisible(obj=>{
  if(!obj.isMesh||obj.isInstancedMesh||obj.userData.retirar||obj.userData.zona)return
  const geo=obj.geometry,{index,attributes:{position,color}}=geo
  if(!index||!color)return
  const matriz=inversa.clone().multiply(obj.matrixWorld)
  const bandas=cuadriculas.get(geo)||geo.userData.laminas||[]
  const zonas=zonasPoda.get(geo)||[]
  let iz=0,ib=0
  const grupos=new Map()
  const leer=(p,i)=>p.fromBufferAttribute(position,i).applyMatrix4(matriz)
  const fin=geo.userData.indicesCerca??index.count
  for(let i=0;i<fin;i+=3){
   const j=index.getX(i),k=index.getX(i+1),l=index.getX(i+2),ini=Math.min(j,k,l)
   while(iz<zonas.length&&zonas[iz].fin<=ini)iz++
   while(ib<bandas.length&&(bandas[ib].fin??bandas[ib].b+(bandas[ib].n+1)*bandas[ib].m)<=ini)ib++
   const zona=zonas[iz]?.ini<=ini?zonas[iz]:null
   const banda=bandas[ib]?.b<=ini?bandas[ib]:null
   // Las hojas del sedum comparten los dos polos en vez de repetirlos
   // por columna. El eje entre ambos queda dentro de su volumen.
   const sedum=zona&&/^([sg]\d+\.)/.test(zona.id)&&[10,42].includes(zona.fin-zona.ini)
   const f=sedum?null:banda
   const verde=color.getY(j)>color.getX(j)*.92
   const lamina=f&&(!f.cerrar||f.doble)&&f.n>=3&&f.m>=3
   const rango=(zona?.tipo==='Hoja'?12:zona?4:0)+(lamina?6:0)+(verde?2:0)
   const clave=zona||f||obj
   const anterior=grupos.get(clave)
   if(anterior&&rango<anterior.rango)continue
   leer(a,j);leer(b,k);leer(c,l)
   const radio=medir()
   if(!radio||Math.max(a.y,b.y,c.y)<0&&!zona)continue
   let signo=1
   if(sedum){
    opuesto.copy(leer(aux,zona.ini)).add(leer(aux,zona.fin-1)).multiplyScalar(.5).sub(a)
    if(N.dot(opuesto)>0)signo=-1
   }else if(f?.cerrar||f?.doble){
    // Usar el mismo punto baricéntrico en la sección enfrentada.
    const otro=t=>enfrentado(f,t)
    if(f.doble&&[j,k,l].some(t=>((t-f.b)%f.m<f.m/2)!==((j-f.b)%f.m<f.m/2)))continue
    opuesto.copy(leer(aux,otro(j))).sub(a)
    opuesto.add(leer(aux,otro(k))).sub(b)
    opuesto.add(leer(aux,otro(l))).sub(c)
    if(N.dot(opuesto)>0)signo=-1
   }else if((N.y>0)===enves)signo=-1
   const lado=N.y*signo*(enves?-1:1)
   const nota=radio*(.64+.36*lado)*(lado<-.04?.24:1)
   if(anterior&&anterior.rango===rango&&nota<=anterior.nota)continue
   grupos.set(clave,{obj,matriz,j,k,l,signo,nota,rango,radio,banda:f,organo:zona?.id,sedum:sedum?zona:null})
  }
  for(const q of grupos.values())elegidas.push(q)
 })
 elegidas.sort((a,b)=>b.rango-a.rango||b.nota-a.nota)
 const mejor=elegidas[0]
 if(!mejor)return []
 const candidatas=elegidas.filter(q=>q.rango>=Math.max(0,mejor.rango-3)&&q.radio>=mejor.radio*.09)
 const sitios=[]
 // Una primera colonia estable y, a continuación, hojas próximas. El nivel
 // decide cuántos sitios se ocupan, sin recolocar los anteriores.
 for(const q of candidatas.slice(0,32)){
  if(q.banda?.cerrar||q.banda?.doble)q.opuestos=[q.j,q.k,q.l].map(t=>enfrentado(q.banda,t))
  anclar(Object.assign(q,{centro:v(),normal:v(),x:v(),z:v()}))
  const d=sitios[0]?.centro.distanceTo(q.centro)||0
  q.orden=q.nota/(1+d/(mejor.radio*25))
  sitios.push(q)
 }
 return sitios.sort((a,b)=>b.orden-a.orden).slice(0,limite)
}
