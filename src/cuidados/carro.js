import {rect,slide,sweep,overlap,touches,walls,huellaMueble,testero} from '../physics.js'

// La misma huella sigue en walls para la marcha, el plano y los demás muebles.
export function rodar(ctx,puesto,b,clave='carro'){
 const {raiz,ruedas}=puesto,util='cuidados-'+clave
 const jugador=()=>ctx.ctrl.player
 let agarre,giro=0
 const muebles=()=>[...(ctx.objects?.values()||[])].filter(o=>o.kind==='large'&&!o.parent&&o.node.visible).map(huellaMueble)
 function libre(obstaculos){
  const p=jugador()
  return q=>{
   const w=(Math.abs(q.cos)*q.w+Math.abs(q.sin)*q.d)/2
   const d=(Math.abs(q.sin)*q.w+Math.abs(q.cos)*q.d)/2
   return q.x-w>=8.56&&q.x+w<=testero-.1&&q.z-d>.1&&q.z+d<=8.001&&
    !(p&&touches(q,p.x,p.z))&&!obstaculos.some(o=>o!==b&&overlap(q,o,.006))
  }
 }
 function colocar(q){
  const dx=q.x-b.x,dz=q.z-b.z,da=q.a-b.a
  for(const {pivote,llanta} of ruedas){
   const {x,z}=pivote.position
   const u=dx*b.cos-dz*b.sin+da*z,v=dx*b.sin+dz*b.cos-da*x
   const avance=Math.hypot(u,v)
   if(avance<1e-6)continue
   if(llanta.userData.fija){llanta.rotation.z-=u/llanta.userData.radio;continue}
   const signo=u*Math.sin(pivote.rotation.y)+v*Math.cos(pivote.rotation.y)<0?-1:1
   pivote.rotation.y=Math.atan2(signo*u,signo*v)
   llanta.rotation.x+=signo*avance/(llanta.userData.radio||.065)
  }
  Object.assign(b,q)
  raiz.position.set(q.x,0,q.z);raiz.rotation.y=q.a
  ctx.datos.cuidados[clave]={x:q.x,z:q.z,a:q.a}
 }
 function restaurar(){
  const r=ctx.datos.cuidados[clave]
  if(!r||![r.x,r.z,r.a].every(Number.isFinite))return
  const q=rect(r.x,r.z,b.w,b.d,r.a)
  if(libre([...walls,...muebles()])(q))colocar(q)
 }
 function tomar(){
  const p=jugador()
  if(!p||!ctx.equipar(util))return
  agarre={angulo:Math.atan2(p.x-b.x,p.z-b.z)-p.yaw,radio:Math.min(1.45,Math.hypot(p.x-b.x,p.z-b.z))}
  giro=0
  ctx.sonido('elegir')
 }
 function soltar(){
  agarre=null;giro=0
  if(ctx.util===util)ctx.equipar(null)
  ctx.guardar()
 }
 function paso(dt){
  if(!agarre)return
  const p=jugador()
  if(ctx.util!==util||Math.hypot(b.x-p.x,b.z-p.z)>2.2)return soltar()
  const a=p.yaw+agarre.angulo
  const dx=p.x-agarre.radio*Math.sin(a)-b.x,dz=p.z-agarre.radio*Math.cos(a)-b.z
  const dist=Math.hypot(dx,dz)
  if(!dt||dist<.0001&&!giro)return
  const acepta=libre([...walls,...muebles()])
  const f=Math.min(1,3.3*dt/Math.max(.0001,dist))
  const q=slide(b,b.x+dx*f,b.z+dz*f,acepta)
  if(giro){
   const d=Math.sign(giro)*Math.min(Math.abs(giro),dt*2.7)
   const ang=sweep(q.a,d,.75,t=>acepta(rect(q.x,q.z,q.w,q.d,t)))
   giro=Math.abs(ang-q.a-d)>.00001?0:giro-d
   Object.assign(q,rect(q.x,q.z,q.w,q.d,ang))
  }
  colocar(q)
 }
 return {tomar,soltar,paso,restaurar,cancelar(){agarre=null;giro=0},girar(d){giro=Math.max(-Math.PI,Math.min(Math.PI,giro-Math.sign(d)*Math.PI/12))}}
}
