import {group} from '../art.js'
import {crearCorreo} from './correo.js'
import {ambientar} from './rincones.js'

export function crearBarrios(ctx){
 const raiz=group(ctx.scene)
 raiz.name='Sucursales del barrio';raiz.visible=false
 const correo=crearCorreo(ctx,raiz)
 let barrio,entorno
 function iniciar(){
  const sede=ctx.juego.leer().sede||'hoja'
  raiz.visible=true
  if(barrio!==sede){
   entorno?.retirar()
   entorno=ambientar(raiz,sede)
   barrio=sede
  }
  correo.iniciar()
 }
 return {iniciar,foco:correo.foco,paso(dt){correo.paso();entorno?.paso(dt)},
  salir(){raiz.visible=false},
  objetivo(){
   if(ctx.ctrl.player.x<8.4&&correo.pendiente)return 'Carta de la oficina · Busca el sobre junto al muelle de entregas del salón'
  }}
}
