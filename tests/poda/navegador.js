// BROWSER=/ruta/a/chromium node tests/poda/navegador.js tras node build.js --test
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {cuidar} from '../../src/cuidados/motor.js'
import {iniciarLlamado} from '../../src/agenda/vecinos.js'
import {diaDePoda} from '../../src/aereas/practica.js'
import {avanzarPoda,dia} from '../../src/poda/formacion.js'

const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1280,height:720}}),errores=[]
 p.on('console',m=>{if(m.type()==='error')errores.push(m.text().slice(0,350))})
 p.on('pageerror',err=>{errores.push(err.message);console.error(err.stack)})
 p.setDefaultTimeout(45000)
 const partida=diaDePoda()
 partida.campana.id='prueba-tijeras'
 iniciarLlamado(partida.vivero,1)
 assert.ok(cuidar(partida.vivero,{lugar:'vecinal',accion:'recibir',id:partida.vivero.vecinal.visita.id}).mensaje)
 await p.addInitScript(estado=>{
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:80}))
  if(!localStorage.getItem('invernadero.campana.v1'))localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
  requestAnimationFrame(function pausa(){
   if(!window.lab){requestAnimationFrame(pausa);return}
   lab.paused=true;lab.renderer.shadowMap.enabled=false
  })
 },partida)
 const visor=p.locator('#poda')
 const estado=()=>p.evaluate(()=>lab.juego.leer().vivero)
 const ver=()=>p.evaluate(()=>lab.mundo.aereas.poda.dibujar())
 const foto=async(nombre,mundo=false)=>{
  if(!process.env.CAPTURAS)return
  if(mundo)await p.evaluate(()=>lab.draw(.01))
  await p.screenshot({path:process.env.CAPTURAS+'/'+nombre+'.jpg',quality:94})
 }
 const entrar=async()=>{
  await p.goto(pathToFileURL('dist/test.html').href)
  await p.waitForFunction(()=>window.lab)
  const espera=()=>p.locator('#germinando').waitFor({state:'hidden'})
  await espera()
  await p.locator('[data-id=campanas]').click()
  await p.locator('[data-id=espacio1]').click()
  await espera()
  await p.evaluate(()=>{
   const {mundo,ctrl,scene}=lab
   mundo.aereas.herramientas()[0][3]()
   window.mirar=(x,z,a,y,c)=>{
    Object.assign(ctrl.player,{x,z,bob:0,side:0})
    mundo.ctx.mirar(a,y,c);scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.02)
    return mundo.pista().texto
   }
  })
 }
 async function abrir(){
  await p.keyboard.press('e')
  await visor.waitFor()
  assert.ok(await ver())
 }
 await entrar()
 const rescate=await p.evaluate(()=>mirar(19,8.95,18.657,.838,7.85))
 assert.match(rescate,/Podar/)
 await foto('tijera',true)
 await abrir()
 assert.match(await visor.locator('em').innerText(),/vecinal/)
 await foto('paciente')
 await visor.locator('.buscar').click()
 await ver()
 assert.match(await visor.locator('strong').innerText(),/seca/)
 await foto('seleccion')
 for(const viewport of [{width:844,height:390},{width:390,height:844}]){
  await p.setViewportSize(viewport)
  await p.evaluate(()=>new Promise(requestAnimationFrame))
  await ver()
  await foto('seleccion'+viewport.width)
  const boton=await visor.locator('.corte').boundingBox()
  assert.ok(boton.x>0&&boton.x+boton.width<=viewport.width&&boton.y+boton.height<=viewport.height)
 }
 await p.setViewportSize({width:1280,height:720})
 await p.evaluate(()=>new Promise(requestAnimationFrame))
 await p.evaluate(()=>lab.mundo.ctx.prefs.quieto=false)
 await p.keyboard.press('e')
 await ver()
 await p.waitForTimeout(520)
 await ver()
 await p.evaluate(()=>lab.mundo.ctx.prefs.quieto=true)
 let r=(await estado()).vecinal.paciente
 assert.equal(r.salud,82);assert.equal(r.cuarentena,true)
 assert.deepEqual(r.hojasCortadas,['h0'])
 await foto('corte')
 await p.keyboard.press('Escape')
 await p.evaluate(()=>lab.mundo.paso(.02))
 assert.match(await p.evaluate(()=>mirar(4.25,5.58,4.25,1.67,4.27)),/Podar/)
 await abrir()
 await foto('guia')
 await visor.locator('[data-modo=hojas]').click()
 await p.keyboard.press('ArrowRight')
 await ver()
 await visor.locator('.corte').click()
 await ver()
 assert.equal((await estado()).plantas['aerea-1-0'].hojasCortadas.length,1)
 await visor.locator('[data-modo=tramos]').click()
 await ver()
 const zona=await p.evaluate(()=>{
  const el=document.querySelector('#poda')
  for(let y=220;y<570;y+=12)for(let x=485;x<805;x+=12){
   el.dispatchEvent(new PointerEvent('pointermove',{clientX:x,clientY:y}))
   if(el.classList.contains('elegida'))return {x,y}
  }
 })
 assert.ok(zona)
 await p.mouse.click(zona.x,zona.y)
 await ver()
 await p.keyboard.press('e')
 assert.ok((await estado()).plantas['aerea-1-0'].podas)
 await p.keyboard.press('Escape')
 const titular=await p.evaluate(()=>{
  const q=lab.vivero.posicion('sector-3')
  return mirar(q.x,q.z+.84,q.x,q.y+.09,q.z)
 })
 assert.match(titular,/Podar/)
 await abrir()
 await foto('bancal')
 const punto=await p.evaluate(()=>{
  const el=document.querySelector('#poda')
  for(let y=180;y<555;y+=10)for(let x=500;x<785;x+=10){
   el.dispatchEvent(new PointerEvent('pointermove',{clientX:x,clientY:y}))
   if(el.classList.contains('elegida'))return {x,y}
  }
 })
 assert.ok(punto)
 await p.mouse.click(punto.x,punto.y)
 await ver()
 await p.keyboard.press('e')
 await ver()
 assert.equal((await estado()).plantas['sector-3'].hojasCortadas.length,1)
 await p.keyboard.press('Escape')
 // Un tagete del mismo bancal, sin tocar ni simular las hojas con el DOM.
 const tagete=await p.evaluate(()=>{
  const q=lab.vivero.posicion('sector-2')
  return mirar(q.x,q.z+.84,q.x,q.y+.17,q.z)
 })
 assert.match(tagete,/Tagete/i)
 await abrir()
 await visor.locator('[data-modo=formar]').click()
 await ver()
 assert.match(await visor.locator('strong').innerText(),/apical/)
 await visor.locator('[data-n="1"]').click()
 await ver()
 await foto('apical')
 for(const viewport of [{width:844,height:390},{width:390,height:844}]){
  await p.setViewportSize(viewport)
  await p.evaluate(()=>new Promise(requestAnimationFrame))
  await ver()
  await foto('apical'+viewport.width)
  const boton=await visor.locator('.corte').boundingBox()
  assert.ok(boton.x>0&&boton.x+boton.width<=viewport.width&&boton.y+boton.height<=viewport.height)
 }
 await p.setViewportSize({width:1280,height:720})
 await p.evaluate(()=>new Promise(requestAnimationFrame))
 await ver()
 await p.keyboard.press('e')
 await ver()
 assert.equal((await estado()).plantas['sector-2'].formacion.cortes.a.n,1)
 await visor.locator('.nudos button').first().click()
 await ver()
 assert.match(await visor.locator('output').innerText(),/Estrés tras el corte/)
 await visor.locator('.corte').click()
 await ver()
 const corte=await estado(),podada=corte.plantas['sector-2']
 assert.ok(podada.cargaPoda>32)
 assert.equal(podada.formacion.total,2)
 await foto('rebaje')
 await p.keyboard.press('Escape')
 await entrar()
 const guardada=await estado()
 assert.deepEqual(guardada.vecinal.paciente.hojasCortadas,['h0'])
 assert.ok(guardada.plantas['aerea-1-0'].podas)
 assert.equal(guardada.plantas['sector-3'].hojasCortadas.length,1)
 // Al volver a entrar, la campaña simula los segundos de ausencia con la
 // humedad y luz de la tienda. Sólo pueden cambiar los campos de avance.
 const recargada=guardada.plantas['sector-2']
 const paso=(podada.cargaPoda-recargada.cargaPoda)*dia/38
 assert.ok(paso>=0&&paso<=guardada.segundos-corte.segundos+1e-6)
 avanzarPoda(podada,paso)
 for(const k of ['reloj','ensanche']){
  assert.ok(Math.abs(podada.formacion[k]-recargada.formacion[k])<1e-8,k)
  podada.formacion[k]=recargada.formacion[k]
 }
 assert.deepEqual(recargada.formacion,podada.formacion)
 assert.deepEqual(errores,[])
 console.log('Carro, poda sanitaria, ápice y laterales, tijeras, hojas y tramos colgantes, clic sobre bancal, guardado y recarga correctos.')
}finally{await b.close()}
