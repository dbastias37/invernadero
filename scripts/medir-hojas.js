// Node 24. Una tanda (1, 2 o 3) o "todas" y, opcionalmente, la ruta
// a otra revisión para alternar las mediciones en el mismo proceso.
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {catalogo} from '../src/vivero/catalogo.js'
import {tejido} from '../src/vivero/tejido.js'
import {medir,limpiar} from '../src/estudio/malla.js'
const tanda=process.argv[2]??'1'
if(!['1','2','3','todas'].includes(tanda))throw Error("Tanda inválida")
const especies=tanda==='todas'?catalogo:catalogo.slice(101*(tanda-1),101*tanda)
const versiones=[{nombre:'actual',crear:tejido,rondas:[]}]
if(process.argv[3]){
 const ruta=pathToFileURL(resolve(process.argv[3],'src/vivero/tejido.js'))
 const anterior=await import(ruta)
 versiones.unshift({nombre:'base',crear:anterior.tejido,rondas:[]})
}
function generar(crear){
 const inicio=performance.now(),consumo=process.cpuUsage(),hilo=process.threadCpuUsage()
 let bytes=0,caras=0,llamadas=0
 for(const e of especies){
  const g=crear(e,{pose:7,lod:1,recorrido:true,semillaVisual:742,variante:0},true)
  const m=medir(g)
  bytes+=m.memoria;caras+=m.triangulos;llamadas+=m.llamadas
  limpiar(g)
 }
 const ms=Math.round(performance.now()-inicio)
 const total=process.cpuUsage(consumo),principal=process.threadCpuUsage(hilo)
 const cpuMs=Math.round((total.user+total.system)/1000)
 const hiloMs=Math.round((principal.user+principal.system)/1000)
 return {ms,cpuMs,hiloMs,bytes,caras,llamadas}
}
for(let ronda=0;ronda<6;ronda++){
 for(const v of versiones){
  const resultado=generar(v.crear)
  if(ronda)v.rondas.push(resultado)
  console.log(v.nombre,ronda,resultado)
 }
 versiones.reverse()
}
for(const {nombre,rondas} of versiones){
 const mediana=k=>rondas.map(m=>m[k]).sort((a,b)=>a-b)[2]
 console.log(nombre,'Mediana (ms)',mediana('ms'),'CPU (ms)',mediana('cpuMs'),'hilo principal (ms)',mediana('hiloMs'))
}
