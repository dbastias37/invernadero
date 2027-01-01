import {verticeFlor} from './petalos.js'
import {mapasTallos} from './mapasTallos.js'
import {tallos} from './perfilesTallos.js'

// En un vértice sin limbo el tercer byte sigue a cero. El primero lleva
// familia y ángulo, el segundo distancia recorrida. Las dos mitades de
// la costura comparten vértice. Nunca se interpola un ángulo de 359° a 0°.
export function iniciarTallo(piel){
 const tipo=tallos[piel.clave]
 if(tipo===undefined)return
 piel.tipoTallo=tipo
 piel.ejes=[]
 piel.faseTallo=Math.imul(piel.semilla|0,2654435761)>>>0
}
export function registrarEje(piel,path,b,c,r,end,color,perfil){
 if(!piel?.ejes||piel.tipoTallo===7)return
 if(perfil&&perfil!=='peciolo'&&perfil!=='raquis')return
 if(!perfil&&(r<.00028||end<r*.11))return
 // Excluir raíces, espinas afiladas y los filamentos finos de flores.
 const n=path.length-1
 if(path[0].y<=0&&path[n].y<=0&&path[n>>1].y<=0&&path[0].y>=path[n].y)return
 if(!perfil&&color.r>color.g*1.65&&color.g>.43)return
 let tipo=piel.tipoTallo
 if(perfil==='peciolo')tipo=tipo===1?1:6
 else if(tipo>=2&&tipo<=5){
  // Una rama verde fina todavía no tiene la corteza del eje adulto.
  if(r<.0026||piel.edad<2.2||color.g>color.r*1.27&&tipo===3)tipo=tipo===5?0:tipo===4?6:2
 }
 const eje={b,c,n,path,r,tipo}
 piel.ejes.push(eje)
 return eje
}
const angulos=new Map()
function vuelta(c){
 let a=angulos.get(c)
 if(!a){
  a=Uint8Array.from({length:c},(_,j)=>Math.floor(j*30/c))
  if(c<=128)angulos.set(c,a)
 }
 return a
}
function fila(datos,k,c,a,tipo,giro,v){
 for(let j=0;j<c;j++,k+=3){
  datos[k]=1+30*tipo+(a[j]+giro)%30
  datos[k+1]=v
  datos[k+2]=0
 }
}
// Las zonas y los ejes están ordenados por vértice. Prolongar sólo
// cierres con una lámina que nazca aquí y avance en la misma dirección.
// Se usa el limbo ya curvado, sin retocar la base de contacto o de poda.
function prolongar(zona,pos,col,centro,path,n,radio){
 if(!zona||zona.tipo!=='plana'||!zona.n)return
 const k=3*centro,i=3*(zona.b+(zona.c>>1)),j=i+3*zona.c
 if((pos[i]-pos[k])**2+(pos[i+1]-pos[k+1])**2+(pos[i+2]-pos[k+2])**2>1.e-12)return
 const dx=pos[j]-pos[k],dy=pos[j+1]-pos[k+1],dz=pos[j+2]-pos[k+2]
 const anterior=path[n-1]
 if(dx*(pos[k]-anterior.x)+dy*(pos[k+1]-anterior.y)+dz*(pos[k+2]-anterior.z)<=0)return
 const t=Math.min(.92,2.1*radio/Math.sqrt(dx*dx+dy*dy+dz*dz))
 for(let l=0;l<3;l++){
  pos[k+l]+=(pos[j+l]-pos[k+l])*t
  col[k+l]+=(col[j+l]-col[k+l])*.55
 }
}
export function pintarEjes(piel,datos,pos,col){
 if(!piel.ejes)return
 const fase=piel.faseTallo
 let zona=0
 for(const {b,c,n,path,r,tipo,centro,radioFinal} of piel.ejes){
  const a=vuelta(c),giro=fase%30
  // Muestreo por longitud de arco en metros. El mismo mapa en una
  // rama fina se repite más a menudo que en el tronco.
  const paso=Math.max(.014,Math.min(.27,r*13))
  let largo=0
  for(let i=1;i<=n;i++)largo+=path[i].distanceTo(path[i-1])
  const escala=Math.min(16/paso,230/Math.max(largo,.00001))
  let v=fase%16
  for(let i=0;i<=n;i++){
   if(i)v+=path[i].distanceTo(path[i-1])*escala
   fila(datos,3*(b+i*c),c,a,tipo,giro,Math.round(v))
  }
  if(centro){
   datos.copyWithin(3*centro,3*(centro-c),3*(centro-c+1))
   while(zona<piel.zonas.length&&piel.zonas[zona].b<centro)zona++
   prolongar(piel.zonas[zona],pos,col,centro,path,n,radioFinal)
  }
 }
}
// Cactus con tallo fotosintético construido por anillos en vez de tubos.
// Se conserva el relieve geométrico, la posición de las areolas y las púas.
export function pintarEpidermis(datos,b,n,c,r){
 // Las costillas anchas superan las 30 muestras del tubo común.
 // El byte 1 está libre entre la máscara sin limbo y el margen mínimo 2.
 for(let i=0;i<=n;i++){
  const v=Math.round(16*r+i/n*64)
  for(let j=0,k=3*(b+i*c);j<c;j++,k+=3){
   datos[k]=Math.floor(256*(j/c+r))&255
   datos[k+1]=v
   datos[k+2]=1
  }
 }
}

