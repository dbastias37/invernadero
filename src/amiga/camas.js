import * as T from 'three'
import {azar,mapa,relieve} from '../materiales/mapas.js'

const {sin,cos,exp,PI,max,min}=Math,vuelta=2*PI
let trama
function lino(){
 if(trama)return trama
 const n=128,r=azar(412),altura=new Float32Array(n*n),pixels=new Uint8Array(4*n*n)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=x+y*n,u=x*PI/4,v=y*PI/4,ruido=r()-.5
  const cruce=sin(u)*sin(v)
  altura[i]=max(sin(u)**2+.32*cruce,sin(v)**2-.32*cruce)+.19*ruido
  pixels.fill(min(255,213+24*altura[i]+23*ruido),4*i,4*i+3)
  pixels[4*i+3]=255
 }
 trama={map:mapa('Hilo de lino',pixels,n,n),normalMap:relieve('Lino',altura,n,n,.21)}
 return trama
}

// Superficies indexadas en centímetros. La sombra en el color de vértice
// marca pliegues y encuentros incluso bajo la luz difusa del notebook.
function piezas(grupo,nombre,tela){
 const puntos=[],indices=[],colores=[],uv=[],tinte=new T.Color(),uniones=[]
 function malla(n,m,punto){
  // Cuando un anillo se cierra en un polo se comparte su único vértice.
  let anterior
  for(let j=0;j<=m;j++){
   const fila=[],a=puntos.length
   for(let i=0;i<=n;i++){
    const [x,y,z,color,luz=1,u=x/9,v=z/9]=punto(i/n*vuelta,j/m,j)
    if(i===1&&Math.abs(puntos[a]-x)+Math.abs(puntos[a+1]-y)+Math.abs(puntos[a+2]-z)<1e-7){
     for(let k=1;k<=n;k++)fila.push(fila[0])
     break
    }
    fila.push(puntos.length/3)
    puntos.push(x,y,z);uv.push(u,v)
    tinte.setHex(color).multiplyScalar(luz)
    colores.push(tinte.r,tinte.g,tinte.b)
   }
   if(fila[0]!==fila[n])uniones.push([fila[0],fila[n]])
   if(j)for(let i=1;i<=n;i++){
    if(anterior[i-1]!==anterior[i])indices.push(anterior[i-1],anterior[i],fila[i])
    if(fila[i-1]!==fila[i])indices.push(anterior[i-1],fila[i],fila[i-1])
   }
   anterior=fila
  }
 }
 function ovalo(x,y,z,a,h,d,c,n=10){
  malla(n,5,(t,v)=>{
   const ang=(v-.5)*PI
   return [x+a*sin(t)*cos(ang),y+h*sin(ang),z+d*cos(t)*cos(ang),c,.62+.54*v]
  })
 }
 function terminar(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(puntos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colores,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals()
  const a=g.attributes.normal,p=new T.Vector3(),q=new T.Vector3()
  for(const [i,j] of uniones){
   p.fromBufferAttribute(a,i).add(q.fromBufferAttribute(a,j)).normalize()
   a.setXYZ(i,p.x,p.y,p.z);a.setXYZ(j,p.x,p.y,p.z)
  }
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:tela?.95:.8,side:T.DoubleSide,...tela&&lino()}))
  m.name=nombre;m.castShadow=m.receiveShadow=true
  grupo.add(m)
 }
 return {malla,ovalo,terminar}
}

function asiento({malla,ovalo},cesta){
 const a=cesta?29:25.8,b=a-3,color=cesta?0x94c2aa:0xffc2ac
 const boton=cesta?0x428471:0xc56067
 const arruga=(r,t)=>r**6*(.16*sin(27*t)+.1*sin(18*t+.5)+.13*cos(8*t))
 // Los cuatro tirantes hunden el cojín a los lados de la zona de apoyo.
 // La superficie central coincide con los 9 cm de la animación al dormir.
 const perfil=[[0,1,.25],[.9,1,.25],[.967,4,.46],[.983,6,.5],[.991,7,.58],[.965,8,.73],[.935,8.6,.84]]
 for(let j=0;j<=16;j++)perfil.push([.9*(1-j/16),9-.09*(1-j/16)**8,1])
 malla(80,perfil.length-1,(t,v,j)=>{
  const [r,y,tono]=perfil[j],x=a*r*sin(t),z=b*r*cos(t)
  const hoyo=exp(-((Math.abs(x)-10)**2+(Math.abs(z)-9)**2)/6)
  const costura=(cos(x*PI/10)-cos(z*PI/9))**2*.25
  return [x,y+(j>5?arruga(r,t)-1.22*hoyo-.24*costura:0),z,color,tono*(1-.52*hoyo-.25*r**6-.098*costura)]
 })
 for(const x of [-10,10])for(const z of [-9,9])ovalo(x,8.1,z,.93,.43,.93,boton)
 malla(80,5,(t,v)=>{
  const r=.963+.008*cos(v*vuelta)
  return [a*r*sin(t),8.17+.21*sin(v*vuelta)+arruga(.963,t),b*r*cos(t),0xffe7bc,.8,t*3,v]
 })
}

