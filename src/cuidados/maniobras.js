import {mano20} from '../qx/manos.js'
import {power} from '../grip.js'
import {T,group,ball,ring,standard} from '../art.js'
import {alMundo} from '../agua/riego.js'
import {chorro} from '../agua/chorros.js'

// El gesto elige cuánto avanzar. El reloj limita la velocidad incluso si
// un solo evento del mouse completa el recorrido. El modelo que sale de
// la mano pasa a la escena 3D (con profundidad y oclusión reales).
const suave=T.MathUtils.smoothstep
const tiempos={nutrir:2.15,horquilla:1.84,sonda:1.44,lavar:2.05,tratar:1.42,aro:1.06}
const nombres={nutrir:'Dosificando',horquilla:'Aireando la tierra',sonda:'Midiendo',lavar:'Enjuagando la boquilla',tratar:'Rociando las hojas',aro:'Colocando el anillo'}
const Y=new T.Vector3(0,1,0)
export function maniobras(ctx,puesto){
 const accion=group(ctx.scene),suelo=group(ctx.scene)
 accion.name='Cuidados · Herramienta en uso'
 suelo.name='Cuidados · Tierra removida'
 suelo.visible=false
 const agua=chorro(ctx.scene),boca=new T.Vector3(),meta=new T.Vector3()
 const v=new T.Vector3(),q=new T.Quaternion(),rot=new T.Quaternion(),ang=new T.Euler()
 const inicio=new T.Vector3(),giro=new T.Quaternion()
 const codo=new T.Vector3(),direccion=new T.Vector3(),abajo=new T.Vector3(0,-1,0)
 const reposo=new T.Quaternion()
 const terrones=Array.from({length:15},(_,i)=>ball(suelo,[0x603d23,0x98633c,0x734627][i%3],0,0,0,.006+i%3*.001,.004,.006,6))
 const marcas=[-1,0,1].map(()=>ball(suelo,0x38251c,0,0,0,.004,.001,.03,8))
 const humedad=ring(suelo,standard(0x2e201e,{roughness:.4}),0,.001,0,.013,.009)
 let activa,libre
 function cerrar(){
  if(!activa)return
  const {mano,anillo,y}=activa
  if(anillo){anillo.position.y=y;anillo.rotation.z=0;libre.root.removeFromParent()}
  if(mano){
   mano.add(mano.objeto,mano.guante.root)
   mano.guante.root.rotation.y=0
   mano.guante.cuff.quaternion.copy(reposo)
   mano.guante.cuff.scale.y=1
   mano.aplicar?.(0,0)
   mano.objeto.scale.setScalar(1)
   mano.objeto.position.z=activa.z
  }
  agua.parar();puesto.lavar(false,0)
  suelo.visible=false
  activa=null
 }
 function empezar(orden,mano,base,yaw,radio,anillo,fin){
  const tipo=orden.accion
  activa={tipo,mano,base,yaw,radio,anillo,y:anillo?.position.y,fin,util:ctx.util,
   z:mano?.objeto.position.z,u:0,hasta:0,duracion:tiempos[tipo],nombre:anillo?'Retirando el anillo':nombres[tipo]}
  if(anillo){
   libre??=mano20({largo:.335})
   libre.update(power(1))
   reposo.copy(libre.cuff.quaternion)
   ctx.scene.add(libre.root)
   libre.root.visible=false
   return
  }
  inicio.copy(mano.position)
  giro.copy(mano.quaternion)
  if(ctx.ojo&&ctx.camera){
   ctx.ojo.aspect=ctx.camera.aspect;ctx.ojo.updateProjectionMatrix();ctx.ojo.updateMatrixWorld()
   alMundo(inicio,ctx.ojo,ctx.camera)
   giro.premultiply(ctx.camera.quaternion)
  }
  accion.add(mano.objeto,mano.guante.root)
  reposo.copy(mano.guante.cuff.quaternion)
  accion.position.copy(inicio);accion.quaternion.copy(giro)
  suelo.position.copy(base)
  suelo.rotation.y=yaw
  suelo.scale.setScalar(Math.min(1,radio/.09))
 }
 function tierra(u,dosis){
  suelo.visible=u>.23&&u<.94
  if(!suelo.visible)return
  const t=suave(u,.23,.82),fin=1-suave(u,.81,.94)
  humedad.visible=dosis
  if(dosis){
   humedad.position.set(.033,.002,.041)
   humedad.scale.setScalar(suave(u,.38,.72)*fin*1.35)
  }
  marcas.forEach((m,i)=>{
   m.visible=!dosis
   m.position.set((i-1)*.034,.001,.043)
   m.scale.z=.035*t*fin
  })
  terrones.forEach((o,i)=>{
   o.visible=!dosis
   if(dosis)return
   const f=suave(t,(i%5)*.1,.56+(i%5)*.1),salto=Math.sin(Math.PI*f)
   o.position.set((i%3-1)*.033+Math.sin(i*87)*.014*f,
    (-.009+.012*f+.024*salto)*fin-.01*(1-fin),.018+(i%5)*.008+.028*f)
   o.rotation.x=3*f
  })
 }
 function paso(dt){
  if(!activa)return
  if(ctx.util!==activa.util||ctx.enModal){cerrar();return}
  const a=activa,{tipo,mano,base,yaw,radio,anillo,duracion}=a
  const u=a.u=Math.min(a.hasta,a.u+dt/duracion)
  if(u>=1){
   cerrar()
   a.fin()
   return
  }
  if(anillo){
   const alcanzar=suave(u,0,.24),subir=suave(u,.24,1)
   anillo.position.y=a.y+.32*subir
   anillo.rotation.z=.12*Math.sin(subir*Math.PI)
   libre.root.visible=true
   anillo.localToWorld(v.set(.108,0,0))
   anillo.getWorldQuaternion(libre.root.quaternion)
   libre.root.position.copy(v).addScaledVector(direccion.set(.14,.14,.4).applyAxisAngle(Y,yaw),1-alcanzar)
   manga(libre,1)
   return
  }
  const ir=suave(u,0,.28),volver=tipo==='aro'?0:suave(u,.78,1)
  const mezcla=ir*(1-volver),tramo=suave(u,.25,.8)
  const onda=Math.sin(tramo*4*Math.PI)
  const esc=Math.min(1,radio/.09)
  const pose=(x,y,z,rx=0,ry=0,rz=0)=>{
   q.setFromAxisAngle(Y,yaw)
   v.set(x,y,z).applyQuaternion(q).add(base)
   accion.position.lerpVectors(inicio,v,mezcla)
   accion.position.y+=.048*Math.sin(mezcla*Math.PI)
   rot.setFromEuler(ang.set(rx,ry,rz,'YXZ'))
   accion.quaternion.slerpQuaternions(giro,q.multiply(rot),mezcla)
  }
  const verter=(spray,x,y,z)=>{
   const t=(u-(spray?.25:.37))*duracion
   if(t<=0||u>.77){agua.parar();return}
   mano.objeto.localToWorld(boca.copy(mano.salida))
   meta.set(x,y,z).applyAxisAngle(Y,yaw).add(base)
   agua.mostrar(spray?'spray':'dosis',boca,meta,t,{emision:(spray?.46:.34)*duracion,
    ancho:spray?.087:.024,radio:.004,color:mano.colorProducto})
  }
  if(tipo==='lavar'){
   // La boquilla (no el depósito) se sumerge y pasa dos veces bajo el grifo.
   const bajar=suave(u,.2,.36)*(1-suave(u,.68,.82))
   pose(.064+.033*onda,.157-.088*bajar+.009*Math.sin(tramo*8*Math.PI),.044,-1.19+.1*onda,1.02,.08*onda)
   mano.aplicar(.55+.42*onda)
   puesto.lavar(u>.16&&u<.84,dt)
  }else if(tipo==='sonda'){
   const bajar=suave(u,.23,.5)*(1-suave(u,.72,.87))
   pose(.024*esc,.178-.093*bajar,.035*esc,-.19,.15,-.08)
   mano.objeto.leer(0,null,suave(u,0,.86))
  }else if(tipo==='horquilla'){
   const picar=Math.sin(tramo*2*Math.PI)**2
   // Dientes abajo, dos entradas oblicuas y salida levantando los terrones.
   pose(.014*onda*esc,.215-.062*picar,(.038-.026*tramo)*esc,-.19,.04,.07*onda+Math.PI)
   mano.guante.root.rotation.y=-1.37*mezcla
   tierra(u,false)
  }else if(tipo==='nutrir'){
   const verterAhora=suave(u,.14,.4)*(1-suave(u,.71,.89))
   pose(.16*esc+.032,.244+.008*onda,.055*esc,-.07,.04,2.04*verterAhora)
   mano.guante.root.rotation.y=-.94*mezcla
   mano.aplicar(suave(u,.05,.18)*(1-suave(u,.83,.98)))
   verter(false,.033*esc,.003,.041*esc)
   tierra(u,true)
  }else if(tipo==='tratar'){
   pose(.087+.091*Math.cos(tramo*Math.PI),.205,.292,-.38,.27,0)
   mano.aplicar(.55+.42*onda)
   verter(true,.069*Math.cos(tramo*Math.PI),.128,0)
  }else if(tipo==='aro'){
   const tam=Math.min(1.65,radio*10)
   mano.objeto.scale.setScalar(1+(tam-1)*mezcla)
   mano.objeto.position.z=-.105*mano.objeto.scale.x
   pose(0,.078*tam+.31*(1-suave(u,.22,1)),.105*tam)
  }
  manga(mano.guante,mezcla)
 }
 function manga({root,cuff},mezcla){
  // La manga arranca en la muñeca y apunta al codo, bajo el encuadre.
  // El giro del frasco no arrastra el antebrazo a través del macetero.
  if(ctx.camera){
   codo.set(.36,-.36,-.19).applyQuaternion(ctx.camera.quaternion).add(ctx.camera.position)
   root.worldToLocal(codo)
   direccion.subVectors(codo,cuff.position)
   cuff.scale.y=1+mezcla*(Math.max(1,direccion.length()/.335)-1)
   cuff.quaternion.slerpQuaternions(reposo,q.setFromUnitVectors(abajo,direccion.normalize()),mezcla)
  }
 }
 return {
  empezar,cerrar,paso,
  mover(t){if(activa)activa.hasta=t},
  get actual(){return activa},
  soltar(){if(activa?.hasta<1)cerrar()}
 }
}
