import {rotular} from '../idioma/impresion.js'
import {T,box,geom,group,pi,texture,standard,contact,batch} from '../art.js'
import {guiaCata,selloCata,timbreOrigen} from '../prologo/papeleria.js'
import {medidas} from './vereda.js'
import {cajaAsanac,medidaTurba} from '../huerto/asanac.js'
import {limpiar} from '../estudio/malla.js'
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
 if(q.cata)return standard(0xffffff,{map:texture(960,600,b=>guiaCata(b,nombre,q.numero))})
 const map=texture(512,320,b=>{
  b.fillStyle='#fffaf0';b.fillRect(0,0,512,320)
  b.fillStyle='#103b46';b.fillRect(0,0,512,62)
  b.fillStyle='white';b.font='bold 35px DMInvernadero,Arial,sans-serif';b.fillText(rotular('Q-express   /   DÍA '+q.dia),21,45,466)
  b.fillStyle='#122b35';b.font='bold 41px DMInvernadero,Arial,sans-serif';b.fillText(nombre,21,117,465)
  b.font='29px DMInvernadero,Arial,sans-serif';b.fillText(rotular(q.items[0].nombre),22,163,462)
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
 const {w,h,d}=medidas(q),raiz=group(padre),modelo=group(raiz),base=group(modelo)
 raiz.name='Q-Express · '+q.numero
 const guia=etiqueta(q,nombre)
 const sello=q.cata&&standard(0xffffff,{map:texture(512,256,selloCata)})
 const timbre=q.cata&&standard(0xffffff,{map:texture(960,420,timbreOrigen),alphaTest:.48})
 papel(base,0,.004,0,w,.008,d)
 const precinto=group(modelo,0,h+.005,0),cantos=[]
 for(const s of [-1,1]){
  papel(base,0,h/2,s*(d/2-.004),w,h,.008)
  papel(base,s*(w/2-.004),h/2,0,.008,h,d-.016)
  impresion(base,'tinta',-s*w*.19,h*.53,s*(d/2+.001),w*.49,w*.095,s<0?pi:0)
  geom(base,new T.PlaneGeometry(w*.36,w*.225),guia,s*w*.255,h*.53,s*(d/2+.001)).rotation.y=s<0?pi:0
  if(timbre)geom(base,new T.PlaneGeometry(.322,.141),timbre,s*(w/2+.001),.175,0).rotation.y=s*pi/2
  cantos.push(box(precinto,0x103b46,s*(w/2+.001),-.041,0,.002,.082,.048))
 }
 const alas=[-1,1].map(s=>{
  const ala=group(modelo,0,h+.002,s*d/2)
  ala.name='Solapa '+s
  papel(ala,0,0,-s*d*.247,w-.002,.006,d*.49)
  if(q.cata){
   // La guía y la dedicatoria no cruzan la cinta. Ambas viajan con su solapa.
   const impreso=geom(ala,new T.PlaneGeometry(.161,s>0?.101:.081),s>0?guia:sello,s*.102,.0037,-s*.089)
   impreso.rotation.set(-pi/2,-pi/2+(s>0?0:-.069),0,'YXZ')
   if(s<0)impresion(ala,'tinta',.124,.0037,.101,.188,.038).rotation.x=-pi/2
   else impresion(ala,'simbolo',-.132,.0037,-.098,.088,.088).rotation.set(-pi/2,-pi/2,0,'YXZ')
  }else if(s===1)geom(ala,new T.PlaneGeometry(w*.34,w*.19),guia,-.16*w,.0035,-d*.212).rotation.x=-pi/2
  return ala
 })
 const tira=impresion(precinto,'cinta',0,.001,0,w,.048)
 tira.name='Cinta Q-Express'
 tira.rotation.x=-pi/2
 const interior=group(modelo),turba=group(interior)
 if(!q.cata){
  // También en pedidos mixtos se ve el pack real, con su precinto intacto.
  const n=q.items.filter(p=>p.id==='discos').length
  const columnas=Math.min(n,Math.floor((w-.016)/.142))
  const filas=Math.ceil(n/(columnas||1)),tope=h-.024-filas*medidaTurba.h
  if(!n){
   box(interior,0xefe6cd,0,h*.45,0,w-.04,h*.72,d-.04,.016)
   box(interior,0x39655d,0,h*.816,0,w-.038,.004,.038)
  }else if(n<q.items.length){
   const b=tope
   box(interior,0xefe6cd,0,b*.55,0,w-.04,b*.88,d-.04,.016)
   box(interior,0x39655d,0,b-.002,0,w-.038,.004,.038)
  }else box(interior,0xb88e62,0,tope/2,0,w-.02,tope,d-.02)
  for(let i=0;i<n;i++){
   const x=(i%columnas-(columnas-1)/2)*.142
   cajaAsanac(group(turba,x,tope+Math.floor(i/columnas)*medidaTurba.h,0))
  }
 }
 batch(base)
 const sombra=contact(modelo,0,.002,0,w*1.62,d*1.77,.75)
 raiz.traverse(o=>{o.castShadow=false})
 // La entrega y las colisiones conservan el ángulo del suelo. Al manipular
 // la caja, el eje X del precinto apunta hacia el jugador y Z cruza la vista.
 // En partidas antiguas la primera solapa siempre era la de Z negativo.
 let primera=q.primeraSolapa===1?1:-1,desde=0,giro=0
 function orientar(yaw,paso){
  const relativo=yaw-raiz.rotation.y-modelo.rotation.y
  if(paso<2)primera=Math.sin(relativo)<-1e-6?-1:1
  const delta=relativo-primera*pi/2
  desde=modelo.rotation.y
  giro=Math.atan2(Math.sin(delta),Math.cos(delta))
 }
 function reposar(dt){
  const a=modelo.rotation.y,resto=Math.atan2(Math.sin(a),Math.cos(a))
  modelo.rotation.y=Math.abs(resto)<.003?0:resto*Math.exp(-23*dt)
  raiz.updateWorldMatrix(true,true)
  return modelo.rotation.y===0
 }
 // Si el giro aparta una esquina de la mira, conservar el agarre inicial.
 const volumen=new T.Box3(new T.Vector3(-w/2,0,-d/2),new T.Vector3(w/2,h+.008,d/2))
 const local=new T.Ray(),inversa=new T.Matrix4(),impacto=new T.Vector3()
 function bajoMira(rayo,alcance){
  if(!modelo.rotation.y)return false
  local.copy(rayo).applyMatrix4(inversa.copy(raiz.matrixWorld).invert())
  return local.intersectBox(volumen,impacto)&&local.origin.distanceTo(impacto)<alcance
 }
 function retirarCinta(p){
  // Recortar el dibujo desde el extremo lejano, sin comprimir las letras
  // ni arrastrar las dos pestañas laterales por el interior de la caja.
  tira.position.x=primera*w*p/2
  tira.scale.x=1-p
  cantos[0].visible=!p||primera<0
  cantos[1].visible=!p||primera>0
  const uv=tira.geometry.attributes.uv
  const u=primera>0?p:0,v=primera>0?1:1-p
  if(uv.getX(0)===u&&uv.getX(1)===v)return
  uv.setX(0,u);uv.setX(2,u);uv.setX(1,v);uv.setX(3,v)
  uv.needsUpdate=true
 }
 function abrir(paso,progreso=0,devolver=false){
  let p=devolver?0:progreso
  if(paso<3&&p>0&&giro){
   // Acomodar antes de despegar o levantar. La orientación queda estable
   // entre gestos, incluso si cambia la revisión del pedido.
   const ajuste=Math.abs(giro)/pi*.4
   modelo.rotation.y=desde+giro*T.MathUtils.smoothstep(p,0,ajuste)
   p=Math.max(0,(p-ajuste)/(1-ajuste))
  }
  precinto.visible=paso===0
  if(precinto.visible)retirarCinta(p)
  const izquierda=paso>1?1:paso===1?p:0,derecha=paso>2?1:paso===2?p:0
  alas[0].rotation.x=-(primera<0?izquierda:derecha)*2.02
  alas[1].rotation.x=(primera>0?izquierda:derecha)*2.02
  interior.position.y=paso===3?p*.36:0
 }
 abrir(q.paso)
 function quitar(){
  raiz.removeFromParent()
  limpiar(turba)
  raiz.traverse(o=>{o.geometry?.dispose()})
  for(const m of [sello,timbre])if(m){m.map.dispose();m.dispose()}
  guia.map.dispose();guia.dispose();sombra.material.dispose()
 }
 return {raiz,abrir,orientar,reposar,bajoMira,get primera(){return primera},quitar,sombra,w,h,d}
}
