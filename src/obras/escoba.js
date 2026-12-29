import {T,group,v,box,ball,cyl,ring,standard,contact,batch,pi} from '../art.js'
import {modelo} from '../estudio/objetos/modelos.js'
import {mano20} from '../qx/manos.js'
import {brazosJugador} from '../qx/transparencia.js'
import {power} from '../grip.js'

const Y=v(0,1,0),limite=t=>Math.min(1,Math.max(0,t))
const verde=0x275d53,pino=0x193e38,oro=0xe7b06b

// La mano alta sirve de apoyo y la baja guía el barrido. Resolver cada codo
// desde el hombro hasta la muñeca real del guante, con un polo hacia fuera.
function brazo(g,izquierdo){
 const signo=izquierdo?-1:1,postura=power(1.71)
 const {root,cuff,update}=mano20({mirror:izquierdo,detalle:2,largo:.49})
 update(postura);g.add(root)
 const union=v(...postura.wrist).multiplyScalar(.01);union.x*=signo
 const hombro=v(),muneca=v(),eje=v(),polo=v(),local=v()
 const tela=standard(0x365b4c),costura=standard(0x2d4b40)
 const codo=ball(g,tela,0,0,0,.065,.066,.065,18)
 const manga=cyl(g,tela,0,0,0,.068,1,.063,20)
 const pos=cuff.getObjectByName('Tela de uniforme').geometry.attributes.position,base=pos.array.slice()
 cuff.scale.set(.808,1,.808)
 const adornos=[codo,manga]
 for(let i=0;i<3;i++)adornos.push(ring(cuff,costura,0,-.081-i*.0047,0,.0607,.0009))
 for(let i=0;i<2;i++)adornos.push(ring(cuff,oro,0,-.105-i*.016,0,.0658+i*.0007,.00085))
 adornos.forEach(brazosJugador.vincular)
 const rot=new T.Quaternion(),giro=new T.Quaternion()
 return (palo,dir,d,extra,altura)=>{
  update(postura)
  root.position.copy(palo).addScaledVector(dir,d)
  root.quaternion.setFromUnitVectors(Y,dir).multiply(giro.setFromAxisAngle(Y,signo*.29+extra))
  muneca.copy(union).applyQuaternion(root.quaternion).add(root.position)
  const alcance=limite((-.16-muneca.z)*1.55)
  if(izquierdo)hombro.set(-.21,altura-.304,.137)
  else hombro.set(.236,altura-.429-alcance*.065,.17-alcance*.042)
  eje.subVectors(muneca,hombro)
  const largo=Math.max(.001,eje.length());eje.normalize()
  polo.set(signo*(izquierdo?.68:1.14),-1,izquierdo?.45:.12)
  polo.addScaledVector(eje,-polo.dot(eje)).normalize()
  const l=Math.max(.33,largo*.558),u=Math.max(.311,largo*.501)
  const t=(l*l-u*u+largo*largo)/(2*largo)
  codo.position.copy(hombro).addScaledVector(eje,t).addScaledVector(polo,Math.sqrt(Math.max(0,l*l-t*t)))
  manga.position.copy(codo.position).lerp(hombro,.5)
  manga.scale.y=l;manga.quaternion.setFromUnitVectors(Y,local.subVectors(hombro,codo.position).normalize())
  local.subVectors(muneca,codo.position).applyQuaternion(rot.copy(root.quaternion).invert())
  const antebrazo=local.length()
  cuff.quaternion.setFromUnitVectors(Y,local.normalize())
  // Ajustar sólo la parte de tela. El puño no se alarga al extender el brazo.
  for(let j=1;j<base.length;j+=3)pos.array[j]=base[j]+Math.max(0,(-base[j]-.133)/.357)*(.49-antebrazo)
  pos.needsUpdate=true
 }
}

