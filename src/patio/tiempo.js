import {solar} from '../time.js'
const curva=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}

// Tiempo ornamental. Los chubascos se interpolan entre franjas de una hora
// del juego. No toca la semilla de los clientes ni los cálculos de cultivo.
export function intemperie(h,dia=1,semilla=0){
 const indice=dia*24+Math.floor(h)
 const frente=i=>{
  const x=Math.sin(i*17.179+semilla*.173)*43758.545
  return x-Math.floor(x)
 }
 const a=frente(indice),b=frente(indice+1),u=curva((h%1-.18)/.72)
 const humedad=a+(b-a)*u
 const lluvia=curva((humedad-.75)/.17)
 const viento=.16+.58*humedad+.26*lluvia
 const luz=solar(h)[1]
 return {lluvia,viento,apertura:curva((luz-.006)/.32)*(1-.29*lluvia)}
}
