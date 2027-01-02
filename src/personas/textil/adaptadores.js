import {Vector3} from 'three'
import {cana} from '../calzado.js'

// Maniqui.html usa centímetros. B, m y ground se leen después de deform().
// No se importan la cámara, la escala de pantalla ni las reglas del editor.
export function desdeManiqui(B,m,ground=0){
 const {b,f}=m,jardinera=m.h/m.H>.2
 const lados=['R','L'].map(s=>{
  const punto=id=>{
   const [x,y,z]=B[id+s].world
   return new Vector3(x,y-ground,z).multiplyScalar(.01)
  }
  return {hombro:punto('shoulder'),codo:punto('elbow'),muneca:punto('wrist'),
   cadera:punto('hip'),rodilla:punto('knee'),tobillo:punto('ankle')}
 })
 return {lados,medidas:{
  escala:b,cuello:.01*(m.chin-m.sh)*.83,
  pecho:b*Math.max((jardinera?.18:.161)*f.chest,.167*f.shoulder,.159*f.waist,.15*f.hips),
  fondo:b*Math.max((jardinera?.126:.109)*f.depth,.123*f.belly,.123*f.seat),
  cadera:(jardinera?.185:.16)*b*f.hips,brazo:b*Math.max((jardinera?.061:.049)*f.biceps,.051*f.foreW,.044*f.elbow),
  muneca:b*(jardinera?.042:.035)*f.wrist,muslo:b*Math.max((jardinera?.09:.081)*f.thigh,.064*f.calf)
 }}
}

// Adaptador de lectura del jardinero del juego. No intercepta fit(), no
// sustituye captureFrame y no presupone la resolución de cada anillo.
export function lectorVivero(modelo){
 const anillo=(nombre,t)=>{
  const obj=modelo.root.getObjectByName(nombre),filas=obj?.userData.filas
  if(!filas?.length)throw new TypeError('Falta retícula de vivero · '+nombre)
  const p=obj.geometry.attributes.position,n=p.count/filas.length
  if(!Number.isInteger(n))throw new RangeError('Anillos incompletos')
  const a=filas.findIndex(v=>v>=t)
  if(a<=0)throw new RangeError('No hay dos filas a esa altura')
  const f=(t-filas[a-1])/(filas[a]-filas[a-1])
  function centro(j){
   let x=0,y=0,z=0
   for(let i=j*n;i<(j+1)*n;i++){x+=p.getX(i);y+=p.getY(i);z+=p.getZ(i)}
   return new Vector3(x/n,y/n,z/n)
  }
  return ()=>centro(a-1).lerp(centro(a),f)
 }
 const lados=modelo.sides.map(({d,wrist,ankle})=>{
  const hombro=anillo('Manga'+d,0),codo=anillo('Manga'+d,.5)
  const cadera=anillo('Pantalón'+d,0),rodilla=anillo('Pantalón'+d,.5)
  return ()=>({hombro:hombro(),codo:codo(),muneca:wrist.position.clone(),
   cadera:cadera(),rodilla:rodilla(),tobillo:ankle.position.clone(),
   bota:{altura:cana(modelo.profile),q:ankle.quaternion.clone()}})
 })
 return ()=>({lados:lados.map(leer=>leer()),medidas:{}})
}
