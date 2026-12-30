import {suave} from './escultura.js'
const {abs,max,min,sign,sqrt}=Math
// La piel es una sola malla. Corregimos el pliegue sobre la huella sin
// soldar los dedos al vientre ni recortar la longitud del metatarso.
const mapas=new WeakMap()
function preparar(p,caras){
 const n=p.length/3,cache=[],movil=[],inicio=[0],aristas=[],pesos=[],filtro=[],b=new Float32Array(p.length)
 const adj=[]
 for(let i=0;i<caras.length;i+=3)for(let k=0;k<3;k++)
  (adj[caras[i+k]]??=[]).push(3*caras[i+(k+1)%3])
 for(let i=0;i<n;i++){
  const j=i*3,x=abs(p[j]),y=p[j+1],z=p[j+2]
  const region=suave(-20.2,-17.25,z)*suave(4,0,z)*suave(25,20,y)
  if(region<=0)continue
  const pata=suave(8.3,6.6,y)
  cache.push(j)
  movil.push(1-region*suave(17.7,12.8,y))
  pesos.push(region,pata)
  filtro.push(region*max(suave(2,4.15,y),.82*suave(-9.64,-12,z))*suave(1.13,4.2,x))
  for(const v of adj[i])aristas.push(v)
  inicio.push(aristas.length)
 }
 const mapa={
  carga:Float32Array.from(movil),lista:Int32Array.from(cache),vecinos:Int32Array.from(aristas),offset:Int32Array.from(inicio),
  w:Float32Array.from(pesos),k:Float32Array.from(filtro),b,
  delta:new Float32Array(cache.length*3),listo:false
 }
 mapas.set(p,mapa)
 return mapa
}
export function volumen(a,p,post,caras){
 const sit=suave(.59,.985,post.a.sit)
 if(!sit)return
 const mapa=mapas.get(p)||preparar(p,caras)
 const {lista,carga,vecinos,offset,b,w,k,delta}=mapa
 // La planta y el talón se mantienen sobre la misma huella al respirar.
 // Hacia el lomo se conserva el vaivén calculado por el esqueleto.
 const fijo=post.a.sit>.9999&&post.a.lie<.0001
 if(post.a.sit>.994&&mapa.listo){
  for(let i=0,t=0;i<lista.length;i++,t+=3){
   const j=lista[i],c=carga[i]
   a[j]=c*a[j]+delta[t];a[j+1]=max(.0002,c*a[j+1]+delta[t+1]);a[j+2]=c*a[j+2]+delta[t+2]
  }
  return
 }
 if(fijo)for(let i=0,t=0;i<lista.length;i++,t+=3){
  const j=lista[i]
  delta[t]=carga[i]*a[j];delta[t+1]=carga[i]*a[j+1];delta[t+2]=carga[i]*a[j+2]
 }
 // Se recupera altura en el tobillo y se curva el borde de la rodilla.
 for(let i=0;i<lista.length;i++){
  const j=lista[i],x=a[j],y=a[j+1],z=a[j+2],u=abs(x)
  if(y>14||z< -14)continue
  const r=sit*w[2*i],pie=w[2*i+1]
  const atras=suave(-9.3,-4.5,z)*suave(2.9,-3.4,z),muslo=suave(-6.5,1.5,z)*suave(6,3,z)
  const espesor=2.49*y/(.77+y)*suave(8,1.6,y)
  const curva=suave(.75,5.5,u)
  const arco=suave(1.54,5.42,y)*suave(12.5,5.8,y)
  const pierna=(1-pie)*suave(-9,-4,z)*suave(6,3.1,z)
  const ancho=suave(-9,-5,z)*suave(7,2,z)*suave(13,7,y)
  const tobillo=suave(-10,-4.3,z)*suave(3.4,.6,z)*suave(3,.3,y)
  const filo=suave(6.6,9.8,u)*suave(8,3.2,y)*suave(-13,-5,z)*suave(6,3.8,z)*(1-pie)
  a[j+1]+=r*curva*(atras*espesor+pie*.64*suave(.015,1.43,y)*suave(6,2.1,z)-2.18*muslo*arco-.88*tobillo*min(1,3*y)*suave(1.1,.49,y)+.33*filo)
  a[j]+=r*sign(x)*curva*(.6*ancho+.38*arco*pierna-1.13*filo+.14*pie)
  a[j+2]+=r*(.16*arco*muslo-.26*pie-.59*filo)
  const pliegue=suave(-8,-2,z)*suave(6,3,z)*suave(10.3,5,y)*(1-pie)
  const radio=(u-6.54)/2.5
  a[j+1]+=r*pliegue*(-.5+1.35*radio*radio/(1+.43*radio*radio))*suave(.5,2.75,y)
  a[j]+=r*sign(x)*(pliegue*(.55*suave(3.5,9,y)-.54*suave(8,4,y))*suave(5,8,u)-.28*pie*suave(1.9,5.01,z)*suave(5,8,u))
  a[j+2]+=r*pie*suave(2.7,4.99,z)*(.46-.41*(y-1.42)**2)
  const g=suave(-7,-2,z)*suave(5,1,z)*suave(1.4,4.4,u)
  a[j+1]+=r*g*(.19*pie*suave(.19,.87,y)-.15*(1-pie)*suave(1.5,2.9,y)*suave(8,3,y))
  a[j]+=r*sign(x)*(pie*.27*suave(-10,-4,z)*suave(2.4,-1.4,z)*suave(2.9,5.6,u))
 }
 // Difusión local por adyacencia, respetando el relieve de los dedos.
 function pulir(de,hacia){
  for(let i=0;i<lista.length;i++){
   if(!k[i])continue
   const j=lista[i],m=offset[i],n=offset[i+1]
   let x=0,y=0,z=0
   for(let t=m;t<n;t++){
    const v=vecinos[t];x+=de[v];y+=de[v+1];z+=de[v+2]
   }
   const f=k[i]*.65*sit,h=f/(n-m)
   hacia[j]=(1-f)*de[j]+h*x;hacia[j+1]=(1-f)*de[j+1]+h*y;hacia[j+2]=(1-f)*de[j+2]+h*z
  }
 }
 b.set(a)
 for(let i=0;i<5;i++){pulir(a,b);pulir(b,a)}
 // El plano de apoyo sube hacia los dedos. La cadera envuelve el corvejón
 // y el talón se recoge hacia dentro antes de alisar la unión.
 for(let i=0;i<lista.length;i++){
  const j=lista[i],x=a[j],u=abs(x),z=a[j+2],y=a[j+1],r=sit*w[i*2]
  if(y<9.4&&z<6&&z>-13){
   const pierna=suave(-10,-4.3,z)*suave(6,2.4,z)*suave(1,4.8,u)
   const dorso=2.37+.5*suave(-2.5,2,z),alto=y-dorso
   const espacio=suave(2.7,.6,abs(alto))
   const relleno=suave(9.4,6,y)*suave(1.8,4,u)*suave(-13,-7,z)*suave(5,1,z)
   const curva=suave(-9.4,-3,z)*suave(4,1,z)*suave(1.87,.4,y)
   const t=suave(2,6.7,u)*suave(4.3,1.9,y)
   const pata=w[i*2+1],dedo=suave(-2.1,2.8,z)*pata
   const borde=min(1,(u-7.22)**2/6.21)
   a[j+1]-=r*(.53*alto*espacio*pierna+.45*curva*suave(2.2,5,u)+.56*dedo*borde*suave(.53,2.73,y))
   const cadera=suave(-11,-5.6,z)*suave(1.6,-3,z)*suave(3.4,8.24,u)*suave(10,4,y)
   const atras=suave(-2,-6,z)*suave(-10,-7,z)*suave(2.2,.3,y)*suave(4,7,u)
   a[j]+=r*sign(x)*(cadera*suave(.37,2.66,y)*1.22-.72*atras)
   a[j+2]+=r*atras*.67
   const talon=suave(-1,-5.6,z)*suave(-11,-7,z)*suave(3.4,.05,y)*suave(3,6.75,u)
   a[j]+=r*sign(x)*(-.97*talon+.56*relleno-.48*t*pierna+dedo*suave(5,9,u)*(.26-.51*(y-1.2)**2))
  }
 }
 b.set(a)
 for(let i=0;i<3;i++){pulir(a,b);pulir(b,a)}
 // El talón se alarga hacia la grupa. Mantener el radio del metatarso
 // durante la flexión evita que se convierta en una lámina bajo la rodilla.
 for(let i=0;i<lista.length;i++){
  const j=lista[i],x=a[j],y=a[j+1],z=a[j+2],u=abs(x),r=sit*w[2*i]*suave(2.3,5.4,u)
  if(!r||y>18||z< -13||z>7)continue
  const pie=suave(4.2,1.2,y),cerca=suave(-10,-4.3,z)*suave(5.91,2.9,z)
  const alto=suave(-10,-4.2,z)*suave(4.8,-4.1,z)
  const arco=suave(-10,-1.6,z)*suave(6.95,3.5,z)
  const curv=suave(3.37,9.15,y)*suave(16,8.1,y)
  const talon=suave(-9,-5.5,z)*suave(2.2,-3,z)*suave(4.13,.9,y)
  const punta=suave(-.25,3.92,z)*suave(3.28,1.6,y)
  const bajo=suave(7.9,2.7,y)*suave(1.6,3.2,y)
  const base=suave(-10.6,-5.8,z)*suave(.41,-4.8,z)*suave(5.2,.63,y)
  const codo=suave(-10,-6.2,z)*suave(-3.6,-5.5,z)*suave(3.8,.97,y)
  const grupa=suave(-14,-8.1,z)*suave(-1,-6,z)*suave(8.2,2.68,y)*suave(1,4.8,u)
  a[j]+=r*sign(x)*(1.15*arco*curv+pie*.86*cerca+.22*talon-.03*arco*bajo+.26*punta+.54*base+.72*codo+.44*grupa)
  a[j+1]+=r*(1.21*alto*suave(10.6,2.85,y)*suave(0,2.78,y)+.35*cerca*suave(.3,2.7,y)*suave(8,3,y)+.10*bajo*arco-.71*grupa*suave(0,1.21,y))
  a[j+2]+=r*(.41*punta+arco*(.91*curv-.42*bajo)-.16*base-.4*codo*suave(.05,2.34,y))
 }
 b.set(a)
 for(let i=0;i<10;i++){pulir(a,b);pulir(b,a)}
 // La cara externa del corvejón rodea la huella y continúa sobre
 // el metatarso. Hundimiento suave de la planta al repartir la carga.
 for(let i=0;i<lista.length;i++){
  const j=lista[i],x=a[j],u=abs(x),y=a[j+1],z=a[j+2]
  const r=sit*w[2*i]*suave(1.7,5.2,u)*suave(-14,-9.4,z)*suave(6,2.7,z)
  if(!r||y>9)continue
  const talon=suave(-10.4,-6.55,z)*suave(-2,-5.5,z)
  const curva=suave(.4,2.84,y)*suave(7.32,3.6,y)
  const atras=suave(-4,-6,z)*suave(4.6,1.5,y)
  const huella=suave(3.68,.15,y)
  const h=y-3.79
  const junta=suave(-7,-3.81,z)*suave(3.2,.5,z)*suave(1.83,.5,abs(h))
  a[j]+=r*sign(x)*(.77*talon*curva+.36*atras-.17*huella*talon)
  a[j+1]-=r*((.63+.45*talon)*huella+.47*h*junta)
  a[j+2]+=r*(.36*atras*suave(2,.32,y)-.42*talon*curva)
 }
 b.set(a)
 for(let i=0;i<4;i++){pulir(a,b);pulir(b,a)}
 // Redondear el borde externo. La forma converge hacia un único
 // arco en la sección del corvejón sin cambiar la cara interior.
 for(let i=0;i<lista.length;i++){
  const j=lista[i],x=a[j],u=abs(x),y=a[j+1],z=a[j+2]
  if(z>-.71||z< -9.5||y>6||u<7.4)continue
  const r=sit*w[2*i]*suave(-9.5,-6.1,z)*suave(-.73,-4.25,z)*suave(5.4,2.54,y)
  const lado=suave(7.4,10.11,u+.55*suave(1.1,.3,y))
  a[j+1]-=.36*r*suave(2.9,.18,y)*suave(-3.5,-6.1,z)
  const base=10.49-.11*(z+4)-.102*(max(0,-z-5.55)**2)-.275*(max(0,1.91-y)**2)
  a[j]+=sign(x)*r*.873*lado*(base-u)
  a[j+2]+=r*.23*lado*suave(.94,0,y)
 }
 b.set(a)
 for(let i=0;i<3;i++){pulir(a,b);pulir(b,a)}
 for(let i=0,t=0;i<lista.length;i++,t+=3){
  const j=lista[i],y=a[j+1]
  if(y<.27){
   const d=y-.046
   a[j+1]=.001+.5*(d+sqrt(d*d+.038**2))+.045*suave(.02,.27,y)
  }
  if(fijo){
   delta[t]=a[j]-delta[t];delta[t+1]=a[j+1]-delta[t+1];delta[t+2]=a[j+2]-delta[t+2]
  }
 }
 if(fijo)mapa.listo=true
}
