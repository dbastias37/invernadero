import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--enable-unsafe-swiftshader']})
try{
 const url=pathToFileURL(resolve('assets/estudio/Estudio_02B.html')).href
 const pagina=await browser.newPage({viewport:{width:1440,height:900}})
 await pagina.context().setOffline(true)
 const errores=[]
 pagina.on('pageerror',e=>errores.push(e.message))
 pagina.on('request',r=>{if(/^https?:/.test(r.url()))errores.push(r.url())})
 await pagina.goto(url+'#funda.trenza.180mm')
 await pagina.waitForFunction(()=>document.getElementById('stats').textContent.includes('Triángulos'))
 assert.match(await pagina.innerText('#titulo'),/Trenza/)
 assert.equal(await pagina.evaluate(()=>window.banco),undefined)
 await pagina.click('#catalogo')
 assert.equal(await pagina.locator('#tarjetas button').count(),208)
 assert.equal(await pagina.locator('#tarjetas button:disabled').count(),11)
 await pagina.fill('#buscar','grano.echeveria')
 await pagina.click('#tarjetas button')
 await pagina.waitForFunction(()=>document.getElementById('sku').textContent.includes('grano.echeveria'))
 await pagina.click('#mas')
 const [foto]=await Promise.all([pagina.waitForEvent('download'),pagina.click('#foto')])
 const bytes=await readFile(await foto.path())
 assert.equal(bytes.toString('ascii',1,4),'PNG')
 assert.ok(bytes.length>20000)
 await pagina.click('#especie5')
 await pagina.click('#gestos')
 await pagina.selectOption('#clip','pellizcar')
 await pagina.waitForFunction(()=>document.getElementById('sku').textContent.includes('grano.lavandula'))
 await pagina.selectOption('#mano','1.14')
 await pagina.click('#play')
 await pagina.waitForFunction(()=>document.getElementById('aviso').textContent.includes('confirmado'))
 assert.deepEqual(errores,[])
 console.log('HTML autónomo, acceso directo, catálogo, fotografía PNG y pinza verificados sin red.')
}finally{await browser.close()}
