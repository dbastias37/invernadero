import {T,box,geom,group,pi,texture,standard,contact,batch} from '../art.js'
import {medidas} from './vereda.js'
import {kraft} from './kraft.js'
import logo from '../../assets/reparto/logo.webp'
import simbolo from '../../assets/reparto/simbolo.webp'
import tinta from '../../assets/reparto/tinta.webp'
import cinta from '../../assets/reparto/cinta.webp'

const mapas={logo,simbolo,tinta,cinta},materiales=new Map()
export function impresion(g,id,x,y,z,w,h,a=0){
 if(!materiales.has(id)){
  const map=new T.TextureLoader().load(mapas[id])
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  materiales.set(id,standard(0xffffff,{map,alphaTest:.45,roughness:id==='cinta'?.43:.85}))
 }
 const o=geom(g,new T.PlaneGeometry(w,h),materiales.get(id),x,y,z)
 o.rotation.y=a
 return o
}

let carton
function papel(g,x,y,z,w,h,d){
 carton??=standard(0xffffff,{map:texture(256,256,kraft),roughness:.99})
 const o=box(g,carton,x,y,z,w,h,d,.002)
 const {position:p,normal:n,uv}=o.geometry.attributes
 for(let i=0;i<p.count;i++){
  const u=Math.abs(n.getX(i))>.6?p.getZ(i):p.getX(i)
  const v=Math.abs(n.getY(i))>.6?p.getZ(i):p.getY(i)
  uv.setXY(i,(u+x+z)/.60,(v+y)/.60)
 }
 return o
}
function etiqueta(q,nombre){
 const map=texture(512,320,b=>{
  b.fillStyle='#fffaf0';b.fillRect(0,0,512,320)
  b.fillStyle='#103b46';b.fillRect(0,0,512,62)
  b.fillStyle='white';b.font='bold 35px DMInvernadero,Arial,sans-serif';b.fillText('Q-express   /   DÍA '+q.dia,21,45,466)
  b.fillStyle='#122b35';b.font='bold 41px DMInvernadero,Arial,sans-serif';b.fillText(nombre,21,117,465)
  b.font='29px DMInvernadero,Arial,sans-serif';b.fillText(q.items[0].nombre,22,163,462)
  let x=23
  for(const c of q.numero)for(let i=0;i<7&&x<476;i++){
   const ancho=c.charCodeAt(0)&(1<<i)?5:2
   b.fillRect(x,184,ancho,78);x+=ancho+(i%3?2:5)
  }
  b.font='bold 26px monospace';b.fillText('QX '+q.numero.replace('jornada-','')+'  /  '+q.items.length+' UN.',21,300,464)
 })
 return standard(0xffffff,{map})
}
// Una misma malla desde el rodillo hasta la apertura. Las etiquetas superiores
// son hijas de la solapa y el precinto también envuelve los dos cantos.
export function paquete(padre,q,nombre){
 const {w,h,d}=medidas(q),raiz=group(padre),base=group(raiz)
 raiz.name='Q-Express · '+q.numero
 const guia=etiqueta(q,nombre)
 papel(base,0,.004,0,w,.008,d)
 const precinto=group(raiz,0,h+.005,0)
 for(const s of [-1,1]){
  papel(base,0,h/2,s*(d/2-.004),w,h,.008)
  papel(base,s*(w/2-.004),h/2,0,.008,h,d-.016)
  impresion(base,'tinta',-s*w*.19,h*.53,s*(d/2+.001),w*.49,w*.095,s<0?pi:0)
  geom(base,new T.PlaneGeometry(w*.36,w*.225),guia,s*w*.255,h*.53,s*(d/2+.001)).rotation.y=s<0?pi:0
  box(precinto,0x103b46,s*(w/2+.001),-.041,0,.002,.082,.048)
 }
 const alas=[-1,1].map(s=>{
  const ala=group(raiz,0,h+.002,s*d/2)
  papel(ala,0,0,-s*d*.247,w-.002,.006,d*.49)
  if(s===1)geom(ala,new T.PlaneGeometry(w*.34,w*.19),guia,-.16*w,.0035,-d*.212).rotation.x=-pi/2
  return ala
 })
 impresion(precinto,'cinta',0,.001,0,w,.048).rotation.x=-pi/2
 const interior=group(raiz)
 box(interior,0xefe6cd,0,h*.45,0,w-.04,h*.72,d-.04,.016)
 box(interior,0x39655d,0,h*.816,0,w-.038,.004,.038)
 batch(base)
 const sombra=contact(raiz,0,.002,0,w*1.62,d*1.77,.75)
 raiz.traverse(o=>{o.castShadow=false})
 function abrir(paso,progreso=0,devolver=false){
  const p=devolver?0:progreso
  precinto.visible=paso===0
  precinto.scale.x=paso===0?Math.max(.001,1-p):1
  precinto.position.x=paso===0?w*p/2:0
  alas[0].rotation.x=-(paso>1?1:paso===1?p:0)*2.02
  alas[1].rotation.x=(paso>2?1:paso===2?p:0)*2.02
  interior.position.y=paso===3?p*.36:0
 }
 abrir(q.paso)
 function quitar(){
  raiz.removeFromParent()
  raiz.traverse(o=>{o.geometry?.dispose()})
  guia.map.dispose();guia.dispose();sombra.material.dispose()
 }
 return {raiz,abrir,quitar,sombra,w,h,d}
}
