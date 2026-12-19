import {rodear,envolver} from './agarres.js'
import * as T from 'three'
import {mano20} from './qx/manos.js'
import {caja20,palanca20} from './qx/poses20.js'

const v=(...a)=>new T.Vector3(...a), pi=Math.PI
function group(parent){const node=new T.Group();parent.add(node);return node}

// El molde de Q-Express recibe centros articulares en cm. Los anclajes van en
// metros en el espacio del objeto. Nunca escalamos la mano para ajustar una pieza.
const yAxis=v(0,1,0), zAxis=v(0,0,1)
const turn=(axis,angle)=>new T.Quaternion().setFromAxisAngle(axis,angle)
const yaw=a=>turn(yAxis,a)
const tilt=a=>turn(zAxis,a)
const empty=()=>new T.Quaternion()
export const triggerAngle=t=>.31-.49*t

// Yema que sigue el borde exterior del gatillo. Conservar las longitudes al
// cerrar dos falanges mediante el triángulo de la articulación intermedia.
export function triggerFinger(t){
 const a=triggerAngle(t),z=-4.4-3.95*Math.sin(a)-1.70*Math.cos(a)
 const y=6.25-3.95*Math.cos(a)+1.70*Math.sin(a)
 const base=v(3.83,3.15,-1.59),tip=v(-.13,y,z)
 const terminal=v(-.97,-.12,.18+(.62*t)).normalize()
 const distal=tip.clone().addScaledVector(terminal,-1.93)
 const axis=distal.clone().sub(base),dist=axis.length()
 axis.normalize()
 const along=(3.84**2-2.66**2+dist**2)/(2*dist)
 const bend=v(-axis.z,0,axis.x).normalize()
 const middle=base.clone().addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,3.84**2-along**2)))
 return [base,middle,distal,tip].map(p=>p.toArray())
}
function power(radius,trigger=null){
 const r=radius,ds=[]
 for(let j=0;j<4;j++){
  const k=1.5-j, y=k*2.28, tip=[.84,1,.95,.68][j]
  ds.push([[r+1.91,y,-.97+.15*j],[r*.68+1,y,-r-1.13],
   [-r*.64-.48,y,-r-1.03],[-r-1.08,y-.22,-.1-(1-tip)*3.1]])
 }
 ds.push([[r+2.38,-.9,5.87],[r+1.14,1.78,r+2.45],[.16,2.29,r+1.58],[-r*.88,1.35,r+.88]])
 if(trigger!==null)ds[0]=triggerFinger(trigger)
 return {wrist:[r+3.68,-2.26,7.88],digits:ds,arm:[.48,-.45,1.1]}
}
function under(thickness,inset=0){
 // Palma supinada. Cuatro dedos sostienen la cara inferior y el pulgar
 // se apoya en el labio sin invadir la cara superior de la carga.
 let digits=[]
 for(let i=0;i<4;i++){
  const z=3.54-2.36*i,k=[.97,1,.94,.77][i]
  digits.push([[1.6,-1.96,z],[-1.58*k,-1.36,z-.48],
   [-4.22*k,-1.24,z-.76],[-6.09*k,-1.15,z-.87]])
 }
 const h=thickness*100
 digits.push([[5,-1.6,6.2],[3.7,.71,4.9],[1.31,h+1.28,3.94],[-1.08-inset,h+1.38,2.21]])
 return {wrist:[7.6,-4.34,6.25],digits,arm:[.68,-.65,1]}
}
function cradle(o){
 const r=o.w*50
 // Las yemas rodean la curvatura. Se respeta el estrechamiento hacia la base.
 const taper={greda:.815,basalto:.925,surco:.945,cacao:.925,pliegue:.957}
 const mid=r*taper[o.type]
 const arc=(z,h)=>Math.sqrt(Math.max(.01,(mid+h)**2-z*z))-mid
 const digits=[]
 for(let i=0;i<4;i++){
  const y=(1.5-i)*2.44,f=[.92,1,.92,.78][i],h=y*(o.type==='greda'?.144:.04)
  digits.push([[2.15+h,y,1.39],[arc(-1.94,1.3+h),y,-1.94],
   [arc(-4.46*f,1.26+h),y,-4.46*f],[arc(-6.19*f,1.02+h),y-.11,-6.19*f]])
 }
 digits.push([[3.79,-.85,7.68],[1.22,1.06,7.94],[arc(6.46,1.85),2.18,6.46],[arc(4.68,1.52),3.24,4.68]])
 return {x:mid/100,p:{digits,wrist:[5.12,-2.7,9.33],arm:[.56,-.72,1.23]}}
}
const barGrip=()=>palanca20(0,.15*1.91/.41)
const handling={
 balde:{right:0.213,reach:.756,up:-.105,angle:.09},
 regadera:{right:0.242,reach:.78,up:-.132,angle:pi-.4},
 pala:{right:0.084,reach:.607,up:-.119,angle:2.22},
 martillo:{right:.153,reach:.548,up:-.058,angle:2.17},
 aspersor:{right:0.142,reach:.485,up:-.105,angle:2.54},
 plato:{reach:.595,up:-.16,angle:0},
 bandeja:{reach:.66,up:-.145,angle:0},
 notebook:{reach:.68,up:-.159,angle:0},
 saco:{reach:.76,up:-.128,angle:0},
 registro:{reach:.865,up:-.137,angle:0},
 trenza:{reach:.79,up:-.13,angle:0},
 patio:{reach:.91,up:-.115,angle:0}
}
// Apoyo en el canto real. Las cuatro yemas descansan sobre la tabla.
// El pulgar se adelanta más sobre un mesón grueso que sobre una balda fina.
function brace(depth){
 const fingers=[]
 for(let i=0;i<4;i++){
  const x=(i-1.5)*2.38,k=[.92,1,.93,.75][i]
  fingers.push([[x,-.37,2.67],[x,1.65,-.49*k],[x,1.48,-3.1*k],[x,1.08,-5.02*k]])
 }
 fingers.push([[-3.9,-4.53,4.37],[-5.83,-3.96,2.3],[-7.55,-depth,1.74],[-8.28,-depth+.77,1.37]])
 return {digits:fingers,wrist:[.12,-6.21,6.96],arm:[0,0,1]}
}
const edges={
 repisa:[.30,3.6],mesa:[.26,3.9],notebook:[.29,3.5],vitrina:[.20,5.3],
 caja:[.31,5.9],exhibidor:[.32,4.6],pileta:[.255,4.4],aislamiento:[.23,3.6],cultivo:[.30,4.5]
}
export function furnitureHands(world){
 // En el modo de distribución hay espacio entre cámara y mueble. Si la
 // superficie queda lejos, la huella toma el relevo de las manos.
 const mount=group(world)
 mount.visible=false
 const hands=[]
 function hide(){mount.visible=false}
 function update(o,camera){
  const pos=o.node.worldToLocal(camera.position.clone())
  const dx=Math.abs(pos.x)-o.w/2,dz=Math.abs(pos.z)-o.d/2
  const across=dx>dz
  const face=across?Math.sign(pos.x)*pi/2:pos.z<0?pi:0
  const depth=(across?o.w:o.d)/2,half=(across?o.d:o.w)/2
  const height=o.type==='pileta'?.8735:o.h
  if(Math.max(dx,dz)<.225||Math.hypot(Math.max(0,dx,dz),Math.max(0,1.37-height))>.699){hide();return}
  if(!hands.length)for(let mirror of [true,false]){
   const h=mano20({mirror,detalle:2});mount.add(h.root);hands.push(h)
  }
  const [gap,d]=edges[o.type]
  const spread=Math.min(half-.085,gap)
  const along=pos.applyQuaternion(yaw(-face)).x
  const center=T.MathUtils.clamp(along,-half+spread+.082,half-spread-.082)
  if(Math.abs(center-along)>.22){hide();return}
  mount.visible=true
  mount.position.set(center,height,depth).applyQuaternion(yaw(face))
  o.node.localToWorld(mount.position)
  mount.rotation.y=o.node.rotation.y+face
  for(let i=0;i<2;i++){
   const side=i*2-1,hand=hands[i],p=brace(d)
   hand.root.position.set(spread*side,0,0)
   p.arm=[(.215-spread)+(along-center)*side,1.24-height,pos.z-depth-.067]
   hand.update(p)
  }
 }
 return {update,hide}
}

