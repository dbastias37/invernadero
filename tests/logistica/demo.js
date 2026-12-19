import {build} from 'esbuild'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {recorrido} from './recorrido.js'
import {cotizarKit} from '../../src/logistica/index.js'

const base=new URL('./.local/',import.meta.url)
mkdirSync(base,{recursive:true})
const guardar=(k,s)=>writeFileSync(new URL(k+'.json',base),s)
const informe=await recorrido({guardar})
const kits=[[2,2],[3,5],[4,4]].flatMap(([w,d])=>[true,false].map(martillo=>{
  const q=cotizarKit(w,d,{martillo})
  return {medida:w+'×'+d,martillo:martillo?'propio':'incluido',CLP:q.totalCLP,sacos:q.sacos,
    usoL:q.litros,restoL:q.sobranteMl/1000,clavos:q.clavos,restoClavos:q.sobranteClavos}
}))
guardar('informe',JSON.stringify({...informe,kits},null,2))
const {outputFiles}=await build({entryPoints:['tests/logistica/navegador.js'],write:false,
  bundle:true,format:'iife',platform:'browser',target:'es2022',minify:true})
const html=readFileSync(new URL('./informe.html',import.meta.url),'utf8')
const portatil=html.replace('/* entrada */',()=>outputFiles[0].text)
writeFileSync(new URL('SegundaHoja.html',base),portatil)
if(process.argv.includes('--portatil')) writeFileSync(new URL('./SegundaHoja.html',import.meta.url),portatil)
console.table(informe.hitos)
console.table(informe.sobres)
console.table(kits)
console.table(informe.caja)
console.table(informe.balance.productos)
console.log({saldoCLP:informe.balance.saldoCLP,conciliado:informe.balance.conciliado,
  aguaMl:informe.aguaMl,baseMl:informe.baseMl,mineralMl:informe.mineralMl})
console.log('Demo y estados JSON en tests/logistica/.local/SegundaHoja.html')
