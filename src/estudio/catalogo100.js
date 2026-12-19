import frutales from './frutales200.json' with {type:'json'}
import jardin from './jardin200.json' with {type:'json'}
import bulbos from './bulbos200.json' with {type:'json'}
import interior from './interior200.json' with {type:'json'}
import espirales from './espirales200.json' with {type:'json'}
import banco from './banco100.json' with {type:'json'}
import flores from './flores100.json' with {type:'json'}
import crasas from './crasas100.json' with {type:'json'}
import huerta from './huerta100.json' with {type:'json'}
import reservas from './reservas100.json' with {type:'json'}
import cactus from './cactus100.json' with {type:'json'}
export const colecciones=['Flores de jardín','Suculentas','Cactus','Cultivos y aromáticas','Reservas y frutales','Árboles y arbustos frutales','Jardín y trepadoras','Bulbos y flora de Chile','Plantas de interior','Crasas y agaves']
export const bancoCompleto=[flores,crasas,cactus,huerta,reservas,frutales,jardin,bulbos,interior,espirales].flatMap((a,familia)=>a.map(raw=>{
 const z=banco[raw.clave],n=+z.clave.slice(1),roca=familia===1||familia===2||familia===9
 const l=familia===5?(n<73?.26:.39):familia===6?.157+.013*(n%6):familia===7?(n>=60?.275:.136+.012*(n%5)):familia===8?.115+.013*(n%6):familia===9?(n>=38?.245:n>=34?.127:.072):familia===2?Math.max(.055,Math.min(.44,.029+.74*raw.perfil[0]/1000+.174*raw.perfil[1]/1000)):roca?.057+.007*(n%5):familia===4?.216+.014*(n%6):familia===3?.201+.009*(n%7):.114+.011*(n%6)
 return {...z,...raw,nombre:z.nombre,latin:z.taxon,grupo:colecciones[familia],familia,id:z.clave.toLowerCase(),h:raw.mm[0],
 l,suelo:z.ubicacion+'. '+z.sustratoRiego+'.',riesgo:z.riesgos,roca,sembrar:raw.inicio==='Semilla'}
})).map((e,n)=>({...e,i:n+26,j:n+20}))

export const cien=bancoCompleto.slice(0,100)
export const siguientes=bancoCompleto.slice(100)
