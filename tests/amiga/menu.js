// node build.js --test && node tests/amiga/menu.js
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}

const navegador=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const p=await navegador.newPage({offline:true,viewport:{width:1152,height:700}})
 const fallos=[]
 p.setDefaultTimeout(180000)
 p.on('pageerror',e=>{fallos.push(e.message);console.error(e.message)})
 await p.addInitScript(({estado,planos})=>{
  // Los clics de esta prueba usan coordenadas del DOM. tests/acceso/puntero.js cubre la captura nativa.
  HTMLCanvasElement.prototype.requestPointerLock=undefined
  localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
  localStorage.setItem('invernadero.segunda-hoja.local.'+estado.campana.id,JSON.stringify(planos.hoja))
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:50}))
  // Mantener la escena quieta mientras se envían eventos reales de teclado y ratón.
  const raf=requestAnimationFrame
  window.requestAnimationFrame=f=>raf(t=>{if(window.lab)lab.paused=true;f(t)})
 },ejemplo)
 await p.goto(pathToFileURL(process.env.AMIGA_HTML||'dist/test.html').href+'#recorrido',{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.lab)
 await p.evaluate(()=>{
  Object.assign(lab.ctrl.player,{x:3.6,z:4.5})
  window.ordenes=[]
  const enviar=lab.amiga.orden.bind(lab.amiga)
  lab.amiga.orden=id=>{ordenes.push(id);return enviar(id)}
 })
 const panel=p.locator('#implementos'),atajo=panel.locator('.atajoAmiga')
 const centro=()=>p.mouse.click(550,220,{button:'middle'})
 const tecla=k=>p.keyboard.press(k)
 const elegida=()=>panel.locator('.elegida').getAttribute('data-orden')
 const grupo=async nombre=>assert.match(await panel.locator('.marca').textContent(),new RegExp(nombre))
 const foto=async nombre=>{
  if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/amiga-'+nombre+'.png'})
 }
 await centro()
 await grupo('Herramientas')
 await foto('acceso')
 await tecla('ArrowUp')
 await grupo('Amiga')
 assert.equal(await elegida(),'llamar')
 assert.ok((await panel.locator('.marca').textContent()).includes(await p.evaluate(()=>lab.amiga.animo)))
 assert.match(await panel.locator('.raciones').textContent(),/Comida \d\/2\s+·\s+Agua \d\/3/)
 await foto('rueda')
 await tecla('k')
 await grupo('Herramientas')
 await atajo.click()
 assert.equal(await elegida(),'llamar')
 await p.mouse.wheel(0,-110)
 await panel.locator('.elegida[data-orden=acariciar]').waitFor({timeout:3000})
 await tecla('ArrowLeft')
 await tecla('Escape')
 assert.ok(await panel.isHidden())
 // El primer arrastre con el botón central debe permitir cambiar de grupo.
 await p.mouse.move(550,220)
 await p.mouse.down({button:'middle'})
 await p.mouse.move(550,164)
 await p.mouse.up({button:'middle'})
 await grupo('Amiga')
 await tecla('q')
 assert.deepEqual(await p.evaluate(()=>ordenes),[])
 const lista=['llamar','acariciar','alimentar','agua','bajar','jugar','descansar','libre']
 for(const [i,id] of lista.entries()){
  await centro()
  await tecla('k')
  if(i)await tecla('ArrowRight')
  assert.equal(await elegida(),id)
  if(i%3===0)await p.mouse.click(550,220)
  else if(i%3===1)await tecla('Enter')
  else await panel.locator('.elegida').click()
  assert.ok(await panel.isHidden())
 }
 assert.deepEqual(await p.evaluate(()=>ordenes),lista)
 await centro()
 await tecla('p')
 await centro()
 assert.ok(await panel.isHidden())
 await p.evaluate(()=>{lab.ir('seguir');lab.amiga.grupo.visible=false})
 await centro()
 assert.ok(await panel.isVisible())
 assert.ok(await atajo.isHidden())
 await tecla('Escape')
 console.log('Recorrido libre · 8 acciones, cancelación, arrastre, pausa y mascota oculta')

 await p.evaluate(()=>{
  lab.ir('inicio')
  document.querySelector('[data-id=campanas]').click()
  document.querySelector('[data-id=espacio1]').click()
 })
 await p.waitForFunction(()=>lab.mundo.activo)
 await p.locator('#germinando').waitFor({state:'hidden'})
 await centro()
 await grupo('Herramientas')
 await tecla('ArrowDown')
 await grupo('Taller')
 await tecla('k')
 await grupo('Amiga')
 await atajo.click()
 await grupo('Taller')
 await tecla('ArrowUp')
 await grupo('Herramientas')
 await tecla('ArrowRight')
 assert.equal(await panel.locator('.nombre').textContent(),'Plano azul')
 await tecla('e')
 const util=()=>p.evaluate(()=>lab.mundo.ctx.util)
 const plano=await util()
 assert.ok(plano)
 await centro()
 await tecla('k')
 await panel.locator('[data-orden=llamar]').click()
 assert.equal(await util(),plano)
 assert.equal(await p.evaluate(()=>ordenes.at(-1)),'llamar')
 await centro()
 await tecla('k')
 await panel.locator('[data-orden=acariciar]').click()
 assert.equal(await util(),null)
 await centro()
 await p.evaluate(()=>lab.mundo.ctx.modal(true))
 assert.ok(await panel.isHidden())
 assert.deepEqual(fallos,[])
 console.log('Campaña · categorías, plano, manos libres y cierre por modal')
}finally{await navegador.close()}
