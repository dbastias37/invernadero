import {agarre as agarreRegadera} from './agua/cotas-regadera.js'
import {borde} from './agua/pileta.js'
import {rodear,envolver} from './agarres.js'
import * as T from 'three'
import {mano20} from './qx/manos.js'
import {brazosJugador} from './qx/transparencia.js'
import {caja20,palanca20} from './qx/poses20.js'

const v=(...a)=>new T.Vector3(...a), pi=Math.PI
function group(parent){const node=new T.Group();parent.add(node);return node}

// El molde de Q-Express recibe centros articulares en cm. Los anclajes van en
// metros en el espacio del objeto. Nunca escalamos la mano para ajustar una pieza.
const xAxis=v(1,0,0), yAxis=v(0,1,0), zAxis=v(0,0,1)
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
// Del espacio del martillo (mango +X, cara de golpe +Z) al del puño
// (índice arriba, dedos cerrados por delante). Giro de media vuelta sobre
// el mango para que el golpe apunte hacia fuera y la uña quede de este lado.
const ejeMartillo=tilt(pi/2).multiply(turn(xAxis,pi))
const punoMartillo=ejeMartillo.clone().invert().multiply(yaw(-.745))
const handling={
 cajaTurba:{reach:.383,up:-.15,angle:-.24},
 cafetera:{reach:.461,up:-.204,angle:0},
 balde:{right:.196,reach:.562,up:-.329,angle:.09},
 regadera:{right:.223,reach:.576,up:-.292,angle:pi-.4},
 pala:{right:.098,reach:.493,up:-.187,angle:2.22},
 martillo:{right:.152,reach:.469,up:-.127,angle:.58},
 aspersor:{right:.115,reach:.417,up:-.188,angle:2.54},
 plato:{reach:.493,up:-.188,angle:0},
 camaAmiga:{reach:.65,up:-.235,angle:0},
 platoAmiga:{reach:.41,up:-.18,angle:0},
 cosechera:{reach:.47,up:-.259,angle:0},
 bandeja:{reach:.53,up:-.204,angle:0},
 notebook:{reach:.555,up:-.183,angle:0},
 saco:{reach:.585,up:-.205,angle:0},
 registro:{reach:.731,up:-.148,angle:0},
 trenza:{reach:.505,up:-.288,angle:0},
 patio:{reach:.518,up:-.375,angle:0}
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
  const height=o.type==='pileta'?borde:o.h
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
 const largo=.316,brazo=.324,alcanceMax=.59
 const tela=new T.MeshStandardMaterial({color:0x365a4d,roughness:.82})
 // Remate redondeado para que al mirar al suelo no asome la tapa del cilindro.
 const redondo=new T.SphereGeometry(.082,20,14)
 const tubo=new T.LatheGeometry([[.082,-.5],[.082,-.43],[.087,.10],[.091,.44],
  [.091,.50],[.088,.57],[.079,.64],[.061,.71],[.035,.76],[0,.78]]
  .map(([r,y])=>new T.Vector2(r,y)),24)
 const hands=[true,false].map(mirror=>{
  const h=mano20({mirror,detalle:2,largo})
  grip.add(h.root)
  h.codo=new T.Mesh(redondo,tela);h.codo.position.y=-largo;h.cuff.add(h.codo)
  h.brazo=new T.Mesh(tubo,tela);scene.add(h.brazo)
  brazosJugador.vincular(h.codo)
  brazosJugador.vincular(h.brazo)
  h.lado=mirror?-1:1
  h.hombro=v(h.lado*.213,-.203,.106)
  h.muneca=v();h.inversa=empty()
  h.brazo.scale.y=brazo
  return h
 })
 const desde=v(),direccion=v(),polo=v(),antebrazo=v(),inversaAgarre=new T.Quaternion()
 function mangas(){
  inversaAgarre.copy(grip.quaternion).invert()
  // Una sola corrección para la pieza y las dos manos. También limita la
  // distancia al alejar con la rueda o al levantar un recipiente ancho.
  for(const h of hands){
   if(!h.root.visible)continue
   desde.copy(h.muneca).applyQuaternion(grip.quaternion).add(grip.position)
   const x=h.hombro.x-desde.x,y=h.hombro.y-desde.y
   const fondo=Math.sqrt(Math.max(0,alcanceMax**2-x*x-y*y))
   grip.position.z+=Math.max(0,h.hombro.z-desde.z-fondo)
  }
  for(const h of hands){
   h.brazo.visible=h.root.visible
   if(!h.root.visible)continue
   // Intersección de dos esferas de radio fijo. El codo flexiona hacia
   // abajo y fuera del torso. Los dedos conservan su anclaje en la pieza.
   desde.copy(h.muneca).applyQuaternion(grip.quaternion).add(grip.position)
   direccion.subVectors(h.hombro,desde)
   const d=direccion.length()
   direccion.multiplyScalar(1/d)
   polo.set(.42*h.lado,-1,.08)
   polo.addScaledVector(direccion,-polo.dot(direccion)).normalize()
   const avance=(largo*largo-brazo*brazo+d*d)/(2*d)
   const radio=Math.sqrt(Math.max(0,largo*largo-avance*avance))
   antebrazo.copy(direccion).multiplyScalar(avance).addScaledVector(polo,radio)
   desde.add(antebrazo)
   antebrazo.applyQuaternion(inversaAgarre).applyQuaternion(h.inversa)
   antebrazo.x*=h.lado
   antebrazo.toArray(h.pose.arm)
   h.update(h.pose)
   direccion.subVectors(h.hombro,desde)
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
  if(type==='martillo')spin.quaternion.multiply(turn(xAxis,-.29)).multiply(tilt(-.095)).multiply(ejeMartillo)
  if(type==='pala')spin.quaternion.multiply(tilt(.34)).multiply(turn(xAxis,-.22))
  const attach=(side,p,x,y,z,q=empty())=>{
   let h=hands[side>0?1:0]
   h.root.visible=true
   h.root.position.set(x,y-half,z).applyQuaternion(spin.quaternion)
   h.root.quaternion.copy(spin.quaternion).multiply(q)
   h.pose=p
   h.inversa.copy(h.root.quaternion).invert()
   h.muneca.set(p.wrist[0]*side,p.wrist[1],p.wrist[2]).multiplyScalar(.01)
    .applyQuaternion(h.root.quaternion).add(h.root.position)
  }
  if(type==='aspersor'){
   o.trigger.rotation.z=triggerAngle(press)
   attach(1,power(1.8,press),0,.1575,0,yaw(-pi/2))
  }else if(type==='balde'||type==='regadera'){
   const q=type==='balde'?empty():yaw(pi)
   if(type==='balde')attach(1,barGrip(),0,o.bodyH+.15,0,q)
   else attach(1,barGrip(),...agarreRegadera,q)
  }else if(type==='pala'||type==='martillo'){
   if(type==='pala')attach(1,envolver(1,true),-.072,.032,0,yaw(-pi/2))
   else attach(1,power(o.mango.r*100),o.mango.x,o.mango.y,0,punoMartillo)
  }else for(const side of [-1,1]){
   if(o.mascota){
    attach(side,under(.023,.2),side*(o.w/2-.012),.003,.01)
   }else if(type==='cajaTurba'){
    attach(side,under(o.h),side*(o.w/2-.003),0,.009)
   }else if(type==='cafetera'){
    attach(side,under(.044),-.016+side*.092,.001,.032)
   }else if(type==='cosechera'){
    const asa=under(.022,.24)
    // Con otra bandeja encima, el pulgar sujeta el canto por fuera.
    if(o.alturaPila>o.h)asa.digits[4]=[[5,-1.6,6.2],[3.7,.71,4.9],[2.1,2.38,3.94],[1.57,2.79,1.78]]
    attach(side,asa,side*(o.w/2-.004),o.h-.021,.011)
   }else if(type==='plato'||type==='notebook'||type==='bandeja'){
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
 function cargarPila(o,aspect,pitch,dist,bob){
  const extra=o.alturaPila-o.h,abajo=T.MathUtils.smoothstep(-pitch,.15,.98)
  spin.position.set(0,0,0)
  grip.position.set(.092*abajo,handling.cosechera.up-.024*abajo,-handling.cosechera.reach-dist)
  mangas()
  // Elevar y alejar solo la cámara de las manos deja la mira sobre el
  // borde de la pila. Se mantienen el agarre y la longitud de los brazos.
  eye.position.set(0,extra-bob,.23+extra*1.31)
  eye.rotation.x=Math.max(0,pitch*.42)
  const campo=Math.max(Math.tan(.725),(.49+grip.position.x)/(aspect*(eye.position.z+.065)))
  eye.fov=2*Math.atan(campo)*180/pi
  // En vertical, mantener los hombros fuera del borde inferior.
  const margen=Math.min(-.05,-.53+(.108+eye.position.y)/(2*campo*(eye.position.z-.17)))
  eye.setViewOffset(aspect,1,0,margen,aspect,1)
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
  const pila=o.alturaPila>o.h
  if(pila&&!study)return cargarPila(o,aspect,pitch,dist,bob)
  const radius=Math.max(o.d,o.w,o.h)
  const profile=handling[o.type]
  // El tiesto determina el agarre. Las plantas altas ocupan más campo
  // visual y se examinan alrededor del centro de la copa y el recipiente.
  const altura=Math.max(o.h,o.alturaPila||0,o.cultivo?.altura||0,o.alturaCultivo||0)
  const copa=!pila&&altura>o.h?T.MathUtils.smoothstep(altura,.27,.82):0
  spin.position.set(0,study?(o.h-altura)*.5:0,0).applyQuaternion(spin.quaternion)
  // La esfera que circunscribe la pila cabe incluso al girar en diagonal.
  const reach=pila ? .11+Math.hypot(o.w,o.d,altura)/(2*Math.sin(32*pi/180)) :
   study?Math.max(.264,radius*1.36,altura*1.22):(profile?.reach??.368+radius*.44)
  // El cuerpo acompaña el rumbo, pero la cabeza puede mirar arriba y abajo
  // sin rotar la carga. La capa de manos usa el mismo eje vertical que el mundo.
  eye.rotation.x=study?0:pitch+Math.min(.21,Math.max(-pitch,0)*.86)*copa*(1-T.MathUtils.smoothstep(-pitch,.52,1.22))
  // El vaivén de la marcha afecta por igual a toda la figura, sin deformar la mano.
  eye.position.y=-bob
  eye.position.z=!study&&o.type==='cosechera'?.18:study||altura<=o.h?0:.037+.104*copa
  // Un formato estrecho necesita más campo para las dos asas y menos
  // desplazamiento lateral. El horizonte y el punto de apoyo no cambian.
  const ancho=T.MathUtils.smoothstep(aspect,.72,1.52)
  const margen=study?1:Math.max(1,1.23/aspect)
  eye.fov=study?64:o.type==='cosechera'?2*Math.atan(Math.tan(.725)*Math.max(1,1.59/aspect))*180/pi:2*Math.atan(Math.tan((34+13*copa)*pi/180)*margen)*180/pi
  const mirarAbajo=study?0:T.MathUtils.smoothstep(-pitch,.025,1.14)
  const alSuelo=study?0:T.MathUtils.smoothstep(-pitch,.64,1.53)
  const lateral=(profile?.right??.128*copa)*(.86+.14*ancho)
  const alcance=(reach+dist)*(study?Math.max(1,1/aspect):1)
  // Al buscar un apoyo se flexionan los codos y se despeja el centro de la vista.
  // Solo se traslada el conjunto completo. La abertura de los recipientes sigue horizontal.
  const apartar=study?0:T.MathUtils.smoothstep(-pitch,.06,.61)*(.12+.88*ancho)
  const lado=Math.max(0,Math.min(o.w*.5+.054,alcance*.39)-lateral)
  grip.position.set(study?0:lateral+apartar*lado,
   (study?0:(profile?.up??-.186)-.081*copa)-mirarAbajo*.207-alSuelo*.103,
   -alcance+mirarAbajo*.072+alSuelo*Math.max(0,alcance*.66-.19))
  mangas()
  eye.setViewOffset(aspect,1,0,(!study&&o.type==='cosechera'?-.185-.248*mirarAbajo:0)-.24*(1-1/margen)-.068*copa*(study?0:1-T.MathUtils.smoothstep(-pitch,.18,.68)),aspect,1)
 }
 return {scene,eye,grip,spin,update,hands,mangas,reset(){last=null;grip.rotation.set(0,0,0)}}
}

// Poses compartidas por el recorrido y el estudio de animación.
export {power, under, cradle, barGrip}
