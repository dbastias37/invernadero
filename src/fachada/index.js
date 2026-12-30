import {crearEstilos} from './estilos.js'
import {crearRotulo} from './rotulo.js'
import {antigua,aviso,carpinteria} from './molduras.js'
import {salonRestaurado} from './salon.js'
import {vegetacion} from './jardineras.js'
export {fuentes,patronNombre} from './rotulo.js'

// La portada y el recorrido comparten las mismas mallas. El cambio de estado
// solo conmuta los acabados exclusivos y el letrero de horario.
export function crearFachada(scene,building,patio){
 const rotular=crearRotulo(scene)
 carpinteria(scene)
 const estilos=crearEstilos(scene,building.lamps),{g:vieja,cristales}=antigua(scene,building),horario=aviso(scene)
 const jardin=vegetacion(scene,false),salon=salonRestaurado(scene,building.lamps)
 patio?.animar(jardin)
 vegetacion(vieja,true)
 let t=0,enObra=false,terminada=false
 // Al entrar en campaña los tableros y el polvo pasan a ser interactivos.
 function obra(activa){
  enObra=activa
  salon.cuadros.visible=!activa
  vieja.visible=!terminada&&!activa
  for(const panel of cristales)panel.visible=!terminada&&!activa
 }
 function actualizar({restaurada,abierta,nombre,fuente,mercado,sede,mundo}){
  horario.g.position.z=sede==='pasaje'?7.066:7.66
  rotular(nombre,fuente,restaurada,sede)
  terminada=restaurada;obra(enObra)
  estilos.cargar(mundo?.obras?.fachada,sede)
  jardin.visible=salon.visible=!!restaurada
  const abierto=restaurada&&abierta
  horario.estados[0].visible=!abierto
  horario.estados[1].visible=!!abierto&&!mercado?.soloRetiros
  horario.estados[2].visible=!!abierto&&!!mercado?.soloRetiros
 }
 function paso(dt){
  t+=dt
  horario.g.rotation.x=(vieja.visible?.127:.035)+.016*Math.sin(t*1.75)
  horario.g.rotation.z=.023*Math.sin(t*2.43)
 }
 return {actualizar,paso,obra,horario,estilos}
}