// La abertura frontal queda rebajada para las patas y el mentón.
const entrada=t=>max(0,cos(t))**5
function muselina({malla}){
 function petalo(t,a,e=0){
  const costura=(.5-.5*cos(10*t))**5
  const radio=5.65+e-1.08*costura+.19*cos(31*t)*sin(a)**2
  const h=7.36-3.23*entrada(t)-.92*costura+.13*sin(32*t)
  const r=radio*cos(a)-1.1*costura
  return [(28.1+r)*sin(t),h+(h+e)*sin(a),(25.1+r)*cos(t),costura]
 }
 malla(160,20,(t,v)=>{
  const a=v*vuelta-PI/2,[x,y,z,s]=petalo(t,a)
  const sombra=(.66+.34*sin(a))*(1-.42*s)*(1-.37*max(0,-cos(a)))
  return [x,y,z,v>.44?0xffabb0:0xe47480,sombra,t/vuelta*18,v*4]
 })
 // Suela cerrada y vivo de algodón que sigue el contorno de los gajos.
 malla(64,3,(t,v,j)=>{
  const r=[0,1,1,0][j]
  return [r*28*sin(t),v*3,r*25*cos(t),0x933857]
 })
 malla(160,5,(t,v)=>{
  const [x,y,z]=petalo(t,.35+.047*sin(v*vuelta),.12+.31*cos(v*vuelta))
  return [x,y,z,0xffe6c9,.94,t*3,v]
 })
 // Las flores siguen ambas curvaturas del acolchado. La orilla de
 // cada pétalo toca la tela y el centro del bordado sobresale 2 mm.
 for(let i=0;i<10;i++){
  const t=i*vuelta/10
  function bordar(x,y,a,l,d,color){
   malla(8,2,(b,v)=>{
    const u=l*v*sin(b),w=d*v*cos(b)
    const [px,py,pz]=petalo(t+(x+u*cos(a)+w*sin(a))/31,.99+(y-u*sin(a)+w*cos(a))/(7-2.8*entrada(t)),.21-.19*v*v)
    return [px,py,pz,color,1.08-.23*v]
   })
  }
  for(let j=0;j<6;j++){
   const a=j*PI/3+.27
   bordar(1.15*sin(a),1.15*cos(a),a,.57,.9,0xfff7dc)
  }
  bordar(0,0,0,.65,.63,0xf1a330)
 }
}

function cesteria({malla}){
 // Cada tira pasa por delante de una varilla y por detrás de la siguiente.
 // La trama interior comparte las tiras de la pared exterior.
 const alto=t=>14.2-6.35*entrada(t)
 function junco(t,v,e,col,luz){
  const r=28.3+3.5*v+.32*sin(v*PI)+e
  return [r*sin(t),v*alto(t),(r-3)*cos(t),col,luz]
 }
 malla(72,3,(t,v,j)=>{
  const r=j===0||j===3?0:28.5
  return [r*sin(t),v,(r?r-3:0)*cos(t),0x905024,.72]
 })
 for(let i=0;i<10;i++){
  const color=[0xe6ad62,0xf6c985,0xeab266,0xe6b977][i%4]
  malla(144,2,(t,v,j)=>{
   const f=max(0,(i+.5+(v-.5)*1.04)/10)
   const cruce=cos(t*18+i*PI)
   return junco(t,f,.45*cruce+(j===1?.21:0),color,
    (.8+.19*cruce)*[.69,1.28,.71][j]*(.67+.42*f))
  })
 }
 for(let i=0;i<36;i++){
  const t=i*vuelta/36
  malla(6,3,(a,v)=>junco(t+.022*sin(a),v,.28*cos(a),0xd5954d,.81+.18*cos(a)))
 }
 // Trenza de dos hebras y apoyo inferior.
 for(const s of [-1,1])malla(216,6,(t,v)=>{
  const a=v*vuelta,f=36*t
  const p=junco(t,1,.56*cos(a)+s*.46*cos(f),s>0?0xefbe75:0xd3934a,.87+.2*sin(a))
  p[1]+=.33+.55*sin(a)+s*.46*sin(f)
  return p
 })
 malla(72,6,(t,v)=>{
  const p=junco(t,0,.64*cos(v*vuelta),0xb87538,.68+.23*sin(v*vuelta))
  p[1]=.64+.64*sin(v*vuelta)
  return p
 })
}

export function cama(id){
 const grupo=new T.Group(),cesta=id==='junco'
 grupo.name=id
 const tela=piezas(grupo,cesta?'Cojín de lino':'Nido de muselina',true)
 asiento(tela,cesta)
 if(cesta){
  const mimbre=piezas(grupo,'Canasto de junco',false)
  cesteria(mimbre);mimbre.terminar()
 }else muselina(tela)
 tela.terminar()
 return grupo
}
