// node build.js --test && BROWSER=/ruta/chromium node tests/acceso/puntero-portada.js
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
const pagina=await browser.newPage({viewport:{width:1920,height:926},deviceScaleFactor:Number(process.env.DENSIDAD||1),reducedMotion:'reduce'})
pagina.setDefaultTimeout(90000)
pagina.on('pageerror',e=>console.error(e.stack))
try{
 // Usar la portada real, incluido su iframe srcdoc con barra superior.
 const archivos={
  '/':'index.html','/web/portada.js':'web/portada.js','/web/portada.css':'web/portada.css',
  '/dist/index.html':'dist/test.html'
 }
 await pagina.route('**/*',r=>{
  const archivo=archivos[new URL(r.request().url()).pathname]
  return archivo?r.fulfill({path:archivo}):r.abort()
 })
 await pagina.addInitScript(()=>{
  if(window===top)return
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({calidad:50,quieto:true,teclas:{}}))
  // Conservar cámara, proyección y canvas 2D del notebook sin rasterizar la escena 3D.
  for(const op of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[op]=()=>{}
  requestAnimationFrame(function inicio(){
   if(!window.lab)return requestAnimationFrame(inicio)
   lab.paused=true
  })
  for(const tipo of ['pointermove','pointerdown'])window.addEventListener(tipo,e=>{
   if(!e.isTrusted){window[tipo]=[e.clientX,e.clientY];return}
   if(tipo!=='pointermove'||!document.pointerLockElement)return
   const [dx,dy]=window.delta||[0,0]
   window.delta=null
   Object.defineProperties(e,{movementX:{value:dx},movementY:{value:dy}})
  },true)
 })
 await pagina.goto('http://localhost/')
 await pagina.locator('[data-jugar]').first().click()
 const juego=await (await pagina.waitForSelector('#demo iframe')).contentFrame()
 await juego.waitForFunction(()=>window.lab)
 const margen=await juego.evaluate(()=>frameElement.getBoundingClientRect().top)
 assert.ok(margen>0)
 console.log('Barra de portada',margen)
 const elegir=id=>juego.click('#portada [data-id='+id+']')
 await elegir('campanas');await elegir('espacio1')
 await juego.fill('#nombreLocal','Jacintos');await elegir('firma');await elegir('confirmar')
 await juego.waitForSelector('#cursorJuego')
 await juego.fill('#vestidor input[name=nombre]','Catalina')
 await juego.locator('#vestidor [data-persona=confirmar]').press('Enter')
 await juego.waitForFunction(()=>lab.mundo.prologo.modal==='pc'&&document.pointerLockElement)
 await juego.evaluate(()=>{
  const {catalogo}=lab.mundo.prologo
  catalogo.abrir(false);catalogo.escritorio.abrir('Insumos')
  lab.mundo.prologo.paso(1/60)
 })
 async function apuntar(x,y){
  await juego.evaluate(([x,y])=>{
   const r=document.querySelector('#cursorJuego').getBoundingClientRect()
   window.delta=[x-r.left,y-r.top]
  },[x,y])
  await pagina.mouse.move(300,200)
  await juego.waitForFunction(()=>!window.delta)
  const estado=await juego.evaluate(async()=>{
   await new Promise(requestAnimationFrame)
   const {pc}=lab.mundo.prologo
   lab.mundo.prologo.paso(1/60)
   const path=document.querySelector('#cursorJuego path')
   const tip=path.getPointAtLength(0).matrixTransform(path.getScreenCTM())
   const color=(x,y)=>[...pc.hoja.getContext('2d').getImageData(x*2,y*2,1,1).data].slice(0,3)
   return {punta:[tip.x,tip.y],evento:window.pointermove,cerrar:color(1218,10),escritorio:color(1120,66)}
  })
  assert.deepEqual(estado.punta,[x,y])
  assert.deepEqual(estado.evento,estado.punta)
  return estado
 }
 // Centro de la X, centro de Escritorio y borde derecho donde se producía el fallo.
 const cerrar=await apuntar(1616,58)
 const centro=await apuntar(1550,122)
 const escritorio=await apuntar(1611,119)
 assert.deepEqual(centro.escritorio,escritorio.escritorio)
 assert.deepEqual(centro.cerrar,escritorio.cerrar)
 assert.deepEqual(cerrar.cerrar,[232,118,105])
 assert.notDeepEqual(escritorio.cerrar,cerrar.cerrar)
 assert.notDeepEqual(escritorio.escritorio,cerrar.escritorio)
 await pagina.mouse.down();await pagina.mouse.up()
 assert.deepEqual(await juego.evaluate(()=>window.pointerdown),escritorio.punta)
 assert.equal(await juego.evaluate(()=>lab.mundo.prologo.catalogo.escritorio.app),'')
 assert.ok(await juego.evaluate(()=>!!document.pointerLockElement))
 console.log('La punta, el resaltado y el clic coinciden en la tienda de la demo web')
}finally{await browser.close()}