export function handsLayer(){
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(64,1,.012,8),grip=group(scene),spin=group(grip)
 // Con la mirada vertical también se ve el codo. El tramo superior de
 // la manga va al hombro del personaje y no se mueve con la cámara.
 const largo=.316,tela=new T.MeshStandardMaterial({color:0x365a4d,roughness:.82})
 const redondo=new T.SphereGeometry(.082,20,14),tubo=new T.CylinderGeometry(.091,.082,1,20)
 const hands=[true,false].map(mirror=>{
  const h=mano20({mirror,detalle:2,largo})
  grip.add(h.root)
  h.codo=new T.Mesh(redondo,tela);h.codo.position.y=-largo;h.cuff.add(h.codo)
  h.brazo=new T.Mesh(tubo,tela);scene.add(h.brazo)
  h.hombro=v(mirror?-.228:.228,-.192,.204)
  return h
 })
 const desde=v(),direccion=v()
 function mangas(){
  for(const h of hands){
   h.brazo.visible=h.root.visible
   if(!h.root.visible)continue
   h.codo.getWorldPosition(desde)
   direccion.subVectors(h.hombro,desde)
   h.brazo.scale.y=direccion.length()
   h.brazo.position.lerpVectors(desde,h.hombro,.5)
   h.brazo.quaternion.setFromUnitVectors(yAxis,direccion.normalize())
  }
 }
 const key=new T.DirectionalLight(0xffe7bc,2.28);key.position.set(-2,4,3)
 scene.add(key,new T.HemisphereLight(0xfffcf6,0xd4ae86,1.93))
 let last=null,lastPress=-1,recogida=0,anterior=1
 function pose(o,press,apertura){
  for(const h of hands)h.root.visible=false
  const type=o.type,half=o.h/2
  const layout=handling[type]
  spin.quaternion.copy(yaw(layout?.angle||0))
  if(type==='martillo'||type==='pala'){
   spin.quaternion.multiply(tilt(type==='martillo'?1.19:.34))
   if(type==='pala')spin.quaternion.multiply(turn(v(1,0,0),-.22))
  }
  const attach=(side,p,x,y,z,q=empty())=>{
   let h=hands[side>0?1:0]
   h.root.visible=true
   h.root.position.set(x,y-half,z).applyQuaternion(spin.quaternion)
   h.root.quaternion.copy(spin.quaternion).multiply(q)
   // El codo permanece hacia el jugador al inclinar una herramienta.
   const arm=v(.62*side,-.58,1.2).applyQuaternion(h.root.quaternion.clone().invert())
   p.arm=[arm.x*side,arm.y,arm.z]
   h.update(p)
  }
  if(type==='aspersor'){
   o.trigger.rotation.z=triggerAngle(press)
   attach(1,power(1.8,press),0,.1575,0,yaw(-pi/2))
  }else if(type==='balde'||type==='regadera'){
   const q=type==='balde'?empty():yaw(pi)
   if(type==='balde')attach(1,barGrip(),0,o.bodyH+.15,0,q)
   else attach(1,barGrip(),-.035,.331,0,q)
  }else if(type==='pala'||type==='martillo'){
   if(type==='pala')attach(1,envolver(1,true),-.072,.032,0,yaw(-pi/2))
   else attach(1,power(o.mango.r*100),o.mango.x,o.mango.y,0,tilt(-pi/2))
  }else for(const side of [-1,1]){
   if(type==='plato'||type==='notebook'||type==='bandeja'){
    const tray=type==='bandeja'
    attach(side,under(tray?.016:o.h,tray?.5:0),side*(o.w/2-.003),tray?.079:0,type==='plato'?-.006:o.d*.18)
   }else if(type==='trenza'||type==='patio'){
    const p=barGrip()
    // Las asas laterales están orientadas de frente a fondo.
    attach(side,p,side*(o.w-.022)/2,o.bodyH+.062,0,yaw(side*1.13))
   }else if(o.pot){
    let {p,x}=rodear(o)
    for(let j=0;j<5;j++)for(let k=1;k<=3;k++)p.digits[j][k][0]+=apertura*.76*k
    attach(side,p,side*(x+.065*apertura),o.bodyH*(type==='pliegue'?.49:.52),.071*apertura)
   }else{
    const x=type==='saco'?.174:o.w/2
    attach(side,caja20(),side*(x+.04),type==='registro'?.069:.142,o.d*.5-.065)
   }
  }
 }
 function update(o,aspect,inspect,rx,ry,dist,bob,press,turning,angle,pitch=0){
  const study=inspect||turning
  const ahora=performance.now()
  if(last!==o)recogida=ahora
  const t=Math.min(1,(ahora-recogida)/295)
  const apertura=o.pot&&o.type!=='plato'?1-t*t*(3-2*t):0
  if(study){
   for(const h of hands)h.root.visible=false
   spin.rotation.set(inspect?rx:.34,inspect?ry:angle,0,'YXZ')
   last=null
  }else if(last!==o||lastPress!==press||apertura!==anterior){
   pose(o,press,apertura);anterior=apertura;last=o;lastPress=press
  }
  const radius=Math.max(o.d,o.w,o.h)
  const profile=handling[o.type]
  const reach=study?Math.max(.264,radius*1.36):(profile?.reach??.424+radius*.55)
  // El cuerpo acompaña el rumbo, pero la cabeza puede mirar arriba y abajo
  // sin rotar la carga. La capa de manos usa el mismo eje vertical que el mundo.
  eye.rotation.x=study?0:pitch
  eye.fov=study?64:68
  const mirarAbajo=study?0:T.MathUtils.smoothstep(-pitch,.025,1.14)
  const alSuelo=study?0:T.MathUtils.smoothstep(-pitch,.64,1.53)
  const lateral=profile?.right??0
  const alcance=(reach+dist)*Math.max(1,1/aspect)
  // Al buscar un apoyo se flexionan los codos y se despeja el centro de la vista.
  // Solo se traslada el conjunto completo. La abertura de los recipientes sigue horizontal.
  const apartar=study?0:T.MathUtils.smoothstep(-pitch,.018,.42)
  const lado=Math.max(0,Math.min(o.w*.5+.038,alcance*.36)-lateral)
  grip.position.set(study?0:lateral+apartar*lado,
   (study?0:profile?.up??-.148)+bob-mirarAbajo*.203-alSuelo*.103,
   -alcance+mirarAbajo*.088+alSuelo*Math.max(0,alcance*.72-.306))
  mangas()
  eye.aspect=aspect;eye.updateProjectionMatrix()
 }
 return {scene,eye,grip,spin,update,hands,reset(){last=null}}
}

// Poses compartidas por el recorrido y el estudio de animación.
export {power, under, cradle, barGrip}
