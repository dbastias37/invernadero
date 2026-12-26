import * as T from 'three'
import {mano20} from '../qx/manos.js'
import {pinza20} from '../qx/poses20.js'
import {evitarRayos} from './equipo.js'
const v=(...x)=>new T.Vector3(...x)
const limite=x=>Math.max(0,Math.min(1,x))

// El hilo se estrecha al acelerarse. La misma malla se reutiliza durante todo el vertido.
export function caida(g){
 const filas=47,lados=11,geo=new T.BufferGeometry(),indices=[]
 const pos=new T.BufferAttribute(new Float32Array(filas*lados*3),3).setUsage(T.DynamicDrawUsage)
 const colores=new T.BufferAttribute(new Float32Array(pos.count*3),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',pos);geo.setAttribute('color',colores)
 for(let i=1;i<filas;i++)for(let j=0;j<lados;j++){
  const a=i*lados+j,b=i*lados+(j+1)%lados
  indices.push(a-lados,b-lados,a,b-lados,b,a)
 }
 geo.setIndex(indices)
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 m.frustumCulled=false;g.add(m)
 const eje=v(),lado=v(),normal=v(),centro=v()
 return (ver,inicio,fin,t)=>{
  m.visible=ver
  if(!ver)return
  eje.subVectors(fin,inicio)
  const curva=Math.max(0,-eje.y)*.84
  lado.set(-eje.z,0,eje.x)
  if(lado.lengthSq()<1e-6)lado.set(1,0,0)
  lado.normalize()
  for(let i=0;i<filas;i++){
   const f=i/(filas-1),onda=f*39-t*93
   centro.lerpVectors(inicio,fin,f);centro.y+=curva*f*(1-f)
   normal.subVectors(fin,inicio);normal.y+=curva*(1-2*f)
   normal.cross(lado).normalize()
   const ancho=(.018-.009*f)*(1+.17*Math.sin(onda)+.11*Math.cos(onda*1.73))
   for(let j=0;j<lados;j++){
    const a=j*2*Math.PI/lados,n=i*lados+j
    const veta=Math.sin(onda*2.4+j*43)*Math.cos(j*9+onda*.71)
    const r=ancho*(1+.34*veta),u=r*Math.cos(a),w=r*Math.sin(a)
    pos.setXYZ(n,centro.x+lado.x*u+normal.x*w,centro.y+normal.y*w,centro.z+lado.z*u+normal.z*w)
    const luz=.86+.48*veta+.26*Math.cos(a)
    colores.setXYZ(n,.153*luz,.066*luz,.03*luz)
   }
  }
  pos.needsUpdate=colores.needsUpdate=true
 }
}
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
 const flujo=caida(g)
 const granos=new T.InstancedMesh(new T.TetrahedronGeometry(1),new T.MeshStandardMaterial({color:0x9c673c}),110)
 granos.frustumCulled=false
 const muestra=new T.Object3D()
 g.add(granos)
 evitarRayos(g)
 let gesto=null,t=0,ultimo=0,inclinacion=0,ultimoGolpe=-1
 const anillo=new T.Mesh(new T.RingGeometry(.87,1,32),new T.MeshBasicMaterial({color:0xffec47,toneMapped:false,side:T.DoubleSide,opacity:.98,transparent:true,depthWrite:false}))
 anillo.rotation.x=-Math.PI/2;anillo.raycast=()=>{};anillo.visible=false
 scene.add(anillo)
 function apuntar(p,radio,alisar=false){
  anillo.visible=!!p&&!gesto?.breve
  if(!anillo.visible)return
  anillo.position.copy(p);anillo.position.y+=alisar?.014+radio*.105:.004
  anillo.scale.setScalar(radio)
 }
 function animar(accion,fin,u,origen,color){
  if(accion==='armar'&&u===1)ultimoGolpe=t
  gesto={accion,fin,u,origen,color}
  ultimo=t
  mostrar()
 }
 // Un toque realiza la operación de inmediato. La mano termina el movimiento
 // sobre el punto tocado sin bloquear la cámara ni encolar otra operación.
 function toque(accion,fin,origen){
  anillo.visible=false
  animar(accion,fin,0,origen)
  gesto.breve=true
 }
 function puntoSalida(){
  const o=ctrl.moving
  if(!o)return camera.localToWorld(v(.15,-.10,-.41))
  const pos={saco:[-.08,.33,0]}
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
   if(palma.root.visible&&origen)mano.position.lerpVectors(origen,fin,u*u*(3-2*u))
   else mano.position.copy(fin)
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
  granos.visible=['verterTierra','plantar','enmendar'].includes(accion)
  if(!granos.visible){flujo(false);return}
  const semilla=accion==='plantar'
  const ini=origen||puntoSalida()
  flujo(accion==='verterTierra',ini,fin,t)
  granos.count=semilla?1:accion==='enmendar'?51:110
  granos.material.color.set(semilla?0xffdb83:gesto.color??0x885636)
  for(let i=0;i<granos.count;i++){
   const x=semilla?limite((u-.12)*1.14):(i*.618+t*(2.24+i%5*.07))%1
   muestra.position.lerpVectors(ini,fin,x)
   muestra.position.y+=x*(1-x)*(semilla?.32:Math.max(0,ini.y-fin.y)*.84)
   const d=semilla?0:.009+Math.sin(x*2.1)*(.002+i%9*.002)
   muestra.position.x+=d*Math.cos(2.4*i)
   muestra.position.z+=d*Math.sin(2.4*i)
   const r=semilla?.007:.0012+.00037*(i%7)
   muestra.scale.set(r,semilla?r:r*1.8,semilla?r:r*.69)
   muestra.rotation.set(semilla?0:i+x*6,semilla?0:i,semilla?0:x*9+i)
   muestra.updateMatrix();granos.setMatrixAt(i,muestra.matrix)
  }
  granos.instanceMatrix.needsUpdate=true
 }
 function paso(dt){
  t+=dt
  const duracion=gesto?.breve ? .24 : .14
  if(gesto?.breve)gesto.u=limite((t-ultimo)/duracion)
  if(t-ultimo>duracion)gesto=null
  const acc=gesto?.accion
  const inclinar=acc==='verterTierra'
  const golpe=acc==='armar'||acc==='extraer'||acc==='trasplantar'
  const rebote=limite(1-(t-ultimoGolpe)/.28)
  const objetivo=inclinar?1:Math.max(rebote,golpe?Math.sin(gesto.u*Math.PI):0)
  inclinacion+=(objetivo-inclinacion)*Math.min(1,dt*14)
  const agarre=ctrl.arms.grip
  if(ctrl.moving&&!ctrl.turning){
   const id=ctrl.moving.id
   agarre.rotation.y=0
   agarre.rotation.x=(id==='saco'?-.78:id==='martillo'?-.62:-.12)*inclinacion
   agarre.rotation.z=(id==='saco'?.64:.35)*inclinacion
  }else agarre.rotation.set(0,0,0)
  if(!gesto)g.visible=false
  else mostrar()
 }
 return {paso,animar,apuntar,toque,parar(){
  gesto=null;inclinacion=0;g.visible=anillo.visible=false
  ctrl.arms.grip.rotation.set(0,0,0)
 }}
}
