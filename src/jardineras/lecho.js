import * as T from 'three'
import {azar,mapa,relieve,ruido} from '../materiales/mapas.js'
import {clamp,curva} from '../estudio/malla.js'
import {macetas} from './catalogo.js'
import {sitio} from './trama.js'
import {volumenJardin} from './sustrato.js'

// Un único mapa sin juntas para toda la boca. La fibra, corteza y perlita
// comparten relieve con los terrones, incluso en los taludes del vertido.
let mapas
function textura(){
 if(mapas)return mapas
 const w=768,h=256,datos=new Uint8ClampedArray(w*h*4),alturas=new Float32Array(w*h)
 const r=azar(3491),grumos=ruido(91,32,r),finos=ruido(236,84,r),manchas=ruido(23,9,r)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const n=j*w+i,u=i/w,v=j/h
  const a=grumos(u,v),b=finos(u,v),t=.96+.24*a+.22*b+.115*manchas(u,v)+.38*(r()-.5)
  alturas[n]=a*.3+b*.16+.22*r()
  datos.set([104*t,66*t,43*t,255],4*n)
 }
 for(let n=0;n<1650;n++){
  const x=r()*w,z=r()*h,a=6.28*r(),c=Math.cos(a),s=Math.sin(a)
  const fibra=n%5===0,cal=n%13===1
  const dx=fibra?3+6*r():1+2.2*r(),dz=fibra?.46+.5*r():.6+r()*1.3
  const color=cal?[208,184,146]:fibra?[163,112,67]:n%3?[74,46,32]:[138,86,51]
  for(let j=Math.floor(z-dx-1);j<z+dx+1;j++)for(let i=Math.floor(x-dx-1);i<x+dx+1;i++){
   const u=((i-x)*c+(j-z)*s)/dx,v=((j-z)*c-(i-x)*s)/dz+.33*u*u
   const d=1-u*u-v*v
   if(d<-.14*r())continue
   const p=((j+h)%h)*w+(i+w)%w
   alturas[p]+=.14+.24*d
   for(let k=0;k<3;k++)datos[p*4+k]=color[k]*(.76+.18*d+.27*r())
  }
 }
 mapas={map:mapa('Mezcla de jardinera',new Uint8Array(datos.buffer),w,h),
  normalMap:relieve('Grano de la mezcla',alturas,w,h,1.32)}
 return mapas
}

const nx=72,nz=24
export function crearLecho(g,f){
 const m=macetas[f.maceta],{h,base}=sitio(f,1),alto=h-base
 const perfil=m.forma==='cesto'||m.forma==='labio'
 const geo=new T.PlaneGeometry(2,2,nx,nz).rotateX(-Math.PI/2)
 const pos=geo.attributes.position,uv=geo.attributes.uv
 const color=new T.BufferAttribute(new Float32Array(pos.count*3),3)
 geo.setAttribute('color',color)
 pos.setUsage(T.DynamicDrawUsage)
 const mat=new T.MeshStandardMaterial({...textura(),vertexColors:true,roughness:.96})
 const suelo=new T.Mesh(geo,mat)
 suelo.name='Jardinera · tierra continua'
 suelo.userData.sustrato=true
 suelo.receiveShadow=true
 g.add(suelo)
 // El volumen se acota una vez. No recalcular la esfera por cada gramo.
 geo.boundingBox=new T.Box3(new T.Vector3(-.47,base-.004,-.18),new T.Vector3(.47,m.h,.18))
 geo.boundingSphere=geo.boundingBox.getBoundingSphere(new T.Sphere())
 const pendiente=new Float32Array(pos.count),grano=new Float32Array(pos.count)
 const borde=new Float32Array(pos.count),r=azar(876+(f.id||0)),onda=ruido(17,6,r)
 for(let i=0;i<pos.count;i++){
  const u=uv.getX(i),v=uv.getY(i)
  borde[i]=.76+.24*curva(Math.min(u*3,(1-u)*3,v,1-v),0,.14)
  grano[i]=.0025*onda(u,v)+.0034*(r()-.5)
 }
 let anterior=-1,entrada=-1,plano=-1
 const humedad=[-1,-1,-1]
 function pintar(ml,origen=1,alisado=0,agua=[0,0,0]){
  suelo.visible=ml>0
  if(!suelo.visible){anterior=0;return}
  if(agua.some((a,i)=>Math.round(a)!==humedad[i])){
   for(let j=0;j<3;j++)humedad[j]=Math.round(agua[j])
   for(let i=0;i<pos.count;i++){
    const x=uv.getX(i)*3-.5,j=x>1?1:0
    const mojado=clamp(T.MathUtils.lerp(humedad[j],humedad[j+1],curva(x-j))/85)
    const luz=borde[i]*(1-.54*mojado)
    color.setXYZ(i,luz,luz*(1-.09*mojado),luz*(1-.11*mojado))
   }
   color.needsUpdate=true
  }
  if(ml===anterior&&origen===entrada&&plano===alisado)return
  anterior=ml;plano=alisado
  if(origen!==entrada){
   entrada=origen
   for(let i=0;i<pos.count;i++){
    const x=(uv.getX(i)-.5)*.9-(origen-1)*.298,z=(uv.getY(i)-.5)*.304
    pendiente[i]=.78*Math.hypot(x,z)+grano[i]*1.4
   }
  }
  // Buscar la altura del montón que corresponde al volumen depositado.
  // El talud avanza desde el impacto y se detiene en la cota de las raíces.
  const t=clamp(ml/volumenJardin)
  let a=0,b=alto+.8
  if(t<1)for(let n=0;n<14;n++){
   const nivel=(a+b)*.5
   let suma=0
   for(let i=0;i<pos.count;i++)suma+=Math.min(alto,Math.max(0,nivel-pendiente[i]))
   if(suma<alto*t*pos.count)a=nivel
   else b=nivel
  }
  const suelta=1-alisado
  for(let i=0;i<pos.count;i++){
   const u=uv.getX(i)*2-1,w=1-uv.getY(i)*2
   const altura=Math.min(alto,Math.max(0,b-pendiente[i]))
   const rugosidad=grano[i]+suelta*(grano[i]*1.7+.01*Math.max(0,1-pendiente[i]/.18)**2)
   const y=base+(altura>0?altura+curva(altura,0,.04)*rugosidad:-.002)
   const escala=perfil?y/m.h:0
   pos.setXYZ(i,.45*u*(1+.034*escala),y,.152*w*(1+.143*escala))
  }
  pos.needsUpdate=true
  geo.computeVertexNormals()
 }
 function altura(j){
  return Math.max(base+.002,pos.getY((nx+1)*nz/2+nx*(2*j+1)/6))
 }
 suelo.visible=false
 return {suelo,pintar,altura}
}
