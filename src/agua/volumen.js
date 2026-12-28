import {interiorRegadera} from './cotas-regadera.js'
import * as T from 'three'

const v=(...p)=>new T.Vector3(...p)
const saturar=T.MathUtils.clamp
// Perfil interior en metros [altura,radio]. La última fracción deja aire
// para poder ver el menisco aun cuando el depósito marca su capacidad.
export const perfiles={
 spray:[[.004,.043],[.009,.050],[.022,.052],[.079,.052],[.089,.051],[.097,.046],[.105,.035],[.112,.021],[.122,.015],[.198,.015]],
 regadera:interiorRegadera,
 fina:[[.007,.053],[.129,.057],[.147,.043]],
 balde:[[.009,.126],[.229,.146],[.263,.139],[.269,.144]],
 nutriente:[[-.076,.038],[-.071,.044],[.028,.044],[.042,.04],[.055,.021],[.078,.018]],
 tratamiento:[[-.113,.043],[-.106,.049],[-.098,.049],[-.09,.045],[-.024,.045],[-.009,.04],[.01,.02],[.022,.016],[.042,.016]]
}
const util={spray:.925,regadera:.817,fina:.86,balde:.86,nutriente:.91,tratamiento:.93}
export function radioEn(perfil,y){
 for(let i=1;i<perfil.length;i++){
  const [a,r]=perfil[i-1],[b,s]=perfil[i]
  if(y<=b)return r+(s-r)*saturar((y-a)/(b-a),0,1)
 }
 return perfil.at(-1)[1]
}
// El área mojada de cada sección circular se integra a lo largo del eje.
// La simetría de revolución reduce la búsqueda a una sola inclinación.
export function deposito(tipo){
 const perfil=perfiles[tipo],base=perfil[0][0],alto=perfil.at(-1)[0]
 const cortes=[]
 let total=0
 for(let i=1;i<perfil.length;i++){
  const [a,r]=perfil[i-1],[b,s]=perfil[i]
  const n=Math.ceil(42*(b-a)/(alto-base))
  for(let j=0;j<n;j++){
   const f=(j+.5)/n,radio=r+f*(s-r),peso=(b-a)*radio*radio/n
   cortes.push({y:a+f*(b-a),radio,peso})
   total+=peso
  }
 }
 function volumen(ny,d){
  const lateral=Math.sqrt(Math.max(0,1-ny*ny))
  let suma=0
  for(const c of cortes){
   const z=(d-ny*c.y)/Math.max(1e-10,c.radio*lateral)
   if(z>=1)suma+=c.peso
   else if(z>-1)suma+=c.peso*(Math.acos(-z)+z*Math.sqrt(1-z*z))/Math.PI
  }
  return suma/total
 }
 function nivel(ny,fraccion){
  const f=saturar(fraccion,0,1)*util[tipo]
  // Vertical: integrar troncos de cono sin escalones al rellenar o vaciar.
  if(Math.abs(ny)>.99995){
   let resto=(ny>0?f:1-f)*total
   for(let i=1;i<perfil.length;i++){
    const [a,r]=perfil[i-1],[b,s]=perfil[i],pend=(s-r)/(b-a)
    const tramo=(b-a)*(r*r+s*r+s*s)/3
    if(resto<=tramo){
     const delta=pend?(Math.cbrt(r**3+3*pend*resto)-r)/pend:resto/(r*r)
     return (a+delta)*ny
    }
    resto-=tramo
   }
   return alto*ny
  }
  const plano=Math.sqrt(1-ny*ny)
  let min=Infinity,max=-Infinity
  for(const [y,r] of perfil){
   min=Math.min(min,y*ny-r*plano)
   max=Math.max(max,y*ny+r*plano)
  }
  for(let i=0;i<17;i++){
   const m=(min+max)*.5
   if(volumen(ny,m)<f)min=m
   else max=m
  }
  return (min+max)*.5
 }
 return {nivel,volumen,perfil,base,alto}
}

// Reflejos de ventanales y borde de Fresnel. El volumen, la superficie y
// el PET se dibujan por separado sin volver a renderizar el invernadero.
const vertice=`
 varying vec3 pos, normalV, vista;
 void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   pos=position;normalV=normalMatrix*normal;vista=-p.xyz;
   gl_Position=projectionMatrix*p;
 }`
