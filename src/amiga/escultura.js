// Cambios del volumen de enlace, conservando las caras, los grupos de color
// y las 34 influencias de la Amiga de Invernadero. Medidas en centímetros.
import * as T from 'three'
import {labiosFelinos,rinario,lenguaCurva,vibrisas} from './hocico.js'
const {abs,exp,max,min}=Math
export const sat=x=>min(1,max(0,x))
export const suave=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)}
const campana=(x,r)=>exp(-x*x/(r*r))
// El borde orbitario y el ojo comparten una única elipse. Se conserva
// la cúpula y se asienta el párpado bajo el pelo, también de perfil.
const ox=3.237,oy=28.66,oz=26.34,sx=1.038,sy=1.135,sz=.95
export function perfil(x,y,z){
 if(z<12||y<19)return [x,y,z]
 const a=abs(x),cara=suave(16,24,z)*suave(20,23,y)
 const almohadilla=campana(y-25.03,1.78)*campana(a-1.88,1.69)
 const centro=campana(a,2.63)
 const labio=suave(26.56,24.08,y)
 const nariz=campana(y-26.19,.625)*campana(a,1.17)
 const sien=suave(12,18,z)*suave(19,24,y)*suave(35.6,30,y)
 const puente=campana(y-28.94,1.44)*campana(a,1.47)
 const mejilla=campana(y-25.35,2.77)*suave(2.4,5.8,a)
 const dx=sien*(.045+.088*mejilla)*suave(3,6.3,a)+cara*(.149*almohadilla+.059*labio)*centro**.27
 const dy=cara*labio*(.265+.18*suave(24,22.7,y))*campana(a,4.1)
 const dz=cara*(.27*campana(y-31.6,1.9)-.44*puente-.11*nariz-.47*labio*campana(a,3.85)+.033*almohadilla+.34*mejilla)
 // La sien redondeada y la mandíbula describen un único arco hacia el mentón.
 // La corrección se desvanece antes de los labios, en la zona de contacto.
 const cabeza=suave(13.5,18,z)
 const borde=cabeza*suave(3.3,6.97,a)
 const sienRedonda=borde*(.384*campana(y-30.14,1.93)-.11*campana(y-26.46,1.73))
 const mandibula=cabeza*suave(2,4,a)*campana(a-3.91,2.22)*campana(y-23.06,1.36)*suave(26.14,24.01,y)
 const corona=suave(30.4,34.79,y)*campana(a,4.03)*cabeza
 const punta=suave(32.08,38.8,y)*suave(2.8,5.38,a)
 const X=x*(1+dx)+Math.sign(x)*(sienRedonda+.29*mandibula-.323*punta-.196*borde*campana(y-31.84,.65))
 const Y=y+dy-.47*mandibula+.27*corona-.23*punta
 let Z=z+dz+.23*mandibula
 if(Z>21&&Y>26&&Y<31.76&&abs(X)>.69){
  const u=(abs(X)-ox)/sx,v=(Y-oy)/sy-.097*u
  const radio=Math.sqrt((u*.5755)**2+(v*.678)**2)
  const ojo=oz-sz*(.427*u+.263*u*u+.388*v*v+.018*u*u*v*v)
  const arco=suave(21,24.1,Z)*suave(1.48,.936,radio)*suave(.33,.79,radio)
  const plano=ojo+.86*(radio-1.014)
  Z+=(plano-Z)*arco
 }
 // El rinario termina sobre dos cojinetes convexos y un filtro estrecho.
 // Suavizar la concavidad de la malla base antes de abrir la mandíbula.
 const zona=suave(24.9,26.5,z)*suave(3.32,1.52,a)*suave(27.54,26.37,Y)*suave(22.69,23.49,Y)
 if(zona<.0001)return [X,Y,Z]
 const h=Y-25.54,s=X*X
 const menton=27.566-.161*s-.25*(Y-23.94)**2
 const vibrisas=28.275-.307*h*h-.081*s-.0062*s*s+
   .191*campana(abs(X)-1.33,1.08)-.151*campana(X,.295)*campana(h+.31,.88)
 const forma=menton+(vibrisas-menton)*suave(24.12,24.99,Y)
 return [X,Y,Z+zona*(forma-Z)]
}
export function rasgos(rig){
 const {m,cara}=rig,geo=m.geometry,ref=geo.attributes.position
 // Los labios y las raíces de cada vibrisa usan la misma transformación
 // que los vértices de la piel. La boca conserva sus canales articulados.
 function esculpir(p){
  for(let i=0;i<p.count;i++)p.setXYZ(i,...perfil(p.getX(i),p.getY(i),p.getZ(i)))
  p.needsUpdate=true
 }
 esculpir(ref)
 // Patas, dedos y carpos se esculpen en el mismo tejido de la extremidad.
 // Una ligera hendidura separa cada dedo. La planta conserva la cota cero.
 const v=ref.array,color=geo.attributes.color
 const c=new T.Color()
 const carbon=new T.Color(0x352c31),miel=new T.Color(0xd48737),crema=new T.Color(0xfff0dc)
 for(let i=0;i<ref.count;i++){
  const j=3*i,x=v[j],y=v[j+1],z=v[j+2]
  // Bordes suaves en la mancha calicó, la lista blanca y el párpado.
  if(z>19&&y>23.5&&y<35.6){
   const costado=suave(3.28,5.87,x)*suave(31.24,28.94,y-.21*(x-5))*suave(20,23,z)*suave(23.5,25.62,y)
   const ojo=Math.hypot((abs(x)-ox)*.53,(y-oy)*.573)
   c.fromBufferAttribute(color,i)
   const calico=suave(.24,1.62,x+.13*(y-31))*suave(29.06,30.91,y-.16*(x-3))*suave(19.6,23.5,z)*suave(35.6,34.2,y)
   const lista=suave(1.94,.81,abs(x)+.21*(y-29))*suave(33.03,30.61,y)*suave(25.12,27.58,y)*suave(23,25.7,z)
   c.lerp(carbon,costado*.918).lerp(miel,calico*.48).lerp(crema,.83*lista).multiplyScalar(1-.563*suave(1.38,.92,ojo))
   color.setXYZ(i,c.r,c.g,c.b)
  }
  if(y>12)continue
  const ant=z>0,lado=Math.sign(x),baseX=lado*(ant?4.7:5),baseZ=ant?13.1:-10.6
  const u=x-baseX,t=z-baseZ
  const dedo=suave(4.32,2.13,y),h=suave(.28,2.41,t)*dedo
  const carpo=suave(11.8,5.1,y),d=abs(u)
  const canal=exp(-((Math.sin(Math.PI*u/1.027)/.402)**2))*suave(1.97,1.29,d)*h
  const toma=suave(-1.34,.53,t)*dedo
  const orilla=suave(1.74,.35,d)*dedo
  v[j]+=u*(.157*carpo+.077*dedo+.059*toma)
  v[j+1]+=suave(0,1.26,y)*(.53*dedo+.27*toma-.24*canal)
  v[j+2]+=(z-(ant?11.05:-13.6))*.086*carpo*(1-dedo)+.158*t*dedo+.069*orilla-.219*canal
  c.fromBufferAttribute(color,i).multiplyScalar(1-.233*canal)
  color.setXYZ(i,c.r,c.g,c.b)
 }
 const jaw=geo.morphAttributes.position[0]
 for(let i=0;i<ref.count;i++)if(jaw.getY(i)<0){
  // El mentón retrocede al abrir, alrededor de la base de las mejillas.
  const peso=suave(25.8,27.8,ref.getZ(i))*suave(24.3,23.2,ref.getY(i))
  jaw.setZ(i,jaw.getZ(i)*(1+1.17*peso))
  jaw.setY(i,jaw.getY(i)*(1-.18*peso))
 }
 geo.computeVertexNormals()
 const [oi,od,boca,bigotes,nariz,hueco,lengua]=cara.children
 const abrir=labiosFelinos(geo,boca,hueco)
 rinario(nariz)
 lenguaCurva(lengua)
 for(const ojo of [oi,od]){
  ojo.scale.set(sx,sy,sz)
  ojo.position.set(Math.sign(ojo.position.x)*ox,oy,oz)
  const mat=ojo.material
  mat.fragmentShader=mat.fragmentShader
   .replace('),.682);','),.522);')
   .replace('(.848-.041*ladoX)*k','(.94-.025*ladoX)*k')
   .replace('-.773*k','-.919*k')
   .replace('vec2 q=(a-f.xy)*vec2(1.,.921);','vec2 q=(a-f.xy+vec2(lado*.059,-.025))*vec2(1.,1.013);')
   .replace('-.15*k+.023*ladoX','(.144+.012*ladoX)*k-.153-.022*ladoX')
   .replace('col=mix(pelo,col,smoothstep(-.04,-.001,hueco));',`float pestana=(.038+.04*k-.032*f.z)*(1.-.98*pow(abs(a.x),4.));
   if(hueco<-pestana||abs(a.x)>1.001||(f.z>.91&&abs(a.y-pliegue)>(.061+.034*(1.-f.z))*sqrt(k)))discard;
   col=mix(vec3(.008,.004,.003),col,smoothstep(.021,.083,hueco));
   if(f.z>.947)col=mix(col,vec3(.018,.007,.004),smoothstep(.947,1.,f.z));`)
   .replace('.255+.55*f.w','.28+.464*f.w')
   .replace('.663+.226*f.w','.655+.105*f.w')
   .replace('vec3(.45,.237,.05)','vec3(.57,.292,.085)')
   .replace('vec3(.439,.363,.109)','vec3(.785,.563,.236)')
   .replace('vec3(.027,.05,.081)','vec3(.036,.037,.048)')
   .replace('vec3(.004,.0055,.009)','vec3(.012,.008,.012)')
   .replace('smoothstep(.665,1.,d)','smoothstep(.805,1.1,d)')
   .replace('smoothstep(.84,1.,d)','smoothstep(.91,1.09,d)')
   .replace('1.-.65*q.y','1.-.52*q.y')
   .replace('vec2(-.257,.317)','vec2(-.272,.304)')
   .replace('.067,.11,ventana','.116,.176,ventana')
   .replace('vec2(-.064,.382)','vec2(-.022,.147)')
   .replace('.023,.052,length(r-', '.035,.071,length(r-')
   .replace('vec3(.007,.0045,.006)','vec3(.014,.007,.006)')
 }
 vibrisas(geo,bigotes)
 return ()=>{
  const olfato=sat((nariz.scale.x-.833)/.061)
  nariz.position.set(0,26.207+.035*olfato,28.044)
  nariz.scale.set(1.015+.055*olfato,1.029+.019*olfato,1)
  const mandibula=m.morphTargetInfluences[0]
  abrir(mandibula)
  lengua.position.set(0,24.605-.745*mandibula,27.49)
  // Último tramo de la lamida. La punta se aplana sobre el pelo al
  // alcanzar el dorso de la mano, sin atravesar la piel de la pata.
  const salida=sat((lengua.scale.z-.08)/.92)
  lengua.morphTargetInfluences[0]*=1-.93*suave(.68,.88,salida)
  const llegada=salida-.899
  lengua.morphTargetInfluences[2]=1.535*(llegada+Math.sqrt(llegada*llegada+.027**2))*(1-lengua.morphTargetInfluences[1])
  bigotes.morphTargetInfluences[1]*=.74
 }
}
