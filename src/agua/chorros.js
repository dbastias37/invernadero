import * as T from 'three'

export const roseta=Array.from({length:39},(_,i)=>{
 const r=.0057*Math.sqrt(i),a=2.4*i
 return [r*Math.cos(a),r*Math.sin(a)]
})
export const anguloRoseta=-1.47
export const salidas={
 spray:[.0905,.237,0],balde:[-.15,.27,0],
 regadera:[.256-.024*Math.sin(anguloRoseta),.231+.024*Math.cos(anguloRoseta),0]
}
const v=(...a)=>new T.Vector3(...a)
const comun=`
 uniform vec3 inicio,fin,lado,fondo;
 uniform float tiempo,presion,ancho,radio,vuelo,emision;
 uniform int modo;
 varying float luz,alpha;
 varying vec3 matiz;
 uniform vec3 colorAgua;
 vec3 ruta(float u){
   vec3 p=mix(inicio,fin,u);
   // Caída por gravedad entre los dos puntos medidos, en metros.
   p.y+=4.905*vuelo*vuelo*u*(1.-u);
   return p;
 }
`
// Una sola malla paramétrica para los 39 hilos o para el chorro grueso.
// Los anillos viajan hacia la tierra y los hilos se separan al perder presión.
const hilosV=comun+`
 attribute vec3 origen;
 varying float tramo,semilla;
 void main(){
   float u=position.x,a=position.y;
   semilla=origen.z;tramo=u;
   bool lluvia=modo==1;
   float t=tiempo*32.-u*vuelo*32.+semilla;
   float seccion=1./sqrt(1.+u*1.34);
   float vibracion=1.+.045*sin(t)+.032*sin(2.7*t);
   float r=radio*vibracion*seccion;
   vec3 base=ruta(u);
   vec3 eje=normalize(fin-inicio+vec3(0.,4.905*vuelo*vuelo*(1.-2.*u),0.));
   vec3 U=normalize(cross(eje,fondo)),W=cross(eje,U);
   vec3 normal=U*cos(a)+W*sin(a);
   vec3 desde=lado*origen.x+fondo*origen.y;
   vec3 Z=normalize(vec3(fondo.x,0.,fondo.z)+vec3(.00001,0.,0.));
   vec3 X=cross(vec3(0.,1.,0.),Z);
   X*=dot(X,lado)<0.?-1.:1.;
   vec3 hasta=(X*origen.x+Z*origen.y)*ancho/.0355;
   if(lluvia){
     base+=mix(desde,hasta,u);
     base+=.0016*u*u*(sin(t)*U+cos(t*.79)*W);
     r*=.92+.18*sin(3.*t);
   }else{
     base+=.00065*sin(t*.63)*sin(3.14159*u)*U;
   }
   vec4 p=modelViewMatrix*vec4(base+normal*r,1.);
   vec3 N=normalize(normalMatrix*normal);
   vec3 V=normalize(-p.xyz);
   float rim=1.-abs(dot(N,V));
   float reflejo=pow(abs(dot(N,normalize(vec3(.37,.89,.25)))),8.);
   luz=.17+.63*rim+.67*reflejo+.14*sin(3.*a+.22*sin(t));
   alpha=lluvia?.39+.18*presion:.28+.39*rim;
   matiz=colorAgua;
   gl_Position=projectionMatrix*p;
 }`
const hilosF=comun+`
 varying float tramo,semilla;
 void main(){
   float salida=tiempo-vuelo*tramo;
   if(salida<0.||salida>emision)discard;
   float densidad=1.;
   if(modo==1){
     float rotura=smoothstep(.05+.47*presion,.98,tramo);
     float flujo=sin(salida*148.+semilla)+.57*cos(salida*212.+semilla*.76);
     densidad=mix(1.,smoothstep(-.4,.36,flujo),rotura);
   }
   gl_FragColor=vec4(mix(matiz,vec3(1.),clamp(luz,0.,1.)),alpha*densidad);
   #include <colorspace_fragment>
 }`
// Semillas fijas para que el avance sea continuo y no dependa de los FPS.
const puntosV=comun+`
 uniform float pixeles;
 attribute float azar;
 varying float estela;
 void main(){
   float fase=position.x,theta=position.y,k=position.z;
   float duracion=vuelo*(.78+.41*k);
   float u=fract(tiempo/duracion+fase);
   float salida=tiempo-u*duracion;
   float disco=sqrt(azar);
   vec3 dir=lado*cos(theta)+fondo*sin(theta);
   vec3 p;
   float tam;
   estela=1.;
   if(modo==0){
     // El aire frena primero las gotas más finas. Núcleo rápido, halo abierto.
     float avance=u*(1.38-.38*u);
     float pulso=.81+.19*cos(salida*25.);
     float cono=ancho*avance*(.12+.88*azar)*(.68+.6*k);
     p=ruta(avance)+dir*cono;
     p.y-=.025*avance*avance*k;
     alpha=(.56+.44*fase)*pulso*(1.-smoothstep(.64,1.,u)*.84);
     tam=(.00087+.00176*k)*(.69+.36*avance);
     estela=.77;
   }else{
     // Rebote al impacto sobre tierra o sobre el nivel del depósito.
     salida-=vuelo;
     p=fin+vec3(cos(theta),0.,sin(theta))*(ancho*disco*.78+u*(.004+.024*k));
     p.y+=u*(1.-u)*(.028+.117*k)*presion;
     alpha=.79*(1.-u);
     tam=.001+.002*k;
   }
   if(salida<0.||salida>emision)alpha=0.;
   vec4 q=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*q;
   float px=tam*pixeles/max(.05,gl_Position.w);
   gl_PointSize=clamp(px,1.15,5.5);
   alpha*=clamp(px,.48,1.);
   luz=.3+.65*k;
   matiz=mix(colorAgua,vec3(1.),luz);
 }`
