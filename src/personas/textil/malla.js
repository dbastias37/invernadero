import {BufferGeometry,BufferAttribute,DynamicDrawUsage,Mesh,Vector3} from 'three'

// Subdividir solo al dibujar. Cada muestra conserva sus coordenadas y sus
// pesos durante toda la vida de la prenda. La costura UV duplica la normal.
function pesos(x,n,abierto){
 const i=Math.floor(x),t=x-i
 if(t===0)return [[abierto?i:i%n,1]]
 const lista=[]
 for(const [k,w] of [[i-1,-1/16],[i,9/16],[i+1,9/16],[i+2,-1/16]]){
  lista.push([abierto?Math.min(n,Math.max(0,k)):(k+n)%n,w])
 }
 return lista
}

export function superficie(panel,material){
 const {n,m,abierto}=panel,N=2*n,M=2*m,columnas=abierto?n+1:n
 const geo=new BufferGeometry(),indices=[],origen=[],peso=[],fin=[]
 const pos=new BufferAttribute(new Float32Array((N+1)*(M+1)*3),3).setUsage(DynamicDrawUsage)
 const uv=[],color=[]
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
  const a=j*(N+1)+i
  uv.push(i/N,j/M)
  for(const [fila,y] of pesos(j/2,m,true))for(const [col,x] of pesos(i/2,n,abierto)){
   origen.push(3*(fila*columnas+col));peso.push(x*y)
  }
  fin.push(origen.length)
  const sombra=.85+.15*Math.max(0,Math.sin(Math.PI*j/M))**.45-(j===M||j===0?.13:0)
  color.push(sombra,sombra,sombra)
  if(i<N&&j<M)indices.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2)
 }
 geo.setAttribute('position',pos)
 geo.setAttribute('uv',new BufferAttribute(new Float32Array(uv),2))
 geo.setAttribute('color',new BufferAttribute(new Float32Array(color),3))
 geo.setIndex(indices)
 const obj=new Mesh(geo,material)
 obj.name=panel.nombre
 obj.userData.flex=true
 obj.frustumCulled=false
 const punto=new Vector3(),normal=new Vector3()
 function actualizar(p,inv){
  for(let i=0,k=0;i<fin.length;i++){
   let x=0,y=0,z=0
   for(;k<fin[i];k++){
    const a=origen[k],w=peso[k]
    x+=p[a]*w;y+=p[a+1]*w;z+=p[a+2]*w
   }
   punto.set(x,y,z).applyMatrix4(inv).toArray(pos.array,i*3)
  }
  pos.needsUpdate=true
  geo.computeVertexNormals()
  if(!abierto){
   const norm=geo.attributes.normal
   for(let j=0;j<=M;j++){
    const a=j*(N+1),b=a+N
    normal.fromBufferAttribute(norm,a).add(punto.fromBufferAttribute(norm,b)).normalize()
    normal.toArray(norm.array,3*a);normal.toArray(norm.array,3*b)
   }
  }
  geo.boundingSphere=null
  geo.boundingBox=null
 }
 return {obj,actualizar}
}

