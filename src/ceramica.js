import * as T from 'three'

// Una sola textura por acabado para los tiestos del local y del catálogo.
// El eje vertical de la textura sigue la altura real, no el número de
// segmentos del perfil torneado.
const mapas=new Map()
function esmalte(tipo){
 if(mapas.has(tipo))return mapas.get(tipo)
 const w=512,h=256,datos=new Uint8Array(w*h*4)
 let seed=8195
 const azar=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const piedra=tipo==='basalto',barro=tipo==='greda',vidriado=tipo==='cacao'
 for(let j=0;j<h;j++){
  const anillo=.93+.024*Math.sin(j*.76)+.03*azar()
  for(let i=0;i<w;i++){
   const a=i*Math.PI*2/w,y=j/h
   let k=anillo+(azar()-.5)*(piedra?.38:barro?.2:.08)+.018*Math.sin(8*a+Math.sin(7*y))
   if(azar()<(piedra?.085:.014))k*=azar()>.64?1.3:.51
   const v=y+.002*Math.sin(6*a)+.001*Math.sin(12*a+7)
   if(barro&&(Math.abs(v-.778)<.007||Math.abs(v-.744)<.003))k*=.7
   if(vidriado&&v<.31+.027*Math.cos(5*a)+.012*Math.cos(15*a))k*=.71
   if(piedra&&v>.84&&v<.875)k*=.58
   if(tipo==='patio'&&v>.806&&v<.832)k*=.64
   const p=(j*w+i)*4
   datos[p]=Math.min(255,k*255);datos[p+1]=Math.min(255,k*(barro?246:253))
   datos[p+2]=Math.min(255,k*(piedra?255:242));datos[p+3]=255
  }
 }
 const tex=new T.DataTexture(datos,w,h)
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.anisotropy=4;tex.userData.compartido=true;tex.needsUpdate=true
 mapas.set(tipo,tex)
 return tex
}
export function terminarPieza(m,tipo,h){
 if(!['greda','basalto','surco','patio','pliegue','cacao'].includes(tipo))return
 const {position,uv}=m.geometry.attributes
 for(let i=0;i<position.count;i++)uv.setY(i,position.getY(i)/h)
 Object.assign(m.material,{map:esmalte(tipo),roughness:({cacao:.28,pliegue:.41,surco:.56,basalto:.94})[tipo]??.82})
}