const fragmento=`
 varying vec3 pos, normalV, vista;
 uniform vec3 tono;
 uniform vec4 plano;
 uniform float tiempo,oleaje;
 void main(){
   vec3 V=normalize(vista),N=normalize(normalV);
   float sd=dot(plano.xyz,pos)-plano.w;
   #ifdef CUERPO
     if(sd>0.)discard;
   #endif
   #ifdef SUPERFICIE
     vec2 onda=vec2(sin(pos.x*126.+pos.z*63.-tiempo*7.),cos(pos.z*172.+tiempo*5.));
     N=normalize(N+vec3(onda*(.012+oleaje*.11),0.));
   #endif
   vec3 R=reflect(-V,N);
   float borde=pow(1.-clamp(abs(dot(N,V)),0.,1.),1.65);
   float bandas=pow(max(0.,1.-abs(R.x+.73)),22.)+.81*pow(max(0.,1.-abs(R.x-.88)),18.);
   float sol=pow(max(dot(R,normalize(vec3(-.56,.71,.42))),0.),64.);
   float brillo=bandas*.72+sol;
   #ifdef PET
     vec3 col=mix(vec3(.12,.31,.36),tono,clamp(.58+.43*R.y,.1,1.));
     gl_FragColor=vec4(mix(col,vec3(1.),min(1.,brillo*1.7)),.079+.52*borde+.53*brillo);
   #endif
   #ifdef CUERPO
     float linea=1.-smoothstep(.00025,.00145,abs(sd));
     vec3 col=mix(tono,vec3(.12,.39,.49),borde*.54);
     gl_FragColor=vec4(col+brillo*.42+linea*.57,.39+.29*borde+.27*linea);
   #endif
   #ifdef SUPERFICIE
     float rizo=sin(length(pos.xz)*310.-tiempo*18.);
     vec3 col=mix(tono,vec3(.95,1.,1.),.38+.33*borde+.11*rizo*oleaje);
     gl_FragColor=vec4(col+brillo*.44,.52+.31*borde);
   #endif
   #include <colorspace_fragment>
 }`
function optica(tipo,uniforms){
 return new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,defines:{[tipo]:1},
  side:tipo==='SUPERFICIE'?T.DoubleSide:T.FrontSide,forceSinglePass:true,
  vertexShader:vertice,fragmentShader:fragmento})
}
export const cristal=(color=0xcaf3fd)=>optica('PET',{tono:{value:new T.Color(color)}})

