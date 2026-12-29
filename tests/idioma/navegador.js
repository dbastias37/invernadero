// node build.js --test && BROWSER=/ruta/a/chromium node tests/idioma/navegador.js
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const codigo=process.env.IDIOMA||'en'
const {tienda,ajustes,guia,nombre}={
 en:{tienda:'Girasol',ajustes:'Settings',guia:/laptop/,nombre:'Ana'},
 'zh-CN':{tienda:'向日葵',ajustes:'设置',guia:/电脑/,nombre:'小雨'},
 ja:{tienda:'ひまわり堂',ajustes:'設定',guia:/ノートPC/,nombre:'あや'},
 fr:{tienda:'L’Échappée',ajustes:'Paramètres',guia:/ordinateur/,nombre:'Anaïs'}
}[codigo]
const navegador=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
try{
 const p=await navegador.newPage({offline:true,viewport:{width:1280,height:720},reducedMotion:'reduce'})
 p.setDefaultTimeout(90000)
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.stack);console.error(e.stack)})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errores.push(r.url())})
 await p.addInitScript(()=>{
  const k='invernadero.preferencias.v2'
  if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({teclas:{KeyR:'KeyU'},quieto:true,calidad:50}))
  for(const op of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])
   WebGL2RenderingContext.prototype[op]=()=>{}
 })
 const boton=id=>p.locator('#letras [data-id='+id+']')
 const ver=async id=>{
  const texto=await p.locator('#letras').innerText()
  console.log(id,texto.replace(/\n/g,' | '))
  if(process.env.CAPTURAS)await p.screenshot({path:'dist/idioma-'+codigo+'-'+id+'.png'})
  return texto
 }
 const listo=async()=>{
  await p.waitForFunction(()=>!!window.lab)
  await p.locator('#germinando').waitFor({state:'hidden'})
 }
 await p.goto(pathToFileURL('dist/test.html').href)
 await listo()
 assert.equal(await boton('ajustes').innerText(),'Configuración')
 await boton('ajustes').click()
 await ver('preferencias')
 await boton('idiomaEn').click()
 assert.match(await ver('settings'),/Settings/)
 assert.equal(await boton('idiomaEn').getAttribute('aria-pressed'),'true')
 for(const id of ['idiomaEn','idiomaZh','idiomaEs']){
  // El paso se calcula desde la opción activa aunque otra reciba el puntero.
  await boton(id).hover()
  await p.keyboard.press('ArrowLeft')
  assert.equal(await boton('idiomaEs').getAttribute('aria-pressed'),'true')
  assert.equal(await boton('idiomaEs').innerText(),'Español')
  await boton(id).hover()
  await p.keyboard.press('ArrowRight')
  assert.equal(await boton('idiomaEn').getAttribute('aria-pressed'),'true')
  assert.equal(await boton('idiomaEn').innerText(),'English')
 }
 if(codigo!=='en'){
  await p.keyboard.press('ArrowRight')
  assert.equal(await boton('idiomaZh').getAttribute('aria-pressed'),'true')
  assert.match(await ver('chino'),/设置/)
  assert.ok(await p.evaluate(()=>document.fonts.check('16px FlorSC','简体中文')))
 }
 if(codigo==='ja'||codigo==='fr'){
  await p.keyboard.press('ArrowRight')
  assert.equal(await boton('idiomaJa').getAttribute('aria-pressed'),'true')
  assert.ok(await p.evaluate(()=>document.fonts.check('16px FlorJP','日本語あ')))
  if(codigo==='fr')await p.keyboard.press('ArrowRight')
  assert.equal(await p.locator('.idioma [aria-pressed=true]').getAttribute('lang'),codigo)
  await ver('ajustes')
 }
 await boton('volver').click()
 await ver('main')
 await boton('tutorial').click()
 await ver('tutorial')
 await boton('guia0').click()
 assert.match(await ver('guide'),guia)
 await boton('guia1').click()
 assert.ok((await p.locator('#letras kbd').allTextContents()).includes('U'))
 const preferencia=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('invernadero.preferencias.v2')).idioma)
 assert.equal(await preferencia(),codigo)
 await p.reload({waitUntil:'domcontentloaded'})
 assert.equal(await preferencia(),codigo)
 await listo()
 assert.equal(await p.locator('html').getAttribute('lang'),codigo)
 assert.equal(await boton('ajustes').innerText(),ajustes)
 await boton('campanas').click()
 await ver('slots')
 await boton('espacio1').click()
 await p.locator('#nombreLocal').fill(tienda)
 await ver('name')
 await boton('firma').click()
 assert.match(await ver('license'),new RegExp(tienda))
 await boton('confirmar').click()
 await p.locator('[data-persona=confirmar]').waitFor()
 console.log('character',await p.locator('[data-persona=confirmar]').evaluate(e=>e.closest('form').innerText))
 await p.fill('#vestidor input[name=nombre]',nombre)
 await p.locator('[data-persona=confirmar]').press('Enter')
 await p.locator('#vestidor').waitFor({state:'hidden'})
 await listo()
 console.log('intro',await p.locator('body').innerText().then(s=>s.slice(0,600)))
 await p.keyboard.press('Enter')
 await p.locator('#tablero').waitFor({state:'visible'})
 console.log('hud',await p.locator('#tablero').innerText())
 await p.keyboard.press('Escape')
 await p.locator('#letras[data-pagina=pausa]').waitFor({state:'visible'})
 assert.match(await ver('pause'),new RegExp(tienda))
 await boton('ajustes').press('Enter')
 const partida=()=>p.evaluate(()=>JSON.stringify(lab.juego.leer()))
 const antes=await partida()
 await boton('idiomaEs').press('Enter')
 await boton('volver').press('Enter')
 assert.match(await ver('pausa'),/Volver al juego/)
 assert.equal(await partida(),antes)
 assert.deepEqual(errores,[])
}finally{await navegador.close()}
