// Ejecutar después de node estudios/telas/build.js
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const url=p=>pathToFileURL(resolve(p)).href
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader']})
try{
 const errores=[],p=await browser.newPage({viewport:{width:1040,height:740}})
 p.on('pageerror',err=>errores.push(err.message))
 p.on('request',req=>{if(/^https?:/.test(req.url()))errores.push('Petición externa')})
 await p.goto(url('dist/Invernadero_Taller_de_Telas.html'))
 const clic=sel=>p.locator(sel).evaluate(el=>el.click())
 await p.waitForFunction(()=>document.getElementById('masa').value.includes('g de tela'))
 await clic('#fisica summary')
 const fijar=(k,v)=>p.locator('#'+k).evaluate((el,n)=>{
  el.value=String(n);el.dispatchEvent(new Event('input'))
 },v)
 await fijar('holgura',6)
 await fijar('compresion',1.8)
 assert.equal(await p.textContent('#valor-holgura'),'6,0 mm')
 assert.equal(await p.textContent('#valor-compresion'),'1,80×')
 await clic('[data-zona="inferior"] canvas')
 await p.locator('#inferior').focus()
 assert.equal(await p.inputValue('#holgura'),'2')
 await p.locator('#superior').focus()
 assert.equal(await p.inputValue('#holgura'),'6')
 await clic('#fisica summary')
 await clic('#abrir')
 assert.equal(await p.locator('#lista article').count(),20)
 await clic('#lista article:last-child button')
 assert.equal(await p.inputValue('#inferior'),'falda')
 assert.equal(await p.inputValue('#tejido'),'sarga')
 await clic('[data-modo=giro]')
 await p.waitForTimeout(400)
 await clic('#freno')
 assert.equal(await p.getAttribute('#freno','aria-pressed'),'true')
 await clic('#pausa')
 await clic('#reset')
 assert.equal(await p.inputValue('#holgura'),'2')
 assert.equal(await p.inputValue('#compresion'),'0.7')
 await clic('[data-id="2"]')
 for(const nombre of ['Maniqui','Jardinera']){
  const editor=await browser.newPage()
  await editor.goto(url('assets/estudio/'+nombre+'.html'))
  const espera=editor.waitForEvent('download')
  await editor.locator('#save').evaluate(el=>el.click())
  const archivo=await espera
  await p.locator('#archivo').setInputFiles(await archivo.path())
  await p.waitForFunction(()=>document.getElementById('aviso').textContent==='Medidas y postura cargadas')
  await editor.close()
  assert.equal(await p.locator('#guardada').isVisible(),true)
  await clic('[data-id="2"]')
  assert.equal(await p.locator('#guardada').isVisible(),false)
  await p.locator('#aviso').evaluate(el=>el.textContent='')
 }
 await clic('[data-id="1"]')
 await clic('[data-modo=saludo]')
 await p.setViewportSize({width:390,height:840})
 assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 assert.deepEqual(errores,[])
 console.log('Taller textil · 20 fichas, giro, frenado, dos JSON y tamaño móvil OK')
}finally{await browser.close()}
