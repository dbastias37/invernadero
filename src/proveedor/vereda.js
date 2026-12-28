// Medidas de QX.tamanos (ancho, fondo y alto). El tamaño depende del
// contenido del bulto, no de su precio o de la distancia al jugador.
import {rect,overlap,touches} from '../physics.js'
import {vereda} from '../feria/espacio.js'
export const formatos=[[.30,.22,.16],[.45,.32,.27],[.60,.40,.36]]
export function medidas(q){
 if(q.cata)return {w:.60,d:.40,h:.36}
 const grandes=/^(jardin|meson|kit|tierra|compostera|bancal|feria|cosechera|ampliacion|techo|mejora|maceta\.cacao\.9u|mascota\.(nido|junco))\b/
 const peso=q.items.reduce((n,p)=>n+(grandes.test(p.id)?8:p.clave||p.id==='discos'||p.id?.startsWith('mascota.')?1:3),0)
 const [w,d,h]=formatos[peso<=2?0:peso<=6?1:2]
 return {w,d,h}
}
export function huellaCaja(q,p=q.suelo){
 const {w,d}=medidas(q)
 return rect(p.x,p.z,w,d,p.a)
}
export function cajas(e){
 return (e.envios||[]).filter(q=>q.suelo&&!q.recibido).map(q=>({...huellaCaja(q),baja:true}))
}
export const inicio={x:-4.25,z:7.06}
export const postes=[1.47,8.13].map(z=>rect(-4.65,z,.19,.19))
export const distancia=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
export const apoyo=p=>({x:p.x-.54*Math.sin(p.a),z:p.z-.54*Math.cos(p.a)})
export function cabe(b,otros){
 // Margen para los dedos y el recorrido de las solapas al desembalar.
 return [b.x,b.z,b.a].every(Number.isFinite)&&vereda(b)&&
  !otros.some(o=>overlap(b,o,o.baja?.23:.18))
}
// Reservar el barrido al girar con la carga. Por encima de cajas bajas
// sólo tienen que pasar las piernas. El último paso se da de frente.
export function camino(desde,hasta,otros,cargado=true){
 function libre(p){
  return p.x>=-4.55&&p.x<=-.48&&p.z>=.32&&p.z<=9.28&&
   !otros.some(b=>touches(b,p.x,p.z,b.jugador?(cargado?1.15:.75):!cargado?.34:b.baja?.425:.72))
 }
 function tramo(p,q){
  const n=Math.ceil(distancia(p,q)/.065)
  for(let i=1;i<=n;i++)if(!libre({x:p.x+(q.x-p.x)*i/n,z:p.z+(q.z-p.z)*i/n}))return false
  return true
 }
 if(!libre(hasta)||!libre(desde))return
 if(tramo(desde,hasta))return [hasta]
 const cola=[desde],visitado=new Set([0])
 for(const p of cola){
  for(const [dx,dz] of [[1,0],[0,1],[0,-1],[-1,0]]){
   const i=(p.i||0)+dx,j=(p.j||0)+dz,k=i*256+j
   if(visitado.has(k))continue
   visitado.add(k)
   const q={x:desde.x+i*.14,z:desde.z+j*.14,i,j,anterior:p}
   if(!libre(q)||!tramo(p,q))continue
   if(distancia(q,hasta)<.24&&tramo(q,hasta)){
    const ruta=[hasta]
    let t=q
    while(t!==desde){
     if(!tramo(t.anterior,ruta[0]))ruta.unshift({x:t.x,z:t.z})
     t=t.anterior
    }
    return ruta
   }
   cola.push(q)
  }
 }
}
const opciones=[]
for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)opciones.push([i*.78,j*.86])
opciones.sort((a,b)=>Math.hypot(...a)-Math.hypot(...b))
// El punto que eligió el jugador es obligatorio para el primer bulto.
// Se comprueban también las salidas y los siguientes viajes de la tanda.
export function planificar(carga,bases,destino,jugador,desde=inicio){
 const otros=[...postes,...bases],plan=[]
 if(jugador&&distancia(desde,jugador)>1.17)otros.push({...rect(jugador.x,jugador.z,.01,.01),jugador:true})
 const zonas=destino?[destino]:[{x:-2.42,z:6.81},{x:-2.42,z:2.76}]
 for(const q of carga){
  let elegido
  buscar:for(const centro of zonas)for(const [dx,dz] of opciones){
   if(destino&&(!plan.length&&(dx||dz)||Math.hypot(dx,dz)>2.05))break
   const x=centro.x+dx,z=centro.z+dz
   if(x< -3.56||x>-.54||z<.2||z>9.4||Math.abs(z-4.8)<1.3)continue
   const origen=plan.length?inicio:desde
   for(const a of [Math.PI/2,0,Math.PI,-Math.PI/2]){
    const p={x,z,a},b=huellaCaja(q,p),fin=apoyo(p)
    if(!cabe(b,otros)||jugador&&(touches(b,jugador.x,jugador.z,.43)||distancia(jugador,fin)<.7))continue
    const ruta=camino(origen,fin,otros)
    if(!ruta)continue
    const vuelta=camino(fin,inicio,[...otros,{...b,baja:true}],false)
    if(!vuelta)continue
    elegido={p,ruta,b,vuelta};break buscar
   }
  }
  if(!elegido)break
  plan.push(elegido)
  otros.push({...elegido.b,baja:true})
 }
 return plan
}
