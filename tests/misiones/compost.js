// BROWSER=/ruta/a/chromium node tests/misiones/compost.js tras node build.js --test
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']})
try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1200,height:720}})
 const errores=[]
 p.setDefaultTimeout(90000)
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack)})
 await p.addInitScript(()=>{
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:90}))
  let motor
  Object.defineProperty(window,'lab',{get:()=>motor,set:v=>{motor=v;v.paused=true;v.renderer.shadowMap.enabled=false}})
 })
 const esperar=()=>p.locator('#germinando').waitFor({state:'hidden'})
 const foto=async id=>{
  if(process.env.CAPTURAS)await p.screenshot({path:'dist/compost-'+id+'.jpg',quality:90})
 }
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>window.lab)
 await esperar()
 await p.locator('#letras [data-id=tutorial]').click()
 await foto('menu')
 await p.locator('#letras [data-id=compost]').click()
 await esperar()
 await p.evaluate(()=>{
  const {juego,mundo,scene,hud,ctrl,clock}=lab
  const {ctx}=mundo
  window.ver=()=>{
   scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.02)
   const g=mundo.misiones.leer(true)[0]
   hud.paso(juego.leer(),clock,false,mundo.pista());hud.avisar('');hud.visible(true)
   return g.etapa
  }
  window.gesto=(dx,dy)=>{
   ver()
   ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
   mundo.paso(.02)
   window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:dy}))
   window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
   return ver()
  }
  ver()
 })
 assert.ok(await p.evaluate(()=>lab.juego.ensayo))
 assert.equal(await p.evaluate(()=>ver()),'carga')
 if(process.env.CAPTURAS)await p.evaluate(()=>{lab.draw(.02);ver()})
 await foto('inicio')
 assert.equal(await p.evaluate(()=>gesto(0,110)),'aireacion')
 assert.equal(await p.evaluate(()=>gesto(220,0)),'reposo')
 assert.equal(await p.evaluate(()=>gesto(0,110)),'reposo')
 const mitad=await p.evaluate(()=>{
  lab.mundo.ctx.viveroAccion({tipo:'tiempo',segundos:4})
  ver()
  const barra=document.querySelector('#tablero .medida.compost')
  return {visible:barra&&!barra.hidden,ancho:barra?.querySelector('i').style.width,texto:lab.mundo.pista().texto}
 })
 assert.equal(mitad.visible,true)
 assert.equal(mitad.ancho,'50%')
 assert.doesNotMatch(mitad.texto,/\d/)
 if(process.env.CAPTURAS)await p.evaluate(()=>{lab.draw(.02);ver()})
 await foto('reposo')
 await p.evaluate(()=>lab.mundo.ctx.viveroAccion({tipo:'tiempo',segundos:4}))
 assert.equal(await p.evaluate(()=>ver()),'recogida')
 assert.equal(await p.evaluate(()=>gesto(0,110)),'completo')
 assert.equal(await p.evaluate(()=>localStorage.getItem('invernadero.campana.v1')),null)
 assert.deepEqual(errores,[])
 console.log('Práctica de compost · menú, posición inicial, cuatro gestos, reloj y aislamiento correctos')
}finally{await b.close()}
