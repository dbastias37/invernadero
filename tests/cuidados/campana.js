// Construye con node build.js --test y ejecuta BROWSER=/tmp/chromium node tests/cuidados/campana.js.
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
 await p.fill('#nombreLocal','Taller del tagete')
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
 const apuntar=async(x,y)=>p.evaluate(([x,y])=>{
  const {ctrl,mundo,scene}=lab
  Object.assign(ctrl.player,{x:13.79,z:2.04,bob:0,side:0})
  mundo.ctx.mirar(13.79+x,y,.325)
  scene.updateMatrixWorld(true);ctrl.update();mundo.paso(1/60)
  return mundo.pista().texto
 },[x,y])
 const tomar=async x=>{assert.match(await apuntar(x,1.31),/^E/);await tecla('e')}
 const aplicar=async(dx,dy,x=-.62)=>{
  await apuntar(x,.88)
  await p.evaluate(([dx,dy])=>{
   const c=document.querySelector('canvas')
   c.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
   for(let i=0;i<5;i++)window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx/5,movementY:dy/5,bubbles:true}))
   lab.mundo.paso(.016)
   window.dispatchEvent(new MouseEvent('mouseup',{button:0,bubbles:true}))
  },[dx,dy])
 }
 await tomar(-.706)
 await aplicar(0,85)
 await tomar(-.353)
 await aplicar(0,85)
 await tomar(.706)
 await aplicar(130,0)
 await aplicar(110,0,0)
 await tomar(-.706)
 await aplicar(0,85)
 await aplicar(0,85)
 await tomar(-.353)
 await aplicar(0,-85)
 await tecla('q')
 await aplicar(140,0,.62)
 const v=await p.evaluate(()=>lab.juego.leer().vivero)
 assert.equal(v.aislamiento,true)
 assert.equal(v.riego,true)
 assert.equal(v.cuidados.stock.oidio,11)
 assert.deepEqual(errores,[])
 console.log('Cuidados en campaña · Tagete aislado, tratado y liberado · Goteo activo')
} finally {await b.close()}
