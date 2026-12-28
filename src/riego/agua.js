import * as T from 'three'
import {modo,caudal} from './motor.js'

// Una sola nube para todas las salidas. Cada partícula recorre la distancia
// a la tierra de su propia celda. Las últimas gotas terminan de caer al cerrar.
const perfiles={
 // número, tiempo por metro, radio en destino, tamaño, opacidad, deriva, aceleración
 gota:[4,1.8,.006,.010,.94,0,.95],
 presion:[218,1.12,.88,.005,.76,.12,.5],
 rocio:[137,1.65,.84,.009,.75,.15,.59],
 bruma:[300,1.65,1.23,.007,.53,.52,.23],
 lluvia:[158,.56,1,.007,.95,.04,.95],
 llovizna:[138,1.19,1,.008,.82,.13,.6]
}
export function aguaEnRed(scene){
 const geo=new T.BufferGeometry()
 const u={reloj:{value:0},perfil:{value:new T.Vector4()},forma:{value:new T.Vector4()},escala:{value:700}}
 const material=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
 vertexShader:`
  uniform vec4 perfil,forma;
  uniform float reloj,escala;
  attribute vec4 destino;
  attribute vec3 azar;
  attribute vec2 ventana;
  varying float opacidad,niebla,aspecto;
  void main(){
   float gota=forma.w;
   float altura=position.y-destino.y;
   float vuelo=gota>.5?sqrt(altura/4.905):sqrt(altura)*perfil.x*(.78+.37*azar.z);
   float ciclo=gota>.5?max(.66,vuelo+.35):vuelo;
   float t=mod(reloj+ciclo*azar.x,ciclo);
   float f=min(1.,t/vuelo);
   float k=mix(f,f*f,forma.y);
   vec3 punto=mix(position,destino.xyz,k);
   float a=azar.y*6.2831853;
   float radio=gota>.5?perfil.y:destino.w*perfil.y;
   punto.xz+=vec2(cos(a),sin(a))*radio*sqrt(azar.z)*smoothstep(0.,.72,f);
   punto.xz+=forma.x*radio*sin(f*3.14159)*vec2(cos(reloj+6.*azar.z),sin(2.*reloj+3.*azar.y));
   niebla=(gota<.5 && fract(azar.z*93.1)<forma.z)?1.:0.;
   vec4 mv=modelViewMatrix*vec4(punto,1.);
   gl_Position=projectionMatrix*mv;
   float d=perfil.z*(.61+.67*azar.z);
   if(niebla>.5)d=radio*(.23+f*1.12);
   aspecto=niebla>.5?1.:(gota>.5?1.45:1.+1.8*forma.y);
   gl_PointSize=clamp(d*escala/max(.01,-mv.z)*aspecto,1.7,140.);
   opacidad=niebla>.5?.115*pow(1.-f,.5):perfil.w;
   if(t>vuelo||reloj-t<ventana.x||reloj-t>ventana.y||altura<=0.)gl_Position=vec4(2.,2.,2.,1.);
  }`,
 fragmentShader:`
  varying float opacidad,niebla,aspecto;
  void main(){
   vec2 uv=gl_PointCoord*2.-1.;uv.x*=aspecto;
   float d=length(uv);
   if(d>1.)discard;
   float a=opacidad*(1.-smoothstep(niebla>.5?.0:.58,1.,d));
   vec3 c=mix(vec3(.12,.48,.66),vec3(.76,.93,1.),niebla>.5?1.:smoothstep(.4,.87,d)+1.-smoothstep(.05,.4,length(uv-vec2(-.26,-.23))));
   gl_FragColor=vec4(c,a);
   #include <colorspace_fragment>
  }`})
 const nube=new T.Points(geo,material)
 nube.name='Agua de las boquillas';nube.raycast=()=>{};nube.frustumCulled=false;nube.visible=false
 scene.add(nube)
 const tam=new T.Vector2()
 nube.onBeforeRender=(renderer,scene,cam)=>{u.escala.value=renderer.getDrawingBufferSize(tam).y*cam.projectionMatrix.elements[5]*.5}
 let salidas=[],n=0,cola=0
 function cargar(lista,r){
  salidas=lista
  const tipo=modo(r),[total,vel,radio,tam,alpha,deriva,acel]=perfiles[tipo]
  const gotas=tipo==='gota'
  n=gotas?4:Math.max(32,Math.round(total*Math.min(1.5,Math.sqrt(caudal(r)/(tipo==='bruma'?3:9)))))
  const cnt=n*lista.length,pos=new Float32Array(cnt*3),fin=new Float32Array(cnt*4),sem=new Float32Array(cnt*3)
  u.perfil.value.set(vel,radio,tam,alpha)
  u.forma.value.set(deriva,acel,({presion:.43,rocio:.18,bruma:.79,lluvia:0,llovizna:.12})[tipo]||0,+gotas)
  for(let i=0;i<cnt;i++){
   const a=lista[Math.floor(i/n)]
   a.boca.toArray(pos,3*i);a.fin.toArray(fin,4*i);fin[4*i+3]=a.r
   sem[3*i]=((i%n)/n+Math.floor(i/n)*.137)%1
   sem[3*i+1]=(i*.61803)%1;sem[3*i+2]=(.43+i*.41421)%1
  }
  geo.dispose()
  for(const [k,d,ancho] of [['position',pos,3],['destino',fin,4],['azar',sem,3],['ventana',new Float32Array(cnt*2),2]])
   geo.setAttribute(k,new T.BufferAttribute(d,ancho))
  geo.setDrawRange(0,cnt);geo.boundingSphere=null
  for(const a of lista)a.activa=null
  cola=0;nube.visible=false
 }
 function paso(dt,fluye){
  const t=u.reloj.value+=dt
  let cantidad=0
  for(let i=0;i<salidas.length;i++){
   const a=salidas[i],abre=!!fluye(a)
   if(abre)cantidad++
   if(abre===a.activa)continue
   const w=geo.attributes.ventana
   if(abre)a.desde=t
   else if(a.activa)cola=t+5
   a.activa=abre
   for(let j=i*n;j<(i+1)*n;j++)w.setXY(j,a.desde??1e8,abre?1e8:t)
   w.needsUpdate=true
  }
  nube.visible=cantidad>0||t<cola
  return cantidad
 }
 return {paso,cargar,limpiar(){salidas=[];cola=0;nube.visible=false;geo.dispose()}}
}
