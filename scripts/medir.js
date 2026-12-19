import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {writeFile} from 'node:fs/promises'
import {manifiesto} from '../src/estudio/manifiesto.js'
import {clips} from '../src/estudio/gestos.js'
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({offline:true})
 p.on('pageerror',e=>console.log(e.message))
 await p.goto(pathToFileURL('tests/estudio/tmp/Prueba.html').href)
 await p.waitForFunction(()=>!!window.banco)
 const data=await p.evaluate(async()=>{
  const {arte,opciones,ficha}=window.banco
  const s={}
  for(const o of opciones){
   const m=await arte.instanciar(ficha(o.sku))
   const medidas=m.medir()
   if(!medidas.triangulos)throw Error(o.sku)
   s[o.sku]=medidas;m.destruir()
  }
  return s
 })
 for(const o of manifiesto)if(data[o.sku]?.triangulos>o.presupuestoTriangulos)console.log(o.sku,data[o.sku].triangulos)
 await writeFile('assets/estudio/medidas.json',JSON.stringify(data))
 await writeFile('assets/estudio/Manifiesto_02B.json',JSON.stringify({filas:manifiesto.map(o=>({...o,medicion:data[o.sku]??null,visor:o.revision==='sin modelo'?null:'Segunda_Hoja_233.html#original'})),clips},null,1))
 console.log(Object.keys(data).length)
}finally{await b.close()}
