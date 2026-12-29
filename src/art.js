import {imprimir} from './idioma/impresion.js'
import {madera,proyectarCaja} from './materiales/carpinteria.js'
export {lacado} from './materiales/carpinteria.js'
export {metal,esmaltado,loza} from './materiales/herrajes.js'
import {lienzoImpreso,texturaImpresa} from './impresion.js'
import {lineaRotulo} from './rotulos.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export {T}
export const pi=Math.PI, v=(...a)=>new T.Vector3(...a), color=c=>new T.Color(c)
// Conserva el estado del escenario al independizar la semilla de la madera.
let seed=2018555395
export function rand(){ seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296 }
export function group(g,x=0,y=0,z=0){let a=new T.Group;g.add(a);a.position.set(x,y,z);return a}
export function texture(w,h,paint){
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 let m=new T.CanvasTexture(canvas);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4
 imprimir(m,()=>{
  const b=canvas.getContext('2d')
  b.save?.()
  b.clearRect?.(0,0,w,h)
  paint(b,w,h)
  b.restore?.()
 })
 m.wrapS=m.wrapT=T.RepeatWrapping;return m
}
export function standard(c,options){return new T.MeshStandardMaterial({color:c,roughness:.84,...options})}
function patina(){
 return texture(512,512,(b,w,h)=>{
 b.fillStyle='#faf9f4';b.fillRect(0,0,w,h)
 for(let i=0;i<23500;i++){b.fillStyle=i%7?'#704a3819':'#8b756916';b.fillRect(w*rand(),h*rand(),1+rand(),rand()*2)}
 for(let i=0;i<400;i++){let x=w*rand(),y=h*rand(),r=rand()*50,g=b.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#a2897508');g.addColorStop(1,'#c5aa8500');b.fillStyle=g;b.fillRect(x-r,y-r,r*2,r*2)}
 })
}
const specks=patina()
specks.userData.compartido=true
export const wood=c=>madera(c)
export function lime(c){
 const m=standard(c,{map:specks})
 m.userData.trama='cal'
 return m
}
export const glass=new T.ShaderMaterial({
 side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{day:{value:1},lluvia:{value:0},tiempo:{value:0}},
 vertexShader:`varying vec3 n,p;varying vec2 q;void main(){q=uv;n=mat3(modelMatrix)*normal;p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform float day,lluvia,tiempo;varying vec3 n,p;varying vec2 q;
 float ruido(vec2 a){return fract(sin(dot(a,vec2(13.714,78.233)))*4375.31);}
 // Las bandas horizontales se desplazan hacia el alero. El rastro fino
 // queda encima de la gota que va bajando por el paño.
 vec2 gotas(vec2 v,float t,float l){
  float k=ruido(vec2(floor(v.x),1.7));
  v.y+=k*12.+t*(.31+.57*k);
  vec2 id=floor(v),a=fract(v)-.5;
  float seed=ruido(id);
  a.x+=(seed-.5)*.67+.027*sin(v.y*7.+k);
  float d=length(a*vec2(1.,3.8));
  float lomo=(1.-smoothstep(.06,.14,d))*step(seed, .28+.7*l);
  float hilo=(1.-smoothstep(.005,.036,abs(a.x)))*smoothstep(0.,.05,a.y)*(1.-smoothstep(.04,.48,a.y));
  return vec2(lomo,.32*hilo*step(seed,l)+lomo*smoothstep(-.022,.018,a.y));
 }
 void main(){
 vec3 dir=normalize(p-cameraPosition);vec3 r=reflect(dir,normalize(n));
 float edge=1.-smoothstep(.0,.065,min(min(q.x,q.y),min(1.-q.x,1.-q.y)));
 float dust=fract(sin(dot(floor(q*vec2(450.,500.)),vec2(17.23,58.7)))*183.8);
 float f=pow(1.-abs(dot(dir,normalize(n))),3.);
 float t=r.x+r.z*.6+r.y*.6;
 float shine=.027*smoothstep(.46,.53,t)*(1.-smoothstep(.56,.67,t));
 vec3 tint=mix(vec3(.15,.29,.31),vec3(.55,.84,.88),smoothstep(-.12,.13,r.y))*(.19+.81*day);
 gl_FragColor=vec4(tint,.034+.19*f+edge*(.025+dust*.105)+shine);
 if(lluvia>.001&&p.x>8.405){
  vec2 uv=abs(n.y)>.5?vec2(p.x,-abs(p.z-4.8)):vec2(abs(n.x)>.5?p.z:p.x,p.y);
  vec2 a=gotas(uv*vec2(9.,1.9),tiempo,lluvia);
  vec2 b=gotas(uv*vec2(23.,6.7),tiempo*.19,lluvia);
  float brillo=(a.y+b.y*.73)*min(1.,lluvia*3.5);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.026,.074,.106),min(1.,a.x+b.x));
  gl_FragColor.rgb+=vec3(.69,.88,1.)*brillo*(.28+day);
  gl_FragColor.a+=min(.78,(a.x+b.x*.68)*lluvia*.48+brillo*.67);
 }
 #include <colorspace_fragment>
 }`})
const mats=new Map()
export function geom(g,geo,c,x=0,y=0,z=0){
 if(!c.isMaterial){
  if(!mats.has(c))mats.set(c,standard(c))
  c=mats.get(c)
 }
 let m=new T.Mesh(geo,c);m.position.set(x,y,z);g.add(m)
 m.castShadow=!c.transparent;m.receiveShadow=!c.isMeshBasicMaterial;return m
}
const biselados=new WeakMap()
export function box(g,c,x,y,z,w,h,d,r=0){
 const geo=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
 if(c.userData?.trama)proyectarCaja(geo,c.userData.trama,x+g.position.x,y+g.position.y,z+g.position.z,w,h,d)
 if(r&&c.userData?.trama&&c.userData.trama!=='cal'){
  // Luz en los biseles y sombra en su cara inferior, incluso con luz difusa.
  const {normal}=geo.attributes,tono=new Float32Array(normal.count*3)
  for(let i=0;i<normal.count;i++){
   const nx=Math.abs(normal.getX(i)),ny=normal.getY(i),nz=Math.abs(normal.getZ(i))
   const bisel=1-Math.max(nx,Math.abs(ny),nz)
   const k=1+bisel*(ny<0?-.90:.52)
   tono.fill(k,i*3,i*3+3)
  }
  geo.setAttribute('color',new T.BufferAttribute(tono,3))
  if(!biselados.has(c)){
   const acabado=c.clone();acabado.vertexColors=true
   biselados.set(c,acabado)
  }
  c=biselados.get(c)
 }
 return geom(g,geo,c,x,y,z)
}
export function cyl(g,c,x,y,z,r,h,b=r,n=20){
 const geo=new T.CylinderGeometry(r,b,h,n)
 if(c.userData?.trama==='madera'){
  const {uv,position}=geo.attributes
  for(let i=0;i<(n+1)*2;i++)uv.setXY(i,position.getY(i)/1.1,uv.getX(i))
 }
 return geom(g,geo,c,x,y,z)
}
export function ball(g,c,x,y,z,w,h=w,d=w,n=12){let o=geom(g,new T.SphereGeometry(1,n,Math.max(6,n/2)),c,x,y,z);o.scale.set(w,h,d);return o}
export function ring(g,c,x,y,z,r,t,n=32){let o=geom(g,new T.TorusGeometry(r,t,7,n),c,x,y,z);o.rotation.x=pi/2;return o}
export function beam(g,c,a,b,w,d=w){
 const start=v(...a),end=v(...b),p=start.clone().lerp(end,.5)
 const o=box(g,c,...p.toArray(),w,start.distanceTo(end),d)
 o.quaternion.setFromUnitVectors(v(0,1,0),end.sub(start).normalize());return o
}
export function tube(g,c,points,r,segments=20){
 return geom(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>v(...p))),segments,r,8,false),c)
}
export function pane(g,x,y,z,w,h,ry=0,rx=0){
 let p=geom(g,new T.PlaneGeometry(w,h),glass,x,y,z);p.rotation.set(rx,ry,0,'YXZ');return p
}
const occlusion=texture(128,128,(b)=>{
 let grad=b.createRadialGradient(64,64,6,64,64,64)
 grad.addColorStop(0,'#1f100bdd');grad.addColorStop(.5,'#28160678');grad.addColorStop(1,'#38180900')
 b.fillStyle=grad;b.fillRect(0,0,128,128)
})
export function contact(g,x,y,z,w,d,a=.55){
 const mat=new T.MeshBasicMaterial({map:occlusion,transparent:true,depthWrite:false,opacity:a,polygonOffset:true,polygonOffsetFactor:-1})
 let o=geom(g,new T.PlaneGeometry(w,d),mat,x,y+.001,z);o.rotation.x=-pi/2;o.name='contact';o.raycast=()=>{};return o
}
// Combina piezas rígidas por acabado. Cada elemento manipulable conserva su propio nodo.
export function batch(g){
 const groups=new Map()
 g.updateWorldMatrix(true,true)
 const inv=g.matrixWorld.clone().invert()
 g.traverse(o=>{
  if(!o.isMesh||o.material.transparent||o.material.isMeshBasicMaterial)return
  const m=o.material, key=[m.map?.uuid,m.normalMap?.uuid,m.normalScale?.x,m.normalScale?.y,
   m.bumpMap?.uuid,m.bumpScale,m.envMap?.uuid,m.envMapIntensity,m.side,m.roughness,m.metalness,
   m.emissive.getHex(),m.emissiveIntensity,m.flatShading,o.castShadow,o.receiveShadow].join('/')
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(o)
 })
 for(let arr of groups.values()){
  if(arr.length<2)continue
  const chunks=arr.map(o=>{
   const a=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   a.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
   const colors=new Float32Array(a.attributes.position.count*3)
   const tinta=o.material.color,previo=o.material.vertexColors&&a.attributes.color
   for(let i=0;i<colors.length;i+=3){
    if(previo){
     colors[i]=tinta.r*previo.getX(i/3)
     colors[i+1]=tinta.g*previo.getY(i/3)
     colors[i+2]=tinta.b*previo.getZ(i/3)
    }else tinta.toArray(colors,i)
   }
   a.setAttribute('color',new T.BufferAttribute(colors,3))
   o.removeFromParent();return a
  })
  const m=arr[0].material.clone();m.vertexColors=true;m.color.set(0xffffff)
  const lote=geom(g,mergeGeometries(chunks),m)
  lote.castShadow=arr[0].castShadow;lote.receiveShadow=arr[0].receiveShadow
 }
 return g
}
export function sign(g,x,y,z,w,h,rot,draw){
 const alto=Math.max(96,Math.round(1024*h/w))
 const ancho=Math.min(w>=.7?2048:w>=.3?1536:1280,Math.floor(2048*1024/alto))
 const papel=lienzoImpreso(1024,alto,ancho),b=papel.getContext('2d')
 const map=texturaImpresa(papel)
 imprimir(map,()=>{
  b.setTransform?.(papel.width/1024,0,0,papel.height/alto,0,0)
  b.clearRect?.(0,0,1024,alto)
  draw(b,1024,alto)
  // Los rótulos que se actualizan después usan las medidas reales del lienzo.
  b.resetTransform?.()
 })
 // Conservar la cobertura parcial de los bordes incluso sin MSAA.
 const m=standard(0xffffff,{map,transparent:true,depthWrite:false,forceSinglePass:true,side:T.DoubleSide})
 let o=geom(g,new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.y=rot;o.castShadow=false;return o
}
export function writing(text,ink='#f9e6b8'){
 return (b,w,h)=>lineaRotulo(b,text,w/2,h/2,w*.95,h*.72,ink)
}
export const green=0x214c42,pine=0x346556,ivory=0xffefd1,iron=0x343d39,copper=0xbd7741,clay=0xc96d46
