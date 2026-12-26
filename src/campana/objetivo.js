import * as T from 'three'
import {recorte,camaraFoto} from './encuadre.js'

// El búfer guarda radiancia lineal y profundidad de la escena completa.
// Tanto el visor como el JPEG pasan por la misma óptica antes de dibujar UI.
const fragmento=`
 varying vec2 coord;
 uniform sampler2D escena, profundidad;
 uniform vec2 pixel, planos, nitido;
 uniform float ganancia, focal, apertura, altura;
 uniform bool guardar;
 uniform int pelicula;
 float metros(vec2 uv){
  float z=texture2D(profundidad,uv).r;
  return planos.x*planos.y/(planos.y-z*(planos.y-planos.x));
 }
 float focoCentral(){
  // Mediana de tres puntos para que una varilla delgada no robe el foco.
  vec2 e=vec2(altura*.008*pixel.x,0.);
  float a=metros(vec2(.5)-e),b=metros(vec2(.5)),c=metros(vec2(.5)+e);
  return max(min(a,b),min(max(a,b),c));
 }
 float circulo(float z,vec2 banda){
  // Radio del círculo de confusión de una lente delgada, con sensor de
  // 24 mm de alto. Dentro de la profundidad del sujeto se conserva la textura.
  float s=clamp(z,banda.x,banda.y);
  float r=focal*focal*abs(z-s)/(.048*apertura*z*max(.04,s-focal));
  return altura*.022*(1.-exp(-r/.022));
 }
 // La diferencia de profundidad de dos muestras opuestas se anula en un
 // plano inclinado y aumenta en los pliegues, entre hojas y junto al tiesto.
 float horizonte(vec2 uv,float d,float radio){
  float delta=d-metros(uv);
  return delta*inversesqrt(delta*delta+radio*radio)*(1.-smoothstep(.035,.13,abs(delta)));
 }
 float contacto(vec2 uv,float d){
  float escala=focal*altura/(.024*d);
  vec2 eje=vec2(1.,0.);
  float oclusion=0.;
  for(int i=0;i<6;i++){
   float radio=.0035+.0032*float(i);
   vec2 paso=eje*max(1.,radio*escala)*pixel;
   float cerca=horizonte(uv+paso,d,radio)+horizonte(uv-paso,d,radio);
   oclusion+=clamp(cerca-.08,0.,1.);
   eje=mat2(.362358,.932039,-.932039,.362358)*eje;
  }
  return 1.-oclusion*.102;
 }
 vec3 revelar(vec3 c){
  // Compensar en lineal. Dejar el sol, el color de las lámparas y la hora
  // de la partida, comprimiendo solo el extremo más luminoso del histograma.
  c=max(c,vec3(0.))*ganancia;
  float luz=dot(c,vec3(.2126,.7152,.0722));
  c*=.965+.115*smoothstep(.045,.54,luz);
  vec3 altas=max(vec3(0.),c-.64);
  c=min(c,vec3(.64))+.36*altas/(altas+.36);
  // Revelado en el pase de la lente. No añade filtros al render normal.
  float y=dot(c,vec3(.2126,.7152,.0722));
  if(pelicula==1)c=c*vec3(1.13,1.,.80)+vec3(.024,.009,.003);
  if(pelicula==2)c=mix(vec3(y),c,1.24)*vec3(.98,1.08,1.03);
  if(pelicula==3)c=mix(vec3(y),c,.76)*vec3(1.14,1.07,1.15)+vec3(.033,.027,.046);
  if(pelicula==4)c=(c-.12)*1.17+.12+mix(vec3(0.,.027,.045),vec3(.089,.012,0.),smoothstep(.08,.7,y));
  if(pelicula==5)c=vec3(smoothstep(.0,1.,sqrt(y))*.94+.006);
  return clamp(c,0.,1.);
 }
 void main(){
  vec2 uv=guardar?vec2(coord.x,1.-coord.y):coord;
  float d=metros(uv);
  vec2 banda=nitido;
  if(banda.y==0.)banda=focoCentral()*vec2(.96,1.04);
  float r=circulo(d,banda);
  vec3 c=texture2D(escena,uv).rgb;
  if(r>.55){
   // Disco de apertura. Descartar muestras nítidas por delante del fondo
   // evita copiar los colores de las hojas en el contorno del desenfoque.
   float angulo=6.2831853*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
   vec2 giro=vec2(cos(angulo),sin(angulo));
   float total=1.;
   int n=guardar?52:18;
   for(int i=0;i<52;i++){
    if(i>=n)break;
    vec2 v=uv+pixel*r*giro*sqrt((float(i)+.5)/float(n));
    float z=metros(v);
    float peso=smoothstep(-.085,-.005,(z-d)/d);
    c+=texture2D(escena,v).rgb*peso;
    total+=peso;
    giro=mat2(-.7373689,.6754903,-.6754903,-.7373689)*giro;
   }
   c/=total;
  }
  if(d<6.&&r<2.)c*=mix(contacto(uv,d),1.,smoothstep(.6,2.,r));
  // Aplicar una única transformación a sRGB, también al leer el JPEG.
  gl_FragColor=sRGBTransferOETF(vec4(revelar(c),1.));
 }`
