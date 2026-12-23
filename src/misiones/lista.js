// Una misma lista alimenta la vista breve y el detalle. Las instrucciones
// se separan del nombre del hito para que al completarlo quede una línea.
export const paso=(texto,hecho=false,ayuda='',partes=[])=>({texto,hecho:!!hecho,ayuda,partes})
// La ruta es opcional. La tarea conserva su texto, orden y condición de avance.
export const hacia=(destino,p)=>({...p,destino})
export function grupo(id,titulo,pasos,actual=-1){
 const hechos=pasos.filter(p=>p.hecho).length
 if(!pasos[actual]||pasos[actual].hecho)actual=pasos.findIndex(p=>!p.hecho)
 return {id,titulo,pasos,actual,hechos}
}
export function tramo(texto,partes,ayuda){
 const n=partes.filter(p=>p.hecho).length
 return paso(texto+(partes.length>1?' · '+n+'/'+partes.length:''),n===partes.length,ayuda,partes)
}
