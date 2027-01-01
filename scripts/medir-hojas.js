// Ejecutar con Node 24. La mediana incluye la generación y la subida de atributos a BufferGeometry.
import {catalogo} from '../src/vivero/catalogo.js'
import {tejido} from '../src/vivero/tejido.js'
import {medir,limpiar} from '../src/estudio/malla.js'
// El argumento 2 selecciona la tanda 102–202.
const inicioTanda=process.argv[2]==='2'?101:0
const tiempos=[]
for(let ronda=0;ronda<6;ronda++){
 const inicio=performance.now()
 let bytes=0,caras=0,llamadas=0
 for(const e of catalogo.slice(inicioTanda,inicioTanda+101)){
  const g=tejido(e,{pose:7,lod:1,recorrido:true,semillaVisual:742,variante:0},true)
  const m=medir(g)
  bytes+=m.memoria;caras+=m.triangulos;llamadas+=m.llamadas
  limpiar(g)
 }
 const ms=Math.round(performance.now()-inicio)
 if(ronda)tiempos.push(ms)
 console.log({ms,bytes,caras,llamadas})
}
console.log('Mediana (ms)',tiempos.sort((a,b)=>a-b)[2])
