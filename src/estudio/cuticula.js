import {conectarFlor,pintarFlores} from './petalos.js'
import {iniciarTallo,pintarEjes,pintarEpidermis,conectarTallo} from './tallos.js'
import {BufferAttribute,Texture,Vector3,Vector4} from 'three'
import mapas from './mapasHojas.json' with {type:'json'}
import {formas} from './formasHojas.js'
import {controles,curvar,desplazar} from './modeladoFoliar.js'
import {perfiles} from './perfilesHojas.js'

// Una pareja compartida por familia de superficie. Los canales de WebP
// almacenan pendientes, pigmento y altura, incluso donde el alfa es cero.
const cache=new Map()
function textura(i){
 if(cache.has(i))return cache.get(i)
 const t=new Texture()
 t.flipY=false
 t.anisotropy=4
 cache.set(i,t)
 if(typeof createImageBitmap==='function'){
  const bytes=Uint8Array.from(atob(mapas[i]),c=>c.charCodeAt(0))
  createImageBitmap(new Blob([bytes],{type:'image/webp'}),{
   premultiplyAlpha:'none',colorSpaceConversion:'none'
  }).then(imagen=>{
   t.image=imagen
   t.needsUpdate=true
  }).catch(error=>console.error('Mapa foliar',i,error))
 }
 return t
}

export function preparar(m,clave,semilla,edad){
 const perfil=perfiles[clave]
 if(perfil&&m.lod<2){
  m.piel={perfil,clave,forma:formas[clave],semilla,edad,zonas:[]}
  iniciarTallo(m.piel)
 }
}