// Una subdivisión de Catmull-Clark con pesos positivos precalculados.
// Las dos cartas de una unión consultan el mismo punto y la misma normal.
export function superficieCosida(red,material,nombre){
 const {caras,libertad,fijos}=red,n=libertad.length
 const vecinos=Array.from({length:n},()=>[]),aristas=new Map()
 const recetas=Array.from({length:n},()=>new Map())
 function sumar(m,i,w){m.set(i,(m.get(i)??0)+w)}
 const clave=(a,b)=>Math.min(a,b)*n+Math.max(a,b)
 for(const cara of caras)for(let j=0;j<4;j++){
  const a=cara[j],b=cara[(j+1)%4],k=clave(a,b)
  let e=aristas.get(k)
  if(!e){
   e={a,b,id:recetas.length,caras:[]}
   recetas.push(new Map());aristas.set(k,e)
   vecinos[a].push(e);vecinos[b].push(e)
  }
  e.caras.push(cara)
 }
 for(const {a,b,id,caras:v} of aristas.values()){
  const m=recetas[id]
  if(v.length===1||fijos[a]&&fijos[b]){sumar(m,a,.5);sumar(m,b,.5);continue}
  sumar(m,a,.25);sumar(m,b,.25)
  for(const cara of v)for(const k of cara)sumar(m,k,.0625)
 }
 for(let i=0;i<n;i++){
  const v=vecinos[i],m=recetas[i],r=v.length
  if(fijos[i]||v.some(e=>e.caras.length===1)){sumar(m,i,1);continue}
  sumar(m,i,(r-3)/r)
  for(const e of v){
   sumar(m,e.a,1/(r*r));sumar(m,e.b,1/(r*r))
   for(const cara of e.caras)for(const a of cara)sumar(m,a,1/(8*r*r))
  }
 }
 const indices=[],uv=[],color=[],logicos=[],copias=new Map()
 function punto(k,u,v){
  const llave=k+'|'+u.toFixed(6)+'|'+v.toFixed(6)
  if(copias.has(llave))return copias.get(llave)
  const id=logicos.length
  copias.set(llave,id);logicos.push(k);uv.push(u,v)
  const luz=.88+.12*Math.sin(Math.PI*v)**.5-(v>.99||v<.01?.1:0)
  color.push(luz,luz,luz)
  return id
 }
 for(let i=0;i<caras.length;i++){
  const c=caras[i],m=new Map()
  const [u,v,s,t,h=v,l=t]=red.uv[i],x=(u+s)*.5,y=(v+t+h+l)*.25
  const extremos=[[u,v],[s,h],[s,l],[u,t]],medios=[[x,(v+h)/2],[s,(h+l)/2],[x,(l+t)/2],[u,(v+t)/2]]
  const centro=punto(recetas.length,x,y);recetas.push(m)
  const mitad=c.map((a,k)=>punto(aristas.get(clave(a,c[(k+1)%4])).id,...medios[k]))
  for(let k=0;k<4;k++){
   const a=c[k],q=punto(a,...extremos[k]),b=mitad[k],d=mitad[(k+3)%4]
   sumar(m,a,.25)
   indices.push(q,d,centro,q,centro,b)
  }
 }
 const origen=[],pesos=[],fin=[]
 for(const m of recetas){
  for(const [a,w] of m){origen.push(3*a);pesos.push(w)}
  fin.push(origen.length)
 }
 const geo=new BufferGeometry(),pos=new BufferAttribute(new Float32Array(3*logicos.length),3).setUsage(DynamicDrawUsage)
 geo.setAttribute('position',pos);geo.setAttribute('uv',new BufferAttribute(Float32Array.from(uv),2))
 geo.setAttribute('color',new BufferAttribute(Float32Array.from(color),3));geo.setIndex(indices)
 const obj=new Mesh(geo,material),tmp=new Vector3(),puntos=new Float32Array(3*fin.length)
 obj.name=nombre;obj.userData.flex=true;obj.frustumCulled=false
 geo.userData.nodos=Uint16Array.from(logicos)
 const duplicados=[],primero=new Map()
 for(let i=0;i<logicos.length;i++){
  const k=logicos[i]
  if(primero.has(k))duplicados.push([primero.get(k),i])
  else primero.set(k,i)
 }
 const otro=new Vector3()
 function actualizar(p,inv){
  for(let i=0,k=0;i<fin.length;i++){
   let x=0,y=0,z=0
   for(;k<fin[i];k++){
    const a=origen[k],w=pesos[k]
    x+=p[a]*w;y+=p[a+1]*w;z+=p[a+2]*w
   }
   tmp.set(x,y,z).applyMatrix4(inv).toArray(puntos,i*3)
  }
  for(let i=0,j=0;i<logicos.length;i++,j+=3){
   const a=3*logicos[i]
   pos.array[j]=puntos[a];pos.array[j+1]=puntos[a+1];pos.array[j+2]=puntos[a+2]
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
  const normal=geo.attributes.normal
  for(const [a,b] of duplicados){
   tmp.fromBufferAttribute(normal,a).add(otro.fromBufferAttribute(normal,b)).toArray(normal.array,a*3)
  }
  for(const [a,b] of duplicados){
   tmp.fromBufferAttribute(normal,a).normalize()
   tmp.toArray(normal.array,a*3);tmp.toArray(normal.array,b*3)
  }
  geo.boundingSphere=null;geo.boundingBox=null
 }
 return {obj,actualizar}
}
