import {simulationHz} from './qx/reloj.js'
import {doors,house,end} from './level.js'
export const dt=1/simulationHz
export const rect=(x,z,w,d,a=0)=>({x,z,w,d,a,cos:Math.cos(a),sin:Math.sin(a)})
export const footprint=o=>rect(o.node.position.x,o.node.position.z,o.w,o.d,o.node.rotation.y)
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
export const walls=[rect(end,4.8,.174,9.6),rect(10.2,0,20.4,.165),rect(10.2,9.6,20.4,.165)]
for(const d of doors){
 walls.push(rect(d.x,d.zInicio/2,.17,d.zInicio+.07),rect(d.x,(d.zFin+9.6)/2,.17,9.6-d.zFin+.07))
}
const reserved=[rect(.67,4.8,1.34,2.13),rect(8.45,8.62,2.98,1.72),rect(14.4,8.8,12,1.6),rect(10.33,2.18,.80,1.28),rect(11.7,6.26,1,.92)]
export function validGround(b,others,player){
 const w=(Math.abs(b.cos)*b.w+Math.abs(b.sin)*b.d)/2,d=(Math.abs(b.sin)*b.w+Math.abs(b.cos)*b.d)/2
 return b.x-w>.096&&b.x+w<end-.096&&b.z-d>.095&&b.z+d<house.fondoZ-.095&&
 !touches(b,player.x,player.z,.275)&&![...walls,...reserved,...others].some(a=>overlap(b,a,.008))
}
// Prueba de paso de una cápsula de 50 cm. Los extremos son ambos vanos, pileta, escritorio y jugador.
export function connected(obstacles,player){
 const grid=.16,cols=134,rows=60,flags=new Uint8Array(cols*rows),queue=[2*rows+30]
 flags[queue[0]]=1
 const blocks=[...walls,...obstacles]
 for(let i=0;i<queue.length;i++){
  let a=queue[i]
  for(let j of [a+1,a-1,a+rows,a-rows]){
   if(j<0||j>=flags.length||flags[j])continue
   let x=(Math.floor(j/rows)-4)*grid,z=j%rows*grid
   if(blocks.some(o=>touches(o,x,z,.26))){flags[j]=2;continue}
   flags[j]=1;queue.push(j)
  }
 }
 const access=(x,z)=>queue.some(j=>Math.hypot((Math.floor(j/rows)-4)*grid-x,j%rows*grid-z)<.34)
 return access(9.97,8.6)&&access(11.7,6.26)&&access(10.3,2.14)&&(player.x<0||access(player.x,player.z))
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
export function makePlayer(){return {x:-3.12,z:4.8,yaw:-Math.PI/2,pitch:.074,bob:0,side:0,phase:0,gait:0}}
export function walk(a,forward,sideways,obstacles,speed=2.46){
 let len=Math.hypot(forward,sideways),x=a.x,z=a.z
 const can=(x,z)=>x>=-4.65&&z>=-.25&&z<=9.85&&!obstacles.some(o=>touches(o,x,z))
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
