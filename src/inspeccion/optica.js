import {grietas} from '../huerto/grietas.js'
import * as T from 'three'
import {azar} from '../estudio/malla.js'

// El fondo desenfocado se genera una sola vez para la sesión. El cultivo
// sigue en 3D y la profundidad de cada fragmento decide cuánto desenfocar.
function invernadero(){
 const lienzo=document.createElement('canvas')
 lienzo.width=512;lienzo.height=320
 const c=lienzo.getContext('2d'),R=i=>azar(3481,i)
 const fondo=c.createLinearGradient(0,0,0,320)
 for(const [u,t] of [[0,'#8cb5a1'],[.32,'#d5d99a'],[.66,'#71854b'],[1,'#344933']])fondo.addColorStop(u,t)
 c.fillStyle=fondo;c.fillRect(0,0,512,320)

 c.strokeStyle='#164436a1';c.lineWidth=13
 for(let x=-92;x<610;x+=138){
  c.beginPath();c.moveTo(x,259);c.lineTo(x,62);c.lineTo(x+79,-38);c.stroke()
 }
 c.fillStyle='#34554691';c.fillRect(-30,51,580,13)
 for(let i=0;i<106;i++){
  const x=R(i)*600-52,z=R(i+600)
  c.fillStyle=['#214638','#476a42','#1d4932','#859846','#6b883c'][i%5]
  c.globalAlpha=.4+R(i+200)*.53
  c.beginPath();c.ellipse(x,166+z*126+44*Math.sin(x*.02),19+z*21,22+z*40,x,0,Math.PI*2);c.fill()
 }
 c.globalAlpha=.78;c.fillStyle='#382f22';c.fillRect(-20,251,567,20)
 c.fillStyle='#a6744e';c.fillRect(-20,269,567,84)
 c.globalAlpha=1
 c.filter='blur(9px)';c.drawImage(lienzo,0,0);c.filter='none'
 function luz(x,y,r,a,b){
  const gr=c.createRadialGradient(x,y,r*b,x,y,r)
  gr.addColorStop(0,'rgba(255,246,185,'+a+')');gr.addColorStop(1,'#fff7c000')
  c.fillStyle=gr;c.fillRect(x-r,y-r,r*2,r*2)
 }
 luz(364,48,183,.63,0)
 for(let i=0;i<68;i++)luz(R(i+34)*512,R(452+i)*204,2+R(i)*16,.05+.19*R(i+91),.59)
 const tex=new T.CanvasTexture(lienzo);tex.colorSpace=T.SRGBColorSpace
 return tex
}

