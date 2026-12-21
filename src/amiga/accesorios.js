import * as T from 'three'
import {mano20} from '../qx/manos.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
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
 const trozos=[]
 for(let i=0;i<97;i++){
  const g=new T.IcosahedronGeometry(.009,0),a=i*2.4,b=.073*Math.sqrt(i/97)
  g.rotateY(a);g.scale(1,.72,1);g.translate(b*Math.cos(a),.006*Math.cos(a*3),b*Math.sin(a));trozos.push(g)
 }
 const comida=pieza(mergeGeometries(trozos),mat(0x955331),-.095,.046,0)
 return {grupo,agua,comida}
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
