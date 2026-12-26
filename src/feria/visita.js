import {touches,footprint} from '../physics.js'
import {idPuesto} from './catalogo.js'

export function obstaculos(objects){
 return [...objects.values()].filter(o=>(o.puesto||o.type==='cosechera'||o.type==='jardinera')&&!o.parent&&o.node.visible&&o.node.position.x<0).map(footprint)
}
export function parada(objects,cliente){
 const o=objects.get(idPuesto(cliente.puesto))
 if(!cliente.feria||!o?.node.visible)return
 const b=footprint(o),d=b.d/2+.46
 const x=b.x+d*b.sin,z=b.z+d*b.cos
 return {x,z,visita:{angulo:b.a+Math.PI,feria:true}}
}
// Solo se calcula al entrar o salir y cuando la vereda tiene puestos.
export function senda(bases,inicio,fin){
 const libre=(x,z)=>x<=-.32&&x>=-4.59&&z>=-.18&&z<=9.78&&!bases.some(b=>touches(b,x,z,.265))
 const paso=.125,alto=81
 const p=i=>({x:-4.5+Math.floor(i/alto)*paso,z:(i%alto-1)*paso})
 const a=Math.round((inicio.x+4.5)/paso)*alto+Math.round(inicio.z/paso)+1
 const cola=[a],origen=new Map([[a,null]])
 let cerca=a,menor=Infinity
 for(let j=0;j<cola.length;j++){
  const i=cola[j],q=p(i),d=Math.hypot(q.x-fin.x,q.z-fin.z)
  if(d<menor){cerca=i;menor=d;if(d<.16)break}
  for(const v of [i-alto,i+alto,i+1,i-1]){
   if(v<0||v>=34*alto||Math.abs(v%alto-i%alto)>1||origen.has(v))continue
   const q=p(v);origen.set(v,i)
   if(libre(q.x,q.z))cola.push(v)
  }
 }
 const ruta=[]
 if(menor<.25)ruta.push(fin)
 for(let i=cerca;i!==a;i=origen.get(i))ruta.push(p(i))
 const salida=[]
 let desde=inicio
 while(ruta.length){
  let k=0
  for(;k<ruta.length-1;k++){
   const b=ruta[k],dx=b.x-desde.x,dz=b.z-desde.z,n=Math.ceil(Math.hypot(dx,dz)/.07)
   let i=1
   for(;i<=n;i++)if(!libre(desde.x+dx*i/n,desde.z+dz*i/n))break
   if(i>n)break
  }
  desde=ruta[k];salida.push(desde);ruta.length=k
 }
 return salida
}
