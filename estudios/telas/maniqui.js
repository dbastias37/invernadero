// build.js antepone a este módulo las funciones geométricas de Maniqui.html.
import * as T from 'three'
function upload(){} // Las matrices tipadas las comparte BufferGeometry.

function validar(datos){
 if(datos.format!==formato||!datos.pose||!datos.shape||
    !Number.isInteger(datos.tone)||!tones[datos.tone])throw Error('Formato incorrecto')
 const sh=defaults(),p={}
 for(const {k,lo,hi} of defs){
  const v=datos.shape[k]
  if(!Number.isFinite(v)||v<lo||v>hi)throw Error(k)
  sh[k]=v
 }
 for(const [id,arr] of Object.entries(datos.pose)){
  const j=id.replace(/[LR]$/,'')
  if(!Object.hasOwn(joints,j)||id!==key(j,id.slice(-1))||!Array.isArray(arr)||arr.length>=joints[j].length)throw Error(id)
  p[id]=arr.map((v,i)=>{
   if(!Number.isFinite(v))throw Error(id)
   return clamp(v,...joints[j][i+1].slice(1))
  })
 }
 return {sh,p}
}

export function maniqui(datos){
 const ficha=datos?validar(datos):{sh:defaults(),p:{}}
 shape=ficha.sh
 m=measure()
 tone=datos?.tone??1
 if(esJardinera)look=1
 geo=esJardinera?finish(sculpt(m,true),m):sculpt(m,true)
 bind()
 const root=new T.Group(),g=new T.BufferGeometry()
 // La copia de prueba conserva cuello, pecho, manos y pies. Omitir en el
 // índice de dibujo la piel que queda dentro de los moldes al doblar el cuerpo.
 // Se conservan todos los puntos de la anatomía, enlaces y normales del editor.
 const visibles=[]
 const ver=i=>{
  const x=abs(geo.pos[i*3]),y=geo.pos[i*3+1],b=m.b
  if(i*3>=geo.skinEnd)return true
  if(y<m.ank+7*b)return true
  if(y<m.hip+4*b)return false
  if(x>m.wx-5*b)return true
  return x<(y>m.sh?9:11)*b
 }
 for(let i=0;i<geo.idx.length;i+=3){
  const a=geo.idx[i],b=geo.idx[i+1],c=geo.idx[i+2]
  if(ver(a)||ver(b)||ver(c))visibles.push(a,b,c)
 }
 g.setIndex(visibles)
 g.setAttribute('position',new T.BufferAttribute(geo.xyz,3))
 g.setAttribute('normal',new T.BufferAttribute(geo.norm,3))
 if(geo.color){
  const c=new T.Color()
  for(let i=0;i<geo.color.length;i+=3)c.fromArray(geo.color,i).convertSRGBToLinear().toArray(geo.color,i)
  g.setAttribute('color',new T.BufferAttribute(geo.color,3))
 }
 const cuerpo=new T.Mesh(g,new T.MeshStandardMaterial({color:geo.color?0xffffff:tones[tone],vertexColors:!!geo.color,roughness:.86}))
 cuerpo.scale.setScalar(.01)
 cuerpo.frustumCulled=false
 root.add(cuerpo)
 function mover(modo,t){
  pose=modo==='importada'?ficha.p:posture(({t:0,saludo:2,marcha:6})[modo]??1,t*5.4)
  if(modo==='saludo')pose.elbowR[0]+=26*sin(t*5)
  deform()
  cuerpo.position.y=-ground*.01
  g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true
  return {B,m,ground}
 }
 return {root,mover,alto:m.H*.01,retirar(){g.dispose();cuerpo.material.dispose()}}
}
