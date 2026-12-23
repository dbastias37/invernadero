import * as T from 'three'

// Semillas locales. Crear un acabado en el visor antes que en la tienda
// no cambia la distribución de las tablas, plantas ni objetos de la partida.
export function azar(semilla){
 return ()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296)
}

// Ruido periódico en ambos ejes. Las coordenadas u,v pueden salir de [0,1].
export function ruido(nx,ny,r){
 const campo=Float32Array.from({length:nx*ny},()=>r()*2-1)
 return (u,v)=>{
  const x=u*nx,y=v*ny,i=Math.floor(x),j=Math.floor(y)
  const a=(i%nx+nx)%nx,b=(a+1)%nx,c=(j%ny+ny)%ny*nx,d=(c+nx)%campo.length
  const s=(x-i)**2*(3-2*(x-i)),t=(y-j)**2*(3-2*(y-j))
  return (campo[c+a]*(1-s)+campo[c+b]*s)*(1-t)+(campo[d+a]*(1-s)+campo[d+b]*s)*t
 }
}

export function mapa(nombre,pixels,w,h,color=true,repetirY=true){
 const t=new T.DataTexture(pixels,w,h)
 t.name=nombre
 if(color)t.colorSpace=T.SRGBColorSpace
 t.wrapS=T.RepeatWrapping
 if(repetirY)t.wrapT=T.RepeatWrapping
 t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
 t.anisotropy=color?8:4;t.userData.compartido=true;t.needsUpdate=true
 return t
}

// Se deriva la normal una sola vez, en espacio lineal. El relieve no
// incluye sombras pintadas y tampoco requiere consultar texeles vecinos al jugar.
export function relieve(nombre,altura,w,h,fuerza,repetirY=true){
 const datos=new Uint8Array(w*h*4)
 for(let j=0;j<h;j++){
  const fila=j*w,abajo=j?fila-w:repetirY?w*(h-1):fila,arriba=j<h-1?fila+w:repetirY?0:fila
  for(let i=0;i<w;i++){
   const x=fuerza*(altura[fila+(i+w-1)%w]-altura[fila+(i+1)%w])
   const y=fuerza*(altura[abajo+i]-altura[arriba+i])
   const k=127/Math.sqrt(1+x*x+y*y),p=(fila+i)*4
   datos[p]=128+x*k;datos[p+1]=128+y*k;datos[p+2]=128+k;datos[p+3]=255
  }
 }
 return mapa(nombre+' · relieve',datos,w,h,false,repetirY)
}

// Un entorno pequeño y compartido para los reflejos satinados. Las ventanas
// y el suelo cálido solo aparecen en el brillo de la superficie. Three lo
// prefiltra una vez por contexto, sin renderizar vistas adicionales de la escena.
let entorno
export function reflejos(){
 if(entorno)return entorno
 const w=256,h=128,data=new Uint16Array(w*h*4),mitad=T.DataUtils.toHalfFloat
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=(i+.5)/w,v=(j+.5)/h,p=(j*w+i)*4
  const a=Math.abs((u*2+.5)%1-.5)
  const vidrio=a<.275&&v>.42&&v<.708&&a%.092>.006&&Math.abs(v-.635)>.007
  const lampara=v>.716&&v<.759&&Math.abs(u*6%1-.5)<.082
  const luz=vidrio?(u<.5?2.6:4.6):lampara?3.8:v<.46?.125:.056
  data[p]=mitad(luz);data[p+1]=mitad(luz*(vidrio?1.045:.77))
  data[p+2]=mitad(luz*(vidrio?1.08:.51));data[p+3]=mitad(1)
 }
 entorno=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType)
 entorno.name='Reflejos de la florería'
 entorno.mapping=T.EquirectangularReflectionMapping
 entorno.magFilter=entorno.minFilter=T.LinearFilter
 entorno.userData.compartido=true;entorno.needsUpdate=true
 return entorno
}

// Los reflejos de la vitrina siguen la luz del día, también en el objeto que
// pasa a la escena de las manos. El catálogo independiente conserva luz de estudio.
let claridad=1
export function luzReflejada(dia,cubierto){
 claridad=.19+.81*dia*(1-.56*cubierto)
}
export class SuperficieReflectante extends T.MeshStandardMaterial{
 constructor(opciones){
  super(opciones)
  this.userData.reflejo=this.envMapIntensity
 }
 onBeforeRender(){
  this.envMapIntensity=this.userData.reflejo*claridad
 }
}
