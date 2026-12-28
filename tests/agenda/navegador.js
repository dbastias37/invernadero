// BROWSER=/ruta/a/chromium node tests/agenda/navegador.js tras node build.js --test
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {conCarro} from './carro.js'
import {semillero} from '../campana/avanzada.js'

const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1366,height:768}})
 p.setDefaultTimeout(90000)
 const errores=[]
 p.on('pageerror',err=>{errores.push(err.message);console.error(err.stack)})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errores.push(r.url())})
 await p.addInitScript(dato=>{
  // Clics en coordenadas del DOM. La captura relativa se prueba en acceso/puntero.js.
  HTMLCanvasElement.prototype.requestPointerLock=undefined
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:75}))
  if(!localStorage.getItem('invernadero.campana.v1'))localStorage.setItem('invernadero.campana.v1',dato)
  requestAnimationFrame(function pausa(){
   if(!window.lab){requestAnimationFrame(pausa);return}
   lab.paused=true;lab.renderer.shadowMap.enabled=false
  })
 },conCarro(semillero).almacen.dato)
 const esperar=()=>p.locator('#germinando').waitFor({state:'hidden'})
 const agenda=p.locator('#agendaLocal')
 const pulsar=k=>agenda.locator('[data-orden="'+k+'"]').click()
 const elegir=n=>agenda.locator('[data-dia="'+n+'"]').click()
 const estado=()=>p.evaluate(()=>lab.juego.leer())
 const foto=async k=>{if(process.env.CAPTURAS)await p.screenshot({path:'dist/agenda-'+k+'.png'})}
 async function entrar(){
  await p.goto(pathToFileURL('dist/test.html').href)
  await p.waitForFunction(()=>window.lab)
  await esperar()
  await p.locator('[data-id=campanas]').click()
  await p.locator('[data-id=espacio1]').click()
  await esperar()
  const pista=await p.evaluate(()=>{
   const {ctrl,mundo,scene}=lab
   Object.assign(ctrl.player,{x:6.95,z:2.8,bob:0,side:0})
   mundo.ctx.mirar(8.36,1.62,2.8)
   scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.01)
   return mundo.pista().texto
  })
  assert.match(pista,/Agenda de la florería/)
  if(process.env.CAPTURAS)await p.evaluate(()=>lab.draw(.01))
 }
 await entrar()
 await p.keyboard.press('e')
 await agenda.waitFor()
 assert.equal(await agenda.locator('[data-dia]').count(),31)
 assert.match(await agenda.locator('[aria-current=date]').getAttribute('title'),/Tú estás aquí/)
 await foto('enero')
 for(const [dia,tipo] of [[4,'vecinal'],[8,'retiro'],[9,'pedido'],[15,'nocturna'],[20,'rebajas']]){
  await elegir(dia)
  await pulsar(tipo)
  if(tipo==='retiro')await agenda.locator('[name=cantidad]').selectOption('2')
  await pulsar('guardar')
  assert.equal(await agenda.locator('.mensaje.error').count(),0)
 }
 await pulsar('hoy')
 await foto('programada')
 await elegir(8);await pulsar('mover-0');await pulsar('siguiente')
 assert.equal(await agenda.locator('[data-dia]').count(),28)
 await elegir(34);await pulsar('guardar')
 assert.ok((await estado()).mercado.encargos.some(q=>q.diaCita===34&&q.n===2))
 await pulsar('hoy');await pulsar('vecinal');await pulsar('guardar')
 assert.ok((await estado()).vivero.vecinal.visita)
 assert.equal((await estado()).vivero.vecinal.paciente,null)
 await foto('carro')
 await p.keyboard.press('Escape')
 await agenda.waitFor({state:'hidden'})
 await p.waitForFunction(()=>!lab.mundo.enModal)
 if(process.env.CAPTURAS)await p.evaluate(()=>{lab.mundo.paso(.01);lab.draw(.01)})
 await foto('ventanal')
 await entrar()
 await p.mouse.click(683,384)
 await agenda.waitFor()
 assert.equal((await estado()).agenda.eventos[4].tipo,'vecinal')
 await elegir(4);await pulsar('borrar');await pulsar('guardar')
 assert.equal((await estado()).agenda.eventos[4],undefined)
 await p.setViewportSize({width:844,height:390})
 await elegir(5)
 await foto('movil')
 await pulsar('vecinal');await pulsar('guardar')
 assert.equal((await estado()).agenda.eventos[5].tipo,'vecinal')
 await p.setViewportSize({width:390,height:844})
 await elegir(9)
 await foto('vertical')
 await pulsar('quitar-0');await pulsar('guardar')
 assert.equal((await estado()).mercado.encargos.length,1)
 await pulsar('cerrar')
 await p.waitForFunction(()=>!lab.mundo.enModal)
 await p.evaluate(dato=>localStorage.setItem('invernadero.campana.v1',dato),semillero().almacen.dato)
 await p.setViewportSize({width:1366,height:768})
 await entrar()
 await p.keyboard.press('e')
 await agenda.waitFor()
 const reserva=agenda.locator('[data-orden=vecinal]')
 assert.ok(await reserva.isDisabled())
 assert.match(await reserva.innerText(),/carro.*Cuidados/i)
 assert.ok(await agenda.locator('[data-orden=rebajas]').isEnabled())
 await foto('sin-carro')
 assert.deepEqual(errores,[])
 console.log('Agenda · ventanal, teclado, clic, fechas, carro, citas, eventos, recarga y pantalla móvil correctos')
}finally{await b.close()}
