import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {mkdir,writeFile} from 'node:fs/promises'
import {siguientes as cien} from '../src/estudio/catalogo100.js'
await writeFile('registros.json',JSON.stringify(cien))
const dir='impresos/'
await mkdir(dir,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({offline:true})
 await p.goto(pathToFileURL('tests/estudio/tmp/Prueba.html').href+'#raices')
 await p.waitForFunction(()=>!!window.huertaQA)
 for(const e of cien){
  const img=await p.evaluate(async i=>{
   const {cargar,artePlano,cultivos}=huertaQA,e=cultivos[i]
   await cargar(e,1)
   const c=document.createElement('canvas')
   c.width=304;c.height=418
   c.getContext('2d').drawImage(artePlano(e,1,1),0,0,304,418)
   return c.toDataURL('image/jpeg',.94).split(',')[1]
  },e.i)
  await writeFile(dir+e.clave+'.jpg',Buffer.from(img,'base64'))
 }
}finally{await b.close()}