// Material de la muestra. Las coordenadas locales de cada lámina hacen
// que las venas sigan sus pliegues incluso al mirar la cara inferior.
export function acabado(tipo,estado,ancho){
 const {faltas=[],estres=0,c={},agua}=estado
 return new T.ShaderMaterial({
  side:T.DoubleSide,vertexColors:true,
  uniforms:{oidio:{value:estado.foco==='oidio'},medio:{value:tipo},escala:{value:ancho},humedad:{value:(agua??42)*.01},
   dano:{value:new T.Vector3(faltas.includes('nitrógeno')?1:0,faltas.includes('micronutrientes')?1:0,
    Math.max(estado.seco?.4:0,estres/100,faltas.includes('potasio')?.73:0))},
   cicatriz:{value:c.cicatriz?1:0}},
  vertexShader:`
   attribute vec3 arcilla;
   varying vec3 capaArcilla;
   varying vec3 tinte,N,P,V;
   varying vec2 hoja;
   void main(){
    capaArcilla=arcilla;
    tinte=color;
    N=normalMatrix*normal;
    P=position;
    #ifdef HOJAS_DOS
     hojaUV=foliar;
     hoja=vec2(foliar.y,2.+(255.*foliar.z-128.)/126.);
    #else
     hoja=uv;
    #endif
    vec4 p=modelViewMatrix*vec4(position,1.);
    V=-p.xyz;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   ${grietas}
   uniform bool oidio;
   uniform float medio,escala,humedad,cicatriz;
   uniform vec3 dano;
   varying vec3 tinte,N,P,V;
   varying vec2 hoja;
   float azar(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
   }
   float ruido(vec2 p){
    vec2 k=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(azar(k),azar(k+vec2(1,0)),f.x),mix(azar(k+vec2(0,1)),azar(k+1.),f.x),f.y);
   }
   float nervio(float x,float ancho){
    float s=fwidth(x)+.00001;
    return 1.-smoothstep(ancho,ancho+s,abs(x));
   }
   void main(){
    vec3 ojo=normalize(V),n=normalize(N);
    #ifdef ROSETA_CARNOSA
     // En un borde curvo la normal interpolada puede cruzar la tangente
     // dentro de un triángulo. Orientarla por cara, igual que en el cajón.
     n*=gl_FrontFacing?1.:-1.;
    #else
     if(dot(n,ojo)<0.)n=-n;
    #endif
    vec3 L=mat3(viewMatrix)*normalize(vec3(-.55,.88,.49));
    vec3 R=mat3(viewMatrix)*normalize(vec3(.47,.55,-.8));
    vec3 c=tinte;
    vec2 xy=(P.xz+P.y*vec2(.487,.712))/escala;
    float fino=ruido(xy*538.)-.5;
    float grano=ruido(xy*132.)-.5;
    float micro=ruido(xy*2750.)-.5;
    float poro=azar(floor(xy*1890.))-.5;
    float brillo=.045;
    float relieve=.0;
    if(medio>.5){
     float fisura=surco(humedad);
     c*=(1.+grano*.55+fino*.57+poro*.22)*(1.-fisura);
     brillo=.012+smoothstep(.56,1.,humedad)*.083;
     relieve=.41*grano+.58*fino-fisura*2.7;
    }else{
     c*=1.+grano*.074+fino*.13+poro*.068+micro*.095;
     #ifdef HOJAS_DOS
      bool lamina=hojaUV.z>.006&&ejeUV.w==0.;
     #else
      bool lamina=hoja.y>0.;
     #endif
     if(lamina){
      float u=hoja.x,k=abs(hoja.y-2.);
      float x=(u-.149*k-.021*k*k+.009*sin(6.*k+u*13.))*7.;
      float p=fract(x+.5)-.5;
      float ancho=.016*(1.-.8*k);
      float costilla=nervio(k,.019*(1.-u));
      float lateral=nervio(p,ancho)*(1.-smoothstep(.63,.99,k));
      float ramal=nervio(fract((k-.46*abs(p)+.06*sin(x*6.))*9.)-.5,.023);
      ramal*=1.-smoothstep(.0,.46,abs(p));
      float nervios=clamp(costilla*.55+lateral*.4+ramal*.18,0.,1.);
      float borde=smoothstep(.74,1.,k);
      float viejo=1.-smoothstep(.01,.54,P.y/escala);
      float clorosis=dano.x*(.12+.47*viejo)+dano.y*.45*(1.-nervios);
      c=mix(c,vec3(.61,.49,.06),clorosis*(.81+.25*k+grano*.16));
      c=mix(c,vec3(.42,.19,.048),smoothstep(.57,1.,borde*dano.z+grano*.43)*.88);
      c=mix(c,vec3(.28,.12,.033),cicatriz*smoothstep(.36,.5,grano)*.7);
      #ifdef HOJAS_DOS
       relieve=.1*fino+.036*micro;
      #else
      c*=.87+.069*cos(6.28*p)+.11*grano+.085*u;
      vec3 vena=mix(vec3(.68,.82,.30),vec3(.66,.42,.19),smoothstep(.0,.23,c.r-c.g));
      c=mix(c,vena,nervios*.47);
      relieve=.076*cos(x*6.283)+nervios*.44+.1*fino+.036*micro;
      #endif
     }else relieve=fino*.08;
     // Polvo en grumos finos sobre las áreas blanqueadas del limbo.
     if(oidio&&tinte.b>.25&&tinte.r>.42){
      float parche=smoothstep(.32,.65,tinte.b+grano*.31+fino*.24);
      c=mix(c,vec3(.96,.94,.87),parche*(.68+.41*micro));
      relieve+=parche*(.23+.2*fino);
     }
    }
    vec2 d=vec2(dFdx(relieve),dFdy(relieve));
    n=normalize(n-vec3(d,0.)*.94);
    float exponente=24.;
    #ifdef HOJAS_DOS
     float rugosa=.8;
     vec3 efecto=relieveHoja(n,c,rugosa,-V,L,gl_FrontFacing?1.:-1.);
     brillo*=efecto.x;
     if(hojaUV.z>.001||ejeUV.w>.5)exponente=mix(80.,9.,rugosa);
    #endif
    float key=max(0.,dot(n,L));
    float rebote=max(0.,dot(n,R));
    float borde=pow(1.-max(dot(n,ojo),0.),3.);
    vec3 sol=vec3(1.,.952,.784);
    vec3 lit=c*(vec3(.33,.4,.33)+sol*(key*.79+.32*rebote)+.12*max(n.z,0.));
    if(medio<.5)lit+=c*vec3(.53,.61,.16)*(max(0.,-dot(n,R))*.45+borde*.48);
    lit+=sol*brillo*(pow(max(0.,dot(n,normalize(L+ojo))),exponente)+borde*.26);
    #ifdef HOJAS_DOS
     lit=lit*efecto.y+c*efecto.z*vec3(1.37,1.1,.56);
    #endif
    gl_FragColor=vec4(lit,1.);
    #include <colorspace_fragment>
   }`
 })
}

