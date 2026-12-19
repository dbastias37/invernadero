import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--enable-unsafe-swiftshader']})
const dir='tests/estudio/evidencia/'
await mkdir(dir,{recursive:true})
try{
 const p=await browser.newPage({viewport:{width:1366,height:768},offline:true})
 let fallos=[]
 p.on('pageerror',err=>{fallos.push(err.message);console.error(err.message)})
 await p.goto(pathToFileURL('tests/estudio/tmp/Prueba.html').href+'#raices')
 await p.waitForFunction(()=>window.huertaQA!==undefined)
 const datos=await p.evaluate(async()=>{
  const {cultivos,crearRaiz}=huertaQA
  const medidas=[],total={modelos:0,sobres:0}
  for(let e of cultivos.slice(0,6))for(let variante of [0,1]){
   for(let lod of [0,1,2])for(let pose of [0,.5,1,1.5,2,3,4,5,6,7,7.73,8]){
    const m=crearRaiz(e,{pose,modo:'semillero',lod,variante})
    let o=m.medir()
    if(o.triangulos===0||!o.medidas.every(Number.isFinite))throw Error(e.nombre+pose)
    if(pose===7&&lod===0)medidas.push({planta:e.nombre,variante,...o})
    m.destruir();total.modelos++
   }
   for(let serie of [0,1]){
    const m=crearRaiz(e,{pose:7,modo:'sobre',variante,serie}),[x,y,z]=m.medir().medidas
    if(Math.abs(x-.08)>.0001||Math.abs(y-.11)>.0001||!(z>=.010&&z<=.014))throw Error('Sobre '+e.nombre)
    total.sobres++;m.destruir()
   }
  }
  return {total,medidas}
 })
 console.log(datos.total)
 const prueba=await p.evaluate(async()=>{
  const {set,vista,modelo}=huertaQA
  const cambio=[],cuadros=[]
  function frame(){return new Promise(ok=>requestAnimationFrame(ok))}
  for(let j=0;j<18;j++){
   const t=performance.now()
   set(j%6,{pose:7,modo:'ciclo',variante:0})
   cambio.push(performance.now()-t)
   await frame()
  }
  for(let j=0;j<36;j++){
   const t=performance.now()
   vista.direccion(.01*j,.25);vista.dibujar();await frame()
   cuadros.push(performance.now()-t)
  }
  const pct=(values,x)=>values.slice().sort((a,b)=>a-b)[Math.ceil(values.length*x)-1]
  return {medianaMs:pct(cuadros,.5),p95ms:pct(cuadros,.95),cambioPrimeraMs:cambio.slice(0,6),cambioRepetidoMedianaMs:pct(cambio.slice(6),.5),recursos:vista.render.info.memory}
 })
 console.log(prueba)
 await writeFile(dir+'metricas.json',JSON.stringify({...datos,prueba},null,2))
 const take=async path=>{await p.locator('#zona').screenshot({path:dir+path+'.jpg',quality:88})}
 for(let i=0;i<6;i++){
  for(let [nombre,modo,pose] of [['semilla','ciclo',0],['adulta','ciclo',7],['flor','semillero',7.71],['extraccion','extraccion',7.7],['sobre','sobre',7]]){
   await p.evaluate(([i,modo,pose])=>huertaQA.set(i,{modo,pose,variante:0}),[i,modo,pose]);await take(i+'-'+nombre)
  }
  console.log('ficha',i)
 }
 await p.evaluate(()=>huertaQA.set(0,{modo:'extraccion',pose:7}))
 for(let cam of ['firstR','thirdR']){
  await p.click('#'+cam)
  for(let j=0;j<5;j++){
   await p.locator('#desliza').fill(String(7+j*.25));await take(cam+'-'+j)
  }
 }
 await p.click('#cancelarR');assert.equal(await p.inputValue('#desliza'),'7');await p.click('[data-mode=ciclo]')
 await p.selectOption('#varR','1')
 await p.locator('#sedR').fill('80')
 await p.click('#saveR')
 await p.reload()
 await p.click('#loadR')
 assert.equal(await p.inputValue('#varR'),'1')
 assert.equal(await p.inputValue('#sedR'),'80')
 await p.locator('#sedR').fill('0')
 await p.selectOption('#varR','0')
 await p.click('#packR');await p.click('#atrasR');await p.click('#lineaR');await p.click('#packR')
 for(let [width,height] of [[1366,768],[1920,1080],[390,844]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(400)
  await p.screenshot({path:dir+'vista'+width+'.jpg'})
  console.log(width,await p.evaluate(()=>document.documentElement.scrollWidth))
 }
 await p.click('#previos');await p.waitForSelector('#especie6')
 await p.click('#original nav button:first-child');await p.waitForSelector('#varR')
 assert.deepEqual(fallos,[]);console.log('OK')
}finally{await browser.close()}
