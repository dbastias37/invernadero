import {DataArrayTexture,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter} from 'three'

import atlas from './mapasTallos.json' with {type:'json'}

// El atlas se genera con scripts/mapas-tallos.js. Los ocho tejidos
// comparten un único sampler y una única pirámide de mipmaps.
let compartido
export function mapasTallos(){
 if(compartido)return compartido
 const bytes=atob(atlas),datos=new Uint8Array(bytes.length)
 for(let i=0;i<datos.length;i++)datos[i]=bytes.charCodeAt(i)
 const mapa=new DataArrayTexture(datos,96,160,8)
 mapa.wrapS=mapa.wrapT=RepeatWrapping
 mapa.magFilter=LinearFilter
 mapa.minFilter=LinearMipmapLinearFilter
 mapa.generateMipmaps=true
 mapa.needsUpdate=true
 compartido=mapa
 return mapa
}
