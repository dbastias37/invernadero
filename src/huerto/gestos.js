import * as T from 'three'
import {mano20} from '../qx/manos.js'
import {pinza20} from '../qx/poses20.js'
import {evitarRayos} from './equipo.js'
const v=(...x)=>new T.Vector3(...x)
const limite=x=>Math.max(0,Math.min(1,x))

export function crearGestos({scene,camera,ctrl}){
 const g=new T.Group();g.visible=false;scene.add(g)
 const palma=mano20({largo:.325}),pinza=mano20({largo:.31})
 const dedos=Array.from({length:4},(_,i)=>{
  const x=2.27*(i-1.5),f=[.92,1,.95,.76][i]
  return [[x,2.42,3.7],[x,1.89,3.7-f*3.62],[x,1.54,3.7-f*6.25],[x,1.24,3.7-f*8.31]]
 })
 dedos.push([[-3.38,2.4,8.81],[-5.14,1.82,6.9],[-6.41,1.27,4.3],[-7.72,1.32,2.77]])
 const plana={digits:dedos,wrist:[1.24,4.12,10.83],arm:[.36,.25,1]}
 const sujeta=pinza20(0)
 palma.update(plana);pinza.update(sujeta)
 g.add(palma.root,pinza.root)
 const granos=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0x9c673c}),51)
 granos.frustumCulled=false
 const muestra=new T.Object3D()
 g.add(granos)
 evitarRayos(g)
 let gesto=null,t=0,ultimo=0,inclinacion=0,ultimoGolpe=-1
 const anillo=new T.Mesh(new T.RingGeometry(.87,1,32),new T.MeshBasicMaterial({color:0xffdc85,side:T.DoubleSide,opacity:.85,transparent:true,depthWrite:false}))
 anillo.rotation.x=-Math.PI/2;anillo.raycast=()=>{};anillo.visible=false
 scene.add(anillo)
 function apuntar(p,radio){
  anillo.visible=!!p
  if(!p)return
  anillo.position.copy(p);anillo.position.y+=.004
  anillo.scale.setScalar(radio)
 }
 function animar(accion,fin,u,origen){
  if(accion==='armar'&&u===1)ultimoGolpe=t
  gesto={accion,fin,u,origen}
  ultimo=t
  mostrar()
 }
 function puntoSalida(){
  const o=ctrl.moving
  if(!o)return camera.localToWorld(v(.15,-.10,-.41))
  const pos={regadera:[.27,.248,0],saco:[-.08,.33,0],spray:[.089,.237,0],balde:[-.12,.246,0]}
  const p=o.node.localToWorld(v(...(pos[o.id]||[0,0,0])))
  const {eye}=ctrl.arms
  eye.updateMatrixWorld()
  const dist=p.distanceTo(eye.position)
  p.project(eye)
  if(!Number.isFinite(p.x)||Math.abs(p.x)>1.6||Math.abs(p.y)>1.6)return camera.localToWorld(v(.14,-.12,-.48))
  p.z=.5
  return p.unproject(camera).sub(camera.position).setLength(dist).add(camera.position)
 }
 function mostrar(){
  if(!gesto)return
  const {accion,fin,u,origen}=gesto
  g.visible=true
  palma.root.visible=!ctrl.moving&&accion==='alisar'
  pinza.root.visible=!ctrl.moving&&(accion==='cosechar'||accion==='ponerDisco'||accion==='abrirSaco'||accion==='revisar')
  if(palma.root.visible||pinza.root.visible){
   const mano=palma.root.visible?palma.root:pinza.root
   const angulo=ctrl.player.yaw
   mano.rotation.y=angulo
   mano.position.copy(fin)
   const dx=Math.sin(7*u)*.045
   mano.position.x+=Math.cos(angulo)*dx
   mano.position.z-=Math.sin(angulo)*dx
   if(pinza.root.visible)mano.position.y+=Math.sin(3.14*u)*.068
   // La proyección del contacto se mantiene y el codo sale del encuadre
   // por debajo del hombro, también si se apunta a un cajón en el suelo.
   const alcance=mano.position.distanceTo(camera.position)
   if(alcance>.69)mano.position.lerp(camera.position,1-.69/alcance)
   const h=palma.root.visible?palma:pinza
   const pose=palma.root.visible?plana:sujeta
   const codo=camera.localToWorld(v(.365,-.33,-.082))
   const brazo=mano.worldToLocal(codo).sub(v(...pose.wrist).multiplyScalar(.01))
   pose.arm=brazo.toArray();h.update(pose)
   h.cuff.scale.y=brazo.length()/(h===palma?.325:.31)

  }
  granos.visible=['verterTierra','verterAgua','llenarAgua','plantar'].includes(accion)
  if(!granos.visible)return
  const agua=accion==='verterAgua'||accion==='llenarAgua',semilla=accion==='plantar'
  const ini=origen||puntoSalida()
  granos.count=semilla?1:51
  granos.material.color.set(agua?0x77d8ec:semilla?0xffdb83:0x9c6843)
  for(let i=0;i<granos.count;i++){
   const x=semilla?limite((u-.12)*1.14):(i*.618+t*2.5)%1
   muestra.position.lerpVectors(ini,fin,x)
   muestra.position.y+=x*(1-x)*.32
   const d=semilla?0:Math.sin(x*2.9)*(.006+i%7*.0022)
   muestra.position.x+=d*Math.cos(2.4*i)
   muestra.position.z+=d*Math.sin(2.4*i)
   const r=semilla?.007:agua?.0035:.0047
   muestra.scale.set(r,agua?r*2.2:r,r)
   muestra.updateMatrix();granos.setMatrixAt(i,muestra.matrix)
  }
  granos.instanceMatrix.needsUpdate=true
 }
 function paso(dt){
  t+=dt
  if(t-ultimo>.14)gesto=null
  const acc=gesto?.accion
  const inclinar=acc==='verterTierra'||acc==='verterAgua'
  const golpe=acc==='armar'||acc==='extraer'||acc==='trasplantar'
  const rebote=limite(1-(t-ultimoGolpe)/.28)
  const objetivo=inclinar?1:Math.max(rebote,golpe?Math.sin(gesto.u*Math.PI):0)
  inclinacion+=(objetivo-inclinacion)*Math.min(1,dt*14)
  const agarre=ctrl.arms.grip
  if(ctrl.moving&&!ctrl.turning){
   const id=ctrl.moving.id
   agarre.rotation.x=(id==='saco'?-.78:id==='martillo'?-.62:-.12)*inclinacion
   agarre.rotation.z=(id==='saco'?.64:id==='regadera'||id==='balde'?.59:.35)*inclinacion
  }else agarre.rotation.set(0,0,0)
  if(!gesto)g.visible=false
  else mostrar()
 }
 return {paso,animar,apuntar,parar(){
  gesto=null;inclinacion=0;g.visible=anillo.visible=false
  ctrl.arms.grip.rotation.set(0,0,0)
 }}
}
