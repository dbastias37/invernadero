import {rotular} from './idioma/impresion.js'
import * as T from 'three'

const {abs,sin,cos,PI,pow,exp}=Math
const curva=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const tinta='#184636',crema='#fff1ca'

// Impresión sobre la misma superficie que se pliega. Las coordenadas UV
// siguen la tela en ambos costados, incluso al desplegar la boca.
function impresion({marca,titulo,detalle,tono,cantidad}){
 if(typeof document==='undefined')return null
 const hoja=document.createElement('canvas'),c=hoja.getContext('2d')
 if(!c?.ellipse||!c.roundRect)return null
 hoja.width=hoja.height=640
 const banda=(y,alto,color)=>{c.fillStyle=color;c.fillRect(0,y,640,alto)}
 const oval=(x,y,w,h,a,color)=>{
  c.beginPath();c.ellipse(x,y,w,h,a,0,2*PI);c.fillStyle=color;c.fill()
 }
 const texto=(s,y,t,color,fuente='bold JardinHoja, Georgia',max=490)=>{
  c.fillStyle=color;c.textAlign='center'
  c.font=fuente.replace(' ',' '+t+'px ')+(fuente.includes('Georgia')?', serif':', sans-serif');c.fillText(rotular(s),320,y,max)
 }
 banda(0,640,'#e0b577')
 banda(15,42,tono);banda(61,5,tono)
 banda(461,145,tono);banda(612,6,tono)
 c.fillStyle=crema
 for(let j=0;j<640;j+=19)c.fillRect(j,31,13,4)
 c.save()
 c.beginPath();c.roundRect(62,156,516,354,35);c.clip()
 banda(130,420,crema);banda(346,122,tono)
 oval(320,177,102,97,0,crema)
 c.restore()
 oval(320,165,94,72,0,crema)
 const hojaColor=tono==='#21614e'?'#76943d':'#507644'
 oval(292,157,36,17,.66,hojaColor);oval(346,142,37,19,-.71,tinta)
 c.strokeStyle=tinta;c.lineWidth=5;c.beginPath()
 c.moveTo(320,192);c.quadraticCurveTo(320,163,345,143);c.stroke()
 // Trama de yute y nervaduras de la ilustración central.
 c.fillStyle='#ffefc2a0'
 for(let i=0;i<640;i+=5){
  c.fillRect(i,0,.5,640);c.fillRect(0,i,640,.5)
 }
 c.strokeStyle=crema;c.lineWidth=2
 c.beginPath();c.moveTo(267,138);c.lineTo(311,170);c.moveTo(327,159);c.lineTo(370,122);c.stroke()
 texto(marca,249,53,tinta,'italic JardinHoja, Georgia',430)
 texto(detalle.toUpperCase(),309,27,tinta,'bold DMInvernadero, Arial',436)
 texto(titulo.toUpperCase(),426,64,crema,'bold DMInvernadero, Arial',448)
 banda(468,74,tono)
 c.beginPath();c.roundRect(164,454,312,64,32);c.fillStyle=crema;c.fill()
 texto(cantidad.toUpperCase(),495,24,tinta,'bold DMInvernadero, Arial',268)
 for(let i=0;i<640;i+=18){
  c.fillStyle=crema;c.fillRect(i,580,11,3)
 }
 // Fibras y costuras a ambas caras, con distribución determinista.
 for(let j=0;j<5400;j++){
  c.fillStyle=j%3?'#633b1815':'#fffbe22a'
  c.fillRect((j*541.77)%640,320+319*sin(j*17.31),1.8+j%5,1.4)
 }
 const t=new T.CanvasTexture(hoja);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}

function superficie(padre,nombre,pos,uv,indices,opciones){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 const o=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.91,...opciones}))
 o.name=nombre;o.castShadow=o.receiveShadow=true;padre.add(o)
 return o
}

