import {DataArrayTexture,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter,Vector3} from 'three'
import mapas from './mapasPetalos.json' with {type:'json'}
import {petalos} from './perfilesPetalos.js'
import {perfiles} from './perfilesHojas.js'

const {sin,cos,PI,round}=Math
const familias=new Map(Object.entries(petalos).map(([id,tipo])=>[perfiles[id],tipo]))
const lado=new Vector3(),eje=new Vector3(),aux=new Vector3()
let atlas
export function mapasFlorales(){
 if(!atlas){
  const bytes=atob(mapas),datos=new Uint8Array(bytes.length)
  for(let i=0;i<datos.length;i++)datos[i]=bytes.charCodeAt(i)
  atlas=new DataArrayTexture(datos,64,96,14)
  atlas.wrapS=atlas.wrapT=RepeatWrapping
  atlas.generateMipmaps=true
  atlas.magFilter=LinearFilter
  atlas.minFilter=LinearMipmapLinearFilter
  atlas.needsUpdate=true
 }
 return atlas
}

// Una lámina, un tubo, un disco o una antera. Las dos caras de una
// lámina gruesa comparten la deformación para que no se abra el canto.
export function registrarFlor(m,rol,doble=false,rejilla=m.ultima){
 const piel=m.piel,tipo=piel&&petalos[piel.clave]
 if(!(tipo>=0)||!rejilla)return
 const zonas=piel.flores??=[]
 const {b,c,n}=rejilla
 zonas.push({b,c,n,rol,doble})
 if(rol!==0||n<2||c<3)return
 const fase=6.283*((Math.imul(piel.semilla|0,1597334677)+Math.imul(zonas.length,2654435761))>>>0)/4294967296
 const amp=[.055,.045,.068,.027,.108][tipo]
 const fin=doble?c/2-1:c-1,pos=m.pos
 for(let i=1;i<n;i++){
  const k=3*(b+c*i),u=i/n
  lado.fromArray(pos,k+fin*3).sub(aux.fromArray(pos,k))
  const medio=k+3*(fin>>1)
  eje.fromArray(pos,medio+3*c).sub(aux.fromArray(pos,medio-3*c))
  const w=lado.length()
  if(w<1e-7)continue
  eje.cross(lado).normalize().multiplyScalar(w*amp)
  const giro=.39*sin(4*u+fase),onda=sin(u*9+fase)
  for(let j=0,h=k;j<c;j++,h+=3){
   const s=2*(j>fin?c-1-j:j)/fin-1
   const alza=s*s*(.64+.38*onda+.42*u*sin(s*8+fase))+s*giro-.18*(1-Math.abs(s))
   const sesgo=.018*onda*s+.013*sin(fase)*u
   pos[h]+=alza*eje.x+sesgo*lado.x
   pos[h+1]+=alza*eje.y+sesgo*lado.y
   pos[h+2]+=alza*eje.z+sesgo*lado.z
  }
 }
}

// 255 está libre por encima del margen máximo del limbo (254).
// La X distingue los cuatro órganos y conserva 64 muestras transversales.
export function pintarFlores(piel,datos){
 if(!piel.flores)return
 for(const {b,c,n,rol,doble} of piel.flores){
  const fin=doble?c/2-1:c-1
  for(let i=0,k=3*b;i<=n;i++){
   const v=round(255*i/n)
   for(let j=0;j<c;j++,k+=3){
    const u=rol?Math.floor(64*j/c):round(63*(j>fin?c-1-j:j)/fin)
    datos[k]=rol*64+u
    datos[k+1]=v
    datos[k+2]=255
   }
  }
 }
}

export function conectarFlor(s,perfil){
 s.uniforms.mapaFlor={value:mapasFlorales()}
 s.uniforms.tejidoFlor={value:familias.get(perfil)??0}
 s.fragmentShader=relieve+s.fragmentShader
}

// El mismo canal que el cilindro del tallo transporta la UV de flor.
// La coordenada angular se interpola como vector, sin costura en el tubo.
export const verticeFlor=`
 if(foliar.z>.998){
  float x=floor(foliar.x*255.+.5);
  float rol=floor(x/64.);
  float u=mod(x,64.);
  float a=u*.09817477;
  ejeUV=vec4(rol==0.?vec2(u/63.,0.):vec2(cos(a),sin(a)),foliar.y,-1.-rol);
 }else `

// Las derivadas se calculan antes del descarte por tamaño en pantalla.
// Los mapas de altura y normales coinciden porque nacen del mismo relieve.
const relieve=`
uniform highp sampler2DArray mapaFlor;
uniform float tejidoFlor;
vec3 superficieFlor(vec4 eje,inout vec3 normal,inout vec3 color,inout float rugosa,vec3 q0,vec3 q1,vec3 luz,float cara){
 float rol=floor(-eje.w-.5);
 bool cerrado=rol>.5;
 vec2 p=eje.xy;
 vec2 t=cerrado?vec2(-p.y,p.x)*(.15915494/max(.001,dot(p,p))):vec2(1.,0.);
 vec2 dx=vec2(dot(t,dFdx(p)),dFdx(eje.z));
 vec2 dy=vec2(dot(t,dFdy(p)),dFdy(eje.z));
 float px=inversesqrt(max(1.e-10,dx.y*dx.y+dy.y*dy.y));
 float peso=smoothstep(5.,30.,px);
 if(peso<.001)return vec3(1.,1.,0.);
 float tejido=rol<1.5?tejidoFlor:rol+3.;
 vec2 uv=vec2(cerrado?atan(p.y,p.x)*.15915494:p.x,eje.z);
 vec4 h=textureGrad(mapaFlor,vec3(uv,2.*tejido),dx,dy);
 vec4 l=textureGrad(mapaFlor,vec3(uv,2.*tejido+1.),dx,dy);
 vec3 U=q0*dy.y-q1*dx.y,V=q1*dx.x-q0*dy.x;
 float signo=sign(dx.x*dy.y-dx.y*dy.x);
 U*=signo*inversesqrt(max(1.e-20,dot(U,U)));
 V*=signo*inversesqrt(max(1.e-20,dot(V,V)));
 float borde=cerrado?0.:smoothstep(.29,.5,abs(uv.x-.5));
 float pie=rol<1.5?1.-smoothstep(.0,.46,uv.y):0.;
 vec2 pendiente=(h.rg-vec2(128./255.))*smoothstep(10.,85.,px);
 normal=normalize(normal+cara*1.68*(U*pendiente.x+V*pendiente.y));
 float cresta=h.b-.45;
 color*=1.+peso*((l.r-.47)*1.18+.24*cresta-.09*pie+.06*borde);
 rugosa=mix(rugosa,clamp(h.a-.04*cresta,.23,.96),peso);
 float contra=max(0.,-dot(normal,luz))*l.b*(.56+.23*borde)*(1.-.45*pie);
 return mix(vec3(1.,1.,0.),vec3(.42+1.32*l.g,l.a*(1.-.13*pie),contra),peso);
}
`
