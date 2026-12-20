import {rect,overlap,touches} from '../physics.js'
import {ancho,fondo,piso,celda,capacidad,tipos} from './catalogo.js'

export const huella=p=>rect(p.x,p.z,tipos[p.tipo].w,tipos[p.tipo].d,p.a)
export function vereda(b){
 const w=(Math.abs(b.cos)*b.w+Math.abs(b.sin)*b.d)/2,d=(Math.abs(b.sin)*b.w+Math.abs(b.cos)*b.d)/2
 // Carril junto a la solera para peatones y vano central siempre libres.
 return b.x-w>=-3.68&&b.x+w<=-.43&&b.z-d>=.05&&b.z+d<=9.55&&Math.abs(b.z-4.8)-d>=1.19
}
export function lugarValido(p,puestos){
 if(!Object.hasOwn(tipos,p.tipo)||![p.x,p.z,p.a].every(Number.isFinite))return false
 const h=huella(p)
 if(!vereda(h)||puestos.some(q=>q.tipo!==p.tipo&&overlap(h,huella(q),.08)))return false
 // Debe quedar sitio para acceder al frente, incluso después de girar.
 const todos=[p,...puestos.filter(q=>q.tipo!==p.tipo)]
 for(const a of todos){
  if(a.paso<0&&a!==p)continue
  const b=huella(a),x=b.x+b.sin*(b.d/2+.43),z=b.z+b.cos*(b.d/2+.43)
  if(x>-.33||x< -4.53||z<.02||z>9.58||todos.some(q=>q!==a&&touches(huella(q),x,z,.32)))return false
 }
 return true
}
// Preferir la celda que mira el jugador. Para tiestos grandes también se
// prueban centros entre celdas. El diámetro real manda sobre la cuadrícula.
export function hueco(o,otros,punto){
 if(!o.pot||['plato','balde','trenza'].includes(o.pot)||otros.length>=capacidad)return
 const r=Math.max(o.w,o.d)/2
 const opciones=Array.from({length:12},(_,i)=>celda(i))
 if(r>.089)for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)opciones.push({x:i*.091,z:j*.091})
 const distancia=p=>Math.hypot(p.x-punto.x,p.z-punto.z)
 for(const {x,z} of opciones.sort((a,b)=>distancia(a)-distancia(b))){
  if(Math.abs(x)+r>ancho/2-.018||Math.abs(z)+r>fondo/2-.018)continue
  if(otros.every(p=>Math.hypot(p.x-x,p.z-z)>=r+p.r+.003))return {x,y:piso,z}
 }
}
