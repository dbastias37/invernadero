import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export {T}
export const pi=Math.PI, v=(...a)=>new T.Vector3(...a), color=c=>new T.Color(c)
let seed=843
export function rand(){ seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296 }
export function group(g,x=0,y=0,z=0){let a=new T.Group;g.add(a);a.position.set(x,y,z);return a}
export function texture(w,h,paint){
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 paint(canvas.getContext('2d'),w,h)
 let m=new T.CanvasTexture(canvas);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4
 m.wrapS=m.wrapT=T.RepeatWrapping;return m
}
export function standard(c,options){return new T.MeshStandardMaterial({color:c,roughness:.84,...options})}
const grains=texture(512,128,(b,w,h)=>{
 b.fillStyle='#eedbc6';b.fillRect(0,0,w,h)
 for(let i=0;i<430;i++){
  let y=rand()*h,a=rand()*12
  b.beginPath()
  for(let x=0;x<=w;x+=4)b.lineTo(x,y+2*Math.sin(x/53+y*.036)+a*.11*Math.sin(x/22+a))
  b.lineWidth=rand()*1.8;b.strokeStyle=rand()>.42?'#54342319':'#fffbef33';b.stroke()
 }
})
function patina(){
 return texture(512,512,(b,w,h)=>{
 b.fillStyle='#faf9f4';b.fillRect(0,0,w,h)
 for(let i=0;i<23500;i++){b.fillStyle=i%7?'#704a3819':'#8b756916';b.fillRect(w*rand(),h*rand(),1+rand(),rand()*2)}
 for(let i=0;i<400;i++){let x=w*rand(),y=h*rand(),r=rand()*50,g=b.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#a2897512');g.addColorStop(1,'#c5aa8500');b.fillStyle=g;b.fillRect(x-r,y-r,r*2,r*2)}
 })
}
const specks=patina()
export const wood=c=>standard(c,{map:grains}),lime=c=>standard(c,{map:specks})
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
export function box(g,c,x,y,z,w,h,d,r=0){
 return geom(g,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z)
}
export function cyl(g,c,x,y,z,r,h,b=r,n=20){return geom(g,new T.CylinderGeometry(r,b,h,n),c,x,y,z)}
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
  const m=o.material, key=[m.map?.uuid,m.side,m.roughness,m.metalness,m.emissive.getHex(),o.castShadow].join('/')
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(o)
 })
 for(let arr of groups.values()){
  if(arr.length<2)continue
  const chunks=arr.map(o=>{
   const a=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   a.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
   const colors=new Float32Array(a.attributes.position.count*3)
   for(let i=0;i<colors.length;i+=3)o.material.color.toArray(colors,i)
   a.setAttribute('color',new T.BufferAttribute(colors,3))
   o.removeFromParent();return a
  })
  const m=arr[0].material.clone();m.vertexColors=true;m.color.set(0xffffff)
  geom(g,mergeGeometries(chunks),m).castShadow=arr[0].castShadow
 }
 return g
}
export function sign(g,x,y,z,w,h,rot,draw){
 const map=texture(1024,Math.max(96,Math.round(1024*h/w)),draw)
 const m=standard(0xffffff,{map,alphaTest:.35,side:T.DoubleSide})
 let o=geom(g,new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.y=rot;o.castShadow=false;return o
}
export function writing(text,ink='#f9e6b8',font='bold Georgia'){
 return (b,w,h)=>{b.fillStyle=ink;b.textAlign='center';b.textBaseline='middle';b.font=font.replace(' ',' '+Math.floor(h*.68)+'px ');b.fillText(text,w/2,h*.53,w*.95)}
}
export const green=0x214c42,pine=0x346556,ivory=0xffefd1,iron=0x343d39,copper=0xbd7741,clay=0xc96d46
