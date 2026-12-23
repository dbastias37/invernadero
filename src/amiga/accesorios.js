import * as T from 'three'
import {mano20} from '../qx/manos.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// En metros. Cada ración comparte su geometría entre platos y se dibuja en una sola pasada.
const raciones=new Map()
function racion(id){
 const tipo=['atun','pollo','crema'].includes(id)?id:'basica'
 if(raciones.has(tipo))return raciones.get(tipo)
 const piezas=[],atun=tipo==='atun',crema=tipo==='crema',pollo=tipo==='pollo'
 const {sin,cos,sqrt}=Math
 function agregar(g,tinte){
  if(g.index)g=g.toNonIndexed()
  const color=new T.Color(tinte),n=g.attributes.position.count,datos=new Float32Array(n*3)
  for(let i=0;i<n;i++)color.toArray(datos,i*3)
  g.setAttribute('color',new T.BufferAttribute(datos,3));g.deleteAttribute('uv')
  piezas.push(g)
 }
 // Base abombada bajo los trozos para no ver el fondo entre ellos.
 const base=new T.SphereGeometry(.071,32,10).scale(1,crema?.134:.104,1)
 agregar(base.translate(0,-.003,0),crema?0xef9863:atun?0xa94b3e:0x723a22)
 if(crema){
  // Cordón de puré que se estrecha y se levanta al retirar el tubo.
  const curva=new T.CatmullRomCurve3(Array.from({length:65},(_,i)=>{
   const t=i/64,a=17*t,r=.058*(1-t)
   return new T.Vector3(r*cos(a),.001+.013*t+.006*t**12,r*sin(a))
  }))
  const g=new T.TubeGeometry(curva,96,.012,12,false),pos=g.attributes.position
  for(let i=0;i<=96;i++){
   const t=i/96,c=curva.getPointAt(t),radio=(1-t**16)*Math.min(1,t*18)
   for(let j=0;j<=12;j++){
    const k=i*13+j
    pos.setXYZ(k,c.x+radio*(pos.getX(k)-c.x),c.y+.68*radio*(pos.getY(k)-c.y),c.z+radio*(pos.getZ(k)-c.z))
   }
  }
  g.computeVertexNormals();agregar(g,0xffb37c)
 }else{
  const colores=atun?[0xf39e87,0xd87962,0xffb9a0,0xca725e]:pollo?[0xc37d39,0x985228,0xdb9650,0xb25a25]:[0x955331,0x814528,0xaa693a,0x854124]
  const total=atun?49:109
  for(let i=0;i<total;i++){
   const a=i*2.39996,r=(atun?.061:.068)*sqrt(i/total)
   const g=atun?new T.DodecahedronGeometry(.011):new T.IcosahedronGeometry(.0076)
   g.scale(atun?1.44:1,.68+.12*sin(a),atun?.75:pollo?.8:1)
   g.rotateZ(.34*sin(5*a));g.rotateY(2.3*a)
   const y=.001+.007*(1-i/total)+.002*cos(i*7)
   g.translate(r*cos(a),y,r*sin(a))
   agregar(g,colores[i%4])
  }
 }
 const datos={geometry:mergeGeometries(piezas),material:new T.MeshStandardMaterial({
  vertexColors:true,roughness:crema?.32:atun?.48:.94})}
 raciones.set(tipo,datos)
 return datos
}
export function fuente(){
 const grupo=new T.Group()
 const mat=(color,roughness=.84)=>new T.MeshStandardMaterial({color,roughness})
 const menta=mat(0x64cdb8,.38)
 function pieza(g,m,x,y,z){
  const obj=new T.Mesh(g,m);obj.position.set(x,y,z);obj.receiveShadow=true;grupo.add(obj);return obj
 }
 const forma=new T.Shape(),w=.194,d=.103,r=.063
 forma.moveTo(-w+r,-d);forma.lineTo(w-r,-d);forma.quadraticCurveTo(w,-d,w,-d+r);forma.lineTo(w,d-r);forma.quadraticCurveTo(w,d,w-r,d);forma.lineTo(-w+r,d);forma.quadraticCurveTo(-w,d,-w,d-r);forma.lineTo(-w,-d+r);forma.quadraticCurveTo(-w,-d,-w+r,-d)
 pieza(new T.ExtrudeGeometry(forma,{depth:.013,bevelSize:.005,bevelThickness:.004,bevelSegments:2}),menta,0,.005,0).rotation.x=-Math.PI/2
 for(let s of [-1,1]){
  const perfil=[[.072,.016],[.082,.048],[.085,.055],[.091,.055],[.095,.05],[.098,.015]]
  pieza(new T.LatheGeometry(perfil.reverse().map(([x,y])=>new T.Vector2(x,y)),40),menta,s*.095,0,0)
 }
 const agua=pieza(new T.CylinderGeometry(.082,.073,.025,40),mat(0x72b8c6,.19),.095,.032,0)
 const base=racion(),comida=pieza(base.geometry,base.material,-.095,.046,0)
 function servir(id){
  const q=racion(id)
  comida.geometry=q.geometry;comida.material=q.material;comida.userData.tipo=id
 }
 return {grupo,agua,comida,servir}
}
export function caricia(){
 const mano=mano20({detalle:2,largo:.52})
 const dedos=[]
 for(let i=0;i<4;i++){
  const x=(i-1.5)*2.14,k=[.94,1,.93,.77][i]
  dedos.push([[x,1,1],[x*1.13,.33,1-3.69*k],[x*1.09,-.55,1-6.08*k],[x*1.02,-1.66,1-8.02*k]])
 }
 dedos.push([[-3.2,1.35,7],[-5,1.1,4],[-5.7,-.55,1.4],[-5.6,-2.21,-.7]])
 mano.update({wrist:[0,2.65,9.7],arm:[.3,.75,1],digits:dedos})
 return mano.root
}
