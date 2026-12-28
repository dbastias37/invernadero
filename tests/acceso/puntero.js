// node build.js --test && BROWSER=/ruta/chromium node tests/acceso/puntero.js
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
const p=await browser.newPage({deviceScaleFactor:Number(process.env.DENSIDAD||1),viewport:{width:1152,height:648},offline:true,reducedMotion:'reduce'})
const errores=[]
p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack)})
p.setDefaultTimeout(60000)
await p.addInitScript(()=>{
 localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({calidad:50,quieto:true,teclas:{}}))
 requestAnimationFrame(function inicio(){
  if(!window.lab)return requestAnimationFrame(inicio)
  lab.paused=true
  lab.renderer.shadowMap.enabled=false
 })
 if(window!==top)return
 window.cambios=[]
 document.addEventListener('pointerlockchange',()=>cambios.push(!!document.pointerLockElement))
 // Chromium sin pantalla genera recentrados espurios hacia (0,0).
 // Fijamos sólo los deltas, conservando la captura y los eventos nativos.
 window.addEventListener('mousemove',e=>{
  if(!document.pointerLockElement||!e.isTrusted)return
  Object.defineProperties(e,{movementX:{value:window.dx||0},movementY:{value:window.dy||0}})
 },true)
 window.addEventListener('pointermove',e=>{
  if(!document.pointerLockElement||!e.isTrusted)return
  const [dx,dy]=window.delta||[0,0]
  window.dx=dx;window.dy=dy;window.delta=null
  Object.defineProperties(e,{movementX:{value:dx},movementY:{value:dy}})
 },true)
})
const key=k=>p.keyboard.press(k)
const menu=k=>'#portada [data-id="'+k+'"]'
const cursor=()=>p.locator('#cursorJuego').boundingBox()
const mirada=()=>p.evaluate(()=>[lab.ctrl.player.yaw,lab.ctrl.player.pitch])
async function mover(x,y){
 const c=await cursor()
 assert.ok(c,'Falta el cursor del juego')
 await p.evaluate(delta=>window.delta=delta,[Math.round(x-c.x),Math.round(y-c.y)])
 await p.mouse.move(300,200)
 await p.waitForFunction(()=>!window.delta)
 await p.evaluate(()=>new Promise(requestAnimationFrame))
}
// Medir el vértice del dibujo y no sólo el rectángulo que lo contiene.
async function verificarPunta(id){
 const estado=await p.evaluate(()=>{
  const flecha=document.querySelector('#cursorJuego path')
  const punta=flecha.getPointAtLength(0).matrixTransform(flecha.getScreenCTM())
  const caja=document.getElementById('cursorJuego').getBoundingClientRect()
  const bajo=document.elementFromPoint(punta.x,punta.y)?.closest('button')
  return {error:Math.hypot(punta.x-caja.x,punta.y-caja.y),bajo:bajo?.dataset.id,
   sobre:document.querySelector('[data-puntero-juego]')?.dataset.id,
   marcado:document.querySelector('#letras .elegida')?.dataset.id}
 })
 assert.ok(estado.error<.01,'La punta se desplazó '+estado.error+' px')
 assert.equal(estado.bajo,id)
 assert.equal(estado.sobre,id)
 assert.equal(estado.marcado,id)
}
async function clic(selector){
 const caja=await p.locator(selector).boundingBox()
 assert.ok(caja,selector)
 await mover(caja.x+caja.width/2,caja.y+caja.height/2)
 await p.mouse.down();await p.mouse.up()
}
const esperar=()=>p.locator('#germinando').waitFor({state:'hidden'})
try{
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>window.lab)
 await esperar()
 await p.click(menu('libre'));await esperar()
 await p.waitForFunction(()=>document.pointerLockElement)
 const antes=await mirada()
 await key('p')
 await p.waitForSelector('#cursorJuego')
 await mover(-500,1400)
 const borde=await cursor()
 assert.equal(borde.x,0);assert.equal(borde.y,647)
 // Fuera por un píxel, dentro por un píxel y salto a la fila vecina.
 const ajustes=await p.locator(menu('ajustes')).boundingBox()
 const fila=Math.floor(ajustes.y+ajustes.height/2)
 await mover(Math.floor(ajustes.x)-1,fila);await verificarPunta(undefined)
 await mover(Math.ceil(ajustes.x)+1,fila);await verificarPunta('ajustes')
 await mover(100,98);await verificarPunta(undefined)
 const tutorial=await p.locator(menu('tutorial')).boundingBox()
 await mover(576,Math.floor(tutorial.y+tutorial.height)-1);await verificarPunta('tutorial')
 await mover(576,Math.ceil(ajustes.y)+1);await verificarPunta('ajustes')
 await p.mouse.down();await p.mouse.up()
 await clic(menu('video'))
 const barra=await p.locator('[data-clave=calidad]').boundingBox()
 await mover(barra.x+9,barra.y+6);await p.mouse.down()
 await mover(barra.x+barra.width-8,barra.y+6);await p.mouse.up()
 assert.ok(await p.locator('[data-clave=calidad]').inputValue()>95)
 await clic(menu('volver'));await clic(menu('volver'));await clic(menu('seguir'))
 await p.waitForSelector('#cursorJuego',{state:'detached'})
 assert.deepEqual(await mirada(),antes)
 await p.mouse.down({button:'middle'});await p.mouse.up({button:'middle'})
 await p.waitForSelector('#cursorJuego')
 await mover(250,150);await p.mouse.wheel(0,100);await key('q')
 assert.deepEqual(await mirada(),antes)
 await key('f')
 await p.waitForSelector('#cursorJuego')
 await clic('#ritmo')
 await clic('[popover] button:nth-child(2)')
 assert.equal(await p.locator('#ritmo').inputValue(),'.5')
 await clic('#cerrarMeson')
 assert.deepEqual(await p.evaluate(()=>cambios),[true])
 await key('b')
 const banco=p.frameLocator('#bancoJuego iframe')
 const maceta=banco.locator('#cultivoR')
 await maceta.waitFor()
 const r=await maceta.boundingBox()
 await mover(r.x+r.width/2,r.y+r.height/2);await p.mouse.down()
 await mover(r.x+r.width/2+40,r.y+r.height/2);await p.mouse.up()
 await clic('#bancoJuego > div > button')
 await p.waitForSelector('#bancoJuego',{state:'detached'})
 assert.deepEqual(await p.evaluate(()=>cambios),[true])
 await key('p');await clic(menu('inicio'))
 await p.waitForFunction(()=>!document.pointerLockElement)
 console.log('Pausa, ajustes, rueda, práctica y regreso a portada')
 await p.click(menu('campanas'));await p.click(menu('espacio1'))
 await p.fill('#nombreLocal','Jacintos');await p.click(menu('firma'));await p.click(menu('confirmar'))
 await p.waitForSelector('#cursorJuego')
 await p.fill('#vestidor input[name=nombre]','Catalina')
 await clic('#vestidor [data-persona=confirmar]');await esperar()
 await p.waitForFunction(()=>lab.mundo.prologo.modal==='pc')
 const punto=await p.evaluate(()=>{
  const {camera,T,mundo}=lab
  const v=mundo.prologo.pc.pantalla.localToWorld(new T.Vector3((815/1260-.5)*.3528,(.5-681/750)*.21,0)).project(camera)
  return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
 })
 const mano=()=>p.evaluate(()=>lab.mundo.ctx.canvas.style.cursor)
 await mover(Math.floor(punto[0])-1,punto[1])
 assert.notEqual(await mano(),'pointer')
 await p.mouse.down();await p.mouse.up()
 assert.equal(await p.evaluate(()=>lab.mundo.prologo.modal),'pc')
 await mover(Math.ceil(punto[0])+1,punto[1])
 assert.equal(await mano(),'pointer')
 // El primer correo también tiene que volver a dibujar el hover.
 await p.evaluate(()=>lab.mundo.prologo.paso(1/60))
 await p.mouse.down();await p.mouse.up()
 await p.waitForFunction(()=>!lab.mundo.enModal)
 await p.waitForSelector('#cursorJuego',{state:'detached'})
 await key('Tab');await p.waitForSelector('#misionesDia[open]')
 await clic('#misionesDia button')
 await p.waitForFunction(()=>!lab.mundo.enModal)
 assert.deepEqual(await p.evaluate(()=>cambios),[true,false,true])
 // La mirada vuelve con el primer movimiento, sin otro botón.
 const inicial=await mirada()
 await p.evaluate(()=>window.delta=[34,13])
 await p.mouse.move(350,240)
 await p.waitForFunction(()=>!window.delta)
 assert.notDeepEqual(await mirada(),inicial)
 await p.evaluate(()=>document.exitPointerLock())
 await p.waitForSelector(menu('seguir'))
 await p.click(menu('seguir'))
 await p.waitForFunction(()=>document.pointerLockElement)
 await p.waitForSelector('#cursorJuego',{state:'detached'})
 assert.deepEqual(errores,[])
 console.log('Vestidor, notebook, misiones y recuperación de captura')
}finally{await browser.close()}
