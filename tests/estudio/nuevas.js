import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='tests/estudio/doscientas/muestras/'
await mkdir(dir,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1130,height:760},offline:true})
 const errores=[]
 p.on('pageerror',err=>{errores.push(err.message);console.error(err.message)})
 await p.goto(pathToFileURL('tests/estudio/tmp/Prueba.html').href+'#raices')
 await p.waitForFunction(()=>!!window.huertaQA)
 await p.addStyleTag({content:'#zona{width:480px!important;height:480px!important;flex:none!important}'})
 await p.waitForTimeout(350)
 const registros=[]
 for(let i=126;i<226;i++){
  let {clave,tiempo,img}=await p.evaluate(i=>{
   const {set,cultivos,vista}=huertaQA,e=cultivos[i]
   const pose=[6.25,6.55,6,7,7,7,6.36,6.2,6.65,+e.clave.slice(1)>=38?4.55:6.3][e.familia],t=performance.now()
   set(i,{modo:'ciclo',pose,variante:0,corte:true,lod:0})
   const tiempo=performance.now()-t
   const c=document.createElement('canvas'),a=document.querySelector('#cultivoR');c.width=c.height=480
   const ctx=c.getContext('2d');ctx.fillStyle='#f6f3e6';ctx.fillRect(0,0,480,480)
   ctx.drawImage(a,0,0,480,480)
   return {clave:e.clave,tiempo,img:c.toDataURL('image/jpeg',.92).split(',')[1]}
  },i)
  registros.push({clave,tiempo});await writeFile(dir+clave+'.jpg',Buffer.from(img,'base64'))
  console.log(i,clave)
 }
 const perf=await p.evaluate(async()=>{
  const {set,vista}=huertaQA
  const cuadros=[],cambio=[]
  const frame=()=>new Promise(ok=>requestAnimationFrame(ok))
  for(let i of [126,146,166,186,206]){const t=performance.now();set(i,{modo:'ciclo',pose:7});cambio.push(performance.now()-t);await frame()}
  for(let j=0;j<30;j++){const t=performance.now();vista.direccion(.05*j,.26);vista.dibujar();await frame();cuadros.push(performance.now()-t)}
  cuadros.sort((a,b)=>a-b)
  return {mediana:cuadros[14],p95:cuadros[28],repeticiones:cambio,memoria:vista.render.info.memory}
 })
 await writeFile(dir+'../tiempos.json',JSON.stringify({registros,perf},null,2))
 assert.deepEqual(errores,[])
 console.log(perf)
}finally{await b.close()}
