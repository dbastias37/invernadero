import {cotizar,presupuesto} from './catalogo.js'

// El dibujo guarda coordenadas del suelo. Los materiales solo fijan la forma.
// Se mantienen las claves de los bancales de partidas anteriores.
export const BANCAL='trazado',CAJON='planoCajon'
export const tipos=[BANCAL,CAJON]
export const visuales=['plano-azul','planos-enrollados']
export const producto=k=>k===CAJON?'kit':'bancal.medida'
export const otro=k=>k===CAJON?BANCAL:CAJON
export const inicialCajon=()=>({x:11.8,z:3.6,w:3,d:2})
export const valido=(b,k)=>!!b&&[b.x,b.z].every(Number.isFinite)&&!!cotizar(b.w,b.d)&&(k!==CAJON||b.w*b.d===6)
export const dentro=(b,p)=>Math.abs(b.x-p.x)<=b.w*.2+.012&&Math.abs(b.z-p.z)<=b.d*.2+.012
export function envio(e,k){
 for(const q of e.envios||[]){
  if(q.recibido)continue
  const item=q.items.find(i=>i.id===producto(k))
  if(item)return item
 }
}
export function pago(e,k){
 const item=envio(e,k)
 return k===BANCAL?e.vivero.kitPagado||item:item
}
const redondear=n=>Math.round(n*100)/100
export const esquina=p=>({x:Math.round(p.x*2.5)*.4,z:Math.round(p.z*2.5)*.4})
export function medir(a,p){
 const dx=p.x-a.x,dz=p.z-a.z
 const eje=(n,max)=>Math.max(2,Math.min(max,Math.round(Math.abs(n)/.4)))
 const ancho=Math.abs(dx)>=Math.abs(dz)
 const w=eje(dx,ancho?8:4),d=eje(dz,ancho?4:8)
 return {w,d,x:redondear(a.x+(dx<0?-1:1)*.2*w),z:redondear(a.z+(dz<0?-1:1)*.2*d)}
}
export function mover({w,d},p,giro){
 // Ajuste fino de 5 cm para aprovechar franjas libres junto a los muebles.
 return {x:Math.round(p.x*20)/20,z:Math.round(p.z*20)/20,w:giro?d:w,d:giro?w:d}
}
export function cotizacion(e,k,b){
 const s=e.vivero,m=s.medio
 if(k===CAJON)return cotizar(3,2,!m?.martillo)
 return presupuesto(s,b,!m?.martillo&&!m?.kit&&!e.mundo?.compras?.kit)
}
