// Cotas locales compartidas por el torno, el llenado y la planta.
export const fondo=.014
export const borde=h=>h-.013
export const pie=r=>r*.45
export const boca=r=>r-.009
export const radioTierra=r=>boca(r)-.004
export function radioInterior(r,h,y){
 const u=Math.max(0,Math.min(1,(y-fondo)/(borde(h)-fondo)))
 return pie(r)+(boca(r)-pie(r))*u
}
