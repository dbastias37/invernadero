import {rotular} from './idioma/impresion.js'
// Los carteles, precios y fichas comparten la letra del letrero de la tienda.
export const fuenteRotulo=(px,estilo='bold')=>
 estilo+' '+Math.round(px)+'px JardinHoja, Georgia, "Noto Serif", "Liberation Serif", serif'

// Centrar la tinta real mantiene las tildes y las cifras dentro del marco.
// Reducir primero el cuerpo evita aplastar los nombres anchos con fillText.
export function lineaRotulo(b,texto,x,y,ancho,tam,tinta){
 texto=rotular(texto)
 b.textAlign='center';b.textBaseline='alphabetic'
 b.font=fuenteRotulo(tam)
 let medida=b.measureText?.(texto)
 if(medida?.width>ancho){
  tam*=Math.max(.76,ancho/medida.width)
  b.font=fuenteRotulo(tam)
  medida=b.measureText(texto)
 }
 const base=y+(medida?(medida.actualBoundingBoxAscent-medida.actualBoundingBoxDescent)/2:tam*.34)
 b.fillStyle=b.strokeStyle=tinta
 b.lineJoin='round';b.lineWidth=tam*.014
 b.strokeText?.(texto,x,base,ancho)
 b.fillText(texto,x,base,ancho)
}
