import {idioma} from '../idioma/texto.js'
// Dos caras en mano y varias portadas en la repisa. Acotar por píxeles,
// no por especies, para no guardar el catálogo entero en alta resolución.
export const anchoSobre=1440,anchoRepisa=640
const pliegos=new Map(),limite=9_000_000
let pixeles=0

export function pliego(clave,imprimir){
 clave=idioma()+':'+clave
 if(pliegos.has(clave)){
  const papel=pliegos.get(clave)
  pliegos.delete(clave);pliegos.set(clave,papel)
  return papel
 }
 const papel=imprimir()
 pixeles+=papel.width*papel.height
 pliegos.set(clave,papel)
 // Las mallas visibles conservan su referencia y liberan su propia textura.
 while(pixeles>limite){
  const [k,a]=pliegos.entries().next().value
  pliegos.delete(k);pixeles-=a.width*a.height
 }
 return papel
}
