import * as T from 'three'

// Una textura compartida. La mitad inferior cubre la funda y la superior
// se proyecta sobre la turba para que las hebras no converjan en el centro.
let textura
function fibras(){
 if(textura||typeof document==='undefined')return textura||null
 const lienzo=document.createElement('canvas')
 lienzo.width=lienzo.height=512
 const c=lienzo.getContext('2d')
 if(!c?.quadraticCurveTo)return null
 let semilla=42
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
 c.fillStyle='#935c39';c.fillRect(0,0,512,512)
 for(let i=0;i<25500;i++){
  const x=512*azar(),y=512*azar(),a=6.28*azar(),l=1+azar()**5*17
  c.strokeStyle=['#2c180f99','#d6a16599','#704125aa','#44271bc0','#efc88d88'][i%5]
  c.lineWidth=.5+azar()*2.3
  c.beginPath();c.moveTo(x,y)
  c.quadraticCurveTo(x+l*.42*Math.cos(a+.6),y+l*.4*Math.sin(a+.6),x+l*Math.cos(a),y+l*Math.sin(a));c.stroke()
 }
 c.fillStyle='#e2d5b568';c.fillRect(0,256,512,256)
 for(const lado of [-1,1])for(let i=-272;i<800;i+=8){
  c.strokeStyle='#fff2cfb8';c.lineWidth=.8+azar()
  c.beginPath()
  for(let j=0;j<=256;j+=4)c.lineTo(i+lado*j+1.2*Math.sin(j*.32+i),256+j)
  c.stroke()
 }
 textura=new T.CanvasTexture(lienzo)
 textura.colorSpace=T.SRGBColorSpace; textura.anisotropy=4
 textura.wrapS=T.RepeatWrapping; textura.userData.compartido=true
 return textura
}

// Perfil en radio y altura relativos. El borde de la funda se recoge
// sobre la cara superior y deja libre el hoyuelo de siembra.
export function jiffy(padre,alto=.008,humedad=0,indice=0){
 const perfil=[[0,0],[.88,0],[.97,.05],[.99,.18],[1,.38],[.99,.58],[1,.79],[.98,.91],[.92,.99],[.82,.98],[.70,.91],[.70,.91],[.64,.92],[.54,.98],[.38,.96],[.24,.94],[.16,.89],[.112,.61],[0,.59]]
 const pos=[],uv=[],col=[],caras=[],n=40,map=fibras()
 for(let j=0;j<perfil.length;j++)for(let i=0;i<=n;i++){
  const [r,h]=perfil[j],u=i/n,a=u*Math.PI*2,s=Math.sin(a),c=Math.cos(a)
  const borde=j>=7&&j<=10
  const pliegue=Math.sin(17*a+indice+.38*j)
  const radio=r*(1+.014*Math.sin(5*a+indice)+.011*Math.cos(9*a+j*.52)+(borde?.028:.009)*pliegue)
  const altura=h+(j>1?r*(.012*Math.cos(a*7+indice)+.013*Math.sin(a*13+j)+(borde?.018*pliegue:0)):0)
  pos.push(radio*c,altura,radio*s)
  if(j<=10)uv.push(u*2,.01+.39*h+Math.max(0,j-7)*.028)
  else uv.push(.5+.29*r*c,.75+.29*r*s)
  const luz=j<=10?(borde?1.27+.18*pliegue:1):(j===11?.34:j===12?.58:j>=17?.18:j===16?.62:1.15)*(.88+.14*Math.sin(i%n*91+j*32))
  const tono=new T.Color(map?0xffffff:j<=10?0xc5aa84:0x855032).multiplyScalar(luz)
  col.push(tono.r,tono.g,tono.b)
  if(i&&j&&j!==11){
   const b=pos.length/3-1,t=b-n-1
   caras.push(t-1,b-1,b,t-1,b,t)
  }
 }
 // Duplicar el anillo para separar las UV sin dejar una ranura.
 for(let i=0;i<=n;i++){
  const k=11*(n+1)+i
  for(let d=0;d<3;d++)pos[k*3+d]=pos[(k-n-1)*3+d]
 }
 const geo=new T.BufferGeometry()
 for(const [key,datos,tam] of [['position',pos,3],['uv',uv,2],['color',col,3]])
  geo.setAttribute(key,new T.Float32BufferAttribute(datos,tam))
 geo.setIndex(caras);geo.computeVertexNormals()
 const material=new T.MeshStandardMaterial({map,vertexColors:true,roughness:1})
 const disco=new T.Mesh(geo,material)
 disco.name='Jiffy · turba prensada';disco.rotation.y=indice*2.4
 disco.castShadow=disco.receiveShadow=true;padre.add(disco)
 function hidratar(h,u){
  const humedad=T.MathUtils.clamp(u,0,1)
  disco.scale.set(.021,h,.021)
  material.color.setRGB(1-.63*humedad,1-.67*humedad,1-.64*humedad)
  material.roughness=1-.27*humedad
 }
 hidratar(alto,humedad)
 return {disco,hidratar}
}
