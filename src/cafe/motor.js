// La materia prima no se gasta. Solo se contabiliza lo que ya se preparó.
export const segundos=30,capacidad=4,sorbos=5,precioTazon=9990
export const mesaValida=o=>o?.kind==='large'&&['mesa','notebook','caja','exhibidor','vitrina'].includes(o.type)
export const nuevaCafetera=()=>({colocada:false,tiempo:null,jarra:0,tazon:-1,quedan:0})
export const preparando=c=>c.tiempo!==null
export const nivelJarra=c=>preparando(c)?c.tiempo/segundos:c.jarra/capacidad

export function preparar(c,segura){
 if(!segura||preparando(c)||c.jarra)return false
 c.tiempo=0
 return true
}
export function avanzar(c,dt,segura){
 if(!segura||!preparando(c))return false
 c.tiempo+=dt
 if(c.tiempo+1e-8<segundos)return false
 c.tiempo=null
 c.jarra=capacidad
 return true
}
export function servir(c,segura){
 if(!segura||c.tazon<0||!c.jarra||c.quedan)return false
 c.jarra--
 c.quedan=sorbos
 return true
}
export function beber(c){
 if(!c.quedan)return false
 c.quedan--
 return true
}