export function conectarTallo(s){
 s.uniforms.mapasTallo={value:mapasTallos()}
 s.vertexShader='varying vec4 ejeUV;\n'+s.vertexShader.replace(/void\s+main\s*\(\s*\)\s*\{/,inicio=>inicio+`
  ejeUV=vec4(0.);
  ${verticeFlor}if(foliar.z>.002 && foliar.z<.006){
   float angulo=foliar.x*6.25864161;
   ejeUV=vec4(cos(angulo),sin(angulo),foliar.y*15.9375,8.);
  }else if(foliar.z==0. && foliar.x>0.){
   float dato=floor(foliar.x*255.+.5)-1.;
   float angulo=mod(dato,30.)*.20943951024;
   ejeUV=vec4(cos(angulo),sin(angulo),foliar.y*15.9375,1.+floor(dato/30.));
  }`)
 s.fragmentShader=relieve+s.fragmentShader
}

const relieve=`
varying vec4 ejeUV;
uniform highp sampler2DArray mapasTallo;
vec3 superficieTallo(inout vec3 normal,inout vec3 color,inout float rugosa,vec3 q0,vec3 q1,vec3 luz){
 vec2 p=ejeUV.xy;
 // Derivada angular analítica a ambos lados del meridiano.
 vec2 tangente=vec2(-p.y,p.x)*(.159154943/max(.001,dot(p,p)));
 vec2 dx=vec2(dot(tangente,dFdx(p)),dFdx(ejeUV.z));
 vec2 dy=vec2(dot(tangente,dFdy(p)),dFdy(ejeUV.z));
 float ancho=inversesqrt(max(1.e-10,dx.x*dx.x+dy.x*dy.x));
 float peso=smoothstep(8.,40.,ancho);
 if(peso<=.001)return vec3(1.,1.,0.);
 vec2 uv=vec2(atan(p.y,p.x)*.159154943,ejeUV.z);
 float tipo=floor(ejeUV.w+.5)-1.;
 vec4 mapa=textureGrad(mapasTallo,vec3(uv,tipo),dx,dy);
 vec3 x=q0*dy.y-q1*dx.y,y=q1*dx.x-q0*dy.x;
 float signo=sign(dx.x*dy.y-dx.y*dy.x);
 x*=signo*inversesqrt(max(dot(x,x),1.e-20));
 y*=signo*inversesqrt(max(dot(y,y),1.e-20));
 vec2 d=(mapa.rg-vec2(128./255.))*peso;
 normal=normalize(normal+1.6*(x*d.x+y*d.y));
 float madera=float(tipo==3.||tipo==4.);
 float claro=max(0.,mapa.b-.575);
 color=mix(color,color*max(.42,1.+(mapa.b-.5)*1.15)+vec3(.35,.27,.16)*claro,peso);
 rugosa=mix(rugosa,clamp(mapa.a,.27,.97),peso);
 float ao=1.-peso*max(0.,.45-mapa.b)*.7;
 float contra=max(0.,-dot(normal,luz));
 float velo=tipo==1.?.27:.075;
 return vec3(mix(1.,1.36-mapa.a*.79,peso),ao,contra*velo*peso*(1.-madera));
}
`