// Solo dos pasadas, sin volver a dibujar el local ni sus sombras.
// El desenfoque se omite en el plano nítido y en el fondo precalculado.
export function crearOptica(renderer){
 const fondo=invernadero(),camara=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const u={color:{value:null},prof:{value:null},pixel:{value:new T.Vector2()},plano:{value:new T.Vector4()}}
 const material=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 coord;
   void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 coord;
   uniform sampler2D color,prof;
   uniform vec2 pixel;
   uniform vec4 plano;
   void main(){
    float z=texture2D(prof,coord).r;
    float d=plano.x*plano.y/(plano.y-z*(plano.y-plano.x));
    float r=z>=.999999?0.:smoothstep(.025,.49,abs(d-plano.z)/plano.w);
    vec3 c=texture2D(color,coord).rgb;
    if(r>.05){
     vec2 espiral=vec2(.23,0.);
     for(int i=0;i<12;i++){
      vec2 despl=espiral*sqrt(float(i)+1.)*pixel*(r*7.5);
      c+=texture2D(color,coord+despl).rgb;
      espiral=mat2(-.7374,.6755,-.6755,-.7374)*espiral;
     }
     c/=13.;
    }
    vec2 v=coord-.5;
    c*=1.-.79*dot(v,v);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`})
 const plano=new T.Mesh(new T.PlaneGeometry(2,2),material)
 let buffer
 function dibujar(scene,cam,foco,alto){
  const {width:w,height:h}=renderer.domElement
  const k=Math.min(1,Math.sqrt(1550000/(w*h)))
  const x=Math.max(1,Math.round(w*k)),y=Math.max(1,Math.round(h*k))
  if(!buffer){
   buffer=new T.WebGLRenderTarget(x,y,{depthTexture:new T.DepthTexture(x,y,T.UnsignedIntType)})
   u.color.value=buffer.texture;u.prof.value=buffer.depthTexture
  }
  buffer.setSize(x,y)
  u.pixel.value.set(1/x,1/y)
  u.plano.value.set(cam.near,cam.far,foco,alto)
  const previo=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(buffer)
   renderer.render(scene,cam)
  }finally{renderer.setRenderTarget(previo)}
  renderer.render(plano,camara)
 }
 function soltar(){
  buffer?.dispose();buffer=null
  u.color.value=u.prof.value=null
 }
 // Mantener los programas compartidos listos sin conservar la planta,
 // su mapa de profundidad ni un segundo contexto de WebGL.
 function preparar(){
  const material=acabado(0,{faltas:[],c:{},estres:0},1)
  const tejido=new T.Mesh(plano.geometry,material)
  const previo=renderer.getRenderTarget(),mini=new T.WebGLRenderTarget(1,1)
  const compilar=o=>{
   if(renderer.extensions.has('KHR_parallel_shader_compile'))renderer.compileAsync(o,camara).catch(()=>{})
   else renderer.compile(o,camara)
  }
  try{
   renderer.setRenderTarget(mini)
   compilar(tejido)
  }finally{
   renderer.setRenderTarget(previo);mini.dispose()
  }
  compilar(plano)
 }
 return {dibujar,soltar,fondo,preparar}
}
