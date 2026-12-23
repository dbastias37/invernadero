import * as T from 'three'

// El mapa se teje una vez por ligamento y se reutiliza en el perchero y
// el vestidor. El hilo sigue las coordenadas del patrón al doblar la tela.
const cache=new Map()
const {sin,cos,PI}=Math
function material(tipo){
 if(cache.has(tipo))return cache.get(tipo)
 const n=256,pixels=new Uint8Array(n*n*4)
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=4){
  const x=i*2*PI/n,y=j*2*PI/n
  const urdimbre=sin(52*x),trama=cos(48*y)
  const grano=Math.sin(i*91.317+j*71.51)*13758.545
  let f=.92+.052*urdimbre+.04*trama+.042*urdimbre*trama+.09*(grano-Math.floor(grano)-.5)
  if(tipo==='mezclilla')f+=.077*sin(35*x-35*y)+.032*sin(11*y)-.04
  if(tipo==='cuadros')f*=.48+.22*(i%128<64)+.22*(j%128<64)+.16*(i%64<5||j%64<5)
  if(tipo==='lino')f*=i%32<4?.6:i%32<6?.8:1
  if(tipo==='punto')f+=.105*sin(16*y+2.7*Math.abs(sin(7*x)))+.046*cos(14*x)-.08
  if(tipo==='paja')f+=.1*cos(26*y+.45*sin(36*x))-.04
  if(tipo==='lona')f+=.04*sin(3*x+2*y)+.024*cos(8*x-4*y)+.028*sin(18*x)
  pixels[k]=pixels[k+1]=pixels[k+2]=Math.min(255,Math.max(0,Math.round(255*f)))
  pixels[k+3]=255
 }
 const map=new T.DataTexture(pixels,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter;map.anisotropy=4;map.needsUpdate=true
 const mat=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,roughness:tipo==='gabardina'?.58:.94})
 cache.set(tipo,mat)
 return mat
}
export function tejer(obj,tipo='lona',patron=(x,y)=>[x,y]){
 const g=obj.geometry,p=g.attributes.position,uv=new Float32Array(p.count*2)
 for(let i=0;i<p.count;i++){
  const [u,v]=patron(p.getX(i),p.getY(i),p.getZ(i),i)
  uv[i*2]=u*4;uv[i*2+1]=v*4
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 // pack agrupa el material liso, que no tiene coordenadas UV.
 obj.userData.flex=true
 obj.material=material(tipo)
 return obj
}
