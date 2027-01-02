import {MathUtils,MeshDepthMaterial,RGBADepthPacking,Vector3,Vector4} from 'three'
import {azar} from '../estudio/malla.js'
import {articulaciones,cabecera,desplazar,responder,detener} from './ramales.js'
import {envolventes,contactos} from './contacto.js'
import {doors} from '../level.js'

const puerta=doors.find(d=>d.id==='servicio'),centro=(puerta.zInicio+puerta.zFin)/2
const {sin,cos,hypot,abs,min}=Math,{smoothstep}=MathUtils
const calle=doors.find(d=>d.id==='calle'),entrada=(calle.zInicio+calle.zFin)/2
const pos=new Vector3()

// La corriente de la calle sólo llega al invernadero a través del vano de servicio.
export function corriente(x,z,principal,interior){
 if(x<calle.x)return 0
 const d=x-puerta.x
 const exterior=d<0?principal*(1-smoothstep(hypot(x-calle.x,(z-entrada)*1.24),0,11)):0
 const paso=interior*(1-smoothstep(hypot(d,(z-centro)*1.18),0,d<0?3.6:8))
 return min(1.35,exterior+paso*(d<0?.6:1)*(1+.32*principal))
}

// Ritmos en radianes por segundo. La intensidad modifica la amplitud, sin acelerar el reloj.
export const perfiles=[
 {nombre:'Brisa lenta',ritmo:1.05,vaiven:.92,hoja:.82,rebote:.88,paso:.73},
 {nombre:'Ráfagas',ritmo:1.86,vaiven:1.26,hoja:1.12,rebote:.61,paso:.84},
 {nombre:'Puntas libres',ritmo:2.36,vaiven:.68,hoja:1.6,rebote:.52,paso:1.1},
 {nombre:'Peso y soltura',ritmo:1.87,vaiven:1.13,hoja:1.14,rebote:.55,paso:1}
]

// Ajuste elegido en el estudio. La distancia y el paso se miden en la partida.
export const ajusteBrisa=Object.freeze({perfil:2,aumento:3,peso:1.65,libertad:.4})

// El viento actúa después de la interpolación de crecimiento. El desplazamiento
// común mantiene unidos los capítulos florales y las ramas. Medidas en metros.
export function prepararBrisa(raiz,semilla,rigida=false,colgante=false){
 const forma=new Vector4(1,1,colgante?1:0,0),aire=new Vector4(0,0,0,0),fase=azar(semilla,'aire')*6.283
 const mallas=[]
 raiz.traverse(m=>{
  if(m.isMesh&&!m.isInstancedMesh&&m.geometry.userData.bandas&&m.material.isMeshStandardMaterial&&!m.userData.compartido)mallas.push(m)
 })
 const sistema=articulaciones(mallas,semilla)
 const piel=envolventes(mallas)
 function programa(shader){
  shader.uniforms.aireVivero={value:aire}
  shader.uniforms.formaBrisa={value:forma}
  shader.uniforms.pivotesBrisa={value:sistema.pivotes}
  shader.uniforms.girosBrisa={value:sistema.giros}
  shader.uniforms.roces={value:piel.roces}
  // El pase de profundidad no incluye el programa de la cutícula.
  if(!shader.uniforms.vasos)shader.vertexShader='attribute vec3 foliar;\n'+shader.vertexShader
  shader.vertexShader=cabecera+shader.vertexShader.replace('#include <project_vertex>',desplazar)
 }
 for(const m of mallas){
  const anterior=m.material.onBeforeCompile
  m.material.onBeforeCompile=function(shader,renderer){
   anterior.call(this,shader,renderer)
   programa(shader)
  }
  const sombra=new MeshDepthMaterial({depthPacking:RGBADepthPacking})
  sombra.onBeforeCompile=programa
  m.customDepthMaterial=sombra
  m.material.addEventListener('dispose',()=>sombra.dispose())
 }
 return {...sistema,piel,raiz,aire,forma,fase,flex:rigida?.14:1,x:0,z:0,vx:0,vz:0}
}

