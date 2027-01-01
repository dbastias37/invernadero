// Node 24. Una tanda (1, 2 o 3) o "todas" y, opcionalmente, la ruta
// a otra revisión para alternar las mediciones en el mismo proceso.
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {catalogo} from '../src/vivero/catalogo.js'
import {tejido} from '../src/vivero/tejido.js'
import {medir,limpiar} from '../src/estudio/malla.js'
// Para medir las corolas durante la floración usar POSE=5.92.
const pose=Number(process.env.POSE??7)
if(!Number.isFinite(pose)||pose<0||pose>8)throw Error('Fase inválida')
const tanda=process.argv[2]??'1'
if(!['1','2','3','todas'].includes(tanda))throw Error("Tanda inválida")
const especies=tanda==='todas'?catalogo:catalogo.slice(101*(tanda-1),101*tanda)
const versiones=[{nombre:'actual',crear:tejido,rondas:[]}]
if(process.argv[3]&&process.argv[3]!=='--pares'){
 const ruta=pathToFileURL(resolve(process.argv[3],'src/vivero/tejido.js'))
 const anterior=await import(ruta)
 versiones.unshift({nombre:'base',crear:anterior.tejido,rondas:[]})
}
function generar(crear,especies){
 const inicio=performance.now(),consumo=process.cpuUsage(),hilo=process.threadCpuUsage()
 let bytes=0,caras=0,llamadas=0
 for(const e of especies){
  const g=crear(e,{pose,lod:1,recorrido:true,semillaVisual:742,variante:0},true)
  const m=medir(g)
  bytes+=m.memoria;caras+=m.triangulos;llamadas+=m.llamadas
  limpiar(g)
 }
 const ms=performance.now()-inicio
 const total=process.cpuUsage(consumo),principal=process.threadCpuUsage(hilo)
 const cpuMs=(total.user+total.system)/1000
 const hiloMs=(principal.user+principal.system)/1000
 return {ms,cpuMs,hiloMs,bytes,caras,llamadas}
}
// Siempre hay un número impar de grupos (21 o 61 al usar --pares).
// Cambiar el orden tras cada grupo alterna quién empieza cada ronda.
const paso=process.argv.includes('--pares')?5:especies.length
for(let ronda=0;ronda<6;ronda++){
 for(const v of versiones)v.suma={ms:0,cpuMs:0,hiloMs:0,bytes:0,caras:0,llamadas:0}
 for(let i=0;i<especies.length;i+=paso){
  const muestra=especies.slice(i,i+paso)
  for(const v of versiones){
   const m=generar(v.crear,muestra)
   for(const k in m)v.suma[k]+=m[k]
  }
  versiones.reverse()
 }
 for(const v of versiones){
  if(ronda)v.rondas.push(v.suma)
  console.log(v.nombre,ronda,v.suma)
 }
}
for(const {nombre,rondas} of versiones){
 const mediana=k=>Math.round(rondas.map(m=>m[k]).sort((a,b)=>a-b)[2])
 console.log(nombre,'Mediana (ms)',mediana('ms'),'CPU (ms)',mediana('cpuMs'),'hilo principal (ms)',mediana('hiloMs'))
}
