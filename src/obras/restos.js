import {T,group,pi,contact} from '../art.js'

// Lámina plegada, nervio central y pecíolo. La hojarasca lanza pequeñas
// sombras de contacto sin volver a dibujar miles de piezas en el mapa de luz.
function hoja(ancha){
 const vertices=[],colores=[],caras=[]
 function punto(x,y,z,c){
  vertices.push(x,y,z);colores.push(c,c,c)
 }
 for(let i=0;i<=9;i++){
  const t=i/9,x=t*2-1,w=Math.max(.005,Math.sin(t*pi)**.85*(ancha?.47:.38)*(1+.14*Math.sin(7*t)))
  const y=.16*x*x+.053*Math.sin(x*4),k=vertices.length/3
  punto(x,y+.13*w,w,.7+.25*t);punto(x,y-.021,.016,1)
  punto(x,y+.011,0,1.74);punto(x,y,-.016,1.5);punto(x,y+.19*w,-w,.84+.33*t)
  if(i)for(let j=k;j<k+4;j++)caras.push(j-5,j-4,j,j,j-4,j+1)
 }
 const a=vertices.length/3
 punto(-1.31,.158,-.023,.4);punto(-1.31,.158,.023,.4)
 punto(-.82,.106,.019,.66);punto(-.82,.106,-.019,.66)
 caras.push(a,a+1,a+2,a,a+2,a+3)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colores,3))
 geo.setIndex(caras);geo.computeVertexNormals()
 return geo
}

// Un grumo se mueve como una sola pieza con tierra fina a su alrededor.
// Evita dibujar o simular cada mota por separado.
function migas(){
 const puntos=[],caras=[]
 for(let i=0;i<8;i++){
  const a=i*2.4,d=i**1.17,r=i?.24+.038*(8-i):1
  const x=d*Math.cos(a),z=.64*d*Math.sin(a),k=puntos.length/3
  puntos.push(x-r,0,z,x,0,z-r,x+r,0,z,x,0,z+r,x+.14*r,r,z)
  for(let j=0;j<4;j++)caras.push(k+j,k+4,k+(j+1)%4)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(puntos,3))
 geo.setIndex(caras);geo.computeVertexNormals()
 return geo
}

const interior=[[0xaf5524,0xc08219,0x677936,0x7f5c23,0x9c9b3b,0xaa671b],
 [0xc08338,0x7e482b,0x936633,0x8d4021],[0x3b2119,0x5a3523,0x4e3423,0x834c2e,0x422916],[0x412a1c,0x2e1b10,0x784a26]]
const exterior=[[0xae4c18,0xe29a19,0xb06325,0xb5a139,0xb6861b,0x9a4728,0x75823d,0xe8a932,0xa03717],
 [0xb97135,0x8e6333,0x685849,0xe9b04d,0xd8841a],[0x5d4634,0x9c7458,0x4b3930,0x89735e,0x614a37],[0x604331,0x9e683d,0x392822]]

// Cuatro lotes y sus sombras para los nueve sectores. Al barrer se actualiza
// sólo las matrices de las piezas que arrastran las cerdas.
export function restosEnPiso(mundo,suelos,pala){
 const g=group(mundo),obj=new T.Object3D(),color=new T.Color()
 g.name='Tierra y hojas'
 const oculto=new T.Matrix4().makeScale(0,0,0)
 const cantidades=[0,0,0,0],base=new T.Matrix4(),destino=new T.Vector3()
 let total=0
 for(const p of suelos)if(p.b){
  for(const r of p.b.restos){r.indice=cantidades[r.tipo]++;r.sombra=total++}
 }
 function lote(geo,n,mat){
  const m=new T.InstancedMesh(geo,mat,n)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.frustumCulled=false;m.raycast=()=>{};m.receiveShadow=!mat.transparent
  g.add(m);return m
 }
 const lotes=[hoja(true),hoja(false),new T.IcosahedronGeometry(1),migas()].map((geo,i)=>
  lote(geo,cantidades[i],new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:i<2})))
 const sombra=contact(g,0,0,0,1,1,.33);sombra.removeFromParent()
 const sombras=lote(sombra.geometry.rotateX(-pi/2),total,sombra.material)
 for(const p of suelos)if(p.b){
  for(const r of p.b.restos){
   const colores=(p.fuera?exterior:interior)[r.tipo]
   lotes[r.tipo].setColorAt(r.indice,color.setHex(colores[Math.floor(r.semilla*colores.length)]))
  }
  for(const r of p.b.restos)pieza(r,false)
 }
 function pieza(r,conPala){
  const radio=r.radio,m=lotes[r.tipo],hoja=r.tipo<2,polvo=r.tipo===3
  if(r.dentro&&!conPala){
   m.setMatrixAt(r.indice,oculto);sombras.setMatrixAt(r.sombra,oculto);return
  }
  let x=r.x,z=r.z,y=r.alto+r.salto+(hoja?.004+r.semilla*.009:polvo?0:radio*.42)
  if(r.dentro){
   const u=r.desliz**2*(3-2*r.desliz),a=r.i*2.39996323,rho=Math.sqrt(r.semilla)
   destino.set(-.167+Math.cos(a)*.113*rho,
    .036+.043*(1-rho)+radio*.135+(hoja?.013:0),
    Math.sin(a)*.212*rho).applyMatrix4(base)
   x+=(destino.x-x)*u;y+=(destino.y-y)*u+.032*Math.sin(pi*u);z+=(destino.z-z)*u
  }
  obj.position.set(x,.004+y,z)
  obj.rotation.set(hoja?.145*Math.sin(r.i)+r.salto*18:polvo?0:r.semilla*2.12,r.giro,hoja?.21*(r.semilla-.5)+r.salto*9:polvo?0:r.i*.357,'YXZ')
  obj.scale.set(radio,radio*(hoja?1:r.tipo===2?.71:.44),radio*(r.tipo===1?.65:1))
  obj.updateMatrix();m.setMatrixAt(r.indice,obj.matrix)
  if(r.dentro)sombras.setMatrixAt(r.sombra,oculto)
  else{
   obj.position.x+=.004+y*.23;obj.position.y=.0057;obj.position.z+=.002+y*.15
   obj.rotation.set(0,r.giro,0)
   obj.scale.set(radio*(hoja?2.71:polvo?13:4.1),1,radio*(hoja?1.83:polvo?9:4.1))
   obj.updateMatrix();sombras.setMatrixAt(r.sombra,obj.matrix)
  }
 }
 function dibujar(pasada,final=false){
  if(pala.base.visible)base.multiplyMatrices(pala.base.matrix,pala.g.matrix)
  for(const {r} of pasada.monton)pieza(r,!final&&pala.base.visible)
  for(const m of lotes)m.instanceMatrix.needsUpdate=true
  sombras.instanceMatrix.needsUpdate=true
 }
 function completar(p){
  for(const r of p.b.restos)if(!r.dentro){
   r.dentro=true;pieza(r,false)
  }
 }
 return {dibujar,completar,quitar(){
  g.removeFromParent()
  for(const m of g.children){m.dispose();m.geometry.dispose();m.material.dispose()}
 }}
}
