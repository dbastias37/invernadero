import {prepararEdicion} from './demo/edicion.js'

// Los catálogos se inicializan al importar el juego.
prepararEdicion().then(()=>import('./game.js'))
