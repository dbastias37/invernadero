import {cama} from './camas.js'
import {envase} from './envases.js'
import {juguete} from './juguetes.js'
import {joya} from './joyas.js'

// Las mallas están en centímetros. La florería y el catálogo comparten
// geometrías, materiales y texturas, pero sus transformaciones son independientes.
const cache=new Map()
const moldes={atun:envase,crema:envase,pollo:envase,nido:cama,junco:cama,mar:juguete,tenis:juguete,
 lazo:joya,medalla:joya,correa:joya,dije:joya}
export function modelo(id){
 if(!cache.has(id)){
  const g=moldes[id](id)
  g.name=id
  cache.set(id,g)
 }
 return cache.get(id).clone()
}