export function brisaVivero(perfil=perfiles[ajusteBrisa.perfil]){
 const contacto=contactos()
 let tiempo=0,x,z,yaw,dx=0,dz=0,giro=0,dt=0,apertura=0,principal=0,quieto=false,ctrl
 function paso(delta,mando,reducir=false){
  contacto.iniciar()
  ctrl=mando;quieto=reducir;dt=min(.1,delta)
  const p=ctrl.player
  if(!quieto&&dt>0)tiempo+=dt
  if(dt>0||quieto){
   const salto=x==null||quieto||hypot(p.x-x,p.z-z)>.65
   dx=salto?0:(p.x-x)/dt
   dz=salto?0:(p.z-z)/dt
   giro=salto?0:MathUtils.clamp(sin(p.yaw-yaw)/dt,-4,4)
   x=p.x;z=p.z;yaw=p.yaw
  }
  principal=smoothstep(ctrl.actuators.calle.t,0,1)
  apertura=smoothstep(ctrl.actuators.servicio.t,0,1)
 }
 function aplicar(b,o,aumento=ajusteBrisa.aumento,peso=ajusteBrisa.peso,libertad=ajusteBrisa.libertad){
  const {raiz,aire,forma,fase,flex}=b
  contacto.incluir(b,o,ctrl)
  if(b.soloVara&&!b.piezas.length)return
  if(quieto){
   if(aire.w||b.residuo||b.x||b.z)detener(b)
   return
  }
  if(!dt||(!principal&&!apertura&&!dx&&!dz&&!giro&&!ctrl.player.gait&&!b.residuo&&!aire.w&&!b.x&&!b.z))return
  // El objeto puede ser la maceta, el almácigo o un soporte de varias macetas.
  let mano=false
  if(ctrl.inHand)for(let q=o;q;q=q.parent)if(q===ctrl.moving){mano=true;break}
  const p=ctrl.player
  raiz.getWorldPosition(pos)
  // Las manos se dibujan en una escena propia, en coordenadas de cámara.
  const px=mano?p.x:pos.x,pz=mano?p.z:pos.z
  const distancia=hypot(px-p.x,pz-p.z)
  const umbral=px-puerta.x
  const campo=corriente(px,pz,principal,apertura)
  if(!campo&&!mano&&distancia>=1.28&&!b.residuo&&!aire.w&&!b.x&&!b.z)return
  const t=tiempo-.32*umbral-.17*abs(pz-centro)
  const soplo=campo*(perfil===perfiles[0]?.46+.42*sin(t*.88):
   perfil===perfiles[1]?.14+1.18*smoothstep(sin(t*1.51)+.36*sin(t*3.3),-.18,1.23):
   perfil===perfiles[2]?.63+.22*sin(t*1.68+fase):(.51+.31*sin(t*1.18)+.14*sin(.64*t+fase)+.08*sin(2.32*t+.5*fase)))
  let fx=soplo,fz=campo*(.22*sin(.91*t+fase*.24)+.1*sin(1.92*t))
  if(mano){
   const lateral=.58*p.gait*cos(p.phase+fase*.13)-.24*giro
   fx+=perfil.paso*(-.34*dx+lateral*cos(p.yaw))
   fz+=perfil.paso*(-.34*dz-lateral*sin(p.yaw))
  }else if(distancia<1.28&&(px-puerta.x)*(p.x-puerta.x)>=0&&px*p.x>=0){
   const roce=perfil.paso*(1-smoothstep(distancia,.24,1.28))*smoothstep(pos.y+raiz.scale.y*.15,0,.5)
   fx+=dx*.40*roce;fz+=dz*.40*roce
  }
  if(abs(fx)+abs(fz)+abs(b.x)+abs(b.z)+abs(b.vx)+abs(b.vz)<.0001&&b.residuo<.00002){
   detener(b);return
  }
  const fuerza=min(1,1.8/(hypot(fx,fz)||1))*flex
  // Resorte subamortiguado con pasos acotados, también a 10 FPS.
  const n=Math.ceil(dt*120),h=dt/n,k=mano?16:9
  for(let i=0;i<n;i++){
   b.vx+=h*(k*k*(fx*fuerza-b.x)-2*perfil.rebote*k*b.vx)
   b.vz+=h*(k*k*(fz*fuerza-b.z)-2*perfil.rebote*k*b.vz)
   b.x+=h*b.vx;b.z+=h*b.vz
  }
  const m=raiz.matrixWorld.elements
  const angulo=Math.atan2(-m[2],m[0])+(mano?p.yaw:0)
  const c=cos(angulo),s=sin(angulo)
  const ciclo=tiempo*perfil.ritmo+fase
  responder(b,(fx*c-fz*s)*fuerza,(fz*c+fx*s)*fuerza,tiempo,dt,perfil,aumento,peso,libertad)
  // El desplazamiento global alcanzaría incluso los vértices sin bisagra.
  forma.x=b.soloVara?0:perfil.vaiven;forma.y=perfil.hoja;forma.w=1
  aire.set((b.x*c-b.z*s)*aumento,(b.z*c+b.x*s)*aumento,ciclo,hypot(b.x,b.z)*aumento)
 }
 return {paso,aplicar,resolver:cam=>contacto.resolver(cam,dt,ctrl.moving)}
}
