import {chromium} from 'playwright'
import {build} from 'esbuild'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

const ruta='assets/estudio/capturas/'
await mkdir(ruta,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 const errores=[]
 page.on('pageerror',e=>{errores.push(e.message);console.log(e)})
 page.on('console',e=>{if(e.type()==='error')errores.push(e.text())})
 const snap=async n=>{
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  await page.screenshot({path:ruta+n+'.jpg',quality:92})
 }
 await page.goto(pathToFileURL(resolve('tests/estudio/tmp/Prueba.html')).href)
 await page.waitForFunction(()=>window.banco)
 await snap('roseta')
 await page.click('#especie3');await page.click('#salud');await snap('enves')
 await page.click('#guardar')
 await page.click('#historia');await page.click('#variar')
 await page.click('#restaurar')
 assert.equal(await page.evaluate(()=>banco.actual.ficha.semillaVisual),74129)
 assert.equal(await page.evaluate(()=>banco.actual.ficha.sintomas[0].tipo),'pulgon')
 await page.click('#probarTodo')
 assert.equal(await page.locator('#tarjetas button').count(),17)
 await page.click('#cerrar')
 await page.click('#extraer')
 assert.equal(await page.evaluate(()=>!!banco.actual.raiz.getObjectByName('Recipiente')),false)
 await page.click('#especie4');await page.click('#gestos');await snap('cepellon')
 await page.click('#verContactos')
 assert.equal(await page.locator('#tarjetas button').count(),102)
 await page.click('#cerrar')
 await page.selectOption('#clip','regar')
 await page.click('#play')
 await page.waitForFunction(()=>document.querySelector('#aviso').textContent.includes('confirmado'))
 await page.click('#cancelar')
 await page.waitForFunction(()=>document.querySelector('#aviso').textContent.includes('Detenido'))
 await page.click('#catalogo');await snap('catalogo')
 await page.fill('#buscar','basalto')
 await page.locator('#tarjetas button').first().click()
 await page.click('#separar');await page.click('#eje');await snap('drenaje')
 await page.click('#comparar')
 await page.selectOption('#comparador','macetero.greda.1000ml')
 await snap('comparacion');await page.click('#comparar')
 await page.evaluate(async()=>{await banco.elegir(2);document.getElementById('corte').click()})
 await snap('estolones')
 await page.evaluate(()=>banco.elegir(3,'botanica',0));await snap('tegumento')
 await page.evaluate(()=>banco.elegir(1));await page.click('#dia');await snap('noche')
 await page.click('#dia')
 await page.click('#casa');await page.waitForTimeout(550);await snap('local')
 await page.click('#casa')
 await page.setViewportSize({width:390,height:844});await snap('movil')
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 const prueba=await page.evaluate(async()=>{
  const {vista,arte,opciones}=banco
  banco.actual.destruir()
  const m=()=>({...vista.render.info.memory})
  const antes=m()
  let n=0
  for(let o of opciones){
   const a=await arte.instanciar({sku:o.skuComercial??o.sku,id:'test-'+n,contexto:'estudio',pose:5})
   if(!a.medir().triangulos)throw Error(o.sku)
   a.destruir();n++
  }
  vista.ajustar(200,160);vista.render.shadowMap.enabled=false
  const memoria=[]
  for(let j=0;j<18;j++){
   const a=await arte.instanciar({sku:opciones[j%6*4+(j%3===0?2:0)].sku,contexto:'estudio',pose:4.5,semillaVisual:j,lod:1})
   vista.montar(a.raiz);vista.dibujar();a.destruir()
   memoria.push(m())
  }
  return {n,antes,despues:m(),memoria}
 })
 console.log('Liberación',prueba)
 assert.deepEqual(prueba.memoria.at(-1),prueba.memoria[3])
 await page.close()
 const tabla=await browser.newPage({viewport:{width:1920,height:1080}})
 const code=await build({stdin:{resolveDir:process.cwd(),contents:`
  import * as T from 'three'
  import {crearEstudio,fichas} from './src/estudio/index.js'
  window.medicion=async()=>{
   document.body.style.margin='0'
   const motor=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
   motor.setSize(1920,1080)
   document.body.appendChild(motor.domElement)
   const escena=new T.Scene(),arte=crearEstudio({THREE:T}),cam=new T.OrthographicCamera(-6,6,3.375,-3.375,.01,40)
   escena.background=new T.Color(0xece7d1)
   const sol=new T.DirectionalLight(0xffefdb,2.05)
   sol.position.set(1,4,2);escena.add(sol,new T.HemisphereLight(0xffffef,0xffdcba,1.59))
   const inst=[],inicio=performance.now()
   for(let i=0;i<200;i++){
    const e=fichas[i%6],a=await arte.instanciar({sku:'planta.'+e.id,id:'SH-'+i,semillaVisual:7117+i,pose:5.78+(i%13)*.105,lod:2})
    const p=a.raiz;p.position.set((i%20-9.5)*.586,0,(Math.floor(i/20)-4.5)*.69)
    p.rotation.y=i*2.4;escena.add(p);inst.push(a)
   }
   const cargaMs=performance.now()-inicio
   const gl=motor.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),tiempos=[]
   const dispositivo=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL2'
   for(let i=0;i<34;i++){
    await new Promise(requestAnimationFrame)
    let start=performance.now()
    cam.position.set(.15*Math.sin(i*.09),10,4.9);cam.lookAt(0,.15,0)
    motor.render(escena,cam)
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
    if(i>=4)tiempos.push(performance.now()-start)
   }
   tiempos.sort((a,b)=>a-b)
   const informe={dispositivo,ancho:1920,alto:1080,ejemplares:inst.length,cargaMs,triangulos:motor.info.render.triangles,llamadas:motor.info.render.calls,p50ms:tiempos[14],p95ms:tiempos[28],tiempos}
   for(let a of inst)a.destruir()
   return {...informe,despues:{...motor.info.memory}}
  }`},bundle:true,write:false})
 await tabla.addScriptTag({content:code.outputFiles[0].text})
 const carga=await tabla.evaluate(()=>window.medicion())
 await tabla.screenshot({path:ruta+'carga-1080p.jpg',quality:92})
 console.log(carga)
 assert.deepEqual(carga.despues,{geometries:0,textures:0})
 assert.deepEqual(errores,[])
 await writeFile('tests/estudio/resultados.json',JSON.stringify({prueba,carga,errores},null,2)+'\n')
}finally{await browser.close()}
