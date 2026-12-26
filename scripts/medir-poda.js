// node scripts/medir-poda.js — medición local, sin umbrales dependientes de CPU.
import {performance} from 'node:perf_hooks'
import {porClave} from '../src/vivero/catalogo.js'
import {formar,avanzarPoda,dia} from '../src/poda/formacion.js'
import {copa} from '../src/poda/motor.js'
import {medir,limpiar} from '../src/estudio/malla.js'
import {zonasVisibles} from '../src/poda/follaje.js'
const base={clave:'F038',edad:7,agua:60,semillaVisual:948,id:1,lugar:'m',salud:100,variante:0}
const especie=porClave.get(base.clave)
const q=structuredClone(base)
function ronda(ids,n=2){
 for(const id of ids){
  const r=formar(q,especie,id,n)
  if(r.error)throw Error(r.error)
 }
 avanzarPoda(q,1.5*dia)
}
ronda(['a']);ronda(['al','ar'],1);ronda(['r1','r2']);ronda(['r3','r4'])
for(const p of [base,q]){
 const grupo=copa(p)
 const {medidas,vertices,llamadas}=medir(grupo)
 console.log(p.formacion?'Siete cortes':'Sin poda',{cm:medidas.map(z=>+(z*100).toFixed(2)),hojas:zonasVisibles(grupo,p).size,vertices,llamadas})
 limpiar(grupo)
}
// Los lotes ya están preparados al empezar a cronometrar. Todos tienen
// estrés y brotes activos. El reloj no crea plantas ni reconstruye mallas.
const plantas=Array.from({length:100},()=>structuredClone(q))
const muestras=new Float64Array(5000)
for(let bloque=0;bloque<60;bloque++){
 for(const p of plantas){p.cargaPoda=91;p.formacion.reloj=p.formacion.fin-.7}
 for(let i=0;i<100;i++){
  const inicio=performance.now()
  for(const p of plantas)avanzarPoda(p,1)
  const ms=performance.now()-inicio
  if(bloque>=10)muestras[(bloque-10)*100+i]=ms
 }
}
muestras.sort()
console.log('Sólo lógica incremental · ms por 100 plantas',{p50:muestras[2500],p95:muestras[4750],p99:muestras[4950],maximo:muestras.at(-1)})
