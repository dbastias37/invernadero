// Una hora de juego dura 120 s. La misma campaña y hora recuperan el mismo
// frente al volver de una pausa, una visita o una partida guardada.
export const cielos={
 sol:['Soleado',0,0,0,1],
 parcial:['Nubes parciales',1,0,0,1],
 garua:['Garúa costera',1,.74,.16,.54],
 lluvia:['Lluvia',1,.82,.73,.36],
 tormenta:['Tormenta',1,1,1,.18]
}
export function azarClima(id,dia,franja){
 let h=2166136261
 for(const c of id+'/'+dia+'/'+franja)h=Math.imul(h^c.charCodeAt(0),16777619)
 h=Math.imul(h^(h>>>16),0x7feb352d)
 h=Math.imul(h^(h>>>15),0x846ca68b)
 return ((h^(h>>>16))>>>0)/4294967296
}
function elegir(id,dia,i){
 const n=azarClima(id,dia,i)
 return n<.29?'sol':n<.61?'parcial':n<(i<11?.83:.74)?'garua':n<.93?'lluvia':'tormenta'
}
export const suave=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function clima(id,dia,h,forzar){
 const i=Math.floor(h),tipo=forzar||elegir(id,dia,i)
 const anterior=forzar||elegir(id,dia,(i+23)%24)
 const a=cielos[anterior],b=cielos[tipo],u=suave((h-i)*12)
 const mezclar=k=>a[k]+(b[k]-a[k])*u
 // El mismo paso de nube oculta el disco en el cielo, atenúa las sombras
 // y reduce los fotones recibidos. La luz de las lámparas se suma después.
 const fase=h*120*.19+azarClima(id,dia,'viento')*6.28
 const sombra=suave((Math.sin(fase)+.48)*1.18)
 const parcial=(+(tipo==='parcial'))*u+(+(anterior==='parcial'))*(1-u)
 const cubierto=mezclar(2),agua=mezclar(3)
 const nombre=u<1&&anterior!==tipo?(tipo==='sol'?'Despejando':tipo==='parcial'?'Nubes en tránsito':b[0]):b[0]
 return {tipo,nombre,fase,nubes:mezclar(1),cubierto,agua,
  sol:mezclar(4)-.35*parcial*sombra,velo:parcial*sombra,
  bruma:((tipo==='garua'?1:0)*u+(anterior==='garua'?1:0)*(1-u)),
  tormenta:tipo==='tormenta',gotea:agua>.24&&(tipo==='lluvia'||tipo==='tormenta')}
}
