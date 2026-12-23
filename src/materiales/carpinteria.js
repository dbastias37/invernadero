import * as T from 'three'
import {azar,ruido,mapa,relieve} from './mapas.js'

const tau=2*Math.PI
let roble
function vetas(){
 if(roble)return roble
 const w=2048,h=512,r=azar(146),tono=new Uint8ClampedArray(w*h*4),altura=new Float32Array(w*h)
 const curva=ruido(5,4,r),agua=ruido(6,16,r),fibra=ruido(14,193,r),hilo=ruido(103,447,r)
 const nudos=[[.184,.21,.067,.092],[.67,.744,.044,.072],[.826,.422,.023,.048]]
 for(let i=0;i<w;i++){
  const u=i/w,onda=.009*Math.sin(tau*u)+.003*Math.cos(tau*3*u)
  for(let j=0;j<h;j++){
   const v=j/h,p=j*w+i
   let y=v+onda+.023*curva(u,v)+.004*agua(u,v),ojo=0
   // Las fibras rodean el corazón del nudo. El borde de la elipse
   // se desvanece antes de tocar la siguiente repetición de la textura.
   for(const [x0,y0,rx,ry] of nudos){
    const dx=(u-x0)/rx,dy=(v-y0)/ry,d2=dx*dx+dy*dy
    if(d2>4)continue
    const peso=(1-d2*.25)**3
    y-=.078*dy*peso
    if(d2<.18)ojo=(1-d2/.18)**2*(51+21*Math.cos(57*Math.sqrt(d2)))
   }
   const ancho=agua(u,y),f=fibra(u,y),fino=hilo(u,y),poro=r()
   // Los anillos son más estrechos en la madera tardía. La fibra fina
   // sigue la misma desviación y los poros abren pequeños huecos al hilo.
   const fase=tau*(y*28+1.48*curva(u,y)+.21*ancho+.038*f)
   const anillo=(.5+.5*Math.cos(fase))**6
   const grano=8*fino+11*f+9*(poro-.5)-(fino<-.58?19:0)
   const k=13*ancho+grano+6*Math.sin(fase)-28*anillo-ojo
   tono[4*p]=218+k*.85;tono[4*p+1]=194+k;tono[4*p+2]=168+k*1.04;tono[4*p+3]=255
   altura[p]=grano*.007-anillo*.132-ojo*.003
  }
 }
 // La laca deja ver el hilo sin teñir de café los verdes de la tienda.
 const laca=new Uint8Array(w/2*h/2*4)
 for(let p=0;p<laca.length/4;p++){
  const i=p%(w/2)*2+Math.floor(p/(w/2))*w*2
  const v=243+((tono[4*i+1]+tono[4*(i+w+1)+1])*.5-190)*.29
  laca[4*p]=laca[4*p+1]=laca[4*p+2]=Math.min(255,v);laca[4*p+3]=255
 }
 roble={map:mapa('Roble aceitado',new Uint8Array(tono.buffer),w,h),
  laca:mapa('Carpintería lacada',laca,w/2,h/2),normalMap:relieve('Roble',altura,w,h,.53)}
 return roble
}

export function madera(color,pintada=false){
 const {map,laca,normalMap}=vetas()
 const mat=new T.MeshStandardMaterial({color,map:pintada?laca:map,normalMap,roughness:pintada?.48:.57})
 mat.normalScale.setScalar(pintada?.43:1)
 mat.userData.trama=pintada?'laca':'madera'
 return mat
}
export const lacado=color=>madera(color,true)

// Superficie física en metros cubierta por cada repetición.
const escalaPorTrama={
 madera:[2.26,.565],laca:[2.26,.565],metal:[.38,.19],cal:[1.32,1.32],loza:[.29,.29]
}
// Mapeo local antes de agrupar las mallas. Las seis caras de BoxGeometry y
// RoundedBoxGeometry se ordenan +X, -X, +Y, -Y, +Z, -Z. En el canto se conserva
// la longitud de la veta. Mover o girar el mueble no desplaza la textura.
export function proyectarCaja(geo,trama,x,y,z,w,h,d,unidad=1){
 const {uv,position}=geo.attributes,dim=[w,h,d]
 const largo=dim.indexOf(Math.max(...dim))
 const [escala,ancho]=escalaPorTrama[trama]
 const semilla=(x*17.23+y*9.47+z*13.37+w*2.1+d*5.1)*unidad
 const u=semilla-Math.floor(semilla),v=Math.sin(semilla*7.16)
 for(let i=0;i<uv.count;i++){
  const eje=Math.floor(i*3/uv.count)
  const a=(eje+1)%3,b=(eje+2)%3
  const primero=eje===largo?(dim[a]>dim[b]?a:b):largo
  const otro=primero===a?b:a
  uv.setXY(i,u+position.getComponent(i,primero)*unidad/escala,v+position.getComponent(i,otro)*unidad/ancho)
 }
}
