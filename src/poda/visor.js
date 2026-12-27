import * as T from 'three'
import {v,limpiar} from '../estudio/malla.js'
import {sustrato} from '../inspeccion/sustrato.js'
import {torno,aro} from '../estudio/taller.js'
import {copa} from './motor.js'
import {porClave} from '../vivero/catalogo.js'

// Usar la misma escala antes y después de la poda. El recipiente de trabajo
// se dimensiona con la planta completa y no cambia el recipiente guardado.
export function prepararMesa(grupo,p,sesion={}){
 const g=copa(p,true)
 if(p.clave==='O101')g.rotation.y=-Math.PI/2
 const caja=new T.Box3().setFromObject(g,true),tam=caja.getSize(v())
 const escala=sesion.escala??=.46/Math.max(tam.x,tam.z,caja.max.y,.001)
 g.scale.setScalar(escala)
 grupo.add(g)
 const r=sesion.radio??=Math.max(.058,Math.min(.117,Math.max(tam.x,tam.z)*escala*.32)),h=1.1*r
 const mac=new T.Group()
 grupo.add(mac)
 if(porClave.get(p.clave).aerea){
  const corcho=new T.Mesh(new T.DodecahedronGeometry(r*.79,1),new T.MeshStandardMaterial({color:0x907354}))
  corcho.scale.y=.49;corcho.position.y=-r*.32
  mac.add(corcho)
 }else{
  mac.position.y=-h
  torno(mac,new T.MeshStandardMaterial({color:0xbd6041,roughness:.79}),
   [[0,0],[r*.71,0],[r*.74,h*.035],[r*.97,h*.9],[r,h],[r*.93,h],[r*.92,h*.89],[0,h*.89]])
  torno(mac,0xb1593a,[[r*.97,h*.875],[r*1.017,h*.875],[r*1.034,h*1.045],
   [r*.937,h*1.045],[r*.924,h*.88]],56)
  aro(mac,0xe29c70,0,h*1.036,0,r*1.008,.028*r)
  aro(mac,0xe9c497,0,h*.828,0,r*.957,.013*r)
  tierraDePoda(grupo,p,r*.956)
  mac.position.y-=h*.052
 }
 return g
}

export function tierraDePoda(grupo,p,r,altura=0){
 const base=new T.Group()
 base.position.y=altura;grupo.add(base)
 return sustrato(base,{p,e:porClave.get(p.clave),c:p.cuidados||{},agua:p.agua,faltas:[],estres:0},r,false)
}

export function anclaje(z){
 const {obj,ini}=z.partes[0]
 return obj.localToWorld(v().fromBufferAttribute(obj.geometry.attributes.position,ini))
}

export function centroHoja(z){
 const {obj,ini,fin}=z.partes[0],attr=obj.geometry.attributes.position
 const caja=new T.Box3(),p=v()
 for(let i=ini;i<fin;i++)caja.expandByPoint(p.fromBufferAttribute(attr,i))
 return obj.localToWorld(caja.getCenter(p))
}

// Sólo subir los intervalos que entran o salen de la selección, sin
// reconstruir la planta ni añadir una llamada de dibujo por hoja.
export function resaltar(partes,mezcla){
 const color=new T.Color(),salmon=new T.Color(0xffa77a)
 const cambios=partes.map(({obj,ini,fin})=>{
  const a=obj.geometry.attributes.color
  const base=a.array.slice(ini*3,fin*3)
  for(let i=ini;i<fin;i++){
   color.fromBufferAttribute(a,i).lerp(salmon,mezcla)
   a.setXYZ(i,color.r,color.g,color.b)
  }
  a.addUpdateRange(ini*3,base.length);a.needsUpdate=true
  return ()=>{
   a.array.set(base,ini*3)
   a.addUpdateRange(ini*3,base.length);a.needsUpdate=true
  }
 })
 return ()=>{for(const f of cambios)f()}
}

// La pieza se desprende con su propia forma y color, en coordenadas del
// visor. Se libera en cuanto termina de caer, incluso al cerrar antes.
export function desprender(scene,z,origen){
 const trozo=new T.Group(),pt=v()
 for(const {obj,ini,fin} of z.partes){
  const geo=obj.geometry,ix=geo.index.array,indices=[]
  for(let i=0;i<ix.length;i+=3)if(ix[i]>=ini&&ix[i]<fin)indices.push(ix[i]-ini,ix[i+1]-ini,ix[i+2]-ini)
  const pieza=new T.BufferGeometry(),a=geo.attributes
  const pos=a.position.array.slice(ini*3,fin*3)
  for(let i=0;i<pos.length;i+=3)pt.fromArray(pos,i).applyMatrix4(obj.matrixWorld).sub(origen).toArray(pos,i)
  pieza.setAttribute('position',new T.BufferAttribute(pos,3))
  pieza.setAttribute('color',new T.BufferAttribute(a.color.array.slice(ini*3,fin*3),3))
  pieza.setIndex(indices);pieza.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.81,transparent:true})
  trozo.add(new T.Mesh(pieza,mat))
 }
 scene.add(trozo)
 return t=>{
  if(t>=1){trozo.removeFromParent();limpiar(trozo);return}
  const seg=Math.max(0,t-.19)*.54
  trozo.position.copy(origen)
  trozo.position.y-=2.96*seg*seg
  trozo.position.x+=seg*.13;trozo.position.z+=seg*.086
  trozo.rotation.set(seg*3.9,seg*1.4,seg*2.2)
  for(const m of trozo.children)m.material.opacity=Math.min(1,(1-t)*3)
 }
}

export function gesto(tijera,renderer){
 const escena=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.005,4)
 const sol=new T.DirectionalLight(0xffeed3,2.18)
 sol.position.set(-1,3,2);escena.add(sol,new T.HemisphereLight(0xffffeb,0x96765d,1.93))
 const lugar=tijera.position.clone(),giro=tijera.quaternion.clone(),escala=tijera.scale.clone()
 let mano
 return {
  tomar(){mano=tijera.parent;escena.add(tijera)},
  devolver(){
   tijera.removeFromParent();mano?.add(tijera)
   tijera.position.copy(lugar);tijera.quaternion.copy(giro);tijera.scale.copy(escala);tijera.apretar()
  },
  dibujar(p,t){
   cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
   const u=t==null?0:Math.sin(Math.min(1,t*2.4)*Math.PI)**2
   const alto=Math.tan(cam.fov*Math.PI/360)*.62
   const tam=Math.min(1,cam.aspect*1.15)
   tijera.scale.setScalar(tam)
   tijera.rotation.set(-.16,-.32,-.5+u*.09)
   tijera.apretar(u)
   const punta=v(-.049,-.002,0).applyQuaternion(tijera.quaternion).multiplyScalar(tam)
   tijera.position.set((p?.x??.48)*alto*cam.aspect,(p?.y??-.52)*alto,-.62).sub(punta)
   tijera.position.x+=.008*(1-u)*tam
   tijera.position.y-=.009*(1-u)*tam
   const auto=renderer.autoClear
   renderer.autoClear=false
   renderer.clearDepth();renderer.render(escena,cam)
   renderer.autoClear=auto
  }
 }
}
