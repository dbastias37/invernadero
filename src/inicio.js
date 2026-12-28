import {prepararEdicion} from './demo/edicion.js'
import {instalarTipos} from './menu/tipos.js'

// La precarga del HTML ya está visible antes de descomprimir este módulo.
async function iniciar(){
 await Promise.all([prepararEdicion(),instalarTipos(document)])
 await precarga.etapa(19,'Preparando el catálogo de plantas…')
 const {start}=await import('./game.js')
 await start(precarga)
}
iniciar().catch(precarga.error)
