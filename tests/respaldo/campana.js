// Construye con node build.js --test y ejecuta BROWSER=/tmp/chromium node tests/respaldo/campana.js.
// Simula los movimientos relativos del mouse con el bucle gráfico pausado.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 const p=await b.newPage({viewport:{width:1152,height:648},offline:true,reducedMotion:'reduce'})
 const errores=[]
 p.on('pageerror',e=>errores.push(e.message))
 await p.addInitScript(()=>{
  requestAnimationFrame(function pausa(){
   if(!window.lab){requestAnimationFrame(pausa);return}
   lab.paused=true
   lab.renderer.shadowMap.enabled=false
  })
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({calidad:50,teclas:{},quieto:true}))
 })
 const esperar=()=>p.locator('#germinando').waitFor({state:'hidden'})
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>window.lab)
 await esperar()
 const tecla=k=>p.keyboard.press(k)
 const menu=k=>p.locator('#portada [data-id="'+k+'"]').click()
 await menu('nueva')
 await p.fill('#nombreLocal','Archivo del Vivero')
 await menu('tiporomance')
 await menu('firma')
 await menu('confirmar')
 await p.fill('#vestidor input[name=nombre]','Catalina Paz')
 await p.locator('#vestidor [data-persona="confirmar"]').click()
 await esperar()
 await p.waitForFunction(()=>lab.mundo.ctx.enModal)
 await tecla('r')
 await tecla('Enter')
 await p.waitForFunction(()=>!lab.mundo.ctx.enModal)
 await tecla('e')
 await p.waitForFunction(()=>lab.mundo.ctx.enModal)
 await tecla('a')
 await tecla('2')
 await p.locator('.cata-tel [data-elige="1"]').click()
 await tecla('Enter')
 await p.waitForFunction(()=>!lab.mundo.ctx.enModal)
 const id=await p.evaluate(()=>lab.juego.leer().id)
 const apuntar=async(z,dy)=>p.evaluate(([z,dy])=>{
  const {ctrl,mundo,scene}=lab
  Object.assign(ctrl.player,{x:10.05,z:3.10,bob:0,side:0})
  mundo.ctx.mirar(8.61,1.55,z)
  scene.updateMatrixWorld(true);ctrl.update();mundo.paso(1/60)
  const texto=mundo.pista().texto
  if(dy!==0){
   const c=document.querySelector('canvas')
   c.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
   window.dispatchEvent(new MouseEvent('mousemove',{movementY:dy,bubbles:true}))
   mundo.paso(.016)
   window.dispatchEvent(new MouseEvent('mouseup',{button:0,bubbles:true}))
  }
  return texto
 },[z,dy])
 const descarga=p.waitForEvent('download',{timeout:6000})
 assert.match(await apuntar(3.26,-118),/Descargar/)
 const json=await descarga
 const file=await json.path()
 assert.ok(file)
 const selector=p.waitForEvent('filechooser',{timeout:6000})
 assert.match(await apuntar(2.94,118),/Elegir/)
 const input=await selector
 await input.setFiles(file)
 await p.waitForFunction(()=>!lab.mundo.ctx.enModal)
 const a=await apuntar(2.94,0)
 assert.match(a,/Confirmar/)
 const recarga=p.waitForEvent('load',{timeout:30000})
 await apuntar(2.94,-166).catch(()=>{})
 await recarga
 await p.waitForFunction(()=>window.lab)
 await esperar()
 const resultado=await p.evaluate(()=>lab.juego.leer())
 assert.notEqual(resultado.id,id)
 assert.equal(resultado.nombre,'Archivo del Vivero')
 async function restaurar(z){
  await p.evaluate(()=>lab.ir('continuar'))
  await esperar()
  const mensaje=await apuntar(z,116)
  if(!mensaje)throw Error('Disco no visible')
  assert.match(await apuntar(z,0),/Confirmar/)
  const regreso=p.waitForEvent('load')
  await apuntar(z,-162).catch(()=>{})
  await regreso
  await p.waitForFunction(()=>window.lab)
  await esperar()
  return p.evaluate(()=>lab.juego.leer())
 }
 const muestra=await restaurar(2.58)
 assert.equal(muestra.dia,4)
 assert.equal(muestra.hitos.grupos,2)
 assert.equal(muestra.hitos.jornadas,3)
 assert.equal(Object.keys(muestra.vivero.plantas).filter(k=>k.startsWith('sector-')).length,6)
 await p.evaluate(()=>lab.ir('continuar'))
 await esperar()
 assert.equal(await p.evaluate(()=>lab.vivero.mundo.vistos.size),8)
 const reponer=()=>p.evaluate(dy=>{
  const {ctrl,mundo}=lab
  Object.assign(ctrl.player,{x:10.05,z:3.1,bob:0,side:0})
  mundo.ctx.mirar(8.61,1.352,3.1);ctrl.update();mundo.paso(.02)
  const t=mundo.pista().texto
  mundo.ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
  window.dispatchEvent(new MouseEvent('mousemove',{movementY:dy}))
  window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
  return t
 },116)
 assert.match(await reponer(),/Recuperar/)
 const volver=p.waitForEvent('load')
 await p.evaluate(()=>{
  const {mundo}=lab
  mundo.ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
  window.dispatchEvent(new MouseEvent('mousemove',{movementY:-160}))
  window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
 }).catch(()=>{})
 await volver;await p.waitForFunction(()=>window.lab)
 assert.equal(await p.evaluate(()=>lab.juego.leer().nombre),resultado.nombre)
 assert.deepEqual(errores,[])
 console.log('Archivo de campaña · descarga, lectura y restauración superadas')
} finally {await b.close()}
