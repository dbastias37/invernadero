import {alReimprimir} from '../idioma/impresion.js'
import {texturaImpresa} from '../impresion.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Troquel de 80 x 110 mm. Dos hojas impresas, fuelles laterales y solapa
// en el margen del dorso. El dibujo sigue la curvatura real del papel.
const {abs,cos,sin,min,max,exp,PI}=Math
const suave=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
const campana=(d,w)=>exp(-(d*d)/(w*w))
const fin=[0,.87,1.25,1.62,2,2.38,2.75,3.12,3.5,3.87,4.25,4.53,4.86,5.4,6,6.9,8,9.2,10.6,12,13.5,15,16.8,19,21.5]
const filas=[...fin,...Array.from({length:21},(_,i)=>25+i*3),...fin.slice().reverse().map(y=>110-y)]
const columnas=[...new Set([...Array.from({length:97},(_,i)=>-40+i*80/96),
 ...Array.from({length:25},(_,i)=>-36.8+i*.2),-39.75,-39.52,39.52,39.75])].sort((a,b)=>a-b)
const n=columnas.length,alto=filas.length

// Las dos caras comparten el recorrido de rasgado y las puntas del troquel.
function relieve(x,Y,s,apertura){
 const X=x/40, borde=40-abs(x), fin=min(Y,110-Y)
 const superior=Y>55,rasgado=superior?apertura:0
 const corte=5.03+.106*cos(3*x)+.07*sin(5*x)
 const diente=.33*(1+cos((40+x)*PI*.60))
 const y=Y+(superior?-1:1)*(diente*(1-suave(fin/1.24))*(1-rasgado)+corte*rasgado*(1-suave(fin/11)))
 const h=min(y,110-y)
 const junta=suave((h-4.55)/9.8), doblez=suave((h-4.55)/4.8)
 const panza=.35+.65*(1-(abs(X))**5)**.54
 const carga=5.78-.91*((y-40)/70)**2+.10*cos(y*.146+1.1*s)*sin(.23*x)
 const filo=.15+.051*cos(8.38*fin)+.093*campana(fin-4.5,.26)
 const cerrado=filo+(panza*carga-filo)*junta
 const boca=rasgado*(1-suave((fin-4)/13))*suave(borde/7)*2.47*(1-junta)
 // Pliegues diagonales tensados entre las mordazas y los costados.
 const lado=X<0?-1:1, fase=1.4*lado+.7*s+(superior?1:0)
 const diagonal=borde-h*.66+2+.6*cos(fase)
 const arruga=(.58*campana(diagonal-2.3,1.95)-.92*campana(diagonal,1.42)
    +.42*campana(diagonal+1.7,1.23))*campana(h-10,13)
 const orilla=campana(borde-1.8,.92)*.20-campana(borde-3.1,1)*.32
 const onda=.10*cos(.29*y+fase)+.14*cos(.48*x+.073*y+s)+.1*sin(.57*x-.21*y+fase)
 const pliegue=doblez*(arruga+orilla+onda*(.16+.81*campana(h,20)+.5*campana(borde,8)))
 const flexion=(.84*X*sin(.052*y)+.26*sin(.1*x+.03*y)+.10*cos(.43*x))*junta
 const lateral=1.04+.14*sin(.17*y+lado)+.29*cos(.083*y)
 const xx=x-X*doblez*lateral
 // La costura va por fuera del área de lectura. Cuatro estrías prensadas.
 const lomo=x+34.55,ancho=abs(lomo)
 const faja=s<0?suave((2.46-ancho)/.48):0
 const solapa=faja*(.17+doblez*(.46+.116*cos(lomo*6.283)))
 const sombra=s<0?.32*campana(lomo-2.45,.24):0
 const z=flexion+s*(cerrado+boca+pliegue+solapa)
 const tinta=(.99-.19*campana(h-4.56,.39)-.11*campana(borde-2.9,.76)
  -.092*campana(h-2.5,2.6)*(1+cos(8.38*h))-sombra+.012*sin(.7*x+.461*Y))
 return {x:xx,y,z,u:s>0?.5+X*.5:min(1,(.5-X*.5)*1.098),v:y/110,k:tinta}
}
function panel(puntos,ancho,invertir){
 const xyz=[],uv=[],color=[],ind=[]
 for(let i=0;i<puntos.length;i++){
  let {x,y,z,u,v,k}=puntos[i]
  xyz.push(x*.001,y*.001,z*.001)
  uv.push(u,v);color.push(k,k,k)
  if(i>=ancho&&i%ancho){
   const a=i-ancho-1,b=a+1,c=i-1
   if(invertir)ind.push(a,c,b,c,i,b)
   else ind.push(a,b,c,b,i,c)
  }
 }
 const geom=new T.BufferGeometry()
 geom.setIndex(ind)
 for(const [key,arr,dim] of [['position',xyz,3],['uv',uv,2],['color',color,3]])geom.setAttribute(key,new T.Float32BufferAttribute(arr,dim))
 geom.computeVertexNormals()
 return geom
}
// En la repisa se comparte una sola malla cerrada con menos muestras.
export function troquelRepisa(){
 const partes=molde(0,[-40,-38,-35,-30,-20,-10,0,10,20,30,35,38,40],
  [0,2,4,5,8,13,20,35,55,75,90,97,102,105,106,108,110])
 const geo=mergeGeometries(partes)
 partes.forEach(p=>p.dispose())
 return geo
}
function molde(apertura,columnasMolde=columnas,filasMolde=filas){
 const n=columnasMolde.length,alto=filasMolde.length
 const [frente,dorso]=[1,-1].map(s=>filasMolde.flatMap(y=>columnasMolde.map(x=>relieve(x,y,s,apertura))))
 const geos=[panel(frente,n,false),panel(dorso,n,true)]
 // El fuelle se repliega hacia dentro. Las cuatro uniones comparten posición
 // con la piel pero usan normales propias, para conservar aristas de papel.
 for(let borde=0;borde<4;borde++){
  const costado=borde<2, positivo=borde%2,signo=positivo?1:-1
  const puntos=[]
  for(let k=0;k<(costado?alto:n);k++){
   const i=costado?n*k+(n-1)*positivo:k+(alto-1)*n*positivo
   const f=frente[i],d=dorso[i]
   const q=costado||positivo?suave((f.z-d.z-.54)/2):0
   for(const t of [0,.18,.45,.50,.55,.82,1]){
    const valle=1-abs(t*2-1),fondo=valle*q
    puntos.push({x:f.x-(costado?signo*fondo*2.34:0),
     y:f.y-(costado?0:fondo*4.15),z:d.z+(f.z-d.z)*t,
     u:costado?positivo:(f.u),v:costado?f.v:positivo,
     k:.82-.52*fondo-.23*valle})
   }
  }
  geos.push(panel(puntos,7,costado?positivo:!positivo))
 }
 return geos
}
let troquel,abierto
function cortar(u){
 troquel??=molde(0)
 if(!u)return troquel.map(m=>m.clone())
 abierto??=molde(1)
 if(u===1)return abierto.map(m=>m.clone())
 // La mordida de los dedos viaja de derecha a izquierda. Solo se deforman
 // los últimos 17 mm del papel, con una transición continua en cada columna.
 const avance=columnas.map(x=>suave((x-40+81.24*u)/1.24))
 return troquel.map((base,k)=>{
  const g=base.clone()
  if(k===4)return g
  const atributos=['position','uv','color'].map(nombre=>{
   const a=g.attributes[nombre]
   return [a.array,abierto[k].attributes[nombre].array,a.itemSize]
  })
  const m=g.attributes.position.count
  const inicio=k<2?n*(alto-fin.length):k===5?0:7*(alto-fin.length)
  for(let i=inicio;i<m;i++){
   const col=k<2?i%n:k===5?Math.floor(i/7):k===2?0:n-1
   const t=avance[col]
   if(t===0)continue
   for(let l=0;l<atributos.length;l++){
    const [a,b,d]=atributos[l]
    for(let j=i*d;j<(i+1)*d;j++)a[j]+=(b[j]-a[j])*t
   }
  }
  g.computeVertexNormals()
  return g
 })
}
export function envolver(g,arte,apertura=0){
 // Un único troquel cerrado se reutiliza en todas las especies. Cada objeto
 // posee sus buffers y puede liberarse sin invalidar otra vista.
 const geometria=cortar(apertura)
 const materiales=[false,true].map(rev=>{
  const tex=texturaImpresa(arte(rev))
  alReimprimir(tex,()=>{tex.image=arte(rev)})
  return new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.91,metalness:0,side:T.DoubleSide})
 })
 const nombres=['Frente impreso','Dorso con solapa','Fuelle izquierdo','Fuelle derecho','Sello inferior','Sello superior']
 geometria.forEach((geo,i)=>{
  const hoja=new T.Mesh(geo,materiales[i===1?1:0])
  hoja.name=nombres[i];hoja.castShadow=true
  g.add(hoja)
 })
}
