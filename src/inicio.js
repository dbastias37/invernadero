import {cambiarIdioma} from './idioma/texto.js'
import {idiomaInicial} from './idioma/arranque.js'
import {localizarDocumento} from './idioma/documento.js'
import {prepararEdicion} from './demo/edicion.js'
import {instalarTipos} from './menu/tipos.js'

// La precarga del HTML ya está visible antes de descomprimir este módulo.
async function iniciar(){
 cambiarIdioma(idiomaInicial())
 localizarDocumento(document)
 await Promise.all([prepararEdicion(),instalarTipos(document)])
 await precarga.etapa(19,'Preparando el catálogo de plantas…')
 const {start}=await import('./game.js')
 await start(precarga)
}
iniciar().catch(precarga.error)
