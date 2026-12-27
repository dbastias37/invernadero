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
 await menu('campanas');await menu('espacio1')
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
 assert.equal(await p.evaluate(()=>lab.mundo.prologo.catalogo.escritorio.app),'Insumos')
 await tecla('Escape')
 await p.waitForFunction(()=>!lab.mundo.ctx.enModal)
 const id=await p.evaluate(()=>lab.juego.leer().id)

 const archivo=async()=>{
  await p.evaluate(()=>{
   const {ctrl,mundo,draw,T,camera,scene}=lab,{ctx}=mundo
   const panel=mundo.prologo.pc.pantalla
   const q=panel.localToWorld(new T.Vector3()),lugar=panel.localToWorld(new T.Vector3(0,0,.99))
   Object.assign(ctrl.player,{x:lugar.x,z:lugar.z,bob:0,side:0})
   ctx.mirar(q.x,q.y,q.z)
   scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.02)
   mundo.tecla('KeyE',{});draw()
   if(!mundo.enModal)throw Error('No abre el notebook')
   window.pcArchivo=(x,y)=>{
    const {width,height}=panel.geometry.parameters
    const v=panel.localToWorld(new T.Vector3((x/1260-.5)*width,(.5-(44+y*650/750)/750)*height,0)).project(camera)
    const r=ctx.canvas.getBoundingClientRect()
    return [r.left+(v.x+1)*r.width/2,r.top+(1-v.y)*r.height/2]
   }
  })
  await tecla('g')
 }
 const clicar=async(x,y)=>{
  const punto=await p.evaluate(([x,y])=>window.pcArchivo(x,y),[x,y])
  await p.mouse.click(...punto)
 }
 const confirmar=async()=>{
  const recarga=p.waitForEvent('load',{timeout:30000})
  await clicar(560,543)
  await recarga
  await p.waitForFunction(()=>window.lab)
  await esperar()
  await menu('campanas');await menu('espacio1');await esperar()
  return p.evaluate(()=>lab.juego.leer())
 }
 await archivo()
 const descarga=p.waitForEvent('download',{timeout:10000})
 await clicar(184,305)
 const file=await (await descarga).path()
 assert.ok(file)
 const selector=p.waitForEvent('filechooser',{timeout:10000})
 await clicar(184,404)
 const input=await selector
 await input.setFiles(file)
 await p.waitForFunction(()=>!document.querySelector('input[type=file]'))
 const resultado=await confirmar()
 assert.notEqual(resultado.id,id)
 assert.equal(resultado.nombre,'Archivo del Vivero')
 await archivo()
 await clicar(184,590)
 const muestra=await confirmar()
 assert.equal(muestra.dia,4)
 assert.equal(muestra.hitos.grupos,2)
 assert.equal(muestra.hitos.jornadas,3)
 assert.equal(Object.keys(muestra.vivero.plantas).filter(k=>k.startsWith('sector-')).length,6)
 assert.equal(await p.evaluate(()=>lab.vivero.mundo.vistos.size),8)
 await archivo();await clicar(184,499)
 const vuelta=await confirmar()
 assert.equal(vuelta.nombre,resultado.nombre)
 assert.deepEqual(errores,[])
 console.log('Archivo del notebook · Descarga, importación, ensayo de día 4 y recuperación superados')
} finally {await b.close()}
