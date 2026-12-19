import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const p=await b.newPage({viewport:{width:1152,height:648},offline:true})
 p.setDefaultTimeout(90000)
 const errores=[]
 p.on('pageerror',e=>{console.log(e.message);errores.push(e.message)})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errores.push(r.url())})
 const esperar=async()=>p.locator('#germinando').waitFor({state:'hidden'})
 const tecla=k=>p.keyboard.press(k)
 const menu=k=>p.locator('[data-id="'+k+'"]').click()
 const libro=k=>p.locator('#libroBotanico [data-accion="'+k+'"]').first().click()
 const foto=async k=>{
  console.log(k)
  if(process.env.CAPTURAS)await p.screenshot({path:'dist/'+k+'.jpg',quality:91})
 }
 const datos=()=>p.evaluate(()=>lab.juego.leer())
 async function iniciar(){
  await p.goto(pathToFileURL('dist/test.html').href,{waitUntil:'commit'})
  await p.waitForFunction(()=>window.lab)
  await p.evaluate(()=>{lab.renderer.shadowMap.autoUpdate=false})
  await esperar()
  await p.evaluate(()=>{lab.paused=true})
 }
 async function visita(){
  // Adelanta el paso de la gente y la física sin esperar el reloj de pared.
  const id=await p.evaluate(()=>{
   const {barrio,ctrl,juego}=lab
   Object.assign(ctrl.player,{x:7.65,z:4.84,yaw:Math.PI/2,pitch:-.12})
   for(let i=0;i<1800;i++){
    barrio.paso(1/60,juego.leer());ctrl.step()
    if(barrio.listo&&barrio.clienteId===juego.leer().cliente?.id)break
   }
   lab.draw();lab.hud.paso(juego.leer(),lab.clock);lab.hud.visible(true)
   return barrio.listo&&barrio.clienteId
  })
  assert.equal(id,(await datos()).cliente.id)
 }
 await iniciar()
 assert.ok(await p.locator('[data-id=continuar]').isDisabled())
 await foto('menu')
 await menu('ajustes');await menu('imagen');await foto('imagen')
 await menu('volver');await menu('controles');await foto('controles')
 await menu('teclaKeyL');await tecla('i');await menu('volver');await menu('volver')
 await menu('nueva');await p.fill('#nombreLocal','Rincón de Azucenas')
 await menu('tiporomance')
 await p.waitForTimeout(240)
 await foto('registro')
 await menu('firma');await foto('firma');await menu('confirmar')
 await esperar()
 assert.equal((await datos()).nombre,'Rincón de Azucenas')
 assert.equal((await datos()).fuente,'romance')
 assert.equal((await datos()).restaurada,false)
 await tecla('o');await esperar()
 assert.equal((await datos()).stock.length,6)
 const saldo=(await datos()).saldo
 const orden=k=>p.locator('#vivero [data-accion="'+k+'"]').click()
 await tecla('n');await p.locator('#vivero[open]').waitFor()
 assert.equal(await p.locator('#vLista button').count(),303)
 await orden('comprar');assert.ok((await datos()).saldo<saldo)
 await orden('plantar');await orden('regar');await tecla('Escape')
 assert.equal(Object.keys((await datos()).vivero.plantas).length,1)
 await tecla('o');await visita();await foto('mostrador')
 assert.match(await p.locator('#tablero .dialogo:visible').innerText(),/lavanda/)
 await tecla('c');await foto('cliente');await libro('vender')
 assert.equal((await datos()).ventas,1)
 await visita();await tecla('c')
 for(const k of ['confirmar','encargar','recibir','sembrar','regar'])await libro(k)
 const antes=await datos()
 assert.ok(antes.pedidos[0].regada)
 await foto('encargo');await libro('avanzar');await esperar()
 assert.equal((await datos()).dia,2)
 assert.equal((await datos()).pedidos[0].fase,'listo')
 await tecla('Escape');await foto('pausa')
 await menu('inicio')
 await iniciar()
 assert.equal((await datos()).saldo,antes.saldo)
 assert.deepEqual((await datos()).vivero.plantas,antes.vivero.plantas)
 assert.ok(await p.locator('[data-id=continuar]').isEnabled())
 await foto('portadaGuardada')
 await menu('continuar');await esperar();await tecla('o');await visita()
 await tecla('c');await foto('retiro');await libro('entregar')
 assert.equal((await datos()).ventas,2)
 assert.equal((await datos()).pedidos.length,0)
 await tecla('i')
 await p.locator('#libroBotanico input').pressSequentially('campana roja')
 assert.equal(await p.isVisible('#vivero'),false)
 assert.ok(await p.locator('.lb-lista').innerText().then(s=>s.toLowerCase().includes('copihue')))
 await tecla('Escape')
 await tecla('b')
 const f=p.frameLocator('#bancoJuego iframe')
 await f.locator('#nombreR').waitFor()
 assert.ok(await f.locator('#menuR button').count()===296)
 await f.locator('#filtroR').fill('O101');await f.locator('#filtroR').press('Enter')
 assert.equal(await f.locator('#nombreR').innerText(),'Pasiflora azul')
 await p.click('#aVivero');await p.locator('#vivero[open]').waitFor()
 assert.equal(await p.innerText('#vNombre'),'Pasiflora azul')
 await p.click('#vSalir')
 await tecla('Escape');await menu('inicio')
 // La opción enfocada por teclado puede diferir de la resaltada por el mouse.
 await p.locator('#portada [data-id=tutorial]').focus()
 assert.ok(await p.locator('[data-id=tutorial].elegida').count())
 await tecla('Enter');await menu('guiar');await esperar()
 assert.equal((await datos()).ventas,2)
 await tecla('f')
 assert.ok(await p.evaluate(()=>lab.meson.abierto))
 await tecla('Escape')
 assert.deepEqual(errores,[])
 console.log('Campaña, pedido, HUD, recarga, teclas, banco y tutorial sin red OK')
}finally{await b.close()}
