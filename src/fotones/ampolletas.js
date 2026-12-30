import {T,pi,v,geom,group,cyl,ring,metal,esmaltado,green,pine} from '../art.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {cristal,resplandor} from './cristal.js'

// El filamento, la rosca y el reflector caben en un solo material. La coordenada
// U da el aporte local de la ampolleta. El sol y las luces de la sala se suman
// normalmente incluso con la fila apagada.
const rampa=new T.DataTexture(new Uint8Array([0,0,0,255,255,255,255,255]),2,1)
rampa.magFilter=rampa.minFilter=T.LinearFilter
rampa.needsUpdate=true
export function circuito(){
 const claridad={value:1},encendido={value:1}
 const difusor=new T.MeshStandardMaterial({name:'Filamento y reflector',vertexColors:true,
  roughness:.38,metalness:.25,emissive:0xffc578,emissiveMap:rampa})
 function regular(dia){
  claridad.value=dia
  encendido.value=this.nivel
  difusor.emissiveIntensity=this.nivel*(2.45-.48*dia)
 }
 return {nivel:1,difusor,regular,claridad,encendido,vidrio:cristal(claridad,encendido),halo:resplandor(claridad,encendido)}
}

const vuelta=(perfil,n)=>new T.LatheGeometry(perfil.map(p=>new T.Vector2(...p)),n)
const pera=[[0,-1.06],[.22,-1.04],[.48,-.96],[.7,-.82],[.86,-.64],[.96,-.42],
 [1,-.17],[.98,.09],[.91,.32],[.77,.57],[.59,.8],[.46,1.04],[.405,1.28],[.405,1.5]]
const quad=new T.PlaneGeometry(2,2)
// La GPU expande el plano al orientar el halo hacia el ojo.
quad.boundingSphere=new T.Sphere(v(),3.9)
const modelos=new Map()

// La unidad del modelo es el radio del bulbo de vidrio.
function modelo(tipo){
 if(modelos.has(tipo))return modelos.get(tipo)
 const mini=tipo==='guirnalda',n=mini?12:20,piezas=[]
 function pieza(geo,tono,aporte){
  const {position,uv}=geo.attributes,color=new T.Color(tono)
  const rgb=new T.BufferAttribute(new Float32Array(position.count*3),3)
  for(let i=0;i<position.count;i++){
   const luz=typeof aporte==='function'?aporte(position.getY(i)):aporte
   uv.setXY(i,.25+.5*luz,.5)
   rgb.setXYZ(i,color.r,color.g,color.b)
  }
  piezas.push(geo.setAttribute('color',rgb))
 }
 const tramo=(a,b,r)=>{
  const eje=b.clone().sub(a)
  const g=new T.CylinderGeometry(r,r,eje.length(),mini?4:6,1,r<.03)
  const q=new T.Quaternion().setFromUnitVectors(v(0,1,0),eje.normalize())
  return g.applyQuaternion(q).translate(...a.clone().lerp(b,.5).toArray())
 }
 // Cuatro tiras de filamento, unidas por los alambres de soporte.
 const contacto=v(0,1.43,0),base=v(0,-.53,0)
 pieza(tramo(contacto,base,.018),0xc6a375,.025)
 for(let i=0;i<4;i++){
  const a=pi*i/2+.39
  const arriba=v(.267*Math.sin(a),.61,.267*Math.cos(a))
  const abajo=v(.448*Math.sin(a+.26),-.43,.448*Math.cos(a+.26))
  pieza(tramo(arriba,abajo,mini?.072:.04),0xbc6e28,1)
  pieza(tramo(contacto,arriba,.014),0x8b5c3f,.088)
  pieza(tramo(abajo,base,.014),0x8b5c3f,.11)
 }
 pieza(vuelta([[0,1.38],[.42,1.38],[.45,1.45],[.45,1.94]],n),0x76432b,.019)
 if(!mini)for(const y of [1.48,1.62,1.76]){
  pieza(vuelta([[.44,y-.05],[.493,y],[.44,y+.05]],n),0xe8a653,.046)
 }
 pieza(vuelta([[.43,1.82],[.58,1.82],[.62,1.88],[.62,2.01],[.54,2.06],[.54,2.48],[0,2.48]],n),0x38453f,.008)
 if(tipo==='campana'){
  // Recorrido de arriba hacia abajo para orientar la cara clara hacia la mesa.
  pieza(vuelta([[.52,2.02],[.75,1.94],[1.04,1.65],[1.32,1.25],[1.77,.9],
   [2.42,.6],[2.72,.47],[2.83,.35],[2.87,.20]],32),0xf2d2a3,y=>.019+.23*(y/2)**1.48)
 }
 const m={interior:mergeGeometries(piezas),bulbo:vuelta(pera,mini?12:28)}
 modelos.set(tipo,m)
 return m
}

// Instanciar tras agrupar el armazón para que el lote estático del edificio
// nunca mezcle la regulación de dos filas ni duplique una malla por bombilla.
export function ampolletas(g,fila,centros,radio,tipo='farol'){
 const {interior,bulbo}=modelo(tipo)
 function lote(nombre,geo,material,orden){
  const m=new T.InstancedMesh(geo,material,centros.length)
  m.name=nombre+' · '+tipo
  const matriz=new T.Matrix4()
  for(const [i,p] of centros.entries())m.setMatrixAt(i,matriz.makeScale(radio,radio,radio).setPosition(...p))
  m.receiveShadow=!material.transparent
  m.renderOrder=orden
  if(material===fila.halo)m.raycast=()=>{}
  g.add(m)
 }
 lote('Filamento',interior,fila.difusor,0)
 lote('Ampolleta',bulbo,fila.vidrio,1)
 lote('Resplandor',quad,fila.halo,3)
}

const esmalte=esmaltado(pine),oscuro=esmaltado(green)
const cobre=metal(0xcd894f),laton=metal(0xe4ad61),hierro=metal(0x383d39)
const perfil=vuelta([[3.15,.11],[3.17,.21],[3.06,.39],[2.83,.55],[2.42,.72],[1.82,1.03],
 [1.47,1.37],[1.13,1.85],[.86,2.05],[.72,2.11],[0,2.11]],32)
const labio=vuelta([[2.83,.25],[2.868,.1],[2.94,.065],[3.14,.071]],32)
export const radioTecho=.078

export function campana(g,x,y,z,radio=radioTecho,colgante=true){
 const cuerpo=group(g,x,y,z)
 cuerpo.scale.setScalar(radio)
 geom(cuerpo,perfil,esmalte)
 ring(cuerpo,cobre,0,.14,0,3.14,.126)
 geom(cuerpo,labio,oscuro)
 ring(cuerpo,laton,0,.11,0,2.866,.037)
 cyl(cuerpo,oscuro,0,2.62,0,.64,1.14,.78)
 ring(cuerpo,cobre,0,2.16,0,.755,.062,24)
 cyl(cuerpo,laton,0,3.18,0,.43,.22,.58)
 if(colgante){
  cyl(cuerpo,hierro,0,5.34,0,.094,4.16,.094,10)
  cyl(cuerpo,oscuro,0,7.33,0,.76,.58,.48)
  cyl(cuerpo,cobre,0,6.98,0,.3,.14)
 }
}
