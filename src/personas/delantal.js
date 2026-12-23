import {T,mesh,shell,mix,clamp,smooth} from '../qx/forma.js'
import {deVivero} from './ropa.js'
import {tejer} from './telas.js'

// La cintura está en el torso y los pantalones en la raíz. Para cada fila
// del faldón se corta la malla ya animada de ambos muslos a esa altura.
// Entre los apoyos se mantiene la tensión del paño con una caída parabólica.
export function faldon(torso,perfil){
 if(!deVivero(perfil)||![9,10].includes(perfil.variante))return
 const corto=perfil.variante===9,ancho=perfil.hombre?1.09:1,fondo=perfil.hombre?1.065:1
 const m=40,n=32,cintura=.12,alto=corto?.319:.417,dy=alto/n
 const color=new T.Color(perfil.apariencia.tela),hilo=color.clone().lerp(new T.Color('#f3d7a4'),.52)
 const filas=Array.from({length:n+1},(_,j)=>{
  const t=1-j/n,f=smooth(t/.46),y=cintura-dy*(n-j)
  const x=new Float32Array(m+1),z=x.slice()
  for(let i=0;i<=m;i++){
   const u=i*2/m-1
   x[i]=ancho*mix(.236*Math.sin(1.26*u),.235*u,f)
   z[i]=mix(.186*fondo*Math.cos(1.26*u),.17-.042*u*u,f)
  }
  return {x,z,y,t,apoyo:new Float32Array(m+1)}
 })
 const inv=new T.Matrix4(),v=new T.Vector3()
 const piernas=[-1,1].map(d=>{
  const geo=torso.parent.getObjectByName('Pantalón'+d).geometry
  const pos=geo.attributes.position
  // Guardar las aristas únicas, incluidas las diagonales de la retícula.
  const indices=geo.index.array,aristas=[]
  for(let i=0;i<indices.length;i+=3)for(let k=0;k<3;k++){
   const a=indices[i+k],b=indices[i+(k+1)%3]
   if(a<b)aristas.push(a*3,b*3)
  }
  return {pos,aristas,local:new Float32Array(pos.count*3)}
 })
 function apoyar({pos,aristas,local}){
  for(let i=0;i<pos.count;i++)v.fromBufferAttribute(pos,i).applyMatrix4(inv).toArray(local,3*i)
  for(let k=0;k<aristas.length;k+=2){
   const a=aristas[k],b=aristas[k+1],ya=local[a+1],yb=local[b+1]
   if(ya===yb||Math.max(local[a+2],local[b+2])<.035)continue
   const inicio=Math.max(0,Math.ceil((Math.min(ya,yb)-cintura)/dy+n))
   const fin=Math.min(n,Math.floor((Math.max(ya,yb)-cintura)/dy+n))
   for(let j=inicio;j<=fin;j++){
    const fila=filas[j],t=(fila.y-ya)/(yb-ya)
    const x=mix(local[a],local[b],t),z=mix(local[a+2],local[b+2],t)+.014
    for(let i=0;i<=m;i++){
     const dx=fila.x[i]-x
     fila.apoyo[i]=Math.max(fila.apoyo[i],z-4.7*dx*dx)
    }
   }
  }
 }
 let paso=0
 function patron(u,v,i,j){
  const {x,y,z,t,apoyo}=filas[j]
  const pliegue=t*(.006*Math.cos(37*u+paso*.64)+.004*Math.sin(17*u-paso))
  const a=z[i]+pliegue,b=apoyo[i]
  // Máximo suave: nunca resta holgura y evita el salto al cambiar de pierna.
  const frente=.5*(a+b+Math.hypot(a-b,.017))
  const vuelo=t**4*(.004*Math.cos(18*u+paso*.6)+.009*(2*u-1)**6+.005*paso*(2*u-1))
  return [x[i],y+vuelo,frente]
 }
 const geo=shell(m,n,patron,false)
 const pieza=mesh(torso,geo,(_,y,z)=>color.clone().multiplyScalar(.83+.17*clamp(z/.175)))
 pieza.name='Delantal · faldón de trabajo'
 tejer(pieza,'lona')
 pieza.frustumCulled=false
 // Tanto la vuelta del bajo como los dos bolsillos se cosen a la retícula
 // del faldón, de modo que no queden suspendidos al adelantar una pierna.
 const remates=[]
 function coserBase(nombre,w,h,col,funcion){
  const paño=shell(w,h,funcion,false)
  const parte=tejer(mesh(torso,paño,col),'lona')
  parte.name=nombre;parte.frustumCulled=false
  remates.push(()=>shell(w,h,funcion,false,paño))
 }
 const pos=geo.attributes.position
 function ancla(i,j,dx,dy,dz){
  const k=j*(m+1)+i
  return [pos.getX(k)+dx,pos.getY(k)+dy,pos.getZ(k)+dz]
 }
 for(const lado of [0,m]){
  coserBase('Ribete lateral',1,n,hilo,(u,v,i,j)=>ancla(lado,j,(u-.5)*.0045,0,.002))
 }
 for(const j of [0,1])coserBase('Dobladillo',m,1,hilo,(u,v,i)=>ancla(i,j,0,.003*v,.002))
 if(corto)for(const inicio of [5,20]){
  const altura=(u,v)=>.003+.014*Math.sin(Math.PI*u)*(.42+.58*v)
  coserBase('Bolsillo de cintura',15,14,color.clone().multiplyScalar(.68),(u,v,i,j)=>
   ancla(inicio+i,7+j,0,-.009*Math.sin(Math.PI*u)*(1-v),altura(u,v)))
  coserBase('Vivo de bolsillo',15,1,hilo,(u,v,i)=>
   ancla(inicio+i,21,0,-.006*v,altura(u,1)+.002))
 }
 return {coser(phi,camina){
  paso=Math.sin(phi+.35)*camina
  inv.copy(torso.matrix).invert()
  for(const fila of filas)fila.apoyo.fill(0)
  for(const pierna of piernas)apoyar(pierna)
  shell(m,n,patron,false,geo)
  for(const actualizar of remates)actualizar()
 }}
}
