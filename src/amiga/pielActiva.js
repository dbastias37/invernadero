import * as T from 'three'
import {suave,sat} from './escultura.js'
const {min,max,abs,exp,sin,cos,sqrt}=Math
const hundir=(x,s)=>.5*(x+sqrt(x*x+s*s))
const mezclar=(x,y,a)=>x+(y-x)*a
export function pielActiva(rig){
 const {m,huesos}=rig,g=m.geometry,{position,skinIndex,skinWeight,color}=g.attributes,n=position.count
 const p=position.array,f=skinIndex.array,w=skinWeight.array,jaw=g.morphAttributes.position[0].array
 const M=huesos.map(h=>h.matrix.elements)
 const real=new T.BufferGeometry(),a=new Float32Array(p.length),b=new Float32Array(p.length)
 real.setAttribute('position',new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage))
 real.setIndex(g.index);real.setAttribute('color',color);real.setAttribute('descanso',position)
 const plieguePata={value:0}
 const material=m.material.clone(),base=m.material.onBeforeCompile
 material.onBeforeCompile=sh=>{
  base(sh)
  sh.uniforms.plieguePata=plieguePata
  sh.fragmentShader='uniform float plieguePata;\n'+sh.fragmentShader
  sh.vertexShader='attribute vec3 descanso;\n'+sh.vertexShader.replace('capa=position','capa=descanso')
  // Los cojinetes se pintan en el espacio de reposo de cada planta.
  // Las marcas siguen la deformación de los dedos sin piezas superpuestas.
  sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  if(capa.z< -4.&&capa.y<4.16){
   float oclusion=smoothstep(.45,4.5,capa.y)*(1.-smoothstep(-11.,-7.,capa.z));
   diffuseColor.rgb*=1.-plieguePata*.33*oclusion;
  }
  if(capa.y<1.08){
   float delante=step(0.,capa.z);
   vec2 p=vec2(abs(capa.x)-mix(5.,4.7,delante),capa.z-mix(-10.6,13.1,delante));
   vec2 q=vec2(abs(p.x),p.y);
   float d0=length((q-vec2(.67,-.31))/vec2(.702,.708));
   float d1=length((q-vec2(0.,-.025))/vec2(.759,.871));
   float d2=length((q-vec2(.591,1.895))/vec2(.456,.673));
   vec2 lateral=q-vec2(1.56,1.26);
   float d3=length(mat2(.91,.414,-.414,.91)*lateral/vec2(.42,.634));
   float d=min(min(d0,d1),min(d2,d3));
   float blur=.067+min(.23,fwidth(d));
   float cubrir=(1.-smoothstep(1.-blur,1.+blur,d))*(1.-smoothstep(.53,1.015,capa.y));
   vec3 colorPiel=mix(vec3(.408,.152,.128),vec3(.793,.371,.311),1.-smoothstep(.3,1.1,d));
   diffuseColor.rgb=mix(diffuseColor.rgb,colorPiel,cubrir);
  }`)
 }
 const cuerpo=new T.Mesh(real,material)
 cuerpo.name='Amiga · piel continua';cuerpo.castShadow=cuerpo.receiveShadow=true;cuerpo.frustumCulled=false
 rig.gato.add(cuerpo);m.visible=false
 const vecinos=Array.from({length:n},()=>[]),inds=g.index.array
 for(let i=0;i<inds.length;i+=3){
  for(let k=0;k<3;k++)vecinos[inds[i+k]].push(inds[i+(k+1)%3]*3)
 }
 // La base de las orejas se redondea una sola vez en la pose de enlace,
 // antes de calcular los pliegues y de sembrar las fibras del pelaje.
 function redondearOrejas(){
  const raices=[],pesos=new Float32Array(n)
  for(let i=0;i<n;i++){
   const x=abs(p[3*i]),y=p[3*i+1],z=p[3*i+2]
   if(y<28.8||y>35||x<4.9)continue
   // Desvanecer el ajuste hacia la sien, la frente y la punta.
   const peso=suave(4.9,6.9,x)*suave(3.1,1.2,abs(y-31.9))*suave(4,1.6,abs(z-18.55))
   if(peso>.001){raices.push(i);pesos[i]=peso}
  }
  const orejas=plan(raices,pesos)
  b.set(p)
  for(let k=0;k<9;k++){suaviza(p,b,.64,orejas);suaviza(b,p,.64,orejas)}
  // Algunos vértices de la sien ahora alcanzan el cartílago. Repartir
  // el giro según su nueva altura sin restar peso al cuello.
  for(const i of raices){
   const hueso=p[3*i]<0?5:6
   let cabeza=-1,oreja=-1,libre=-1
   for(let k=4*i;k<4*i+4;k++){
    if(f[k]===4)cabeza=k
    if(f[k]===hueso)oreja=k
    if(!w[k])libre=k
   }
   if(cabeza<0)continue
   const giro=suave(31.8,36.55,p[3*i+1])
   if(oreja<0){
    if(!giro||libre<0)continue
    oreja=libre
    f[oreja]=hueso
   }
   const total=w[cabeza]+w[oreja]
   w[oreja]=total*giro
   w[cabeza]=total-w[oreja]
  }
  skinIndex.needsUpdate=skinWeight.needsUpdate=position.needsUpdate=true
  g.computeVertexNormals()
 }
 redondearOrejas()
 const relaja=new Float32Array(n),porcion=new Float32Array(n),pliegue=new Float32Array(p.length),torax=new Float32Array(n)
 const muslo=new Float32Array(n),planta=new Float32Array(n)
 for(let i=0;i<n;i++){
  const j=i*3,x=p[j],y=p[j+1],z=p[j+2],u=abs(x)
  let cara=0,cola=0,pata=0,pie=0
  for(let k=i*4;k<i*4+4;k++){
   const h=f[k],v=w[k]
   if(h>=4&&h<=6)cara+=v
   if(h>=23)cola+=v
   if(h>=15&&h<23)pata+=v
   if(h>=10&&h<23&&(h-10)%4===0)pie+=v
  }
  planta[i]=pie*suave(2.9,.64,y)
  relaja[i]=(1-suave(.33,.959,cara))*(1-.985*suave(.31,.914,pie))*(.73+.19*suave(4,13,y))*(1-.79*suave(19.5,26,-z))
  torax[i]=(1-cara)*suave(12,18,y)*suave(-12,2,z)*suave(16,10,z)
  // Curva de compresión de la grupa. La coordenada vertical permanece
  // ordenada al plegar el muslo sobre el tarso. Las punteras se conservan.
  const r=suave(22.6,17.3,y)*suave(3.1,-5.5,z)*(1-suave(16.5,20.3,-z))
  porcion[i]=max(r,(1-suave(16.7,20.1,y))*pata)
  muslo[i]=suave(2.1,6.8,y)*(1-suave(11.6,17.8,y))
  const h=suave(2.05,6.6,y),u1=suave(6.6,11.9,y),u2=suave(11.9,19.3,y)
  pliegue[j]=x+Math.sign(x)*suave(.01,3.1,u)*(1.36+.54*muslo[i]-.6*u2)
  pliegue[j+1]=y-.813*(hundir(y-2.40,.76)-hundir(y-16.88,1.86))+.023
  const tob=suave(1.37,4.3,y)*suave(8.23,4.99,y)
  const zc=-11.9-2.31*suave(2.8,6.2,y)
  pliegue[j+1]=mezclar(pliegue[j+1],1.59+.51*(z-zc)+.04*(y-4),tob)
  pliegue[j+1]+=suave(6.3,9.1,y)*suave(20,12,y)*(.158*(z+10)+.21)
  pliegue[j+2]=z+10.42-4.9*h+1.43*u1-2.19*u2
  pliegue[j+2]=mezclar(pliegue[j+2],-4.32-1.47*(y-4)+.37*(z-zc),tob)
 }
 const tapa=new Float32Array(n)
 // Al cerrarse el ojo asciende la piel de la órbita hasta el borde del párpado.
 const canela=new T.Color('#c57939'),cacao=new T.Color('#5a4539'),tinte=new T.Color()
 for(let i=0;i<n;i++){
  const x=p[3*i],y=p[3*i+1],z=p[3*i+2];if(z<22.6||y<25||y>32.1)continue
  const u=(abs(x)-3.16)/1.055,v=(y-28.72)/1.092-.097*u
  const mascara=suave(1.52,.48,Math.hypot(u/1.82,v/1.51))
  const manto=26.349-.427*u-.263*u*u-.388*v*v-.018*u*u*v*v
  tapa[i]=max(0,manto-.115-z)*mascara
  tinte.fromBufferAttribute(color,i)
  tinte.lerp(x>0?canela:cacao,mascara*(.64+.23*suave(-1,1,v)))
  color.setXYZ(i,tinte.r,tinte.g,tinte.b)
 }
 const toques=[],local=[],fuerza=new Float32Array(n)
 for(let i=0;i<n;i++){
  const x=p[i*3],y=p[i*3+1],z=p[i*3+2]
  fuerza[i]=Math.max(suave(-21,-19.25,z)*suave(-14,-17.5,z)*suave(12,15,y)*suave(23,18,y),suave(1.18,3.44,y)*suave(9.4,4.8,y)*suave(8.2,9.91,abs(z)),suave(11,14,y)*suave(20,15,y)*suave(-16,-9,z)*suave(3,-2,z),
   suave(6,10,y)*suave(18,13,y)*suave(3,8,z)*suave(18,12,z)*suave(5,3,abs(x)))
  if(fuerza[i]>.01)local.push(i)
 }
 // Cada pasada lee exclusivamente la malla anterior. Ordenar por valencia
 // permite recorrer bloques contiguos sin cambiar la suma de cada vértice.
 function plan(indices,pesos){
  const grupos=[]
  for(const i of indices){
   const grado=vecinos[i].length
   ;(grupos[grado]??=[]).push(i)
  }
  return grupos.map((lista,grado)=>{
   const datos=new (p.length<65536?Uint16Array:Uint32Array)((grado+1)*lista.length)
   const factor=new Float32Array(lista.length)
   for(let k=0,j=0;k<lista.length;k++){
    const i=lista[k]
    datos[j++]=3*i;datos.set(vecinos[i],j);j+=grado
    factor[k]=pesos[i]
   }
   return {datos,factor,grado}
  }).filter(Boolean)
 }
 for(let i=0;i<n;i++)if(relaja[i]>.001)toques.push(i)
 const region=plan(local,fuerza),general=plan(toques,relaja)
 const exterior=plan(toques.filter(i=>p[3*i+2]<-3&&p[3*i+2]>-18&&p[3*i+1]<20),relaja)
 // Al agacharse mientras camina, la piel de los codos y los muslos se desliza
 // bajo el vientre. Relajar sólo esa banda evita pinzar el pliegue.
 const inguinal=new Float32Array(n), pliegues=[]
 for(let i=0;i<n;i++){
  const x=abs(p[i*3]),y=p[i*3+1],z=p[i*3+2]
  const w=max(suave(-10,-6.9,z)*suave(-1.5,-4.85,z)*suave(10.5,13,y)*suave(17.4,14.6,y)*suave(6.85,4.67,x),
    suave(7.6,10.6,z)*suave(14.6,11.9,z)*suave(7.6,10,y)*suave(14.9,11.4,y)*suave(6.8,4.77,x)*suave(1,3.6,x))
  if(w>.002){inguinal[i]=w;pliegues.push(i)}
 }
 const union=plan(pliegues,inguinal)
 vecinos.length=0
 function suaviza(p0,p1,k,bloques=general){
  for(let b=0;b<bloques.length;b++){
   const {datos,factor,grado}=bloques[b]
   for(let v=0,l=0;v<factor.length;v++){
    const j=datos[l++],t=k*factor[v]
    let x=0,y=0,z=0
    for(let fin=l+grado;l<fin;l++){
     const a=datos[l];x+=p0[a];y+=p0[a+1];z+=p0[a+2]
    }
    p1[j]=mezclar(p0[j],x/grado,t);p1[j+1]=mezclar(p0[j+1],y/grado,t);p1[j+2]=mezclar(p0[j+2],z/grado,t)
   }
  }
 }
 // Suma de áreas orientadas en el mismo orden de índices que en Three.
 // La topología está fija. Solo se actualizan dos atributos dinámicos.
 const normal=new Float32Array(p.length)
 real.setAttribute('normal',new T.BufferAttribute(normal,3).setUsage(T.DynamicDrawUsage))
 function normales(){
  normal.fill(0)
  for(let k=0;k<inds.length;k+=3){
   const i=inds[k]*3,j=inds[k+1]*3,h=inds[k+2]*3
   const dx=a[h]-a[j],dy=a[h+1]-a[j+1],dz=a[h+2]-a[j+2]
   const ex=a[i]-a[j],ey=a[i+1]-a[j+1],ez=a[i+2]-a[j+2]
   const x=dy*ez-dz*ey,y=dz*ex-dx*ez,z=dx*ey-dy*ex
   normal[i]+=x;normal[i+1]+=y;normal[i+2]+=z
   normal[j]+=x;normal[j+1]+=y;normal[j+2]+=z
   normal[h]+=x;normal[h+1]+=y;normal[h+2]+=z
  }
  for(let i=0;i<normal.length;i+=3){
   const x=normal[i],y=normal[i+1],z=normal[i+2],k=1/(sqrt(x*x+y*y+z*z)||1)
   normal[i]=x*k;normal[i+1]=y*k;normal[i+2]=z*k
  }
  real.attributes.normal.needsUpdate=true
 }
 // El giro de la pelvis depende de la posición de enlace. Se conserva en
 // doble precisión para que cada componente se redondee solo al almacenarla.
 const giroReposo=new Float64Array(n*6)
 for(let i=1;i<a.length;i+=3){
  const j=2*(i-1)
  const x=p[i-1],y=p[i],z=p[i+1]
  const peso=suave(6.5,.45,z)*suave(-21.2,-15.4,z)
  if(!peso)continue
  const ang=1.32*suave(6.8,-6.6,z),ax=x*cos(ang)-(y-20)*sin(ang)
  const ay=x*sin(ang)+(y-20)*cos(ang)+7.9
  const pierna=suave(15.6,5,y)*suave(.25,-5.55,z),cerca=suave(6,1.6,y)
  const abrigo=suave(12,3,y)*suave(-1,-4.6,z)
  const giro=suave(-3,4,x)
  giroReposo[j]=peso;giroReposo[j+1]=giro;giroReposo[j+2]=pierna
  giroReposo[j+3]=ax-2.07*suave(1,16,ax)-.29*giro*abrigo
  giroReposo[j+4]=mezclar(ay,2.34+(x-Math.sign(x)*5)*.86+.087*(y-4),cerca*.75)-3.8*suave(15,5,y)*suave(2,6,y)*giro+.42*abrigo*(1-giro)-1.60*giro*suave(7.8,3.2,y)
  giroReposo[j+5]=z+4.05*suave(7.56,-8.45,z)+3.25*pierna+6.84*abrigo*giro-2.76*abrigo*(1-giro)
 }
 function apoyos(sit,lie,cerrar){
  for(let i=1;i<a.length;i+=3){
   const X=a[i-1],Z=a[i+1],Y=a[i]
   // Fuera de estos límites todos los pesos de apoyo son exactamente cero.
   if(cerrar&&Y<19&&Z<8){
    const debajo=cerrar*suave(3.4,-5.5,Z)*suave(-17,-13,Z)*suave(13,9.6,abs(X))
    a[i]=Y*(1-.736*debajo*suave(11,2.7,Y))
    const lleno=suave(-14,-8,Z)*suave(5,1,Z)*suave(1,4,Y)*suave(14,8.5,Y)*cerrar
    a[i-1]+=X*.062*lleno
    a[i+1]+=1.97*lleno*suave(-7,-.35,Z)
    // Recoger la grupa al sentarse y descargar el peso sobre la cara externa.
    a[i+1]+=sit*(2.01*suave(8,-4,Z)*suave(19,8,Y))
    a[i]-=suave(-6,-13,Z)*.99*suave(10,4,Y)*suave(-19,-14,Z)*cerrar
    a[i]+=suave(-10,-14.1,Z)*.54*suave(4,0,Y)*cerrar
   }
   if(sit>.001&&a[i+1]<7&&a[i+1]>-19&&abs(X)>.5&&p[i+1]>-19.3){
    // Apoyo de los corvejones. El borde del muslo remonta la huella
    // y envuelve el costado formando una curva continua hacia la cadera.
    const u=abs(X),h=a[i],z=a[i+1],l=p[i]
    const apoyo=sit*suave(7,3.98,z)*suave(-19,-11,z)*suave(.5,5,u)*suave(-19.3,-16,p[i+1])
    const peso=apoyo*suave(1.46,6.73,l)*suave(14,8.3,h)
    a[i]+=peso*(.34+1.2*suave(-6.3,1.8,z))*suave(.2,2.7,h)
    a[i-1]+=Math.sign(X)*peso*(1.57*suave(1.9,7.1,h)-1.12*suave(5.8,1.7,h))
    a[i+1]-=peso*2.03*suave(-6.8,1,z)*suave(8,2.3,h)
    a[i+1]+=.91*apoyo*suave(6,1.9,l)
    a[i-1]+=Math.sign(X)*apoyo*(.46*suave(4.8,1.63,l)-.49*suave(6,10,l)*suave(5,3,h))
   }
   if(lie>.001){
    // Rotación progresiva de la pelvis alrededor de la columna al descansar.
    const j=2*(i-1),peso=giroReposo[j]*lie
    if(peso>0){
     const giro=giroReposo[j+1],rodar=4*(1-lie)*peso*giroReposo[j+2]
     a[i-1]=mezclar(a[i-1],giroReposo[j+3],peso)+3.6*rodar*(giro-.18)
     a[i]=mezclar(a[i],giroReposo[j+4],peso)+3.3*rodar*giro
     a[i+1]=mezclar(a[i+1],giroReposo[j+5],peso)
    }
   }
  }
 }
 function aplicar(post){
  const {a:pose,vaiven,res,walk,t}=post,{sit,lie,dormir,estirar}=pose
  plieguePata.value=sit
  const cerrar=sat(sit+lie),abajo=lie/max(.001,cerrar),respira=(res+.031*sin(1.07*t))*.78
  const boca=m.morphTargetInfluences[0],pestana=rig.cara.children[0].material.uniforms.f.value.z
  // El avance por el antebrazo usa el eje longitudinal de la propia malla.
  // La sección gira poco a poco hasta la parte superior del pie.
  const palma=post.pies[0],E=new T.Vector3(-4.93,12,8.9).applyMatrix4(huesos[8].matrix)
  const largo=E.distanceTo(palma),u0=palma.clone().sub(E).normalize()
  const lavado=post.aseoGLB.wash,curl=.84+.19*lavado,ang=.074+.16*lavado
  const parcial=suave(.05,.86,pose.lavar)
  const u1=new T.Vector3(sin(curl)*cos(ang),sin(ang),cos(curl)*cos(ang))
  const eje=new T.Vector3(),der=new T.Vector3(),arriba=new T.Vector3(),v=new T.Vector3()
  for(let i=0,j=0;i<n;i++,j+=3){
   let x=p[j],y=p[j+1]+boca*jaw[j+1],z=p[j+2]+boca*jaw[j+2]+pestana*tapa[i]
   let X=0,Y=0,Z=0
   for(let k=4*i;k<4*i+4;k++){
    const d=w[k];if(!d)continue;const q=M[f[k]]
    X+=d*(x*q[0]+y*q[4]+z*q[8]+q[12])
    Y+=d*(x*q[1]+y*q[5]+z*q[9]+q[13])
    Z+=d*(x*q[2]+y*q[6]+z*q[10]+q[14])
   }
   if(x<0&&y<12.6&&z>5&&parcial>0){
    const t=z-y-11.1
    const mezcla=parcial*suave(-13.8,-6.25,t)*suave(12.6,9.8,y)
    if(mezcla>0){
     const n=(y-1.7- .704*hundir(-t-.5,.9))*(1+.32*suave(.22,-5,t))
     const s=(t+n*suave(-5.2,.56,t)*.93)*.822
     const l=s/largo
     if(s<0){
      const k=max(0,1+l)
      v.copy(palma).addScaledVector(u0,s*(1-k*k)).addScaledVector(u1,s*k*k)
      eje.copy(u0).lerp(u1,k*k+2*l*k).normalize()
     }else{
      v.copy(palma).addScaledVector(u1,s);v.y-=s*s*.036
      eje.copy(u1);eje.y-=s*.072;eje.normalize()
     }
     der.set(eje.z,0,-eje.x).normalize()
     arriba.crossVectors(eje,der).normalize()
     const rot=.38*suave(-8,0,t),A=x+4.7-.21*suave(-5,-12,t)*-1,B=n+.22*suave(-3,0,t)
     v.addScaledVector(der,A*cos(rot)-B*sin(rot)).addScaledVector(arriba,B*cos(rot)+A*sin(rot))
     X=mezclar(X,v.x,mezcla);Y=mezclar(Y,v.y,mezcla);Z=mezclar(Z,v.z,mezcla)
    }
   }
   const r=cerrar*porcion[i]
   if(r>0){
    X=mezclar(X,pliegue[j]+Math.sign(x)*.65*abajo*suave(.08,3.1,abs(x)),r)
    Y=mezclar(Y,pliegue[j+1]-.17*abajo*muslo[i],r)
    Z=mezclar(Z,pliegue[j+2]-.63*abajo,r)
   }
   if(torax[i]){
    X+=respira*x*.126*torax[i];Y+=respira*(y-20)*.08*torax[i]
   }
   if(cerrar&&Z<.25&&Z>-17.3&&Y<16&&Y>.45&&abs(X)<12.7){
    const baja=cerrar*suave(.25,-11.7,Z)*suave(16,5,Y)*suave(-17.3,-13,Z)*suave(12.7,9.2,abs(X))
    Y-=baja*(.62+.681*suave(-9,-13,Z))*suave(.45,3.4,Y)
   }
   const carga=planta[i]&&Y<.54?planta[i]*suave(.54,.01,Y):0
   a[j]=X+(x-Math.sign(x)*4.83)*.036*carga
   a[j+1]=Y;a[j+2]=Z
  }
  b.set(a)
  for(let k=0;k<6;k++){suaviza(a,b,.67);suaviza(b,a,.486)}
  b.set(a)
  for(let k=0;k<6;k++){suaviza(a,b,.714,region);suaviza(b,a,.615,region)}
  if(walk>.001&&pose.bajar>.001){
   const k=suave(.04,.39,pose.bajar)*suave(.02,.68,walk)
   b.set(a)
   for(let i=0;i<6;i++){suaviza(a,b,.75*k,union);suaviza(b,a,.6*k,union)}
  }
  if(cerrar)apoyos(sit,lie,cerrar)
  if(sit>.45){
   // Redondear el arco externo de las patas traseras sobre la huella.
   b.set(a)
   for(let k=0;k<4;k++){suaviza(a,b,.545*suave(.45,.94,sit),exterior);suaviza(b,a,.54*suave(.45,.94,sit),exterior)}
  }
  if(lie>.001){
   b.set(a)
   for(let k=0;k<4;k++){suaviza(a,b,.58,region);suaviza(b,a,.55,region)}
  }
  // En vuelo, la raíz virtual no es un piso. Las extremidades y
  // la cola pueden descender por debajo de ella al salvar el canto.
  const piso=post.piso
  for(let i=1;i<a.length;i+=3){
   const y=a[i]-piso
   if(y<.78)a[i]=piso+.0002+hundir(y-.115,.075)+.124*suave(.075,.78,y)
  }
  rig.volumen?.(a,p,post)
  real.attributes.position.needsUpdate=true
  normales()
 }
 return {cuerpo,aplicar}
}