// El tercer byte codifica el margen firmado. Cero se reserva para los
// demás órganos del lote. No hay texturas ni llamadas por hoja.
export const superficies=new WeakMap(),limbos=new WeakMap()
// El perímetro normalizado sólo depende de las columnas de cada anillo.
const anillos=new Map()
function anillo(c){
 let x=anillos.get(c)
 if(!x){
  x=Float64Array.from({length:c},(_,j)=>Math.cos(Math.PI*2*j/c))
  if(c<=128)anillos.set(c,x)
 }
 return x
}
export function revestir(m,obj){
 const {perfil:p,clave,forma,zonas,edad,marco}=m.piel
 // Echeverias compactas. Las hojas de la roseta se apoyan unas en otras.
 if(/^X00[1-5]$/.test(clave))obj.geometry.userData.rosetaFija=true
 if(!zonas.length&&!m.piel.ejes?.length&&!m.piel.flores?.length)return
 const geo=obj.geometry,datos=new Uint8Array(m.pos.length)
 const ancho=new Vector3(),eje=new Vector3(),tmp=new Vector3(),normal=new Vector3()
 const adulto=Math.max(0,Math.min(1,(edad-2)/5))
 for(const {b,n,c,tipo,r,expansion} of zonas){
  if(tipo==='epidermis'&&m.piel.tipoTallo===7){
   pintarEpidermis(datos,b,n,c,r)
   continue
  }
  const doble=tipo==='doble',plana=doble||tipo==='plana',sector=tipo==='abanico',radial=tipo==='radial'||sector
  const fin=doble?c/2-1:c-1
  const joven=1-adulto*expansion
  const control=forma&&plana?controles(forma,r,joven,n):null
  const perimetro=plana?null:anillo(c),abanico=p.patron===4
  // Los polos únicos de Sedum comparten la epidermis de los anillos.
  if(tipo==='sedum'){
   datos.set([128,0,128],(b-1)*3)
   datos.set([128,255,128],(b+(n+1)*c)*3)
  }
  const tono=1+(r-.5)*p.pigmento*.0029+joven*p.madurez*.0013
  const fase=r*6.283,signo=Math.sin(r*403)>.05?1:-1
  for(let i=0;i<=n;i++){
   const u=tipo==='sedum'?(i+1)/(n+2):i/n,inicio=b+i*c,interior=i>0&&i<n
   if(plana&&interior){
    ancho.fromArray(m.pos,3*(inicio+fin)).sub(tmp.fromArray(m.pos,3*inicio))
    eje.fromArray(m.pos,3*(inicio+c)).sub(tmp.fromArray(m.pos,3*(inicio-c)))
    normal.crossVectors(ancho,eje).normalize().multiplyScalar(ancho.length())
   }
   // Parametrización del estudio. El nervio central sigue el eje de la malla.
   const factor=clave==='F038'?1.18-.45*u:clave==='F011'?.64+.74*u:
    clave==='F002'?.97-.2*u+.31*Math.exp(-(((u-.19)/.09)**2)):1
   const seno=Math.sin(Math.PI*u)
   if(control&&interior){
    curvar(control,u,seno)
    // Las trepadoras ya llevan un nervio físico sobre su curva central.
    if(marco)control.centro=0
   }
   const radio=abanico||p.patron===1?.295/.65*seno**(clave==='F011'?.54:.69)*factor:0
   const sesgo=.009*Math.sin(u*8+fase)
   const pliegue=plana?(.00024*p.curva*(.65+r)+.00034*p.onda*Math.sin(u*19+fase))*(1+joven*.36):0
   for(let j=0;j<c;j++){
    const k=3*(inicio+j),dorso=doble&&j>fin
    const x=plana?2*(dorso?c-1-j:j)/fin-1:perimetro[j]
    const angulo=radial?(sector?(2*j/fin-1)*2.52:Math.PI*2*j/c)+.074*(r-.5):0
    // Los limbos palmeados de rejilla abierta irradian desde el pecíolo.
    const s=abanico ? .5+x*radio : radial ? .5+.46*u*Math.cos(angulo):p.patron===1?.5+signo*x*radio:.5+(.41+.08*r)*x
    const t=radial ? .5+.46*u*Math.sin(angulo):u+sesgo*Math.abs(x)*seno
    datos[k]=Math.round(255*s)
    datos[k+1]=Math.round(255*t)
    datos[k+2]=128+Math.round(126*(radial?u:x))
    m.col[k]*=tono+joven*p.madurez*.0008
    m.col[k+1]*=tono
    m.col[k+2]*=tono-joven*p.madurez*.0005
    if(i>0&&radial){
     const arco=.008*p.onda*Math.sin(fase+j*6.283*4/c)+.01*p.curva
     const onda=Math.sin(fase+j*6.283*9/c)
     const delta=.00022*p.borde*u*u*onda+(forma?forma.rizo*u*u*onda:0)
     const base=3*(b+j)
     m.pos[k]+=(m.pos[k]-m.pos[base])*delta
     m.pos[k+2]+=(m.pos[k+2]-m.pos[base+2])*delta
     m.pos[k+1]+=.002*arco*u*u
     if(forma){
      // Distancia a la inserción para no dar a un brote la altura de un adulto.
      const dx=m.pos[k]-m.pos[base],dz=m.pos[k+2]-m.pos[base+2]
      const lado=Math.sin(angulo+fase)
      m.pos[k+1]+=Math.sqrt(dx*dx+dz*dz)*(forma.arco*(1-u)+u*(forma.giro*lado+forma.copa*lado*lado))
     }
    }
    if(interior&&plana){
     // No mover la inserción ni el eje de poda. Las dos caras comparten borde.
     const dentado=.00016*p.borde*x*x*x*Math.sin(i*2.48+fase+x)
     const altura=pliegue*x*x+(control?desplazar(control,x):0)+(doble?(dorso?-1:1)*p.grosor*.00008*(1-x*x):0)
     m.pos[k]+=ancho.x*dentado+normal.x*altura
     m.pos[k+1]+=ancho.y*dentado+normal.y*altura
     let dz=ancho.z*dentado+normal.z*altura
     if(marco){
      // Limitar sólo el movimiento hacia el soporte. Se conserva el perfil
      // original en el hueco de la celosía y se permite abrirse hacia fuera.
      const z=m.pos[k+2]-marco.z,libre=Math.max(0,Math.abs(z)-marco.radio)
      dz=z<0?Math.min(dz,libre):Math.max(dz,-libre)
     }
     m.pos[k+2]+=dz
    }
   }
  }
 }
 pintarEjes(m.piel,datos,m.pos,m.col)
 pintarFlores(m.piel,datos)
 geo.setAttribute('foliar',new BufferAttribute(datos,3,true))
 superficies.set(geo,m.piel.perfil)
 if(m.lod===1)limbos.set(geo,zonas)
 const mat=obj.material
 mat.defines.HOJAS_DOS=1
 mat.onBeforeCompile=s=>{
  conectar(s,p)
  s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n hojaUV=foliar;')
  s.fragmentShader=s.fragmentShader
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 luzHoja=vec3(0.);
    #if NUM_DIR_LIGHTS > 0
     luzHoja=directionalLights[0].direction;
    #endif
    vec3 efecto=relieveHoja(normal,diffuseColor.rgb,roughnessFactor,-vViewPosition,luzHoja,faceDirection);`)
   .replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
    material.specularColor*=efecto.x;`)
   .replace('#include <opaque_fragment>',`
    outgoingLight-=(1.-efecto.y)*(reflectedLight.directDiffuse+reflectedLight.directSpecular);
    #if NUM_DIR_LIGHTS > 0
     outgoingLight+=efecto.z*diffuseColor.rgb*vec3(1.37,1.1,.56)*directionalLights[0].color*.3;
    #endif
    #include <opaque_fragment>`)
 }
}

