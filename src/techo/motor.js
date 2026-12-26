import {house} from '../level.js'
import {rect,local,touches,validGround,overlap,testero,walls,alturaDePie} from '../physics.js'
import {depositos} from '../huerto/medio.js'
import {azarClima} from '../meteorologia.js'

export const pendiente=(house.cumbreraY-house.alero)/house.cumbreraZ
export const vidrio=z=>house.cumbreraY-Math.abs(z-house.cumbreraZ)*pendiente
export const nuevoTecho=()=>({punto:null,lloviendo:false,sello:0,charco:0,humedad:0,fase:0})
export function sellar(t){
 delete t.trazo
 t.sello=6;t.reparadaDuranteLluvia=t.lloviendo
 t.fase=0
}
// Una lluvia seguida de tormenta es un único episodio. La lluvia durante
// la reparación no consume una carga. El sexto episodio queda protegido entero.
export function frente(t,mojado){
 if(t.lloviendo&&!mojado){
  if(t.sello>0&&!t.reparadaDuranteLluvia)t.sello--
  t.reparadaDuranteLluvia=false
 }
 if(mojado!==t.lloviendo)t.fase=0
 t.lloviendo=mojado
 return mojado&&!t.sello&&!!t.punto
}
export function recoger(ml,volumen,centrado){
 const captado=centrado?Math.max(0,Math.min(ml,depositos.balde-volumen)):0
 return {captado,suelo:ml-captado}
}
export function escurrir(t,ml,dt){
 // La canaleta evacúa más deprisa cuanto mayor es la lámina de agua.
 t.charco=Math.max(0,(t.charco+ml)*Math.exp(-dt/16)-dt*9)
 const exceso=30*(1-Math.exp(-t.charco/1050))
 t.humedad+=(exceso-t.humedad)*(1-Math.exp(-dt/(exceso>t.humedad?6:15)))
 if(t.humedad<.01&&!t.charco)t.humedad=0
}
export const paso=.255
export function medidas(x,z,a=0,ajuste=0){
 // El ojo queda un peldaño por debajo del límite de la cabeza. Se usa
 // el menor gálibo de las dos caras, incluida la inclinación lateral.
 const libre=Math.min(vidrio(z-.52),vidrio(z+.52))
 const ideal=Math.floor((libre-alturaDePie-.32)/paso)
 const n=Math.max(3,Math.min(ideal,ideal+ajuste))
 const altura=n*paso+.78,base=.49+.083*altura+.042*(ideal-n)
 return {x,z,a,n,ideal,altura,base,huella:rect(x,z,.86,2*base+.12,a)}
}
export function extremo(l,lado,d=l.base+.47){
 return {x:l.x+lado*d*Math.sin(l.a),z:l.z+lado*d*Math.cos(l.a)}
}
export function validar(l,bultos,lavadero,jugador){
 const b=l.huella
 if(l.x<house.x+.55||!validGround(b,bultos,jugador,lavadero))return 'Despeja la base y los pasillos'
 if(jugador&&touches(b,jugador.x,jugador.z,.27))return 'Retrocede un paso'
 // Evitar los tirantes transversales y las luminarias de cada módulo.
 for(let x=house.x;x<=testero+.01;x+=house.largoModuloX){
  if(overlap(b,rect(x,4.8,.2,9.6))&&l.n*paso+1.86>2.83)return 'Aléjala de la viga'
  for(const z of [2.26,7.34])if(touches(b,x,z,.31))return 'Hay una lámpara encima'
 }
 for(const s of [-1,1]){
  const p=extremo(l,s)
  if([...walls,...bultos].some(o=>touches(o,p.x,p.z,.34)))return 'Deja libres los dos accesos'
 }
 return ''
}
export function buscarPunto(semilla,bultos,lavadero){
 const sitios=[]
 for(let x=house.x+1.2;x<testero;x+=house.largoModuloX)
  for(const z of [1.74,2.98,4.18,5.42,6.6]){
   sitios.push({x,z,orden:azarClima(semilla,x,z)})
  }
 for(const {x,z} of sitios.sort((a,b)=>a.orden-b.orden)){
  for(const a of [0,Math.PI/2]){
   if(!validar(medidas(x,z,a),bultos,lavadero))return {x,z,a}
  }
 }
 return null
}
export function cara(l,p){
 const [x,z]=local(l.huella,p.x,p.z)
 const mira=-Math.cos(p.yaw-l.a)*Math.sign(z)
 return Math.abs(x)<.39&&Math.abs(z)>=l.base+.25&&Math.abs(z)<=l.base+.95&&mira<-.55?Math.sign(z):0
}
export function posicion(l,inicio,lado,t){
 const u=t*t*(3-2*t)
 const fin=extremo(l,lado,.31)
 const x=inicio.x+(fin.x-inicio.x)*u,z=inicio.z+(fin.z-inicio.z)*u
 return {x,z,y:Math.min(vidrio(z)-.33,alturaDePie+u*l.n*paso)}
}
