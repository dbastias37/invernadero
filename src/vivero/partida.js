import {huerto,ubicaciones} from './escena.js'

// El mismo registro que mueve el agua y el inventario alimenta las mallas.
// El reloj sólo acumula tiempo de campaña, nunca el del estudio o la pausa.
export function crearVivero(objects,juego){
 const lugares=ubicaciones(objects),mundo=huerto(lugares)
 let partida=null,acumulado=0
 function seleccionar(e){
  if(e?.id!==partida?.id){acumulado=0;mundo.sincronizar({plantas:{}})}
  partida=e
  mundo.sincronizar(e?.vivero||{plantas:{}})
 }
 function paso(dt){
  if(!partida||document.hidden||!Object.keys(partida.vivero.plantas).length)return
  acumulado+=dt
  if(acumulado<1)return
  const segundos=Math.floor(acumulado);acumulado-=segundos
  juego.accion('vivero',{orden:{tipo:'tiempo',segundos}})
 }
 return {seleccionar,lugares,mundo,paso,get estado(){return partida?.vivero}}
}
