import {footprint,huellaMueble,touches,fijos} from '../physics.js'

// El mostrador tiene un frente local -X, también después de moverlo y girarlo.
// Quien entra deja 43 cm para los brazos entre su eje y el borde de madera.
export function frente(objects){
 const m=objects.get('mostrador')
 if(!m)return {x:5.85,z:4.85,angulo:Math.PI/2}
 const b=footprint(m)
 return {x:b.x-b.cos*(b.w/2+.43),z:b.z+b.sin*(b.w/2+.43),angulo:Math.PI/2+b.a}
}

export function camino(objects,desde,hasta){
 const obstaculos=[...objects.values()].filter(o=>!o.parent&&!o.prologoInactivo&&o.node.visible!==false&&o.node.position.x>.09&&o.node.position.x<8.5).map(huellaMueble)
 obstaculos.push(...fijos)
 const libre=(x,z)=>x>=.33&&x<=8.07&&z>=.33&&z<=9.27&&!obstaculos.some(o=>touches(o,x,z,.278))
 function tramo(a,b){
  const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.07)
  for(let i=1;i<=n;i++)if(!libre(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
  return true
 }
 if(tramo(desde,hasta))return [hasta]

 // Solo si hay mobiliario en medio, buscar sobre la planta del salón.
 // Si el frente está contra la pared, espera en el punto accesible más próximo.
 const paso=.16,largo=60,p=i=>({x:Math.floor(i/largo)*paso,z:i%largo*paso})
 const inicio=Math.round(desde.x/paso)*largo+Math.round(desde.z/paso)
 let mejor=inicio,menor=Infinity
 const cola=[inicio],origen=new Map([[inicio,null]])
 for(let k=0;k<cola.length;k++){
  const i=cola[k],q=p(i),d=Math.hypot(q.x-hasta.x,q.z-hasta.z)
  if(d<menor){menor=d;mejor=i;if(d<.12)break}
  for(const j of [i-1,i+1,i-largo,i+largo]){
   if(origen.has(j))continue
   const a=p(j)
   origen.set(j,i)
   if(libre(a.x,a.z))cola.push(j)
  }
 }
 const inverso=[]
 for(let i=mejor;i!==inicio;i=origen.get(i))inverso.push(p(i))
 const puntos=[]
 let a=desde
 while(inverso.length){
  const j=inverso.findIndex(b=>tramo(a,b))
  a=j<0?inverso.at(-1):inverso[j]
  puntos.push(a)
  inverso.length=j<0?inverso.length-1:j
 }
 if(tramo(a,hasta))puntos.push(hasta)
 return puntos
}
