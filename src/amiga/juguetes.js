import * as T from 'three'

const pi=Math.PI,tau=pi*2,{cos,sin,hypot}=Math
// Sección desde la línea central hasta el casquete. El radio en centímetros
// incluye los relieves. Las dos caras de la ranura comparten vértices.
const limon=0xd6e84a,petroleo=0x0c7380
const costura=[
 [0,4.91,0xc7b687],[.009,4.95,0xfff6dc],[.022,4.965,0xfffcf3],[.031,4.93,0xe6d3ae],
 [.034,4.90,0x859031],[.042,4.962,0xb6c834],[.057,5,limon]
]
const oleaje=[
 [0,5,0xff855c],[.079,4.998,0xff7952],[.094,4.96,0xe5533b],
 [.098,4.90,0x71372e],[.109,4.91,0x124e5a],[.129,4.99,petroleo],
 [.162,5,0x197e8d],[.168,5,0xfff6de],[.234,5,0xfff6de],[.242,4.99,petroleo],
 [.27,4.98,petroleo],[.289,4.90,0x10495a],[.301,4.90,0x155465],
 [.318,4.99,0x50bcb9],[.352,5,0x71d5ca],[.37,4.98,0x3099a1],[.384,4.95,petroleo]
]

function cubierta(tenis){
 const perfil=tenis?costura:oleaje
 const n=tenis?88:80,m=tenis?14:7,filas=m+perfil.length-1
 const xyz=[],rgb=[],uv=[],indices=[],color=new T.Color()
 for(let j=-filas;j<=filas;j++){
  const indice=Math.abs(j),[borde,r,c]=perfil[Math.min(indice,perfil.length-1)]
  const f=Math.max(0,indice-perfil.length+1)/m
  color.setHex(c)
  for(let i=0;i<=n;i++){
   const u=i/n,a=tau*(u-.5)
   // La costura dibuja dos lóbulos en torno al eje Z. Ensancharla sobre
   // las pendientes mantiene el ancho aparente de ambos cordones.
   const giro=2*a+.6
   const centro=tenis?Math.atan(1.41*cos(giro)):.14*sin(5*a+.48)-.13*sin(a)
   const ancho=tenis?hypot(1,2.82*sin(giro)*cos(centro)):1
   const lat=(1-f)*(centro+Math.sign(j)*borde*ancho)+f*Math.sign(j)*pi/2
   const radio=r*cos(lat)
   if(tenis)xyz.push(radio*cos(a),radio*sin(a),r*sin(lat))
   else xyz.push(radio*sin(a),r*sin(lat),radio*cos(a))
   rgb.push(color.r,color.g,color.b)
   uv.push(u,lat/pi+.5)
   if(i&&j>-filas){
    const k=(j+filas)*(n+1)+i
    if(j>-filas+1)indices.push(k-n-2,k-n-1,k)
    if(j<filas)indices.push(k-n-2,k,k-1)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices)
 g.computeVertexNormals()
 // Cerrar la unión de las UV sin dejar una línea de sombra en la goma.
 const normal=g.attributes.normal,v=new T.Vector3(),w=new T.Vector3()
 for(let k=0;k<normal.count;k+=n+1){
  if(k===0||k===normal.count-n-1){
   const s=k?1:-1
   for(let i=0;i<=n;i++)normal.setXYZ(k+i,0,tenis?0:s,tenis?s:0)
  }else{
   v.fromBufferAttribute(normal,k).add(w.fromBufferAttribute(normal,k+n)).normalize()
   normal.setXYZ(k,v.x,v.y,v.z);normal.setXYZ(k+n,v.x,v.y,v.z)
  }
 }
 return g
}

function huella(x,y){
 const oval=(a,b,w,h,giro)=>{
  const dx=x-a,dy=y-b
  return ((dx*cos(giro)+dy*sin(giro))/w)**2+((dy*cos(giro)-dx*sin(giro))/h)**2<1
 }
 for(const s of [-1,1]){
  if(oval(s*.46,1.03,.346,.54,-s*.17)||oval(s*1.23,.42,.33,.49,-s*.46)||
     oval(s*.48,-.67,.658,.575,s*.25))return true
 }
 return oval(0,-.344,.76,.724,0)
}

// Textura generada una sola vez con el modelo. El mapa de normales conserva
// la escala del grano tanto en el catálogo como al rodar por el piso.
function acabado(tenis){
 const w=512,h=256,tono=new Uint8Array(w*h*4),normal=new Uint8Array(w*h*4)
 let semilla=7346
 const ruido=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)-.5
 for(let j=0;j<h;j++){
  const lat=pi*((j+.5)/h-.5),r=5*cos(lat)
  const fila=Math.round(lat*11),columnas=Math.round(tau*11*cos(fila/11))
  for(let i=0;i<w;i++){
   const u=(i+.5)/w,a=tau*(u-.5),k=4*(j*w+i)
   let base=1,x=0,y=0,sello=false
   if(tenis){
    const px=r*cos(a),py=r*sin(a)
    sello=lat>.90&&huella(px*.94-py*.34-.52,px*.34+py*.94-.44)
    base=.83+.32*ruido()+.045*sin(27*px+sin(9*py))*cos(21*py)
    x=ruido()*.67;y=ruido()*.67
   }else if(Math.abs(fila)>=7){
    const col=u*columnas+.5*(fila%2),dx=col-Math.round(col),dy=lat*11-fila
    const t=Math.min(1,hypot(dx,dy)/.365)
    const pendiente=1.9*sin(pi*t)
    x=pendiente*dx;y=pendiente*dy;base=.94+.04*ruido()-.18*t*(1-t)
   }
   tono[k]=Math.min(255,base*(sello?5:255))
   tono[k+1]=Math.min(255,base*(sello?36:255))
   tono[k+2]=Math.min(255,base*(sello?235:255))
   normal[k]=128+127*x;normal[k+1]=128+127*y
   normal[k+2]=128+127*Math.sqrt(1-x*x-y*y)
   tono[k+3]=normal[k+3]=255
  }
 }
 function textura(datos){
  const t=new T.DataTexture(datos,w,h)
  t.wrapS=T.RepeatWrapping;t.generateMipmaps=true;t.anisotropy=4
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
  t.needsUpdate=true
  return t
 }
 return new T.MeshStandardMaterial({vertexColors:true,roughness:tenis?.97:.53,
  map:textura(tono),normalMap:textura(normal)})
}

export function juguete(id){
 const grupo=new T.Group(),tenis=id==='tenis'
 const malla=new T.Mesh(cubierta(tenis),acabado(tenis))
 malla.name=tenis?'Fieltro de Limón':'Goma de Marea'
 malla.castShadow=malla.receiveShadow=true
 grupo.add(malla);grupo.name=id
 return grupo
}