export function escoba(){
 const g=new T.Group(),b=modelo('escoba',{separar:true}),{cabeza,raiz}=b
 const fibras=b.partes[0],l=1.107,pivote=v(),tope=v(),dir=v(),union=group(g)
 g.add(raiz,cabeza)
 raiz.scale.y=l/.938
 ball(union,verde,0,0,0,.027);cyl(union,verde,0,.028,0,.022,.057,.024)
 ring(union,oro,0,.055,0,.0215,.002)
 const tapa=group(raiz,0,.093,0)
 cyl(tapa,verde,0,.001,0,.0164,.006,.0175,40);ring(tapa,oro,0,.004,0,.0125,.00086)
 ball(tapa,oro,0,.005,0,.0062,.001,.00255).rotation.y=.62
 ball(tapa,oro,.004,.005,.005,.0037,.001,.00193).rotation.y=-.94
 const izquierda=brazo(g,true),derecha=brazo(g,false)
 const sombra=contact(g,0,.001,0,.81,.243),apoyo=contact(g,0,.0014,0,.66,.137)
 g.articular=(presion,carga=presion)=>{
  // La compresión y el giro desplazan la raíz de las cerdas en sentido
  // contrario al avance. Sus puntas se mantienen en la franja de colisión.
  fibras.rotation.x=.234*carga
  fibras.scale.y=1.012-.079*presion-.028*Math.abs(carga)
 }
 g.articular(0)
 g.pose=(x,z,angulo,alto,presion,vx,altura)=>{
  const carga=Math.max(-1,Math.min(1,-vx*.81))*presion,flex=.025*carga
  const h=.138-.009*presion-.003*Math.abs(carga)+alto
  cabeza.rotation.set(0,angulo-pi/2,0)
  cabeza.position.set(x-flex*Math.cos(angulo),h,z+flex*Math.sin(angulo))
  g.articular(presion,carga)
  pivote.copy(cabeza.position);pivote.y+=.079
  const cruce=limite((.60-x)/1.14),bajar=limite((1.62-altura)/.6)
  const tx=-.13+.13*x-.068*cruce+.019*carga
  const tz=-.16-.073*cruce-.28*(-z-.92)+.25*alto-.19*bajar
  tope.set(tx,0,tz)
  const horizontal=Math.hypot(tx-pivote.x,tz-pivote.z)
  if(horizontal>.899)tope.lerp(pivote,1-.899/horizontal)
  tope.y=pivote.y+Math.sqrt(l*l-Math.min(.899,horizontal)**2)
  dir.subVectors(tope,pivote).normalize()
  raiz.position.copy(tope);raiz.quaternion.setFromUnitVectors(Y,dir)
  union.position.copy(pivote);union.quaternion.copy(raiz.quaternion)
  izquierda(pivote,dir,l+.031-bajar*.356,.075-.161*cruce,altura)
  derecha(pivote,dir,l-.341+.016*carga+.018*cruce-bajar*.229,-.19+.19*cruce,altura)
  sombra.position.set(x+.023+alto*.18,.0017,z+.026);apoyo.position.set(x,.00225,z)
  sombra.rotation.z=apoyo.rotation.z=cabeza.rotation.y
  sombra.material.opacity=.53*limite(1-alto*5)
  apoyo.material.opacity=.81*limite(1-alto*19)
 }
 return g
}

export function recogedor(padre){
 const base=group(padre),g=group(base),cuerpo=group(g)
 base.name='Recogedor de hojas'
 box(cuerpo,verde,-.16,.011,0,.325,.015,.579,.0065).rotation.z=-.058
 box(cuerpo,pino,-.327,.064,0,.018,.116,.571,.007)
 for(const s of [-1,1]){
  const forma=new T.Shape()
  forma.moveTo(-.33,.018);forma.lineTo(-.327,.12)
  forma.quadraticCurveTo(-.12,.108,-.005,.011);forma.lineTo(-.005,.006);forma.closePath()
  const lado=new T.Mesh(new T.ExtrudeGeometry(forma,{depth:.009,bevelThickness:.003,bevelSize:.003,bevelSegments:2}),standard(verde))
  cuerpo.add(lado);lado.position.z=s*.28-.004
  for(let i=0;i<3;i++)box(cuerpo,0x488a74,-.154,.023,s*(.095+.044*i),.238,.009,.011,.004).rotation.z=-.058
 }
 box(cuerpo,0x1b2b27,-.002,.005,0,.039,.008,.584,.003)
 box(cuerpo,oro,-.023,.012,0,.012,.005,.568,.001)
 box(cuerpo,oro,-.334,.114,0,.013,.015,.55,.004)
 const mango=group(cuerpo,-.322,.063,0)
 for(const [color,y,l,r] of [[pino,.046,.11,.036],[0xc4854a,.201,.228,.027],[oro,.11,.033,.031],[pino,.338,.093,.032]])
  cyl(mango,color,0,y,0,r,l)
 mango.rotation.z=.43;batch(cuerpo)
 const sombra=contact(base,-.721,.001,0,.71,.87,.56)
 base.visible=false
 return {base,g,mostrar(p){
  const q=p?.q
  base.visible=!!q&&q.pala>.001&&q.salida<.998
  if(!base.visible)return
  const c=Math.cos(p.angulo),s=Math.sin(p.angulo)
  base.position.set(p.x+c*(q.labio+.55)+s*q.z,.004,p.z-s*(q.labio+.55)+c*q.z)
  base.rotation.y=p.angulo
  const u=1-q.pala,t=q.salida
  g.position.set(-.55-u*.26-t*.12,.002+.68*u+.72*t,1.24*u+1.23*t)
  g.rotation.z=-.28*u+.1*t;g.rotation.y=-.35*(u+t)
  sombra.material.opacity=.58*q.pala*(1-t);g.updateMatrix();base.updateMatrix()
 }}
}