export function conectar(s,p){
 const u=s.uniforms
 u.surcoHoja={value:p.surco/100}
 u.vasos={value:textura(2*p.mapa)}
 u.piel={value:textura(2*p.mapa+1)}
 for(const k of ['grano','aspereza','brillo','palidez'])u[k]={value:p[k]/100}
 u.ajustesHoja={value:new Vector4(p.patron,p.paso/100,p.grosor/100,p.enves/100)}
 u.canalesHoja={value:p===perfiles.O080&&formas.O080?13:p===perfiles.O084&&formas.O084?9:0}
 u.rojo={value:+(p===perfiles.F011)}
 s.vertexShader='attribute vec3 foliar; varying vec3 hojaUV;\n'+s.vertexShader
 s.fragmentShader=glsl+s.fragmentShader
 conectarTallo(s)
 conectarFlor(s,p)
}

// Adaptación del fragmento de Invernadero_Hojas (2). Los umbrales están en píxeles.
const glsl=`
varying vec3 hojaUV;
uniform sampler2D vasos, piel;
uniform float surcoHoja, grano, aspereza, brillo, palidez, rojo, canalesHoja;
uniform vec4 ajustesHoja;
vec3 relieveHoja(inout vec3 normal,inout vec3 color,inout float rugosa,vec3 vista,vec3 luzVista,float cara){
vec2 st=hojaUV.xy;
vec2 dx=dFdx(st),dy=dFdy(st);
vec3 q0=dFdx(vista),q1=dFdy(vista);
if(ejeUV.w<-.5)return superficieFlor(ejeUV,normal,color,rugosa,q0,q1,luzVista,cara);
if(ejeUV.w>.5)return superficieTallo(normal,color,rugosa,q0,q1,luzVista);
bool esHoja=hojaUV.z>.001;
float destello=1.,oclu=1.,velo=0.;
vec3 plano=normal;
if(esHoja){
 float reves=step(0.,cara)*ajustesHoja.w;
 float largo=inversesqrt(max(1e-10,dx.y*dx.y+dy.y*dy.y));
 // Bajo 42 píxeles basta el color del vértice y la geometría ya animada.
 // Acercarse incorpora gradualmente los dos mapas sin saltos de brillo.
 float mezcla=smoothstep(42.,78.,largo);
 if(mezcla<=.001)return vec3(1.,1.,0.);
 float detalle=smoothstep(42.,235.,largo);
 float fino=smoothstep(115.,475.,largo);

 float fibra=0.,tinte=.5;
 float l=clamp(hojaUV.y,0.,1.);
 float lado=(255.*hojaUV.z-128.)/126.;
 float margen=abs(lado);
 float borde=smoothstep(.92,1.,margen);
 float patron=ajustesHoja.x;
 float faja=patron==1.?exp(-abs(st.x-.5)*17.):0.;
 if(textureSize(piel,0).x>1 && textureSize(vasos,0).x>1){
  vec2 gx=dx,gy=dy;
  vec4 nervio=vec4(128./255.,128./255.,0.,0.);
  if(patron==1.)nervio=textureGrad(vasos,st,gx,gy);
  fibra=nervio.b;
  if(patron>1.){
   // Las hojas de cinta y los escudos conservan la dirección de sus venas.
   // Para las epidermis carnosas sólo se usa el mapa de tejido.
   float f=patron==2.?st.x*11.:atan(st.y-.5,st.x-.5)*1.2732395;
   if(patron==4.)f=atan(st.x-.5,max(st.y,.015))*2.72;
   float w=length(vec2(gx.x,gy.x))*(patron==2.?11.:3./max(.03,patron==4.?l:margen));
   fibra=(1.-smoothstep(.015,.051+w,abs(fract(f+.5)-.5)))*(1.-smoothstep(.1,.42,w));
   nervio.rg=vec2(128./255.)+vec2(.10*sin(f*6.283)*fibra,0.);
  }
  vec4 poro=vec4(.502,.502,.5,.52);
  if(detalle>.001)poro=textureGrad(piel,st,gx,gy);
  tinte=poro.b;
  vec3 X=q0*dy.y-q1*dx.y,Y=q1*dx.x-q0*dy.x;
  float signo=sign(dx.x*dy.y-dy.x*dx.y);
  X*=signo*inversesqrt(max(dot(X,X),1.e-22));
  Y*=signo*inversesqrt(max(dot(Y,Y),1.e-22));
  vec2 vasc=(nervio.rg-vec2(128./255.))/.55;
  vec2 tejido=(poro.rg-vec2(128./255.))/.86;
  float hV=surcoHoja*mix(-.65,1.23,reves);
  float hT=grano*mix(1.,-.62,reves);
  vec2 pendiente=vasc*hV*detalle+tejido*hT*mix(.48*detalle,1.,fino);
  // Pliegues oblicuos que pierden contraste al acercarse a la resolución
  // de la pantalla. Las dos caras comparten la fase y cambian el relieve.
  if(canalesHoja>0. && detalle>.001){
   float fase=(l-.15*margen)*canalesHoja*6.2831853;
   float contraste=smoothstep(3.,8.,largo/canalesHoja)*detalle;
   float onda=.19*contraste*sin(fase)*smoothstep(.04,.27,margen)*mix(1.,-.72,reves);
   pendiente+=vec2(-.15*sign(lado),1.)*onda;
  }
  normal=normalize(plano-mezcla*(X*pendiente.x+Y*pendiente.y));
  float ndl=dot(plano,luzVista);
  if(patron==1. && fino>.015 && ndl>.0 && ndl<.84 ){
   vec2 tang=vec2(dot(X,luzVista),dot(Y,luzVista));
   vec2 avance=tang*vec2(1./.65,1.);
   float tapado=0.;
   for(int r=1;r<=5;r++){
    float d=.0013*float(r*r);
    vec2 local=st+avance*d;
    float rel=(textureGrad(vasos,local,gx,gy).a-nervio.a)*hV/40.;
    rel+=(textureGrad(piel,local,gx,gy).a-poro.a)*hT/70.;
    tapado=max(tapado,rel/d-ndl-.032);
   }
   oclu=1.-.75*fino*smoothstep(.0,.34,tapado)*(1.-smoothstep(.58,.84,ndl));
  }
 }
 vec3 col=color;
 col*=mix(vec3(.72,.77,.76),vec3(1.23,1.11,.91),l);
 if(patron!=0.)col*=1.+.13*margen*margen+.12*faja+.05*sin(22.*l+3.*lado);
 col*=mix(vec3(1.),vec3(1.58,1.36,1.26),reves);
 col+=reves*vec3(.067,.074,.037);
 col*=1.+(tinte-.5)*.98*mezcla;
 col=mix(col,vec3(.52,.65,.19),.18*step(.5,patron)*borde*mezcla*(1.-rojo));
 float pigmento=pow(max(fibra,.0),1.33)*mezcla;
 vec3 claro=mix(vec3(.55,.71,.235),vec3(.91,.82,.62),rojo);
 color=mix(color,mix(col,claro,clamp(pigmento*(palidez+reves*.19),0.,1.)),mezcla);
 rugosa=mix(rugosa,clamp(aspereza+.145*reves+.21*(tinte-.5)*detalle+.078*fibra*mezcla+.16*(1.-detalle),.16,.98),mezcla);
 destello=mix(1.,brillo*(1.-.47*reves)*(.53+.47*detalle),mezcla);
 velo=mezcla*ajustesHoja.y*(1.-.75*ajustesHoja.z)*max(0.,-dot(plano,luzVista))*(1.-.73*pigmento);
}
return vec3(destello,oclu,velo);
}
`