// Cada panel tiene una base redondeada, dos fuelles marcados, una parte
// abombada por el peso y una costura estrecha que se separa en dos labios.
export function sacoFlexible(padre,{ancho,alto,fondo,nivel=1,abertura=0,animado=false,
  marca='Miga de Monte',titulo='Sustrato',detalle='Mezcla para almácigos',cantidad='Uso ilimitado',granos,tono='#21614e',lod=0}){
 const lleno=T.MathUtils.clamp(nivel,0,1)
 const w=ancho*.5,d=fondo*.5*(.39+.61*lleno),h=alto*(.52+.48*lleno)
 const cols=lod>1?20:40
 const filas=[0,.015,.038,.065,.10,.14,.18,.23,.28,.34,.4,.47,.54,.61,.66,.71,.75,.79,.83,.87,.90,.926,.946,.952,.966,.98,.989,1]
 function punto(x,t,lado,u){
  const ax=abs(x),pie=curva(t,0,.16),cuello=curva(t,.715,.962)
  const estrecho=.95-.19*(1-pie)+.041*sin(PI*t)-.127*cuello+.046*curva(t,.937,.971)
  const anchoPerfil=Math.min(1,estrecho-.027*cuello*u+.012*sin(11*t+x*3)*sin(PI*t))
  const onda=sin(x*6.1+1.3)+.45*cos(x*14)
  const arruga=exp(-((ax-.76)**2)/.014)*cos(t*10+x*3)
  const tension=exp(-((t-.13-.18*(1-ax))**2)/.006)+exp(-((t-.82+.17*(1-ax))**2)/.008)
  const pliegue=sin(27*t+ax*7+lado)*(.012+.06*ax**3)*sin(PI*t)+.066*ax*tension*sin(46*t+ax*11)
  const fuelle=.097*exp(-((ax-.89)**2)/.004)*sin(PI*t)
  const panza=.886+.099*sin(PI*t)-.255*(1-pie)+.04*arruga+pliegue-fuelle
  const radio=pow(Math.max(0,1-ax**3.3),1/3.3)
  const borde=.85+.07*onda+.035*cos(23*x+lado)
  const sello=(.035+.028*sin(66*t))*(1-curva(t,.987,1))
  const y=t*(1+cuello*(.009*onda-.019-.018*u*(1-ax)))
  return [w*x*anchoPerfil,h*y,d*lado*radio*Math.min(.998,panza*(1-cuello)+cuello*(u*borde+(1-u)*sello))]
 }
 const planos=[[],[]],uv=[],indices=[]
 const X=i=>sin((i/cols-.5)*PI)
 for(const lado of [1,-1]){
  for(const [j,t] of filas.entries())for(let i=0;i<=cols;i++){
   const x=X(i),a=uv.length/2
   for(let u=0;u<=1;u++)planos[u].push(...punto(x,t,lado,u))
   uv.push(.5+.5*lado*x,t)
   if(j&&i){
    const b=a-cols-1
    if(lado>0)indices.push(b-1,b,a,a-1,b-1,a)
    else indices.push(b,b-1,a,a,b-1,a-1)
   }
  }
 }
 const map=impresion({marca,titulo,detalle,cantidad,tono})
 const m=superficie(padre,'Saco con fuelle',planos[0],uv,indices,{map,side:T.FrontSide,color:map?0xffffff:0xd7ad70})
 const geo=m.geometry,{position:pos,normal}=geo.attributes
 // El revestimiento interior comparte los vértices y queda sin imprimir.
 const forro=(animado||abertura)?new T.Mesh(geo,new T.MeshStandardMaterial({
  color:0xbc8d57,roughness:.98,side:T.BackSide
 })):null
 if(forro){forro.name='Interior de papel';forro.receiveShadow=true;padre.add(forro)}
 const n0=normal.array.slice()
 pos.array.set(planos[1]);geo.computeVertexNormals()
 const n1=normal.array.slice()
 let previo=-1
 function boca(valor){
  const u=T.MathUtils.clamp(valor,0,1)
  if(previo===u)return
  previo=u
  if(forro)forro.visible=u>0
  for(let i=0;i<pos.array.length;i++){
   pos.array[i]=planos[0][i]*(1-u)+planos[1][i]*u
   normal.array[i]=n0[i]*(1-u)+n1[i]*u
  }
  normal.needsUpdate=pos.needsUpdate=true
  geo.computeBoundingSphere()
 }
 boca(abertura)
 // Fondo cerrado al ras. La capa visible de mezcla toca el perímetro interior.
 const base=[],suelo=[],piso=[],tierra=[],colores=[],uvBase=[],uvSuelo=[]
 const nivelTierra=.71*lleno
 const rings=lod>1?6:22
 const tonos=(granos||[0xb08353,0x6d432a,0x553020]).map(v=>new T.Color(v))
 for(let i=0;i<=cols;i++){
  const x=X(i)
  base.push(...punto(x,0,-1,0),...punto(x,0,1,0))
  uvBase.push(i/cols,0,i/cols,1)
  if(i){let a=i*2;piso.push(a-2,a-1,a,a-1,a+1,a)}
  if(!lleno||(!animado&&!abertura))continue
  const [px,y,frente]=punto(x,nivelTierra,1,0)
  const tras=punto(x,nivelTierra,-1,0)[2]
  for(let j=0;j<=rings;j++){
   const z=2*j/rings-1
   const grano=abs(sin(13.27*i+67.7*j)*9763.21)%1
   suelo.push(px,y+h*(1-z*z)*(1-x*x)*(.046+.03*grano),tras+(frente-tras)*j/rings)
   uvSuelo.push(i/cols,j/rings)
   colores.push(...tonos[grano>.961?0:grano>.63?1:2].toArray())
   const a=suelo.length/3-1,b=a-rings-1
   if(i&&j)tierra.push(b-1,b,a,a-1,b-1,a)
  }
 }
 superficie(padre,'Base cosida',base,uvBase,piso,{color:0xb08251})
 if(suelo.length){
  const terreno=superficie(padre,'Mezcla',suelo,uvSuelo,tierra,{vertexColors:true,flatShading:true})
  terreno.geometry.setAttribute('color',new T.Float32BufferAttribute(colores,3))
 }
 // Una sola malla instanciada para el relieve del material en la boca.
 if(granos&&suelo.length&&lod<2){
  const fibra=titulo==='Fibra de coco',perla=titulo==='Urea'
  const piezas=new T.InstancedMesh(perla?new T.IcosahedronGeometry(1,0):new T.BoxGeometry(2,2,2),
   new T.MeshStandardMaterial({roughness:perla?.53:.89}),144)
  const pose=new T.Object3D()
  for(let i=0;i<piezas.count;i++){
   const fila=6+(i*17)%(cols-11),col=3+(i*11+Math.floor(i/13))%(rings-5)
   pose.position.fromArray(suelo,3*(fila*(rings+1)+col))
   pose.position.y+=.0008
   pose.rotation.set(.3*sin(i),i*2.4,.24*cos(i))
   if(fibra)pose.scale.set(.011,.0009,.0012)
   else if(perla)pose.scale.setScalar(.0029)
   else pose.scale.set(.004,.0017,.003)
   pose.updateMatrix()
   piezas.setMatrixAt(i,pose.matrix);piezas.setColorAt(i,tonos[i%3])
  }
  piezas.name=titulo;padre.add(piezas)
 }
 // Los puntos de agarre se resuelven sobre las mismas curvas de la costura.
 return {boca,borde:(x,lado)=>new T.Vector3(...punto(x,1,lado,previo))}
}
