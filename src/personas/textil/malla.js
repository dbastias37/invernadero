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
  // La pretina ocupa menos altura y el doble de contorno que una pernera.
  if(panel.pretina)uv.push(2*i/N,j/M*.245)
  else uv.push(i/N,j/M)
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
