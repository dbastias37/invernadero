import {azar,ruido,mapa,relieve,reflejos,SuperficieReflectante} from './mapas.js'

let cepillado
function satinado(){
 if(cepillado)return cepillado
 const w=512,h=256,r=azar(357),tonos=new Uint8ClampedArray(w*h*4),altura=new Float32Array(w*h)
 const pulido=ruido(8,246,r),patina=ruido(8,6,r)
 for(let j=0;j<h;j++){
  const pasada=r()-.5
  for(let i=0;i<w;i++){
   const u=i/w,v=j/h,k=j*w+i
   const pelo=16*pulido(u,v)+10*pasada+6*(r()-.5)
   const luz=237+pelo+10*patina(u,v)
   tonos[4*k]=tonos[4*k+1]=tonos[4*k+2]=luz;tonos[4*k+3]=255
   altura[k]=pelo*.006
  }
 }
 cepillado={map:mapa('Metal cepillado',new Uint8Array(tonos.buffer),w,h),
  normalMap:relieve('Metal cepillado',altura,w,h,.63)}
 return cepillado
}

export function metal(color,metalness=.54,roughness=.33){
 const m=new SuperficieReflectante({color,metalness,roughness,...satinado(),
  envMap:reflejos(),envMapIntensity:.53})
 m.userData.trama='metal'
 return m
}
export function esmaltado(color){
 const m=metal(color,.11,.32)
 m.normalScale.setScalar(.34)
 m.userData.reflejo=m.envMapIntensity=.27
 return m
}

// La loza no lleva las pasadas lineales del metal. Los pequeños cambios de
// espesor del vidriado suavizan el reflejo de los cristales.
let esmalte
export function loza(color){
 if(!esmalte){
  const w=256,r=azar(7813),altura=new Float32Array(w*w),barniz=ruido(16,16,r)
  for(let j=0;j<w;j++)for(let i=0;i<w;i++)altura[j*w+i]=barniz(i/w,j/w)+.045*(r()-.5)
  esmalte=relieve('Loza',altura,w,w,.095)
 }
 const m=new SuperficieReflectante({color,normalMap:esmalte,roughness:.26,
  envMap:reflejos(),envMapIntensity:.25})
 m.userData.trama='loza'
 return m
}
