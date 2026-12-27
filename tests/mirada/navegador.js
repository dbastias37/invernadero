// node build.js --test && node tests/mirada/navegador.js
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']})
try{
 const p=await b.newPage({offline:true,hasTouch:!!process.env.TACTIL,viewport:{width:1080,height:660}})
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.stack);console.error(e.stack)})
 p.on('console',m=>{if(m.type()==='error'){errores.push(m.text());console.error(m.text())}})
 p.setDefaultTimeout(120000)
 await p.addInitScript(({estado,planos})=>{
  localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
  localStorage.setItem('invernadero.segunda-hoja.local.'+estado.campana.id,JSON.stringify(planos.hoja))
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:80}))
  requestAnimationFrame(function pausa(){if(!window.lab)return requestAnimationFrame(pausa);lab.paused=true})
 },ejemplo)
 await p.goto(pathToFileURL('dist/test.html').href,{timeout:120000})
 const listo=()=>p.locator('#germinando').waitFor({state:'hidden'})
 await listo();await p.evaluate(()=>{document.querySelector('[data-id=campanas]').click();document.querySelector('[data-id=espacio1]').click()});await listo()
 await p.waitForFunction(()=>lab.mundo.activo)
 const apuntar=(x,y,z)=>p.evaluate(([x,y,z])=>{
  const {mundo,ctrl,scene,vivero,juego,hud,clock}=lab,q=vivero.posicion('sector-3')
  Object.assign(ctrl.player,{x:q.x,z:q.z+.84,bob:0,side:0})
  mundo.ctx.mirar(q.x+x,q.y+y,q.z+z)
  scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.026)
  const pista=mundo.pista()
  hud.visible(true);hud.paso(juego.leer(),clock,false,pista)
  const f=document.querySelector('#tablero .mirada .ficha:not([hidden])')
  const rect=f?.getBoundingClientRect()
  return {zona:f?.dataset.zona,ayuda:pista.texto,texto:f?.innerText,
   visible:rect&&rect.top>=0&&rect.right<=innerWidth&&rect.bottom<=innerHeight&&
    (rect.left>innerWidth/2||rect.bottom<innerHeight/2)}
 },[x,y,z])

 const estado=()=>p.evaluate(()=>JSON.stringify(lab.juego.leer().vivero))
 const antes=await estado()
 for(const [width,height] of [[1080,660],[844,390],[393,852]]){
  await p.setViewportSize({width,height})
  const hoja=await apuntar(0,.09,0)
  assert.equal(hoja.zona,'planta')
  assert.ok(hoja.visible)
  assert.match(hoja.ayuda,/inspeccionar/)
  if(!process.env.TACTIL){
   const acciones=await p.locator('#tablero .meta').innerText()
   assert.match(acciones,/Corta las hojas exteriores/)
   assert.match(acciones,/Clic para inspeccionar/)
   assert.doesNotMatch(acciones,/Clic y arrastra de lado/)
  }
  assert.match(hoja.texto,/Lechuga de hoja.*Vida.*Estrés.*Mira la tierra/s)
  assert.doesNotMatch(hoja.texto,/Nitrógeno|Humedad ideal/)
  const tierra=await apuntar(.13,0,.10)
  assert.equal(tierra.zona,'tierra')
  assert.ok(tierra.visible)
  assert.match(tierra.texto,/Humedad ideal.*67%.*Nitrógeno.*11%.*Fósforo.*Potasio.*Micronutrientes/s)
  assert.doesNotMatch(tierra.texto,/Vida|Estrés/)
  assert.equal((await apuntar(0,.09,0)).zona,'planta')
  assert.equal((await apuntar(0,2,0)).zona,undefined)
  assert.equal(await p.locator('#tablero .mirada').isVisible(),false)
 }
 assert.equal(await estado(),antes)
 assert.deepEqual(errores,[])
 console.log('Mira de campaña · hoja, suelo y fondo correctos en tres tamaños')
}finally{await b.close()}
