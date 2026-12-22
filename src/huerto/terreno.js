import {fondo,pie} from '../aereas/interior.js'
import * as T from 'three'
import {Malla,azar,v} from '../estudio/malla.js'
import {sector,alveolo,capacidad} from './medio.js'

// La geometría de la superficie sirve tanto antes de sembrar como debajo
// de las hojas. El contorno cuadrado respeta los bordes de los alvéolos.
export function terreno(g,k,r,semilla=7){
 const cuadrado=sector(k)||alveolo(k)
 const linea=a=>cuadrado?r/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))):r
 const m=new Malla(2)
 m.banda(13,40,(u,a,j,i)=>{
  const d=u*linea(a),t=azar(semilla,j+i*41)
  const lomo=Math.sin(a*5+u*11)*Math.sin(a*3-u*7)
  m.punto(v(Math.cos(a)*d,((t-.55)*.047+.015*lomo)*r*Math.min(u*4,1),Math.sin(a)*d),
   t<.17?0xa17659:0xd5ad89,.54+t*.54+.08*lomo)
 })
 for(let j=0;j<(sector(k)?138:52);j++){
  const a=2.39996*j,d=Math.sqrt(azar(semilla,j+24))*.92*linea(a),t=r*(.009+.022*azar(semilla,j+811))
  const p=v(Math.cos(a)*d,0,Math.sin(a)*d)
  if(j%7===1)m.tallo([p,p.clone().add(v(t,.37*t,.7*t)),p.clone().add(v(t*2,0,t*.62))],t*.18,0xe6c095,t*.059,5)
  else m.tallo([p.clone().add(v(-t,.25*t,-t*.33)),p.clone().add(v(t,.44*t,t*.7))],t*.42,j%9?j%4?0xc09872:0x8d6a52:0xfff5d9,t*.17,4)
 }
 const superficie=m.montar(g,'Fibra de sustrato')
 return superficie
}
export function teñir(o,agua){
 o.material.roughness=.99-.43*Math.max(0,Math.min(1,(agua-55)/45))
 o.material.color.set(0xb87f58).lerp(new T.Color(0x523429),Math.min(1,agua/79))
}
export function tierraVacia(x,k){
 const {o,y,r}=x,raiz=new T.Group()
 raiz.name='Mezcla · '+k
 raiz.position.set(x.x,y,x.z)
 const base=o.aerea?fondo:sector(k)?.064:.009,altura=y-base
 o.node.add(raiz)
 const a=terreno(raiz,k,r,x.n)
 a.position.y=r*.025
 const tierra=new T.Mesh(sector(k)?new T.BoxGeometry(r*2,1,r*2):new T.CylinderGeometry(r,o.aerea?pie(x.radio)-.004:r*.77,1,alveolo(k)?4:28),new T.MeshStandardMaterial({color:0x553729,roughness:1}))
 if(alveolo(k)){tierra.rotation.y=Math.PI/4;tierra.scale.x=tierra.scale.z=1.4}
 const original=o.aerea?tierra.geometry.attributes.position.clone():null
 let anterior=-1
 raiz.add(tierra)
 // La fibra y las astillas siguen la misma pendiente que el sustrato.
 const posSuelo=a.geometry.attributes.position
 const alturas=new Float32Array(posSuelo.count),relieve=new Float32Array(posSuelo.count)
 for(let i=0;i<posSuelo.count;i++){
  const u=posSuelo.getX(i)/r,w=posSuelo.getZ(i)/r
  const d=Math.hypot(u-.065,w+.044)
  alturas[i]=posSuelo.getY(i)
  relieve[i]=r*Math.max(0,1-d*1.15)*(.33+.038*Math.sin(u*17+w*9)+.027*Math.cos(w*23))
 }
 let pendiente=-1
 function pintar(t,plano=0){
  const llenado=Math.min(1,t.ml/capacidad(k))
  const h=altura*llenado
  raiz.position.y=base+h
  tierra.scale.y=h;tierra.position.y=-h*.5
  if(o.aerea&&anterior!==llenado){
   anterior=llenado
   // El pie queda fijo mientras la superficie asciende por la pared.
   const ancho=pie(x.radio)-.004
   const factor=llenado+(1-llenado)*ancho/r
   a.scale.x=a.scale.z=factor
   const pos=tierra.geometry.attributes.position
   for(let i=0;i<pos.count;i++)if(pos.getY(i)>0){
    pos.setX(i,original.getX(i)*factor);pos.setZ(i,original.getZ(i)*factor)
   }
   pos.needsUpdate=true
  }else if(!o.aerea&&!sector(k))raiz.scale.x=raiz.scale.z=.75+.25*llenado
  const pico=t.llano?0:(1-plano)*Math.min(1,llenado*3)
  if(pico!==pendiente){
   pendiente=pico
   for(let i=0;i<posSuelo.count;i++)posSuelo.setY(i,alturas[i]+relieve[i]*pico)
   posSuelo.needsUpdate=true
   a.geometry.computeVertexNormals()
   a.geometry.computeBoundingSphere()
  }
  teñir(a,t.agua)
 }
 return {raiz,pintar}
}
export function indicador(g,clave,nombre,r){
 if(typeof document==='undefined')return
 const papel=document.createElement('canvas');papel.width=512;papel.height=125
 const c=papel.getContext('2d')
 c.fillStyle='#ffefbf';c.fillRect(0,0,512,125)
 c.fillStyle='#234832';c.textAlign='center';c.font='bold 62px Georgia';c.fillText(nombre,252,84,465)
 const mapa=new T.CanvasTexture(papel);mapa.colorSpace=T.SRGBColorSpace
 const w=sector(clave)?.17:.07,alto=sector(clave)?.118:.066
 const tag=new T.Mesh(new T.PlaneGeometry(w,w*.245),new T.MeshStandardMaterial({map:mapa,side:T.DoubleSide}))
 const palito=new T.Mesh(new T.BoxGeometry(.005,alto,.003),new T.MeshStandardMaterial({color:0xbd965d}))
 palito.position.set(-r*.87,alto*.5,0)
 tag.rotation.set(-.52,alveolo(clave)?0:Math.PI/2,0,'YXZ')
 tag.position.set(-r*.87+.002,alto,0)
 g.add(tag,palito)
}
