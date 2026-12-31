import {T,group} from '../art.js'
import {mano20} from '../qx/manos.js'
import {cascada,vertido,alturaPico,desfase} from './vertido.js'
import {modeloJarra} from './modelos.js'
import {tazon} from './loza.js'
import {vaso,jarra,lleno,marca} from './liquido.js'
import {capacidad,sorbos} from './motor.js'

const suave=T.MathUtils.smoothstep
const girar=new T.Vector3(1,0,0)
export const duracion={servir:2.65,beber:1.78}

// La palma y las yemas se anclan en el asa. El antebrazo apunta al codo,
// independientemente del giro de la loza alrededor de la boca.
function agarrar(g,izquierda){
 const mano=mano20({mirror:izquierda,detalle:2})
 const lado=izquierda?-1:1
 g.add(mano.root)
 mano.root.position.set(izquierda?-.117:.09,izquierda?.083:.056,0)
 const radio=izquierda?1.12:.84
 const dedos=[2.61,.47,-1.68,-4.05].map((y,i)=>{
  const x=radio,fuera=!izquierda&&i===3
  return [[x+1.94,y,-.88],[x+.28,y-.05,-x-1.3],[-x-.39,y-.1,-x-.7],
    [fuera?-1.15:-x-1.19,y-.18,fuera?-1.66:.32]]
 })
 dedos.push([[3.58,.14,5.56],[2.44,3.36,3.12],[.61,4.44,1.32],[-1.63,izquierda?6.53:5.28,.3]])
 const pose={wrist:[5.32,-2.71,8.09],digits:dedos,arm:[.4,-.5,1],radii:[1.14,1.15,1.09,1.01]}
 const q=new T.Quaternion(),brazo=new T.Vector3()
 return ()=>{
  mano.root.getWorldQuaternion(q).invert()
  brazo.set(lado*.54,-.86,.65).applyQuaternion(q)
  brazo.x*=lado
  brazo.toArray(pose.arm)
  mano.update(pose)
 }
}

export function primeraPersona(){
 const g=new T.Group(),taza=tazon(g),jarrita=group(g)
 const botella=modeloJarra(jarrita,true)
 const derecha=agarrar(taza.base,false),izquierda=agarrar(jarrita,true)
 const chorro=cascada(g)
 let agitacion=0
 const eje=new T.Vector3(),centro=new T.Vector3(),labio=new T.Vector3(),pico=new T.Vector3()
 function mostrar(c,accion,t,pitch,aspecto,bob,reloj=t,dt=1/60){
  const vertiendo=accion==='servir',bebiendo=accion==='beber'
  const subir=bebiendo?suave(t,0,.38)*(1-suave(t,.68,1)):0
  const sorbo=bebiendo?suave(t,.38,.67):0
  const acercar=vertiendo?suave(t,0,.22)*(1-suave(t,.80,1)):0
  const seg=t*duracion.servir,flujo=vertiendo?vertido(seg):null
  const cantidad=lleno*(vertiendo?flujo.entra:(c.quedan-sorbo)/sorbos)
  const angulo=bebiendo?subir*(vaso.inclinacion(cantidad)+(c.quedan===1?.17*suave(t,.63,.68):0)):0
  // En la capa de manos la cámara mira a -Z. Se deshace su cabeceo
  // para que +Y sea la vertical del mundo durante todo el movimiento.
  g.rotation.x=-pitch
  const vertical=Math.max(0,1-aspecto)
  centro.set((.109-vertical*.136)*(1-acercar)+.012*acercar,-.12+bob*.22+.014*acercar,-.338-.044*acercar-vertical*.2)
  centro.applyAxisAngle(girar,pitch)
  centro.y-=.056
  if(bebiendo){
   // El punto de contacto es el borde cercano, no el centro del tazón.
   labio.set(.002,-.062,-.118-vertical*.065).applyAxisAngle(girar,pitch)
   eje.set(0,.112,.047).applyAxisAngle(girar,angulo)
   centro.lerp(labio.sub(eje),subir)
  }
  taza.base.position.copy(centro)
  taza.base.rotation.x=angulo
  taza.vestir(c.tazon)
  // El impulso al levantar o bajar la taza se amortigua al detenerla.
  const balanceo=bebiendo?.32*subir+.61*Math.sin(Math.PI*subir):0
  const fuerza=Math.min(1,Math.abs(bob)*51+balanceo+(vertiendo?.46*flujo.fuerza:0))
  agitacion=T.MathUtils.lerp(agitacion,fuerza,1-Math.exp(-dt*(fuerza>agitacion?18:3.9)))
  const onda=(.092+agitacion)*suave(cantidad,0,.09)
  taza.llenar(cantidad,eje.set(0,Math.cos(angulo),-Math.sin(angulo)),reloj,onda,flujo?.fuerza,flujo?.x)
  derecha()
  jarrita.visible=vertiendo
  if(vertiendo){
   const nivel=marca*(c.jarra-flujo.sale)/capacidad
   const a=jarra.inclinacion(nivel)*suave(t,.06,.223)*(1-suave(t,.71,.935))
   jarrita.rotation.z=-a
   // Se mueve la jarra por el pico, conservando el chorro dentro de la boca.
   pico.copy(centro)
   pico.x-=.31*(1-acercar)+desfase
   pico.y+=alturaPico-.085*(1-acercar)
   const cos=Math.cos(a),sen=Math.sin(a)
   jarrita.position.copy(pico)
   jarrita.position.x-=.082*cos+.146*sen
   jarrita.position.y-=.146*cos-.082*sen
   botella.llenar(nivel,eje.set(sen,cos,0),reloj,.35*acercar)
   chorro.actualizar(pico,seg,flujo.viaje,a)
   izquierda()
  }else chorro.ocultar()
 }
 return {g,mostrar}
}
