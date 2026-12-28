import {hayPerecederos} from '../feria/producto.js'
import {Vector3} from 'three'
import {huerto,ubicaciones} from './escena.js'

// La posición del recipiente determina el techo y la sombra que recibe.
// El reloj sigue alimentando los otros edificios aunque el actual esté vacío.
export function crearVivero(objects,juego,clock,ctrl){
 const lugares=ubicaciones(objects),mundo=huerto(lugares)
 let partida=null,acumulado=0
 function seleccionar(e){
  if(e?.id!==partida?.id||e?.sede!==partida?.sede){acumulado=0;mundo.sincronizar({plantas:{}})}
  partida=e
  mundo.sincronizar(e?.vivero||{plantas:{}},true)
 }
 function posicion(k){
  const sitio=lugares.espacios.get(k)
  if(!sitio)return
  const {o,x,y,z}=sitio
  for(let p=o;p;p=p.parent)if(p===ctrl?.moving)return
  const v=o.node.localToWorld(new Vector3(x,y,z))
  return {x:+v.x.toFixed(3),y:+v.y.toFixed(3),z:+v.z.toFixed(3)}
 }
 function paso(dt){
  if(!partida||document.hidden)return
  mundo.paso(dt)
  const claves=Object.keys(partida.vivero.plantas)
  if(!claves.length&&!hayPerecederos(partida.vivero)&&!partida.envios?.some(q=>!q.recibido)&&partida.vivero.compost?.paso!==2&&!Object.keys(partida.mundo?.fotones?.lamparas||{}).length&&!(partida.hitos?.red>1))return
  acumulado+=dt
  if(acumulado<1)return
  const segundos=Math.floor(acumulado);acumulado-=segundos
  const hora=clock?(clock.natural+24-(segundos+acumulado)/120)%24:undefined
  const posiciones={}
  for(const k of claves){
   const p=posicion(k)
   if(p)posiciones[k]=p
   else if(lugares.espacios.has(k))posiciones[k]={...partida.vivero.plantas[k].pos,moviendo:true}
  }
  const carga=ctrl?.moving?.type==='cosechera'?ctrl.moving.id:ctrl?.ajustes?.llevaBolsa?'bolsa':null
  const transporte=carga?{id:carga,dentro:ctrl.player.x>0}:undefined
  if(ctrl?.moving?.alturaPila>ctrl?.moving?.h)transporte.grupo=ctrl.ajustes.feria.grupo(ctrl.moving).map(c=>c.id)
  juego.accion('vivero',{orden:{tipo:'tiempo',segundos,posiciones,hora,transporte}})
 }
 return {seleccionar,lugares,mundo,paso,posicion,get estado(){return partida?.vivero}}
}
