import {ejeTubo} from './cotas-regadera.js'
import {salida,apoyo as fondoPileta} from './pileta.js'
import * as T from 'three'
import {depositos} from '../huerto/medio.js'
import {liquido} from './volumen.js'
import {chorro,salidas,anguloRoseta} from './chorros.js'

const v=(...a)=>new T.Vector3(...a)
const suave=T.MathUtils.smoothstep
// Las manos se renderizan con su propia cámara. Conservar tanto la
// proyección de cada orificio como su distancia al pasar al mundo.
export function alMundo(p,eye,camera){
 const dist=p.distanceTo(eye.position)
 p.project(eye);p.z=.5
 return p.unproject(camera).sub(camera.position).setLength(dist).add(camera.position)
}
export function crearAgua({scene,camera,ctrl,objects}){
 const {eye,spin,grip}=ctrl.arms
 const aguas={}
 for(const id of Object.keys(depositos)){
  const o=objects.get(id)
  aguas[id]=liquido(o.node,id,id==='spray'?1:0)
 }
 const flujo=chorro(scene),apoyo=new T.Group()
 const lavadero=objects.get('agua'),llave=lavadero.llave
 apoyo.name='Apoyo de recarga';scene.add(apoyo)
 let carga=null,animacion=null,inclinacion=0,ultima=null
 const avance=v(),camino=v(),previa=v(),giro=new T.Quaternion(),identidad=new T.Quaternion()
 const inicio=v(),final=v(),destino=v(),eje=v(),ejeZ=v(),direccion=v(),asa=new T.Quaternion()
 function devolver(){
  if(!carga)return
  const o=carga.objeto
  if(o.node.parent===apoyo)spin.add(o.node)
  if(o.cabeza)o.cabeza.visible=o.trigger.visible=true
  ctrl.arms.scene.visible=true
  carga=null
 }
 function acoplar(o,boca,t){
  // En el lavadero se usa el propio modelo. El asa queda al costado
  // del chorro y el cabezal del pulverizador se retira durante la recarga.
  if(!carga){
   eye.updateMatrixWorld()
   const pos=alMundo(spin.getWorldPosition(v()),eye,camera)
   const q=spin.getWorldQuaternion(new T.Quaternion()).premultiply(giro.setFromAxisAngle(v(0,1,0),ctrl.player.yaw))
   carga={objeto:o,pos,q}
   apoyo.add(o.node)
   ctrl.arms.scene.visible=false
  }
  const u=suave(t,0,.19)
  if(llave)llave.rotation.y=Math.min(llave.rotation.y,-.97*suave(t,.085,.20))
  const angulo=lavadero.node.getWorldQuaternion(giro)
  const balde=o.id==='balde'
  // Desplazar el balde perpendicularmente al asa, lejos de la pared de loza.
  const lado=o.id==='spray'?0:balde?-.055:-.048
  const giroAsa=balde?.84:.46
  destino.set(balde?lado*Math.sin(giroAsa):0,fondoPileta+o.h*.5-salida[1],
   balde?lado*Math.cos(giroAsa):lado).applyQuaternion(angulo).add(boca)
  apoyo.position.lerpVectors(carga.pos,destino,u)
  apoyo.position.y+=.068*Math.sin(Math.PI*u)
  if(o.id!=='spray'){
   angulo.multiply(asa.setFromAxisAngle(eje.set(0,1,0),giroAsa))
  }
  apoyo.quaternion.slerpQuaternions(carga.q,angulo,u)
  if(o.cabeza)o.cabeza.visible=o.trigger.visible=u<.54
 }
 function cortar(){
  devolver()
  if(animacion?.tipo==='llave'){flujo.parar();animacion=null}
  else if(animacion)animacion.emision=Math.min(animacion.emision,animacion.t)
 }
 function parar(){
  devolver();flujo.parar();animacion=null;inclinacion=0;ultima=null
  if(llave)llave.rotation.y=0
  grip.quaternion.identity()
 }
 // La capa de las manos se puede recolocar después del gesto. Volver
 // a proyectar la cara del plato al dibujar, incluso con la cámara en pausa.
 const ladoPlato=v(),fondoPlato=v()
 function proyectarRoseta(o){
  eye.updateMatrixWorld()
  inicio.fromArray(salidas.regadera)
  eje.set(.01*Math.cos(anguloRoseta),.01*Math.sin(anguloRoseta),0).add(inicio)
  ejeZ.set(0,0,.01).add(inicio)
  alMundo(o.node.localToWorld(eje),eye,camera)
  alMundo(o.node.localToWorld(ejeZ),eye,camera)
  alMundo(o.node.localToWorld(inicio),eye,camera)
  ladoPlato.subVectors(eje,inicio).multiplyScalar(100)
  fondoPlato.subVectors(ejeZ,inicio).multiplyScalar(100)
 }
 flujo.piezas[0].onBeforeRender=()=>{
  if(animacion?.tipo!=='regadera'||animacion.emision!==Infinity)return
  proyectarRoseta(animacion.objeto)
  const u=flujo.uniforms
  u.inicio.value.copy(inicio)
  u.lado.value.copy(ladoPlato)
  u.fondo.value.copy(fondoPlato)
 }
 function emitir(accion,t,fin,presion,ancho){
  const o=ctrl.moving
  if(!o||!aguas[o.id]||ctrl.turning||!ctrl.inHand)return
  const llena=accion==='llenarAgua'
  if(llena)acoplar(o,fin,t)
  const tiempo=t-(llena?.19:.085)
  if(!animacion||animacion.objeto!==o||animacion.emision!==Infinity||tiempo<animacion.t){
   animacion={objeto:o,tipo:llena?'llave':o.id,emision:Infinity,t:tiempo}
  }
  const a=animacion
  a.t=tiempo
  if(llena){
   inicio.copy(fin)
   final.copy(inicio);final.y=inicio.y-salida[1]+fondoPileta+aguas[o.id].plano.w
   a.config={ancho:o.id==='spray'?.009:.035,radio:o.id==='spray'?.0075:.013}
  }else{
   final.copy(fin)
   if(o.id==='regadera'){
    proyectarRoseta(o)
    a.config={presion,ancho,lado:ladoPlato,fondo:fondoPlato}
   }else{
    eye.updateMatrixWorld()
    alMundo(o.node.localToWorld(inicio.fromArray(salidas[o.id])),eye,camera)
    a.config={presion,ancho}
   }
  }
  flujo.mostrar(a.tipo,inicio,final,tiempo,a.config)
 }
 function paso(m,dt){
  if(!carga&&llave?.rotation.y<0)llave.rotation.y=Math.min(0,llave.rotation.y+dt*7)
  const o=ctrl.moving
  if(animacion&&(o!==animacion.objeto||ctrl.turning||!ctrl.inHand))parar()
  const a=animacion
  const vertiendo=a&&a.tipo!=='llave'&&a.emision===Infinity
  if(a&&a.emision!==Infinity){
   a.t+=dt;a.config.emision=a.emision
   flujo.mostrar(a.tipo,inicio,final,a.t,a.config)
   if(a.t>a.emision+1.5)animacion=null
  }
  if(o!==ultima){inclinacion=0;ultima=o;camino.setScalar(0);previa.copy(camera.position)}
  if(o&&aguas[o.id]&&ctrl.inHand&&!ctrl.turning){
   inclinacion+=((vertiendo?1:0)-inclinacion)*(1-Math.exp(-19*dt))
   if(inclinacion<.001)inclinacion=0
   if(inclinacion){
    const balde=o.id==='balde',spray=o.id==='spray'
    // Orientar boca y muñeca juntas. La roseta baja y el balde vuelca
    // sobre su borde izquierdo. El índice sigue el pistón de la botella.
    grip.position.x+=(balde?.124:spray?.086:.112)*inclinacion
    // Al mirar a lo lejos, elevar el puño para mantener la roseta
    // por encima de la tierra y a la izquierda del antebrazo.
    const altura=.32-.20*suave(-eye.rotation.x,.24,1.03)
    grip.position.y+=(balde?.162:spray?.064:altura)*inclinacion
    grip.rotation.set(-.08*inclinacion,0,(balde?.87:spray?.28:.74)*inclinacion)
    if(a&&!balde&&a.tipo!=='llave'){
     eye.updateMatrixWorld()
     destino.copy(final).project(camera)
     const largo=final.distanceTo(camera.position)
     destino.z=.5
     destino.unproject(eye).sub(eye.position).setLength(largo).add(eye.position)
     for(let i=0;i<2;i++){
      const boca=o.node.localToWorld(avance.set(...salidas[o.id]))
      direccion.subVectors(destino,boca)
      if(!spray)direccion.y+=Math.min(.16,direccion.length()*.18)
      if(spray)eje.set(1,0,0)
      else eje.fromArray(ejeTubo)
      eje.applyQuaternion(spin.quaternion).applyQuaternion(grip.quaternion)
      giro.setFromUnitVectors(eje,direccion.normalize())
      const factor=Math.min(spray?.67:.42,(spray?.46:.235)/Math.max(.001,giro.angleTo(identidad)))
      giro.slerp(identidad,1-factor*inclinacion)
      grip.quaternion.premultiply(giro)
     }
    }
    ctrl.arms.mangas()
   }
  }
  // La capa de brazos viaja con el jugador. Agregar el desplazamiento
  // horizontal en sus ejes para que el agua oscile al caminar y frenar.
  if(o&&aguas[o.id]){
   avance.subVectors(camera.position,previa).applyAxisAngle(eje.set(0,1,0),-ctrl.player.yaw)
   camino.add(avance);previa.copy(camera.position)
  }
  for(const id in aguas){
   const sujeto=o?.id===id&&!carga&&ctrl.inHand
   aguas[id].actualizar(m.agua[id]/depositos[id],dt,sujeto?camino:null)
  }
 }
 return {paso,emitir,cortar,parar,aguas}
}
