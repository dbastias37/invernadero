import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({offline:true,viewport:{width:640,height:400}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())})
 await p.goto(pathToFileURL(resolve('dist/test.html')).href+'#recorrido')
 await p.waitForFunction(()=>window.lab)
 const key=k=>p.keyboard.press(k)
 async function photo(id){
  console.log(id);if(process.env.CAPTURAS)await p.screenshot({path:resolve('dist/'+id+'.jpg'),quality:90})
 }
 for(const [id,accion] of [['vivero-0','maceta'],['pala','sacar'],['regadera','regar'],['spray','pulverizar']]){
  await p.evaluate(id=>{
   lab.ctrl.cancel();lab.ctrl.begin(lab.objects.get(id));lab.draw()
   window.antes=lab.ctrl.moving.node
  },id)
  await p.waitForTimeout(320)
  await photo('juego-'+id)
  await key('f')
  await p.waitForFunction(id=>lab.meson.abierto&&lab.meson.actual===id&&lab.meson.tiempo>0,accion)
  assert.equal(await p.evaluate(()=>lab.ctrl.moving.node===antes),true)
  if(id!=='vivero-0')assert.ok(await p.evaluate(()=>antes.parent!==lab.ctrl.arms.spin))
  await key('2')
  await p.waitForTimeout(250)
  await photo('meson-'+id)
  await key('Escape')
  assert.ok(await p.evaluate(()=>!lab.meson.abierto&&antes.parent===lab.ctrl.arms.spin&&lab.ctrl.moving.node===antes))
  await key('r');await p.waitForTimeout(200);assert.ok(await p.evaluate(()=>lab.ctrl.turning))
  await key('r');await key('Escape')
  assert.ok(await p.evaluate(()=>!lab.ctrl.moving))
 }
 await key('f')
 await p.click('#reiniciar')
 await p.waitForFunction(()=>lab.meson.actual==='cinta'&&lab.meson.tiempo>0)
 await key('1')
 await key('ArrowRight')
 await p.waitForFunction(()=>lab.meson.actual==='caja'&&lab.meson.tiempo>0)
 for(let id of ['tijera','palanca','pellizcar','cinta']){
  await p.selectOption('#accion',id)
  await p.waitForFunction(id=>lab.meson.actual===id&&lab.meson.tiempo>0,id)
  await photo('accion-'+id)
 }
 await key('Escape')
 assert.ok(await p.evaluate(()=>!lab.meson.abierto))
 await p.goto(pathToFileURL(resolve('dist/Invernadero.html')).href)
 await p.click('[data-id=libre]');await p.waitForSelector('#germinando',{state:'hidden'});await p.keyboard.press('f')
 await p.waitForFunction(()=>document.querySelector('#avance').style.width==='100%')
 await p.selectOption('#accion','tijera')
 await p.click('#exterior')
 await p.click('#cerrarMeson')
 assert.ok(await p.locator('#herramientas').isHidden())
 assert.deepEqual(errors,[])
 console.log('Mesón, continuidad de las herramientas, cambio de cámara, giro y salida sin conexión OK')
}finally{await browser.close()}
