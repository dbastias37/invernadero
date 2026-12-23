import * as T from 'three'
import {azar,ruido,mapa,relieve} from './mapas.js'

let tejido
function trama(){
 if(tejido)return tejido
 const w=512,h=256,r=azar(2854),hebra=ruido(39,145,r),fibra=ruido(164,19,r)
 const tonos=new Uint8ClampedArray(w*h*4),altura=new Float32Array(w*h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=i/w,v=j/h,p=j*w+i
  const x=u*24+.076*Math.sin(4*Math.PI*v),y=v*14+.08*Math.sin(8*Math.PI*u)
  const dx=Math.abs(x%1-.5)*2,dy=Math.abs(y%1-.5)*2
  const cruce=Math.sin(Math.PI*x)*Math.sin(Math.PI*y)
  const horizontal=.88-dy**4+.25*cruce,vertical=.82-dx**4-.25*cruce
  const banda=horizontal>vertical,grano=banda?hebra(u,v):fibra(u,v)
  const nivel=Math.max(horizontal,vertical)
  const c=95+117*nivel+grano*18+(r()-.5)*20+(banda?8:-6)
  tonos[4*p]=c+13;tonos[4*p+1]=c;tonos[4*p+2]=c-20;tonos[4*p+3]=255
  altura[p]=nivel+.034*grano
 }
 tejido={map:mapa('Yute entrelazado',new Uint8Array(tonos.buffer),w,h),
  normalMap:relieve('Yute',altura,w,h,1.2),roughness:.92}
 return tejido
}

// Cada cruce queda en el mapa compartido. El remate y las asas conservan
// volumen real sin crear un tubo independiente por cada hebra.
export function tejer(m,h){
 const {uv,position}=m.geometry.attributes,perfil=m.geometry.parameters.points
 const labio=perfil.findIndex(p=>p.y===h),colores=new Float32Array(position.count*3)
 for(let i=0;i<uv.count;i++){
  const y=position.getY(i)/h
  uv.setXY(i,uv.getX(i)*3,y*1.45)
  const sombra=i%perfil.length>labio?.35+.65*y:.8+.2*y
  colores.fill(sombra,i*3,i*3+3)
 }
 m.geometry.setAttribute('color',new T.BufferAttribute(colores,3))
 Object.assign(m.material,trama(),{vertexColors:true})
}

let cordon
function cuerda(color){
 if(!cordon){
  const w=256,h=64,altura=new Float32Array(w*h),datos=new Uint8ClampedArray(w*h*4)
  const r=azar(137)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const p=y*w+x,t=2*Math.PI*(x*12/w+y/h),nivel=(.5+.5*Math.sin(t))**3
   const c=248-61*nivel+13*(r()-.5)+6*Math.sin(5*t)
   datos[p*4]=c;datos[p*4+1]=c-3;datos[p*4+2]=c-7;datos[p*4+3]=255
   altura[p]=-.45*nivel
  }
  cordon={map:mapa('Cordón de yute',new Uint8Array(datos.buffer),w,h),normalMap:relieve('Cordón',altura,w,h,1.8)}
 }
 return new T.MeshStandardMaterial({color,...cordon,roughness:.87})
}

export function remates(g,h,r,b){
 const t=Math.min(.006,.028*h),claro=cuerda(0xe6b982),oscuro=cuerda(0xb88659)
 function pieza(geo,material,y,vueltas){
  const {uv}=geo.attributes
  for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*vueltas)
  const m=new T.Mesh(geo,material)
  m.position.y=y;m.castShadow=m.receiveShadow=true
  g.add(m)
 }
 for(const [alto,radio,grosor,color] of [
  [h*.048,b+.002,t,oscuro],[h*.862,r*.982,t*.67,oscuro],
  [h*.965,r,t,claro],[h-t*.48,r*.964,t*.86,oscuro]
 ]){
  const geo=new T.TorusGeometry(radio,grosor,7,56)
  pieza(geo.rotateX(Math.PI/2),color,alto,Math.round(radio*84))
 }
 // Enterrar solo las puntas. El cordón se ensancha hacia el exterior
 // para no atravesar la pared del cesto, incluso en la talla pequeña.
 for(const s of [-1,1]){
  const z=Math.min(r*.42,.052),x=radio=>s*Math.sqrt(radio**2-z*z)
  const pie=x(r*.956),base=x(r*.971+.006),labio=x(r+.007)
  const ruta=[[pie,.77*h,-z],[base,.813*h,-z],[labio,h,-z],[s*r,h+.05,-.72*z],
   [s*r,h+.064,0],[s*r,h+.05,.72*z],[labio,h,z],[base,.813*h,z],[pie,.77*h,z]]
  const curva=new T.CatmullRomCurve3(ruta.map(p=>new T.Vector3(...p)))
  const geo=new T.TubeGeometry(curva,32,Math.min(.009,r*.076),9)
  const pos=geo.attributes.position
  for(const i of [0,32])for(let k=0;k<=9;k++){
   const n=i*10+k,centro=curva.getPointAt(i/32)
   const punta=new T.Vector3().fromBufferAttribute(pos,n).lerp(centro,.83)
   pos.setXYZ(n,punta.x,punta.y,punta.z)
  }
  pieza(geo,claro,0,4)
 }
}