export function crearObjetivo(renderer){
 const orto=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const u={escena:{value:null},profundidad:{value:null},pixel:{value:new T.Vector2()},
  planos:{value:new T.Vector2()},nitido:{value:new T.Vector2()},ganancia:{value:1},
  focal:{value:0},apertura:{value:0},altura:{value:0},guardar:{value:false},pelicula:{value:0}}
 const material=new T.ShaderMaterial({uniforms:u,depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:fragmento})
 const plano=new T.Mesh(new T.PlaneGeometry(2,2),material)
 const hdr=renderer.extensions.has('EXT_color_buffer_float')
 const ligero=matchMedia('(pointer:coarse)').matches
 let buffer
 function negativo(w,h,muestras=0){
  return new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),
   type:hdr?T.HalfFloatType:T.UnsignedByteType,samples:muestras})
 }
 function proyectar(scene,cam,datos,entrada,salida){
  const {width:w,height:h}=entrada,anterior=renderer.getRenderTarget()
  const original=!!salida
  const k=original?1:datos.marco??recorte(cam.aspect,datos.vertical)
  u.pelicula.value=datos.efecto||0
  u.escena.value=entrada.texture;u.profundidad.value=entrada.depthTexture
  u.pixel.value.set(1/w,1/h);u.planos.value.set(cam.near,cam.far)
  u.nitido.value.set(datos.desde,datos.hasta)
  u.altura.value=h*k;u.focal.value=.012*cam.projectionMatrix.elements[5]/k
  u.ganancia.value=2**datos.exposicion;u.apertura.value=datos.apertura
  u.guardar.value=original
  try{
   renderer.setRenderTarget(entrada)
   renderer.render(scene,cam)
   renderer.setRenderTarget(salida)
   renderer.render(plano,orto)
  }finally{
   renderer.setRenderTarget(anterior)
   u.escena.value=u.profundidad.value=null
  }
 }
 function visor(scene,cam,datos){
  const {width,height}=renderer.domElement
  const k=Math.min(1,Math.sqrt((ligero?850000:1800000)/(width*height)))
  const w=Math.max(1,Math.round(width*k)),h=Math.max(1,Math.round(height*k))
  buffer??=negativo(w,h,ligero?0:Math.min(2,renderer.capabilities.maxSamples))
  buffer.setSize(w,h)
  proyectar(scene,cam,datos,buffer,null)
 }
 function capturar(scene,cam,datos,reintento=false){
  // Segundo render con el mismo centro óptico, sin depender de la escala
  // gráfica del jugador. Liberar los búferes grandes al acabar el disparo.
  const largo=reintento?1280:ligero?1440:1920
  const w=datos.vertical?largo*3/4:largo,h=datos.vertical?largo:largo*3/4
  const entrada=negativo(w,h,ligero||reintento?0:Math.min(4,renderer.capabilities.maxSamples))
  const salida=new T.WebGLRenderTarget(w,h,{depthBuffer:false})
  try{
   proyectar(scene,camaraFoto(cam,datos.vertical,datos.marco),datos,entrada,salida)
   const imagen=document.createElement('canvas')
   imagen.width=w;imagen.height=h
   const bytes=new Uint8Array(w*h*4)
   renderer.readRenderTargetPixels(salida,0,0,w,h,bytes)
   if(!bytes[3])throw Error('No se pudo leer el negativo.')
   imagen.getContext('2d',{alpha:false}).putImageData(new ImageData(new Uint8ClampedArray(bytes.buffer),w,h),0,0)
   return imagen
  }catch(error){
   if(reintento||renderer.getContext().isContextLost())throw error
  }finally{entrada.dispose();salida.dispose()}
  return capturar(scene,cam,datos,true)
 }
 function soltar(){
  buffer?.dispose();buffer=null
  plano.geometry.dispose();material.dispose()
 }
 return {visor,capturar,soltar}
}
