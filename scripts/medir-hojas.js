// Ejecutar con Node 24. La mediana incluye la generación y la subida de atributos a BufferGeometry.
import {catalogo} from '../src/vivero/catalogo.js'
import {tejido} from '../src/vivero/tejido.js'
import {medir,limpiar} from '../src/estudio/malla.js'
// Indicar 1, 2 o 3 para medir un bloque de 101 especies.
const tanda=Number(process.argv[2]??1)
if(![1,2,3].includes(tanda))throw Error("Tanda inválida")
const inicioTanda=101*(tanda-1)
const tiempos=[],cpu=[]
for(let ronda=0;ronda<6;ronda++){
 const inicio=performance.now(),consumo=process.cpuUsage()
 let bytes=0,caras=0,llamadas=0
 for(const e of catalogo.slice(inicioTanda,inicioTanda+101)){
  const g=tejido(e,{pose:7,lod:1,recorrido:true,semillaVisual:742,variante:0},true)
  const m=medir(g)
  bytes+=m.memoria;caras+=m.triangulos;llamadas+=m.llamadas
  limpiar(g)
 }
 const ms=Math.round(performance.now()-inicio)
 const {user,system}=process.cpuUsage(consumo)
 const cpuMs=Math.round((user+system)/1000)
 if(ronda){tiempos.push(ms);cpu.push(cpuMs)}
 console.log({ms,cpuMs,bytes,caras,llamadas})
}
console.log('Mediana (ms)',tiempos.sort((a,b)=>a-b)[2])
console.log('Mediana CPU (ms)',cpu.sort((a,b)=>a-b)[2])