const puntosF=`
 varying vec3 matiz;
 varying float alpha,estela;
 void main(){
   vec2 p=gl_PointCoord*2.-1.;
   float r=length(vec2(p.x,p.y*estela));
   if(r>=1.||alpha<=.001)discard;
   gl_FragColor=vec4(matiz,alpha*(1.-smoothstep(.32,1.,r)));
   #include <colorspace_fragment>
 }`
function tubos(){
 const pos=[],origen=[],indices=[]
 const n=22,lados=8
 for(let i=0;i<roseta.length;i++){
  const [x,z]=roseta[i]
  for(let j=0;j<=n;j++)for(let k=0;k<lados;k++){
   const a=pos.length/3,b=k===lados-1?a-lados+1:a+1
   pos.push(j/n,k*2*Math.PI/lados,0)
   origen.push(x,z,i*18.784)
   if(j)indices.push(a-lados,b-lados,a,a,b-lados,b)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('origen',new T.Float32BufferAttribute(origen,3))
 geo.setIndex(indices)
 return geo
}
function neblina(){
 const pos=[],azar=[]
 let semilla=745
 const random=()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<3200;i++){
  pos.push(random(),random()*Math.PI*2,random())
  azar.push(random())
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('azar',new T.Float32BufferAttribute(azar,1))
 return geo
}
export function chorro(padre){
 const uniforms={}
 for(const nombre of ['tiempo','presion','ancho','radio','vuelo','emision','modo','pixeles'])uniforms[nombre]={value:0}
 for(const nombre of ['inicio','fin','lado','fondo'])uniforms[nombre]={value:v()}
 uniforms.colorAgua={value:new T.Color()}
 const material=(vertexShader,fragmentShader)=>new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 const hilos=new T.Mesh(tubos(),material(hilosV,hilosF))
 const gotas=new T.Points(neblina(),material(puntosV,puntosF))
 hilos.name='Agua · filamentos';gotas.name='Agua · microgotas'
 const ventana=new T.Vector4()
 gotas.onBeforeRender=(renderer,scene,camara)=>{
  uniforms.pixeles.value=.5*renderer.getCurrentViewport(ventana).w*camara.projectionMatrix.elements[5]
 }
 const piezas=[hilos,gotas]
 for(const o of piezas){
  o.renderOrder=4;o.frustumCulled=false;o.raycast=()=>{};o.visible=false;padre.add(o)
 }
 const eje=v(),arriba=v(0,1,0),u=uniforms
 function parar(){hilos.visible=gotas.visible=false}
 function mostrar(tipo,desde,hasta,t,{presion=1,emision=1e6,ancho=.07,radio,color=0x89d3ea,lado,fondo}={}){
  const spray=tipo==='spray',lluvia=tipo==='regadera',carga=tipo==='llave'
  const largo=eje.subVectors(hasta,desde).length()
  if(t<0||largo<.003||presion<=0){parar();return}
  eje.normalize()
  const vuelo=spray?T.MathUtils.clamp(largo/(4.6+5.7*presion),.052,.29):
   Math.min(.67,Math.sqrt(largo)*(.24+.14*(1-presion)),Math.sqrt(Math.abs(hasta.y-desde.y)/4.905)*.92+.014)
  if(t>emision+vuelo*2.5){parar();return}
  u.inicio.value.copy(desde);u.fin.value.copy(hasta)
  if(lado&&fondo){
   u.lado.value.copy(lado);u.fondo.value.copy(fondo)
  }else{
   if(Math.abs(eje.y)>.94)u.lado.value.set(1,0,0)
   else u.lado.value.crossVectors(arriba,eje).normalize()
   u.fondo.value.crossVectors(eje,u.lado.value).normalize()
  }
  u.tiempo.value=t;u.presion.value=presion;u.emision.value=emision
  u.vuelo.value=vuelo;u.colorAgua.value.set(color)
  u.modo.value=spray?0:lluvia?1:2
  u.ancho.value=spray?Math.min(ancho,largo*.26):ancho
  u.radio.value=radio??(lluvia?.00132:carga?.012:.018)*Math.sqrt(presion)
  hilos.visible=!spray&&t<=emision+vuelo
  hilos.geometry.setDrawRange(0,hilos.geometry.index.count/39*(lluvia?Math.ceil(39*presion):1))
  gotas.visible=true
  gotas.geometry.setDrawRange(0,Math.round((spray?3200:lluvia?114:65)*presion))
 }
 return {piezas,mostrar,parar,uniforms}
}
