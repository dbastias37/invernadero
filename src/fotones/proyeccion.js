// Cobertura cenital del tejido en cuatro pisos (RGBA). Se conserva la forma
// de las hojas y de las corolas sin dibujar de nuevo la planta desde cada foco.
import {DataTexture,LinearFilter,LinearMipmapLinearFilter,Matrix4,Vector3} from 'three'
const lado=96
export const reservaCopa=()=>new Uint8ClampedArray(lado*lado*4)
export function texturaCopa(){
 const mapa=new DataTexture(new Uint8Array(lado*lado*4),lado,lado)
 mapa.name='Silueta de la copa'
 mapa.generateMipmaps=true
 mapa.minFilter=LinearMipmapLinearFilter
 mapa.magFilter=LinearFilter
 mapa.needsUpdate=true
 return mapa
}

// Registrar fracciones de píxel en pétalos finos evita que se pierdan al
// girar la hoja. Los triángulos grandes llenan solo su contorno proyectado.
function cubrir(datos,a,b,c){
 const x=b.x-a.x,y=b.z-a.z,u=c.x-a.x,v=c.z-a.z
 const area=x*v-u*y
 if(Math.abs(area)<1e-6)return
 const h=(a.y+b.y+c.y)/3
 if(h<0)return
 const canal=Math.min(3,Math.floor(h*4))
 if(Math.max(Math.abs(x),Math.abs(y),Math.abs(u),Math.abs(v))<1.65){
  const px=a.x+(x+u)/3,pz=a.z+(y+v)/3
  const i=Math.floor(px),j=Math.floor(pz)
  if(i<1||j<1||i>=lado-2||j>=lado-2)return
  const k=(j*lado+i)*4+canal,s=px-i,t=pz-j,f=Math.abs(area)*127.5
  datos[k]+=f*(1-s)*(1-t)
  datos[k+4]+=f*s*(1-t)
  datos[k+lado*4]+=f*(1-s)*t
  datos[k+lado*4+4]+=f*s*t
  return
 }
 const x0=Math.max(1,Math.ceil(Math.min(a.x,b.x,c.x))),x1=Math.min(lado-2,Math.max(a.x,b.x,c.x))
 const z0=Math.max(1,Math.ceil(Math.min(a.z,b.z,c.z))),z1=Math.min(lado-2,Math.max(a.z,b.z,c.z))
 for(let j=z0;j<=z1;j++){
  const dz=j-a.z
  for(let i=x0;i<=x1;i++){
   const dx=i-a.x,s=(dx*v-dz*u)/area,t=(x*dz-y*dx)/area
   if(s<0||t<0||s+t>1)continue
   const alto=a.y+s*(b.y-a.y)+t*(c.y-a.y)
   if(alto>=0)datos[(j*lado+i)*4+Math.min(3,Math.floor(alto*4))]=255
  }
 }
}
const a=new Vector3(),b=new Vector3(),c=new Vector3()
function proyectar(p,trama,i){
 const {pos,morph,fraccion,matriz}=trama
 p.fromBufferAttribute(pos,i)
 if(fraccion){
  p.x+=(morph.getX(i)-p.x)*fraccion
  p.y+=(morph.getY(i)-p.y)*fraccion
  p.z+=(morph.getZ(i)-p.z)*fraccion
 }
 p.applyMatrix4(matriz)
}

// Congelar la interpolación al iniciar el trabajo, aunque se complete en
// varios fotogramas. Usar siempre la misma topología al acercar la cámara.
export function proyectarCopa(mallas,ancho,alto,minimo,datos){
 datos.fill(0)
 const pixel=new Matrix4().makeScale(lado/ancho,1/alto,lado/ancho)
 pixel.setPosition((lado-1)/2,-minimo/alto,(lado-1)/2)
 const tramas=[]
 for(const {objeto,local,raiz} of mallas){
  if(!raiz?.visible||!objeto.visible||objeto.userData.retirar)continue
  const g=objeto.geometry,indices=g.index?.array
  if(!indices)continue
  const morph=g.morphAttributes.position?.[0]
  tramas.push({indices,i:g.userData.indicesCerca||0,pos:g.attributes.position,
   morph,fraccion:morph?objeto.morphTargetInfluences?.[0]||0:0,matriz:pixel.clone().multiply(local)})
 }
 return function avanzar(cantidad){
  while(tramas.length){
   const t=tramas.at(-1),ix=t.indices
   const fin=Math.min(ix.length,t.i+cantidad*3)
   cantidad-=(fin-t.i)/3
   for(;t.i<fin;t.i+=3){
    proyectar(a,t,ix[t.i]);proyectar(b,t,ix[t.i+1]);proyectar(c,t,ix[t.i+2])
    cubrir(datos,a,b,c)
   }
   if(t.i===ix.length)tramas.pop()
   if(cantidad===0)break
  }
  return !tramas.length
 }
}
