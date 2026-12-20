import {solar} from '../time.js'
import {suave} from '../meteorologia.js'

// El patio recibe el mismo frente que los vidrios, el cielo y el fotómetro.
// La luz difusa mantiene parte de la flor abierta en un día cubierto.
export function intemperie(h,frente){
 const lluvia=frente?.agua??0
 const viento=.20+.22*(frente?.nubes??0)+.58*lluvia
 const luz=solar(h)[1],sol=frente?.sol??1
 return {lluvia,viento,apertura:suave((luz-.006)/.32)*(.68+.32*sol)}
}
