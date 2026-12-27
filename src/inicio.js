import {prepararEdicion} from './demo/edicion.js'
import {instalarTipos} from './menu/tipos.js'

// Los catálogos se inicializan al importar el juego.
Promise.all([prepararEdicion(),instalarTipos(document)]).then(()=>import('./game.js'))
