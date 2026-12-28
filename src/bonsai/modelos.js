import * as T from 'three'
import {makePot,pots} from './pots.js'
import {specimen} from './model.js'
import {makeTree} from './tree.js'

export function arbol(S,compact=true){
 const g=makePot(S.pot,{compact,stone:S.stone,stoneX:S.x,stoneZ:S.z,wet:S.water/100,moss:S.moss,mix:S.mix})
 const t=makeTree(S,false,-1,-1,compact).root
 t.position.y=pots[S.pot].h;g.add(t);g.scale.setScalar(.1)
 return g
}

export function muestraBonsai(q){
 if(q.joven!==undefined)return arbol(specimen(q.i,q.joven))
 if(q.clase==='maceta'){
  const mac=makePot(q.i,{compact:true})
  mac.scale.setScalar(.1)
  return mac
 }
 const g=new T.Group()
 function objeto(geo,color,x,y,z,metalness=0){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,metalness,roughness:metalness?.32:.78}))
  g.add(m);m.position.set(x,y,z);m.castShadow=true
  return m
 }
 const bloque=(x,y,z,w,h,d,color)=>objeto(new T.BoxGeometry(w,h,d),color,x,y,z)
 const aro=(x,y,z,r,h,c)=>objeto(new T.TorusGeometry(r,h,8,48),c,x,y,z,.46)
 const linea=(a,b,c,d,r,color)=>{
  const v=new T.Vector3(c-a,d-b,0)
  const m=objeto(new T.CylinderGeometry(r,r,v.length(),9),color,(a+c)/2,(b+d)/2,.04,.3)
  m.rotation.z=-Math.atan2(v.x,v.y)
 }
 if(q.clase==='alambre'){
  for(let n=0;n<3;n++){
   const x=(n-1)*.73,r=.57-n*.057,y=r+.03,z=.28*n
   for(let j=0;j<13;j++){
    const rollo=aro(x,y,z+j*.027,r+.036*Math.sin(2.45*j),.021+n*.004,q.color)
    rollo.rotation.set(-.036,.51,.1)
   }
   for(const d of [-1,1]){
    const f=bloque(x+d*r*.87,y,z+.16-d*r*.49,.16,.116,.44,0xb9a674);f.rotation.y=.51
   }
  }
 }else if(q.clase==='kit'){
  bloque(0,.76,-.13,2,1.51,.17,0x394d44)
  for(let i=0;i<=12;i++)bloque(-.91+i*.049,.34,0,.009,.46,.022,0x1c2826)
  for(let i=0;i<=9;i++)bloque(-.61,.12+i*.05,0,.61,.009,.022,0x1c2826)
  for(const d of [-1,1]){
   aro(.04+.157*d,.36,.04,.13,.031,0x232424).scale.y=1.55
   linea(.04+.157*d,.53,.04-.07*d,1.32,.028,0x99938a)
  }
  linea(.75,.15,.72,1.34,.041,0xe1ba74)
  linea(-.58,.71,-.58,1.29,.061,0x995538)
  linea(-.77,1.29,-.39,1.29,.03,0xbcb5a8)
  for(let i=0;i<4;i++)linea(-.76+.12*i,1.27,-.76+.12*i,1.42,.021,0xc0b6af)
  aro(.46,.59,.05,.28,.025,0xb77540).scale.x=.5
 }else if(q.clase==='piedra'||q.clase==='musgo'){
  const verde=q.clase==='musgo'
  for(let i=0;i<(verde?44:q.i===3?9:3);i++){
   const a=i*2.4,r=.145*Math.sqrt(i),h=verde?.13:(q.i===3?.15:.48)/(i*.52+1)
   const m=objeto(new T.DodecahedronGeometry(1,q.i===3?1:0),verde?[0x5a7a35,0x87993f,0x4e6c2c][i%3]:[0,0x69645f,0x975039,0xafa496][q.i],
    r*Math.sin(a),h*.74,r*Math.cos(a))
   m.scale.set(h*1.54,h,h*1.15);m.rotation.y=a
  }
 }else{
  const c=q.clase==='abono'?0x405f4b:[0xad7042,0x3b636b,0x985048][q.i]
  const m=objeto(new T.CylinderGeometry(.7,.57,1.65,32),0xcbb58b,0,.84,0)
  m.scale.z=.6
  bloque(0,1.66,0,1.44,.091,.22,c)
  bloque(0,.92,.39,1.07,.72,.072,0xede3c2)
  bloque(0,.64,.44,1.05,.132,.012,c)
  for(let i=0;i<2;i++){
   const hoja=objeto(new T.SphereGeometry(.15,16,10),c,i?.13:-.13,i?1.05:.94,.437)
   hoja.scale.set(.7,1.32,.19);hoja.rotation.z=i?-.77:.77
  }
 }
 g.scale.setScalar(.108)
 return g
}
