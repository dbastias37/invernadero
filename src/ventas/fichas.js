import {enBarrio} from '../album/progreso.js'
import {porId} from '../barrio/catalogo.js'
import {etapa} from '../barrio/jornada.js'
import {catalogo} from '../vivero/catalogo.js'

// El proveedor usa códigos de sobre. El barrio conserva el identificador
// botánico de las siete fichas originales y el código en las otras 296.
const fichas=new Map()
for(const f of catalogo){
 const ficha=porId[f.clave]||porId[f.id]
 fichas.set(f.clave,ficha)
 fichas.set(f.id,ficha)
}
export const fichaMercado=clave=>fichas.get(clave)
export const nivelMercado=estado=>etapa(estado?.mercado||{xp:0}).nivel
export const tendencias=estado=>(estado?.mercado?.foco||[]).filter(id=>enBarrio(id,estado.pegatinas)).map(fichaMercado).filter(Boolean)
