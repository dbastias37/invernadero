// node build.js --test && node tests/menu/pantalla.js
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {cine} from '../../src/menu/pantalla.js'

const navegador=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const p=await navegador.newPage({offline:true,reducedMotion:'reduce',viewport:{width:960,height:540}})
 p.setDefaultTimeout(120000)
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.message)})
 p.on('console',m=>{if(m.type()==='error'){errores.push(m.text());console.error(m.text())}})
 await p.addInitScript(()=>{
  let motor
  Object.defineProperty(window,'lab',{get:()=>motor,set:v=>{motor=v;v.paused=true}})
 })
 await p.goto(pathToFileURL('dist/test.html').href+'#recorrido')
 await p.waitForFunction(()=>window.lab)
 const boton=id=>p.locator('#letras [data-id="'+id+'"]').click()
 const valor=id=>p.locator('#letras [data-clave="'+id+'"]')
 const guardado=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('invernadero.preferencias.v2')))
 const pausa=await p.evaluate(()=>{
  lab.accion('Escape')
  return lab.clock.natural
 })
 await boton('ajustes');await boton('video')
 assert.equal(await p.locator('#pixeles').textContent(),'960 x 540 px')
 await boton('menosPixeles')
 assert.equal(await p.locator('#pixeles').textContent(),'853 x 480 px')
 await boton('masPixeles')
 assert.equal(await p.locator('#pixeles').textContent(),'960 x 540 px')
 await valor('calidad').press('Home')
 assert.equal(await p.locator('#pixeles').textContent(),'480 x 270 px')
 await valor('fps').press('ArrowRight')
 assert.equal((await guardado()).fps,75)
 await valor('fps').press('End')
 assert.equal((await guardado()).fps,0)
 await valor('fps').press('Home')
 await boton('mostrarFPS')
 await boton('protegerFPS')
 const config=await guardado()
 assert.equal(config.fps,30)
 assert.equal(config.mostrarFPS,true)
 assert.equal(config.protegerFPS,false)
 await p.setViewportSize({width:800,height:450})
 await p.waitForFunction(()=>document.getElementById('pixeles').textContent==='400 x 225 px')
 await boton('filtros')
 assert.equal(await p.locator('#letras input').count(),5)
 await boton('cine')
 const datos=await guardado()
 for(const [id,v] of Object.entries(cine)){
  assert.equal(datos[id],v)
  assert.equal(await valor(id).inputValue(),String(v))
 }
 await boton('sinFiltros')
 assert.equal(await p.evaluate(()=>lab.filtros.activos),false)
 // Un patrón fijo con un borde iluminado permite medir cada efecto sin
 // confundirlo con el viento, el reloj o la posición de los vecinos.
 const datosGL=await p.evaluate(()=>{
  const {renderer:r,filtros,mundo}=lab,gl=r.getContext(),prefs=mundo.ctx.prefs
  const tomas=[],copiar=r.copyFramebufferToTexture.bind(r)
  let copias=0
  r.copyFramebufferToTexture=(...a)=>{copias++;copiar(...a)}
  const base=r.info.memory.textures
  const muestra=new Uint8Array(400*225*4)
  const canal=(x,y=112,c=0)=>muestra[4*(400*y+x)+c]
  for(const id of [null,'grano','bloom','colorido','nitidez','vineta',null]){
   if(id)prefs[id]=100
   filtros.ajustar()
   gl.clearColor(.25,.45,.35,1);gl.clear(gl.COLOR_BUFFER_BIT)
   gl.enable(gl.SCISSOR_TEST);gl.scissor(240,72,80,80)
   gl.clearColor(1,1,.91,1);gl.clear(gl.COLOR_BUFFER_BIT)
   gl.disable(gl.SCISSOR_TEST)
   const inicio=copias
   filtros.aplicar(0)
   gl.readPixels(0,0,400,225,gl.RGBA,gl.UNSIGNED_BYTE,muestra)
   const grises=new Set()
   for(let i=100;i<200;i++)grises.add(canal(i))
   tomas.push({centro:canal(200),verde:canal(200,112,1),esquina:canal(2,2),borde:canal(239),
    ruido:grises.size,copias:copias-inicio,extra:r.info.memory.textures-base})
   if(id)prefs[id]=0
  }
  gl.clearColor(0,0,0,1)
  r.copyFramebufferToTexture=copiar
  return {tomas,error:gl.getError()}
 })
 const [original,grano,bloom,color,nitidez,vineta,fin]=datosGL.tomas
 assert.equal(datosGL.error,0)
 assert.deepEqual(original,fin)
 assert.equal(original.copias,0)
 assert.equal(fin.extra,0)
 assert.equal(grano.copias,0)
 assert.equal(vineta.copias,0)
 assert.equal(bloom.copias,1)
 assert.ok(grano.ruido>10)
 assert.ok(bloom.borde>original.borde+10)
 assert.ok(color.verde>original.verde&&color.centro<original.centro)
 assert.ok(nitidez.borde<original.borde&&nitidez.centro===original.centro)
 assert.ok(vineta.esquina<original.esquina&&vineta.centro===original.centro)
 console.log('Cinco filtros comprobados por píxeles. Sin filtros, cero copias y cero texturas extra.')
 await boton('cine')
 await p.evaluate(()=>{
  const {renderer:r,scene}=lab
  const render=r.render.bind(r)
  window.tomas={escena:0,filtros:0}
  r.render=(s,c)=>{if(s===scene)tomas.escena++;else tomas.filtros++;render(s,c)}
  lab.paused=false
 })
 await p.waitForFunction(()=>tomas.filtros>=2)
 await valor('nitidez').press('ArrowRight')
 await p.waitForFunction(()=>tomas.filtros>=3)
 assert.equal(await p.evaluate(()=>tomas.escena),1)
 assert.equal(await p.evaluate(()=>lab.clock.natural),pausa)
 assert.equal((await guardado()).nitidez,cine.nitidez+1)
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>lab.menu.pagina),'video')
 await boton('volver');await boton('volver');await boton('seguir')
 await p.waitForFunction(()=>!document.querySelector('#fpsJuego').hidden)
 assert.match(await p.locator('#fpsJuego').textContent(),/\d+ FPS/)
 await p.reload()
 await p.waitForFunction(()=>window.lab)
 const prefs=await p.evaluate(()=>lab.mundo.ctx.prefs)
 assert.equal(prefs.nitidez,cine.nitidez+1)
 assert.equal(prefs.calidad,50)
 assert.equal(prefs.fps,30)
 assert.equal(prefs.mostrarFPS,true)
 assert.equal(prefs.protegerFPS,false)
 assert.deepEqual(errores,[])
 console.log('Configuración, teclado, resolución, pausa, reloj, contador y persistencia OK')
}finally{await navegador.close()}
