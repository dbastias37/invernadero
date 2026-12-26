import {macetas,paneles} from './catalogo.js'
import {macetas as colgantes} from '../aereas/catalogo.js'
import {azar,curva,v} from '../estudio/malla.js'

export const ancho=.88
export const radioGuia=.0043
const holgura=.0017
export const espesor=marco=>marco?.042:.009
export const basePanel=f=>v(0,macetas[f.maceta]?macetas[f.maceta].h+.046:.14,f.maceta==null?-.084:-.205)
export const fondoMaceta=m=>m.forma==='patas'?.155:m.forma==='pie'?.048:.026
export function sitio(f,j){
 const m=macetas[f.maceta],p=paneles[f.panel]
 if(j<3)return {x:(j-1)*.298,y:0,z:0,h:m.h-.023,r:.149,base:fondoMaceta(m)}
 const a=colgantes[f.vasos[j-3]],b=basePanel(f)
 return {x:j===3?-.23:.23,y:b.y+p.alto*(j===3?.32:.55)-a.h,z:b.z+.165,h:a.h-.013,r:a.r-.013,radio:a.r}
}
const cache=new Map()
export function distancia(x,y,l){
 const dx=l.b.x-l.a.x,dy=l.b.y-l.a.y
 const u=Math.max(0,Math.min(1,((x-l.a.x)*dx+(y-l.a.y)*dy)/(dx*dx+dy*dy)))
 return Math.hypot(x-l.a.x-u*dx,y-l.a.y-u*dy)-l.w/2
}
// El carpintero y la planta leen los mismos segmentos. Hasta en las zonas
// curvas el radio libre se mide contra la pieza terminada, no contra una UV.
export function trama(p){
 if(cache.has(p))return cache.get(p)
 const {n,m,alto,remate,grosor}=p
 const lineas=[],huecos=[]
 const cima=u=>alto-({arco:.128*(1-Math.sin(Math.PI*u)),onda:.096*Math.sin(2*Math.PI*u)**2,pico:.18*Math.abs(2*u-1)}[remate]||0)
 function xy(i,j){
  const t=j/m
  let u=i/n
  if(p.trama==='abanico')u+=.34*(.5-u)*Math.sin(u*Math.PI)*(1-t)
  return v((u-.5)*ancho,cima(u)*t,0)
 }
 const barra=(a,b,w,z=0,marco=false)=>lineas.push({a,b,w,z,marco})
 for(const x of [0,n])barra(xy(x,0),xy(x,m),.042,0,true)
 if(remate!=='libre')for(const j of [0,m]){
  const pasos=j===0||remate==='recto'?1:24
  for(let i=0;i<pasos;i++)barra(xy(n*i/pasos,j),xy(n*(i+1)/pasos,j),.041,0,true)
 }
 if(p.trama==='rombo'){
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const c=xy(i+.5,j+.5)
   for(const u of [0,1])for(const t of [0,1])barra(xy(i+u,j+t),c,grosor,u===t?.005:-.005)
   if(j)huecos.push(xy(i+.5,j))
   if(i)huecos.push(xy(i,j+.5))
  }
 }else{
  for(let i=1;i<n;i++)barra(xy(i,0),xy(i,m),p.trama==='persiana'?.029:grosor,-.006)
  for(let j=1;j<m;j++)for(let i=0;i<n;i++)barra(xy(i,j),xy(i+1,j),grosor,.006)
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)huecos.push(xy(i+.5,j+.5))
 }
 const libres=huecos.map((h,id)=>({id,x:h.x,y:h.y,r:Math.min(...lineas.map(l=>distancia(h.x,h.y,l)))})).filter(h=>h.r>.013)
 const marcos=lineas.filter(l=>l.marco)
 const superficie=Math.max(...lineas.filter(l=>!l.marco).map(l=>Math.abs(l.z)+espesor(false)/2))
 const red={lineas,huecos:libres,cima,marcos,superficie}
 cache.set(p,red)
 return red
}
// El espacio de la guía es local al cepellón. Al girar o cambiar de sitio
// el conjunto entero no varían ni la semilla ni la secuencia de vanos.
export function anclaje(f,j){
 if(f.panel==null)return null
 const s=sitio(f,j),b=basePanel(f)
 return {panel:f.panel,j,origen:v(s.x,s.y+s.h,s.z).sub(b)}
}
export function recorrido(ancla,semilla){
 const {panel,origen,j}=ancla,p=paneles[panel],{huecos,marcos,superficie}=trama(p)
 const apoyo=superficie+radioGuia+holgura,altoMarco=espesor(true)/2+radioGuia+holgura
 const azarEn=(i,k)=>azar(semilla+73*j,i*337+k)
 const punto=(h,i)=>{
  const r=(h.r-.011)*.6,ang=azarEn(i,78)*6.283
  return v(h.x+r*Math.cos(ang),h.y+r*Math.sin(ang),0).sub(origen)
 }
 const ocupados=new Set(),ramas=[]
 function extender(id,nacimiento,padre,inicio,cara,meta){
  const puntos=[inicio],pasos=[],vistos=new Set()
  let punta=inicio,ex=0
  const lateral=id>0,abajo=j>=3&&id===2
  const rumbo=azarEn(id,9)<.5?1:-1
  for(let n=0;n<meta;n++){
   const x=punta.x+origen.x,y=punta.y+origen.y
   const direccion=abajo&&y>.14?-1:y>p.alto-.23?-.18:lateral&&id<3&&n<4?.42:1
   const dx=Math.sin(.84*n+semilla+id)*.09+ex*.24+(n<3&&lateral?.125*(id%2?1:-1):0)
   let mejor,valor=Infinity
   for(const h of huecos){
    if(vistos.has(h.id))continue
    const u=h.x-x,w=h.y-y,d=Math.hypot(u,w)
    if(n&&d>.41||!n&&!lateral&&w<.025)continue
    const giro=y>p.alto-.23?rumbo*.15:dx
    const coste=Math.hypot(u-giro,w-.148*direccion)+.27*d+
     (ocupados.has(h.id)?.14:0)+azarEn(id*40+n,h.id)*.14+(n===0&&!lateral?.9*d:0)
    if(coste<valor){mejor=h;valor=coste}
   }
   if(!mejor)break
   vistos.add(mejor.id);ocupados.add(mejor.id)
   const h=punto(mejor,id*60+n)
   const cerca=h.clone();cerca.z+=cara*apoyo
   const lejos=h.clone();lejos.z-=cara*apoyo
   const dif=cerca.clone().sub(punta),jitter=(azarEn(id+10,n)-.5)*.058
   // Tras alcanzar la cara, la guía sigue el relieve con una oscilación
   // de pocos milímetros. El primer tramo viene desde el cepellón.
   for(let t=1;t<7;t++){
    const u=t/7,lomo=Math.sin(u*Math.PI)
    const a=punta.clone().lerp(cerca,curva(u))
    a.x+=jitter*lomo
    a.y+=lomo*(n===0&&!lateral?.045:.014)
    a.z+=cara*lomo*(.001+.0028*azarEn(id,n+34))
    puntos.push(a)
   }
   puntos.push(cerca,h,lejos)
   pasos.push({id:mejor.id,cara,indice:puntos.length-2})
   cara=-cara;punta=lejos;ex=dif.x
  }
  ramas.push({id,padre,nacimiento,puntos,pasos})
 }
 extender(0,0,null,v(),1,Math.ceil(p.alto*7)+2)
 const principal=ramas[0]
 for(const id of [1,2,3,4]){
  const paso=principal.pasos[Math.floor((principal.pasos.length-1)*[0,.04,.22,.43,.63][id])]
  if(!paso)continue
  const n=paso.indice+1
  extender(id,n,0,principal.puntos[n],-paso.cara,Math.max(4,9-id))
 }
 // Inclinar la entrada y la salida dentro del radio libre del vano.
 // Se hace tras elegir las rutas para conservar la misma secuencia de huecos.
 for(const {puntos,pasos} of ramas)for(const {indice:i} of pasos){
  const d=puntos[i].clone().sub(puntos[i-2])
  d.z=0
  d.normalize().multiplyScalar(.004)
  puntos[i-1].sub(d)
  puntos[i+1].add(d)
 }
 // Cota conservadora para el segmento entero, incluidos marcos curvos.
 // Las ramas comparten el primer nudo, por eso se miden al finalizar.
 for(const {puntos} of ramas)for(let i=1;i<puntos.length;i++){
  if(i%9===8||i%9===0)continue
  const a=puntos[i-1],b=puntos[i]
  const x=(a.x+b.x)/2+origen.x,y=(a.y+b.y)/2+origen.y
  const radio=Math.hypot(b.x-a.x,b.y-a.y)/2
  let margen=Infinity
  for(const l of marcos)margen=Math.min(margen,distancia(x,y,l)-radio)
  if(margen>=.065)continue
  const z=altoMarco-(altoMarco-apoyo)*curva(margen,.022,.065)
  for(const q of [a,b]){
   const local=q.z+origen.z
   if(Math.abs(local)<z)q.z=Math.sign(local)*z-origen.z
  }
 }
 for(const r of ramas){
  const puntos=r.puntos,dist=r.dist=[0]
  for(let i=1;i<puntos.length;i++)dist.push(dist[i-1]+puntos[i].distanceTo(puntos[i-1]))
  if(r.id)r.nacimiento=principal.dist[r.nacimiento]
  r.largo=dist.at(-1)
 }
 return ramas
}
export function enganche(f,j){
 const a=colgantes[f.vasos[j-3]],p=paneles[f.panel],s=sitio(f,j)
 const b=basePanel(f)
 const alto=s.y+a.h-b.y+.244
 // El gancho se amarra al listón más cercano por encima de la boca.
 let nudo,menor=Infinity
 for(const {a,b} of trama(p).lineas){
  const t=Math.max(0,Math.min(1,(s.x-a.x)/(b.x-a.x||1)))
  const q=a.clone().lerp(b,t),d=Math.hypot(q.x-s.x,q.y-alto)
  if(q.y>alto-.115&&d<menor){menor=d;nudo=q}
 }
 const x=nudo.x-s.x,y=nudo.y+b.y-s.y
 return {x,y,nudo}
}