// Intersección del plano con el perfil, incluso al girar el envase 90°.
// Cada par de vértices es una cuerda que termina en la pared interior.
function superficie(perfil){
 const n=48,geo=new T.BufferGeometry(),cortes=[]
 const pos=new T.BufferAttribute(new Float32Array((n+1)*6),3).setUsage(T.DynamicDrawUsage)
 const normales=new T.BufferAttribute(new Float32Array((n+1)*6),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',pos);geo.setAttribute('normal',normales)
 const indice=new T.BufferAttribute(new Uint16Array(n*6),1).setUsage(T.DynamicDrawUsage)
 geo.setIndex(indice)
 const extremos=perfil.length*2,par=i=>i<perfil.length?i:extremos-1-i
 function cortar(normal,d){
  const {x,y,z}=normal,l=Math.hypot(x,z),a=l?x/l:1,b=l?z/l:0
  // En el plano de corte: radio horizontal firmado = d*l + u*y,
  // altura = d*y - u*l. Recorrer todo el contorno, incluidos fondo y tapa.
  cortes.length=0
  for(let j=0;j<extremos;j++){
   const k=(j+1)%extremos,[h0,r0]=perfil[par(j)],[h1,r1]=perfil[par(k)]
   const x0=j<perfil.length?r0:-r0,x1=k<perfil.length?r1:-r1
   const f0=h0*y+x0*l-d,f1=h1*y+x1*l-d
   if((f0>0)===(f1>0))continue
   const t=f0/(f0-f1),u=(x0+t*(x1-x0))*y-(h0+t*(h1-h0))*l
   cortes.push(u)
  }
  // Un plano oblicuo puede cortar el cuello y el cuerpo en dos zonas.
  // Evitar tender triángulos sobre el espacio exterior entre ambas.
  cortes.sort((x,y)=>x-y)
  let total=0,k=0
  const intervalos=cortes.length/2
  for(let j=0;j<cortes.length;j+=2){
   const iz=cortes[j],de=cortes[j+1]
   const pasos=Math.floor((n+1)/intervalos)-1
   for(let i=0;i<=pasos;i++){
    const u=iz+(de-iz)*(.5-.5*Math.cos(Math.PI*i/pasos)),h=d*y-u*l,r=radioEn(perfil,h)
    const q=d*l+u*y,w=Math.sqrt(Math.max(0,r*r-q*q))
    pos.setXYZ(k,a*q-b*w,h,b*q+a*w);pos.setXYZ(k+1,a*q+b*w,h,b*q-a*w)
    normales.setXYZ(k,x,y,z);normales.setXYZ(k+1,x,y,z)
    if(i){
     const ix=indice.array
     ix[total]=k-2;ix[total+1]=k-1;ix[total+2]=k
     ix[total+3]=k;ix[total+4]=k-1;ix[total+5]=k+1
     total+=6
    }
    k+=2
   }
  }
  geo.setDrawRange(0,total)
  indice.needsUpdate=true
  pos.needsUpdate=normales.needsUpdate=true
 }
 return {geo,cortar}
}
export function liquido(padre,tipo,fraccion=0,color=0x78d2e9){
 const {perfil,nivel,base,alto}=deposito(tipo),sup=superficie(perfil)
 const plano=new T.Vector4(0,1,0,base)
 const uniforms={plano:{value:plano},tono:{value:new T.Color(color)},tiempo:{value:0},oleaje:{value:0}}
 const grupo=new T.Group()
 grupo.name='Líquido · '+tipo;padre.add(grupo)
 const puntos=[[base,0],...perfil,[alto,0]].map(([y,r])=>new T.Vector2(r,y))
 const cuerpo=new T.Mesh(new T.LatheGeometry(puntos,48),optica('CUERPO',uniforms))
 const tapa=new T.Mesh(sup.geo,optica('SUPERFICIE',uniforms))
 cuerpo.renderOrder=2;tapa.renderOrder=3;tapa.frustumCulled=false
 grupo.add(cuerpo,tapa)
 cuerpo.raycast=tapa.raycast=()=>{}
 const eje=v(0,1,0),normal=eje.clone(),objetivo=v(),vel=v(),antes=v(),mov=v(),pos=v(),impulso=v(),rapidez=v()
 const rot=new T.Quaternion()
 let previo=-1,primera=true
 function actualizar(f=fraccion,dt=0,desplazamiento=null){
  fraccion=saturar(f,0,1)
  grupo.visible=fraccion>0
  if(!grupo.visible){primera=true;previo=-1;plano.w=base;return}
  dt=saturar(dt,0,.1)
  padre.getWorldQuaternion(rot).invert()
  padre.getWorldPosition(pos)
  if(desplazamiento)pos.add(desplazamiento)
  objetivo.copy(eje).applyQuaternion(rot)
  if(primera||pos.distanceToSquared(antes)>.25){
   normal.copy(objetivo);vel.setScalar(0);rapidez.setScalar(0);primera=false
  }else if(dt>0){
   mov.subVectors(pos,antes).divideScalar(dt)
   impulso.subVectors(mov,rapidez).applyQuaternion(rot).clampLength(0,.56)
   vel.addScaledVector(impulso,4.3)
   rapidez.copy(mov)
   // Resorte amortiguado. Subpasos acotados para la misma respuesta a 15 y 120 Hz.
   const pasos=Math.ceil(dt*100),h=dt/pasos
   for(let i=0;i<pasos;i++){
    vel.addScaledVector(objetivo,260*h).addScaledVector(normal,-260*h).multiplyScalar(Math.exp(-8.9*h))
    normal.addScaledVector(vel,h).normalize()
   }
   if(normal.dot(objetivo)<.94)normal.lerp(objetivo,.57).normalize()
  }else normal.copy(objetivo)
  antes.copy(pos)
  uniforms.tiempo.value+=dt
  uniforms.oleaje.value=Math.min(1,vel.length()*.26+Math.abs(f-previo)*6)
  if(previo===fraccion&&Math.abs(normal.x-plano.x)+Math.abs(normal.y-plano.y)+Math.abs(normal.z-plano.z)<.00008)return
  previo=fraccion
  let d=nivel(normal.y,fraccion)
  if(['regadera','fina','balde'].includes(tipo)){
   // En una jarra abierta el frente de vertido llega como máximo al labio.
   d=Math.min(d,alto*normal.y-perfil.at(-1)[1]*Math.hypot(normal.x,normal.z))
  }
  plano.set(normal.x,normal.y,normal.z,d)
  sup.cortar(normal,d)
 }
 actualizar()
 grupo.actualizar=actualizar
 return {grupo,actualizar,plano,base}
}
