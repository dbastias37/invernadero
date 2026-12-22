import {crearEsmalte,nombres} from './esmalte.js'
import {T,pi,group,box,cyl,ball,beam,tube,ring,batch,standard,iron} from '../art.js'
import {lona,farol} from './molduras.js'

const oro=0xe5ba70
const telas=[
 ['Damasco clásico',0xb96548,0xffebc9,'ondas'],
 ['Bosque y lino',0x245544,0xf9e5b7,'doble'],
 ['Azul de puerto',0x24577b,0xf4e5cd,'arco'],
 ['Mostaza de verano',0xe5a537,0xffdc86,'ondas'],
 ['Borgoña',0x843441,0xd59567,'vivo']
]
const luces=['Farol de bronce','Globo de opalina','Campana esmaltada','Linterna de cobre']
export const opciones={toldo:telas.map(t=>t[0]),faros:luces,vidrio:[...nombres,'Mi dibujo']}

function toldos(g,i,estrecha){
 const [,a,b,corte]=telas[i]
 const paños=[a,b].map(color=>standard(color,{map:lona,bumpMap:lona,bumpScale:.004}))
 const n=estrecha?8:14
 for(const z of estrecha?[2.55,7.05]:[1.94,7.66]){
  for(let j=0;j<n;j++){
   const c=paños[corte==='doble'?Math.floor((j+1)/2)%2:corte==='vivo'?0:j%2]
   const t=z+(j-(n-1)/2)*.23
   if(corte==='arco'){
    for(let k=0;k<7;k++){
     const ang=(k+.5)*pi/14
     box(g,c,-.16-.67*Math.sin(ang),2.18+.314*Math.cos(ang),t,
      Math.hypot(.67*Math.cos(ang),.314*Math.sin(ang))*pi/14+.006,.026,.23).rotation.z=Math.atan2(.314*Math.sin(ang),.67*Math.cos(ang))
    }
   }else box(g,c,-.434,2.39,t,.77,.037,.23).rotation.z=.245
   const arco=corte==='arco'
   box(g,c,arco?-.83:-.8,arco?2.13:2.237,t,.03,.137,.23)
   if(corte==='ondas'||arco)cyl(g,c,arco?-.83:-.8,arco?2.07:2.17,t,.112,.029,.112,18).rotation.z=pi/2
   if(corte==='vivo')box(g,b,-.82,2.231,t,.009,.074,.074).rotation.x=pi/4
  }
  if(['doble','vivo'].includes(corte))for(const y of [2.17,2.28])box(g,oro,-.819,y,z,.012,.016,n*.23)
  for(const s of [-1,1])beam(g,iron,[-.78,2.24,z+s*(n*.115-.06)],[-.14,1.95,z+s*(n*.115-.06)],.023)
 }
}
function par(g,i){
 const luz=standard(0xfff0cc,{emissive:[0xffbc59,0xffebc4,0xffd992,0xffac55][i],emissiveIntensity:1})
 for(const z of [3.68,5.92]){
  if(!i){
   farol(g,z);cyl(g,luz,-.588,2.085,z,.127,.339,.127,6)
   continue
  }
  const p=group(g,-.588,2.088,z),metal=[iron,0x283a37,0x266851,0xad5c37][i]
  cyl(p,metal,.352,.13,0,.105,.067,.105,20).rotation.z=pi/2
  tube(p,metal,[[.35,.13,0],[.23,.14,0],[.07,.27,0],[0,.25,0],[0,.175,0]],.024)
  cyl(p,oro,0,.19,0,.054,.062,.063)
  if(i===1){
   ball(p,luz,0,-.012,0,.19,.197,.19,24)
   cyl(p,metal,0,.166,0,.06,.046,.106)
   ring(p,oro,0,-.013,0,.19,.008)
  }else if(i===2){
   cyl(p,metal,0,.084,0,.075,.158,.238,32)
   ring(p,oro,0,.004,0,.238,.012)
   ball(p,luz,0,-.038,0,.112,.12,.112,24)
   cyl(p,metal,0,-.154,0,.041,.021)
  }else{
   for(const s of [-1,1]){
    box(p,metal,0,-.046+s*.216,0,.29,.045,.29,.01)
    for(const t of [-1,1])box(p,iron,s*.125,-.046,t*.125,.017,.403,.017)
   }
   box(p,luz,0,-.046,0,.21,.403,.21,.02)
   ball(p,oro,0,-.31,0,.042)
  }
 }
}
// Cada estilo se compila una vez y se alterna como una pareja indivisible.
export function crearEstilos(scene){
 const esmalte=crearEsmalte(scene),cache=new Map(),actual={vidrio:esmalte.planos}
 let angosto=false
 function aplicar(tipo,i,trazos){
  if(!Number.isInteger(i)||!opciones[tipo][i])i=0
  if(tipo==='vidrio')return esmalte.aplicar(i,trazos)
  const clave=tipo+i+(tipo==='toldo'&&angosto?'corto':'')
  if(!cache.has(clave)){
   const g=group(scene)
   g.name=opciones[tipo][i]
   if(tipo==='toldo')toldos(g,i,angosto)
   else par(g,i)
   batch(g);cache.set(clave,g)
  }
  if(actual[tipo])actual[tipo].visible=false
  const g=actual[tipo]=cache.get(clave)
  g.visible=true;g.updateWorldMatrix(true,true)
 }
 function cargar(d,sede){
  angosto=sede==='pasaje'
  for(const tipo in opciones)aplicar(tipo,d?.[tipo],d?.trazos)
 }
 cargar()
 return {actual,aplicar,cargar}
}
