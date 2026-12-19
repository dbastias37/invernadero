import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:800},offline:true})
 page.setDefaultTimeout(30000)
 const errores=[]
 page.on('pageerror',e=>{errores.push(e.message);console.error(e.message)})
 const clave='invernadero.segunda-hoja.vivero.v1'
 const leer=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),clave)
 const pulsar=a=>page.locator('#barrio [data-accion="'+a+'"]').first().click()
 const vivero=a=>page.locator('#vivero [data-accion="'+a+'"]').click()
 const abrir=async()=>{
  await page.goto(pathToFileURL('dist/'+(process.env.PROD?'Invernadero':'test')+'.html').href)
  await page.waitForSelector('#abrirBarrio')
  if(!await page.locator('#barrio').count())await page.keyboard.press('m')
  await page.waitForSelector('#barrio')
 }
 if(!process.env.PROD)await page.addInitScript(()=>{
  const raf=window.requestAnimationFrame
  window.requestAnimationFrame=cb=>raf.call(window,t=>{if(window.lab)lab.paused=true;cb(t)})
 })
 await abrir()
 const s=await leer()
 assert.equal(s.barrio.stock.length,6)
 await pulsar('ofrecer:lactuca_sativa_hoja')
 assert.equal((await leer()).saldo,s.saldo)
 await pulsar('ofrecer:tagetes_patula')
 const r=await leer()
 assert.equal(r.barrio.ventas,1)
 assert.equal(r.saldo,s.saldo+3490)
 assert.equal(r.ventas[0].monto,3490)
 await pulsar('etiqueta')
 await pulsar('continuar')
 await pulsar('detalle')
 assert.ok((await page.innerText('#barrio')).includes('¿Cada cuánto puedes regar?'))
 await pulsar('anotar')
 const reserva=await leer()
 await abrir()
 assert.deepEqual((await leer()).barrio,reserva.barrio)
 await pulsar('continuar')
 await pulsar('despedir');await pulsar('salida');await pulsar('continuar')
 const retiro=(await leer()).barrio.actual
 assert.equal(retiro.npc,reserva.barrio.actual.npc)
 assert.ok(retiro.retiro)
 await pulsar('ofrecer:echeveria_elegans')
 await pulsar('ir:Demanda')
 assert.equal(await page.locator('#barrio .numero').count(),5)
 await pulsar('ir:Proveedor')
 await page.selectOption('#filtro','todas')
 await page.fill('#buscar','pasiflora')
 await pulsar('ficha:O101')
 assert.ok(await page.locator('#barrio dialog').isVisible())
 assert.equal(await page.locator('#barrio dialog button[data-accion^=comprar]').count(),0)
 await pulsar('cerrar')
 await page.fill('#buscar','tagete francés')
 await pulsar('ficha:tagetes_patula')
 await page.selectOption('#cantidad','2')
 await pulsar('comprar:tagetes_patula')
 const trasCompra=await leer(),uid=trasCompra.barrio.cultivos[0].uid
 await pulsar('cuidar:'+uid+':regular')
 assert.equal((await leer()).barrio.stock.find(l=>l.id==='tagetes_patula').n,2)
 for(const width of [360,390,900,1280]){
   await page.setViewportSize({width,height:780})
   for(const tab of ['Mostrador','Diario','Demanda','Cultivo','Proveedor']){
    await pulsar('ir:'+tab)
    assert.ok(await page.locator('#barrio').evaluate(e=>e.scrollWidth<=e.clientWidth+1),tab+' '+width)
   }
 }
 // El primer día del barrio no desbloquea la pasiflora en la otra tienda.
 await page.keyboard.press('n')
 await page.waitForSelector('#vivero[open]')
 await page.fill('#vBuscar','O101')
 assert.ok(await page.locator('#vivero [data-accion=comprar]').isDisabled())
 await page.fill('#vBuscar','F001')
 await vivero('regalo')
 await page.locator('#vLista [data-clave=F001]').click()
 await page.selectOption('#vLugar','vivero-0')
 await vivero('plantar')
 for(let i=0;i<12;i++){
  const l=(await leer()).plantas['vivero-0']
  if(l.plaga)await vivero('revisar')
  if(await page.locator('#vivero [data-accion=regar]').isEnabled())await vivero('regar')
  if(l.edad>=5)break
  await vivero('avanzar')
 }
 const antes=await leer()
 await vivero('exhibir')
 const despues=await leer()
 assert.equal(antes.saldo,despues.saldo)
 assert.equal(despues.plantas['vivero-0'],undefined)
 assert.equal(despues.barrio.stock.find(l=>l.id==='lactuca_sativa_hoja').n,2)
 await page.keyboard.press('Escape')
 await page.keyboard.press('m')
 await page.waitForSelector('#barrio')
 assert.equal((await leer()).saldo,despues.saldo)
 console.log('Venta, recomendación, retiro, compra, bloqueo, tamaños, cultivo y vitrina compartida OK')
 if(!process.env.PROD){
   // Reabrir una partida anterior sin barrio. Se mantienen la caja y el material.
   await page.evaluate(k=>{
    const guardado=JSON.parse(localStorage.getItem(k))
    delete guardado.barrio
    localStorage.setItem(k,JSON.stringify(guardado))
   },clave)
   await abrir()
   const migrado=await leer()
   assert.deepEqual(migrado.lotes,despues.lotes)
   assert.equal(migrado.saldo,despues.saldo)
   assert.equal(migrado.barrio.saldo,migrado.saldo)
   console.log('Migración a mostrador OK')
 }
 assert.deepEqual(errores,[])
}finally{await browser.close()}
