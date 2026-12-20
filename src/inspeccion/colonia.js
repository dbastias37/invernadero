import * as T from 'three'
import {Malla,azar,v} from '../estudio/malla.js'

// Un cuerpo y dos juegos de patas compartidos por toda la colonia.
// Los pies llegan al plano de la lámina, aun al mirar la planta por debajo.
function anatomia(acaro){
 const cuerpo=new Malla(),patas=[new Malla(),new Malla()]
 const color=acaro?0xb32816:0x92ac28,oscuro=acaro?0x681908:0x48551b
 cuerpo.huevo(v(-.21,.65,0),1.02,.71,.79,color,14)
 cuerpo.huevo(v(.68,.53,0),.53,.47,.5,oscuro,11)
 for(const lado of [-1,1]){
  cuerpo.huevo(v(.95,.66,lado*.34),.13,.123,.13,0x26170c,8)
  cuerpo.huevo(v(1.02,.72,lado*.376),.046,.041,.046,0xe0dfb9,6)
  if(!acaro){
   cuerpo.tallo([v(.97,.71,lado*.21),v(1.4,1.06,lado*.57),v(1.85,.94,lado*1.01)],.044,oscuro,.017,5)
   cuerpo.tallo([v(-.71,1,lado*.42),v(-1.21,1.32,lado*.57)],.11,oscuro,.059,6)
  }else cuerpo.huevo(v(-.31,1.22,lado*.29),.37,.086,.19,0x671e16,7)
  for(let j=0;j<(acaro?4:3);j++){
   const x=(j-(acaro?1.5:1))*.63
   const m=patas[(j+(lado===1?1:0))%2]
   m.tallo([v(x*.65,.59,lado*.31),v(x*1.14,.72,lado*.98),v(x*1.51,.04,lado*1.34),v(x*1.66,.024,lado*1.49)],.071,oscuro,.024,5)
  }
 }
 return [cuerpo,...patas]
}

export function colonia(g,estado,superficie){
 const {foco,intensidad,p}=estado
 if(!foco||!superficie)return
 const {centro,normal,x,z,radio}=superficie
 const R=i=>azar(p.semillaVisual,'colonia'+i),acaro=foco==='acaros',hongo=foco==='oidio'
 const s=intensidad/100
 const r=Math.min(acaro?.00072:.00138,radio*(acaro?.097:.153))
 const campo=r*(3.8+s*2.2),n=Math.ceil((acaro?18:10)*s)
 const base=new T.Group()
 base.position.copy(centro)
 base.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,normal,z))
 g.add(base)
 const manchas=new Malla(1)
 const discos=hongo?Math.ceil(62*s):Math.ceil(23*s)
 for(let i=0;i<discos;i++){
  const a=i*2.4,d=campo*Math.sqrt(R(i))*(hongo?.77:1)
  const w=r*(hongo?.44+R(i+500):.1+R(i+44)*.3)
  manchas.huevo(v(Math.cos(a)*d,w*.051,Math.sin(a)*d),w,w*(hongo?.23:.21),w*.86,
   hongo?i%3?0xf2efd7:0xddddd4:acaro?0xeac254:0xf8e4a1,8)
 }
 if(acaro&&s>.35)for(let i=0;i<6;i++){
  const a=i*.82,t=campo*.98
  manchas.tallo([v(t*Math.sin(a),.02*r,t*Math.cos(a)),v(0,r*1.4,r*(i-2)),v(-t*Math.cos(a),0,t*Math.sin(a))],r*.028,0xe7e1cb,r*.011,3)
 }
 const polvo=manchas.montar(base,'Señales de '+foco)
 polvo.userData.zona='foco'
 const sitio={centro:centro.clone().addScaledVector(normal,r*.54),normal,ancho:campo*3.5}
 if(hongo)return {sitio,base}
 const piezas=anatomia(acaro).map(m=>{
  const molde=m.montar(base)
  molde.removeFromParent()
  const o=new T.InstancedMesh(molde.geometry,molde.material,n)
  o.userData.zona='foco';o.frustumCulled=false
  o.instanceMatrix.setUsage(T.DynamicDrawUsage);base.add(o)
  return o
 })
 const recorridos=Array.from({length:n},(_,i)=>{
  const a=i*2.39996,d=Math.sqrt(i/n)*campo*.84
  return {x:Math.cos(a)*d,z:Math.sin(a)*d,fase:R(i+9)*6.28,vel:.4+R(i+10)*.8,tam:r*(.52+R(i+12)*.46)}
 })
 const obj=new T.Object3D()
 function animar(t){
  for(let i=0;i<n;i++){
   const q=recorridos[i],a=t*q.vel+q.fase
   const paso=Math.sin(12*a)
   obj.scale.setScalar(q.tam)
   obj.position.set(q.x+Math.cos(a)*r*.9,0,q.z+Math.sin(a)*r*.9)
   obj.rotation.y=-a-Math.PI*.5
   obj.updateMatrix();piezas[0].setMatrixAt(i,obj.matrix)
   for(let j=1;j<=2;j++){
    obj.rotation.y=-a-Math.PI*.5+(j===1?1:-1)*paso*.145
    obj.updateMatrix();piezas[j].setMatrixAt(i,obj.matrix)
   }
  }
  for(const o of piezas)o.instanceMatrix.needsUpdate=true
 }
 animar(0)
 return {sitio,animar,base}
}
