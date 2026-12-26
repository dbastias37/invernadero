import {enSala} from './obras/recinto.js'
import {locales,servicios} from './barrios/plantas.js'
import {simulationHz} from './qx/reloj.js'
import {doors,house,end} from './level.js'
export const dt=1/simulationHz
export const rect=(x,z,w,d,a=0)=>({x,z,w,d,a,cos:Math.cos(a),sin:Math.sin(a)})
export const footprint=o=>rect(o.node.position.x,o.node.position.z,o.w,o.d,o.node.rotation.y)
// La mesa de lavado sigue el extremo local −Z del mostrador. La base de
// los objetos y el punto de atención conservan su centro de referencia.
export function conAnexo(o,b){
 if(o.id!=='mostrador'||!o.moduloLavado?.visible)return b
 return rect(b.x-.29*b.sin,b.z-.29*b.cos,b.w,b.d+.58,b.a)
}
export function huellaMueble(o){return conAnexo(o,footprint(o))}
export function local(b,x,z){
 const dx=x-b.x,dz=z-b.z
 return [dx*b.cos-dz*b.sin,dx*b.sin+dz*b.cos]
}
export function touches(o,x,z,r=.252){
 const [dx,dz]=local(o,x,z)
 const a=Math.max(0,Math.abs(dx)-o.w*.5),b=Math.max(0,Math.abs(dz)-o.d*.5)
 return a*a+b*b<r*r-1e-10
}
export function overlap(a,b,pad=.001){
 for(const o of [a,b]){
  const q=o===a?b:a, [x,z]=local(o,q.x,q.z)
  const c=Math.abs(o.cos*q.cos+o.sin*q.sin),s=Math.abs(o.cos*q.sin-o.sin*q.cos)
  if(Math.abs(x)>=(o.w+c*q.w+s*q.d)*.5+pad||Math.abs(z)>=(o.d+s*q.w+c*q.d)*.5+pad)return false
 }
 return true
}
export let testero=end
export const walls=[rect(end,4.8,.174,9.6),rect(end/2,0,end,.165),rect(end/2,9.6,end,.165)]
for(const d of doors){
 walls.push(rect(d.x,d.zInicio/2,.17,d.zInicio+.07),rect(d.x,(d.zFin+9.6)/2,.17,9.6-d.zFin+.07))
}
// Los mismos rectángulos gobiernan la cámara, el arrastre de objetos,
// los caminos del público y el plano de bolsillo. Los bancos adquiridos
// tienen su propio ciclo de vida y no se quitan al cambiar de barrio.
export let sedeActiva='hoja',fijos=[]
export function cambiarLocal(sede,campana){
 for(const b of fijos){
  const i=walls.indexOf(b)
  if(i>=0)walls.splice(i,1)
 }
 sedeActiva=sede
 fijos=campana?[...locales[sede].fijos,...Object.values(servicios)].map(a=>rect(...a)):[]
 walls.push(...fijos)
}
// En una partida anterior la visita podía terminar donde ahora hay una
// medianera o un equipo fijo. Volver al punto libre más cercano del mismo
// recinto antes de colocar la cámara, sin cruzar vitrinas o la mampara.
export function despejarVisita(p,obstaculos){
 if(!fijos.some(b=>touches(b,p.x,p.z)))return
 const zona=x=>x<0?0:x<8.4?1:2
 const recinto=zona(p.x)
 const bases=[...walls,...obstaculos()]
 for(let i=1;i<=60;i++)for(let j=0;j<32;j++){
  const t=j*Math.PI/16
  const x=p.x+.1*i*Math.cos(t),z=p.z+.1*i*Math.sin(t)
  if(z<.34||z>9.26||zona(x)!==recinto||bases.some(b=>touches(b,x,z,.27)))continue
  p.x=x;p.z=z
  return
 }
}
// El barrido de los batientes queda libre incluso con la puerta cerrada.
// Las rutas de servicio solo se reservan al soltar, para dejar deslizar la carga.
const doorways=[rect(.67,4.8,1.34,2.13),rect(8.45,8.62,2.98,1.72)]
const routes=[rect(14.4,8.8,12,1.6),rect(10.33,2.18,.80,1.28)]
// Una sola sala física activa. Las referencias a las paredes y al pasillo
// permanecen vivas al ampliar la estructura o viajar a una sede más corta.
export function ajustarTestero(modulos){
 if(!Number.isInteger(modulos)||modulos<house.modulosIniciales||modulos>house.modulosIniciales+house.ampliacionesMaximas)throw new RangeError('Número de módulos inválido')
 testero=(Math.round(house.x*100)+Math.round(house.largoModuloX*100)*modulos)/100
 Object.assign(walls[0],rect(testero,4.8,.174,9.6))
 for(let i=1;i<=2;i++)Object.assign(walls[i],rect(testero/2,walls[i].z,testero,.165))
 Object.assign(routes[0],rect((house.x+testero)/2,8.8,testero-house.x,1.6))
 return testero
}
export function servicePoint(sink){
 return sink?rect(sink.x+.89*sink.sin,sink.z+.89*sink.cos,.78,.72,sink.a):rect(11.7,6.26,.78,.72)
}
export function validGround(b,others,player,sink=null,transit=false){
 const w=(Math.abs(b.cos)*b.w+Math.abs(b.sin)*b.d)/2,d=(Math.abs(b.sin)*b.w+Math.abs(b.cos)*b.d)/2
 if(b.x-w<=.096||b.x+w>=testero-.096||b.z-d<=.095||b.z+d>=house.fondoZ-.095)return false
 if([...walls,...others].some(a=>overlap(b,a,.008)))return false
 if(transit)return true
 const tap=servicePoint(sink)
 if([...routes,...doorways].some(a=>overlap(b,a,.008)))return false
 if(sink!==b)return !overlap(b,tap,.008)
 return b.x-w>house.x+.095&&tap.x>house.x+.4&&tap.x<testero-.4&&tap.z>.4&&tap.z<house.fondoZ-.4&&
  ![...others,...doorways,...walls].some(a=>overlap(tap,a))
}
// Movimiento continuo por tramos. Si no cabe una diagonal, conservar la
// componente paralela al muro. No saltar obstáculos con un movimiento brusco.
export function slide(b,x,z,accept){
 let {x:px,z:pz,w,d,a}=b
 const n=Math.max(1,Math.ceil(Math.hypot(x-px,z-pz)/.025)),dx=(x-px)/n,dz=(z-pz)/n
 for(let i=0;i<n;i++){
  if(accept(rect(px+dx,pz+dz,w,d,a))){px+=dx;pz+=dz}
  else if(dx&&accept(rect(px+dx,pz,w,d,a)))px+=dx
  else if(dz&&accept(rect(px,pz+dz,w,d,a)))pz+=dz
  else break
 }
 return rect(px,pz,w,d,a)
}
// Muestrear toda la trayectoria de la esquina más alejada cada 5 mm.
export function sweep(angle,delta,radius,accept){
 const n=Math.max(1,Math.ceil(Math.abs(delta)*radius/.005))
 let out=angle
 for(let i=1;i<=n;i++){
  const next=angle+delta*i/n
  if(!accept(next))break
  out=next
 }
 return out
}
// Prueba de paso de una cápsula de 50 cm. Los extremos son ambos vanos, pileta, escritorio y jugador.
export function connected(obstacles,player,sink=null){
 const grid=.16,cols=Math.ceil(testero/.16)+6,rows=60,flags=new Uint8Array(cols*rows),queue=[2*rows+30]
 flags[queue[0]]=1
 const blocks=[...walls,...obstacles]
 for(let i=0;i<queue.length;i++){
  let a=queue[i]
  for(let j of [a+1,a-1,a+rows,a-rows]){
   if(j<0||j>=flags.length||flags[j]||Math.abs(j%rows-a%rows)>1)continue
   let x=(Math.floor(j/rows)-4)*grid,z=j%rows*grid
   if(blocks.some(o=>touches(o,x,z,.26))){flags[j]=2;continue}
   flags[j]=1;queue.push(j)
  }
 }
 const access=(x,z)=>queue.some(j=>Math.hypot((Math.floor(j/rows)-4)*grid-x,j%rows*grid-z)<.34)
 const tap=servicePoint(sink)
 // Puede terminar el traslado dentro de la huella. La cápsula sale sin empujón.
 const inside=obstacles.some(b=>touches(b,player.x,player.z))
 return access(9.97,8.6)&&access(testero-.81,8.6)&&access(tap.x,tap.z)&&access(10.3,2.14)&&(inside||player.x<0||access(player.x,player.z))
}
export function fits(item,base,b,neighbors,totalHeight){
 if(totalHeight>base.clear)return false
 if(base.mode){
  if(base.mode==='greda'&&item.type!=='greda')return false
  if(!item.pot||['trenza','balde','plato'].includes(item.pot)||neighbors.length)return false
  return base.mode==='greda'||item.w<=base.w
 }
 const hw=Math.abs(b.cos)*b.w+Math.abs(b.sin)*b.d,hd=Math.abs(b.sin)*b.w+Math.abs(b.cos)*b.d
 return 2*Math.abs(b.x)+hw<base.w+.0001&&2*Math.abs(b.z)+hd<base.d+.0001&&!neighbors.some(n=>overlap(b,n,.003))
}
export const alturaDePie=1.62
// La vista baja queda justo sobre el borde de las macetas del mesón de 85 cm.
const alturaAgachado=1.02
export function makePlayer(){return {x:-3.12,z:4.8,yaw:-Math.PI/2,pitch:.074,bob:0,side:0,phase:0,gait:0,agachado:false,flexion:0}}
export function alturaOjos(p,elevacion=0){
 const t=p.flexion??0
 return alturaDePie+(alturaAgachado-alturaDePie)*t*t*(3-2*t)+(p.bob??0)+elevacion
}
export function avanzarPostura(p){
 // El mismo recorrido en ambos sentidos permite invertirlo a mitad de un paso.
 if(p.agachado)p.flexion=Math.min(1,p.flexion+dt/.25)
 else p.flexion=Math.max(0,p.flexion-dt/.25)
}
export function walk(a,forward,sideways,obstacles,speed=2.46){
 let len=Math.hypot(forward,sideways),x=a.x,z=a.z
 const can=(x,z)=>enSala(a.x,a.z)?enSala(x,z):x>=-4.65&&z>=-.25&&z<=9.85&&!obstacles.some(o=>touches(o,x,z))
 if(len){
  const step=speed*dt/len,dx=(-Math.sin(a.yaw)*forward+Math.cos(a.yaw)*sideways)*step,dz=(-Math.cos(a.yaw)*forward-Math.sin(a.yaw)*sideways)*step
  if(can(x+dx,z))a.x+=dx
  if(can(a.x,z+dz))a.z+=dz
 }
 const d=Math.hypot(a.x-x,a.z-z)
 a.phase=(a.phase+d*2*Math.PI/1.25)%(Math.PI*2)
 const amount=Math.min(1,d/dt/2.46)
 a.gait+=(amount-a.gait)*(1-Math.exp(-15*dt))
 a.bob=Math.sin(a.phase)*.012*a.gait
 a.side=Math.cos(a.phase)*.009*a.gait
}
export function leafRect(l,t){
 const a=l.s*Math.PI*.5*t*t*(3-2*t)
 return rect(l.x+Math.sin(a)*l.s*l.w/2,l.z+Math.cos(a)*l.s*l.w/2,.092,l.w,a)
}
