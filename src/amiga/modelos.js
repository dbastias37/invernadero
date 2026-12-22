import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const V=T.Vector3,pi=Math.PI,tau=2*pi,{sin,cos}=Math
const crema=0xffedc9,oro=0xe8ab49,rosa=0xd73761,verde=0x126360
const cache=new Map()
// Centímetros como en el esqueleto. Una malla por acabado, compartida con el catálogo.
export function modelo(id){
 if(cache.has(id))return cache.get(id).clone()
 const raiz=new T.Group(),partes=[[],[]]
 function pieza(g,c,x=0,y=0,z=0,metal=false){
  g.translate(x,y,z)
  const color=new T.Color(c),n=g.attributes.position.count,datos=new Float32Array(n*3)
  for(let i=0;i<n;i++)color.toArray(datos,i*3)
  g.setAttribute('color',new T.BufferAttribute(datos,3));g.deleteAttribute('uv')
  partes[+metal].push(g.index?g.toNonIndexed():g)
  return g
 }
 const oval=(c,x,y,z,a,b,d,m=false)=>pieza(new T.SphereGeometry(1,28,16).scale(a,b,d),c,x,y,z,m)
 function hilo(c,r,fn,n=48,cerrar=true,m=false){
  const pts=Array.from({length:n+(cerrar?0:1)},(_,i)=>new V(...fn(i/n*tau)))
  pieza(new T.TubeGeometry(new T.CatmullRomCurve3(pts,cerrar),n,r,7,cerrar),c,0,0,0,m)
 }
 const aro=(c,r,y,w,d=w,m=false)=>hilo(c,r,t=>[w*sin(t),y,d*cos(t)],64,true,m)
 function huella(x,y,z,s,c){
  oval(c,x,y,z,s*.62,s*.48,.09)
  for(const i of [-1,0,1])oval(c,x+i*s*.56,y+s*(.84-.23*i*i),z,s*.22,s*.29,.09)
 }
 if(id==='nido'||id==='junco'){
  const cesta=id==='junco',w=cesta?32:34,d=cesta?28:31
  oval(cesta?0x885135:0x9a4550,0,1.7,0,w,1.7,d)
  if(cesta){
   for(let i=0;i<9;i++)hilo(i%2?0xd29550:0xb97940,.61,t=>{
    const r=.86+i*.019+.013*sin(22*t+i*pi)
    return [w*r*sin(t),1.2+i*.85,d*r*cos(t)]
   },154)
   for(let i=0;i<44;i++){
    const t=i*tau/44
    hilo(0xedb872,.58,a=>[(27+a)*sin(t),.6+a*1.21,(23.5+a*.94)*cos(t)],8,false)
   }
   aro(0x995b31,.85,8.1,33,29)
  }else{
   // Borde mullido rebajado en el acceso, con vivo siguiendo los pliegues.
   const perfil=t=>4.25-1.65*Math.max(0,cos(t))**8+.26*cos(18*t)
   const g=new T.TorusGeometry(1,1,18,144),p=g.attributes.position
   for(let i=0;i<p.count;i++){
    const t=i%145*tau/144,a=Math.floor(i/145)*tau/18,h=perfil(t)
    p.setXYZ(i,(28+6*cos(a))*sin(t),h*(1+sin(a)),(25+6*cos(a))*cos(t))
   }
   g.computeVertexNormals();pieza(g,0xbd5266)
   hilo(0xffb59d,.32,t=>[32.24*sin(t),perfil(t)*1.707,29.24*cos(t)],144)
  }
  // Superficie plana de apoyo a 9 cm, redondeada sólo en el contorno.
  const perfilCojin=[[0,2],[22,2],[25,3],[26,5],[26,7.4],[25.5,8.35],[24,8.9],[22,9],[0,9]]
  const cojin=new T.LatheGeometry(perfilCojin.map(p=>new T.Vector2(...p)),80)
  pieza(cojin.scale(cesta?1.1:1,1,cesta?.95:.9),cesta?0x7caca0:0xf9b09a)
  aro(crema,.18,8.68,cesta?27.4:25,cesta?23.7:22.5)
  for(const i of [-1,1])for(const j of [-1,1])oval(cesta?verde:0xbb5665,i*9,8.83,j*6,.86,.18,.86)
 }else if(id==='mar'||id==='tenis'){
  const tenis=id==='tenis'
  oval(tenis?0xbccd38:0x147e89,0,0,0,4.94,4.94,4.94)
  if(tenis)hilo(crema,.15,t=>{
   const a=.82*cos(2*t)
   return [4.88*cos(a)*sin(t),4.88*sin(a),4.88*cos(a)*cos(t)]
  },96)
  else for(const i of [-2,-1,0,1,2]){
   const y=i*1.08
   aro(i===0?0xef7c3d:crema,i===0?.62:.32,y,Math.sqrt(4.94**2-y*y)-.19)
  }
 }else if(id==='lazo'){
  for(const s of [-1,1]){
   // Cada lazada es una cinta continua que se ensancha al salir del nudo.
   const g=new T.PlaneGeometry(1,1,40,10),p=g.attributes.position
   for(let i=0;i<p.count;i++){
    const t=i%41*tau/40,v=Math.floor(i/41)/5-1,u=(1-cos(t))/2
    p.setXYZ(i,s*(.35+u*(3.2+.25*v*v)),.42*u+v*(.42+1.27*u),sin(t)*(.67+.22*u)+.13*cos(6*v)*(1-u))
   }
   g.computeVertexNormals();pieza(g,0xf15785)
   const cola=new T.PlaneGeometry(1,1,10,12),q=cola.attributes.position
   for(let i=0;i<q.count;i++){
    const u=Math.floor(i/11)/12,v=i%11/5-1
    q.setXYZ(i,s*(1.62*u+v*.67),-u*(2.25+.54*Math.abs(v))+.36*v,-.37+.34*sin(u*5))
   }
   cola.computeVertexNormals();pieza(cola,rosa)
  }
  oval(0xba224c,0,0,0,.84,1,.85);oval(crema,0,0,.81,.45,.45,.29,true)
 }else if(id==='medalla'||id==='correa'){
  for(let i=-2;i<=2;i++)aro(Math.abs(i)===2?0x163939:verde,.32,i*.34,6.9,7.6)
  }
 if(id==='medalla'||id==='dije'){
  for(const [r,y,z] of [[.69,-.8,7.96],[1.91,-3.17,8.1]])pieza(new T.TorusGeometry(r,.19,8,40),oro,0,y,z,true)
  oval(oro,0,-3.17,8.1,1.87,1.87,.28,true)
  huella(0,-3.56,8.38,1.31,0x743c20)
 }else if(id==='atun'){
  pieza(new T.CylinderGeometry(4,4,3.66,48),0x11637a)
  for(const s of [-1,1])aro(0xcdd2cd,.17,s*1.95,4,4,true)
  pieza(new T.CylinderGeometry(3.96,3.96,.14,48),0xbec6c9,0,1.87,0,true)
  for(const r of [2.8,3.5])aro(0x909fa1,.06,1.96,r,r,true)
  hilo(crema,.17,t=>[.64*sin(t),2.08,1.22*cos(t)+.63],32,true,true)
  oval(crema,0,2.13,-.86,.28,.09,.28,true)
  oval(crema,0,0,4,1.58,.78,.11);oval(verde,.86,.12,4.12,.17,.17,.08)
  for(const s of [-1,1])oval(oro,-1.67,s*.35,3.78,.34,.64,.17)
 }else if(id==='crema'||id==='pollo'){
  const tubo=id==='crema',w=tubo?1.65:6,h=tubo?8:9
  for(const s of tubo?[-1,1]:[0]){
   const x=s*1.87,g=new T.CylinderGeometry(1,1,2,40,32),p=g.attributes.position
   for(let i=0;i<p.count;i++){
    const v=p.getY(i),u=p.getX(i)
    p.setXYZ(i,u*w*(1-.1*(1-v*v)),v*h,p.getZ(i)*(.11+(tubo?.87:3.51)*Math.sqrt(1-v**6))+.07*sin(u*23+v))
   }
   g.computeVertexNormals();pieza(g,tubo?0xeb6d50:0xe8a332,x)
   for(const a of [-1,1])for(let j=0;j<5;j++)pieza(new T.BoxGeometry(w*2,.17,.29),j%2?crema:0xf6cd94,x,a*(h-j*.16))
   const z=tubo?1:3.65
   oval(tubo?crema:verde,x,1,z,1.28*w/1.65,tubo?2.1:4,.27)
   huella(x,.63,z+.27,tubo?1.15:3,tubo?rosa:crema)
   for(let j=0;j<3;j++)oval(crema,x,-3.8-j*.64,z*(1-j*.022),w*.54,.13,.14)
  }
 }
 partes.forEach((lista,i)=>{
  if(!lista.length)return
  const m=new T.Mesh(mergeGeometries(lista),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:i?.29:id==='lazo'?.43:.86,metalness:i?.52:0}))
  m.castShadow=m.receiveShadow=true;raiz.add(m)
 })
 raiz.name=id;cache.set(id,raiz)
 return raiz.clone()
}
