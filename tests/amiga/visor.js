import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport:{width:1290,height:808},offline:true})
 const fallos=[]
 page.on('pageerror',e=>fallos.push(e.message))
 page.on('request',req=>{if(/^https?:/.test(req.url()))fallos.push(req.url())})
 await page.goto(pathToFileURL('jugar/Amiga_3.0.html').href)
 await page.waitForSelector('#opciones button')
 const el=q=>page.locator(q)
 const pulsar=q=>el(q).click()
 const elegir=n=>pulsar('#opciones button:nth-child('+n+')')
 const apoyos=()=>el('#apoyos span').evaluateAll(arr=>arr.map(x=>x.classList.contains('apoyo')))
 assert.equal(await el('#lista button').count(),53)
 assert.equal(await el('#estado').textContent(),'Rostro y bigotes')
 await pulsar('[data-id=dormir]')
 const momentos=['Duerme','Te mira','Se deja acariciar','Vuelve a dormir']
 for(let i=0;i<momentos.length;i++){
  await elegir(i+1)
  assert.equal(await el('#familia').textContent(),momentos[i])
 }
 await pulsar('[data-id=caida]')
 await pulsar('#perfil')
 assert.equal(await el('#ritmo').inputValue(),'.25')
 await elegir(2)
 assert.deepEqual(await apoyos(),[false,false,true,true])
 await elegir(3)
 assert.deepEqual(await apoyos(),[false,false,false,false])
 await elegir(4)
 const t=await el('#tiempo').inputValue()
 assert.deepEqual(await apoyos(),[true,true,false,false])
 await pulsar('#atras')
 assert.equal(Number(await el('#tiempo').inputValue()),Number(t)-1)
 await pulsar('#adelante')
 assert.deepEqual(await apoyos(),[true,true,false,false])
 await el('#filtro').selectOption('Paseos')
 assert.equal(await el('#lista button').count(),8)
 await pulsar('#m-paso')
 assert.equal(await el('#m-paso').getAttribute('aria-current'),'true')
 await page.setViewportSize({width:390,height:844})
 await pulsar('[data-id=caida]')
 await elegir(3)
 assert.deepEqual(await apoyos(),[false,false,false,false])
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(fallos,[])
 console.log('Estudio sin conexión · 53 gestos, siesta, apoyos, cámara, filtros y vista móvil')
}finally{await browser.close()}
