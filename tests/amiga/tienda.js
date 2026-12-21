import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport:{width:640,height:360},offline:true})
 const fallos=[]
 page.on('pageerror',e=>{fallos.push(e.message);console.log(e.message)})
 page.on('console',e=>{if(e.type()==='error')fallos.push(e.text())})
 await page.addInitScript(()=>{
  const r=window.requestAnimationFrame
  window.requestAnimationFrame=f=>r(t=>{if(window.lab)lab.paused=true;f(t)})
 })
 await page.goto(pathToFileURL(resolve('dist/test.html')).href+'#recorrido',{waitUntil:'domcontentloaded',timeout:200000})
 await page.waitForFunction(()=>window.lab,null,{timeout:150000})
 console.log('Salón abierto')
 const muestra=await page.evaluate(()=>{
  const {amiga:a,ctrl}=lab,log=[],costes=[]
  const p=a.gato.position
  const simular=(n,condicion)=>{for(let i=0;i<n;i++){
   const t=performance.now()
   a.paso(1/60)
   costes.push(performance.now()-t)
   if(![p.x,p.y,p.z].every(Number.isFinite))throw Error('Posición no finita')
   if(a.id!==log.at(-1))log.push(a.id)
   if(condicion&&condicion())return
  }}
  const sitios=a.mapa.sitios.length
  simular(180)
  a.encadenar(a.excursion())
  simular(2100,()=>a.id==='atenta')
  const salto=log.slice()
  a.servir();simular(1800,()=>a.id==='tragar')
  Object.assign(ctrl.player,{x:3.9,z:4.8,yaw:0,pitch:-.94})
  a.llamar();simular(1500,()=>a.id==='maullar')
  const cerca=Math.hypot(ctrl.player.x-p.x,ctrl.player.z-p.z)
  a.llamar();simular(70)
  const caricia=a.id
  a.estado.sed=.97;a.servir();simular(1800,()=>a.id==='tragar')
  simular(60*120)
  const orden=costes.slice(180).sort((x,y)=>x-y)
  return {sitios,salto,cerca,caricia,estados:[...new Set(log)],muestras:orden.length,media:orden.reduce((x,y)=>x+y,0)/orden.length,p95:orden[Math.floor(orden.length*.95)],p99:orden[Math.floor(orden.length*.99)],max:orden.at(-1)}
 })
 console.log(JSON.stringify(muestra))
 assert.equal(muestra.caricia,'caricia')
 assert.ok(muestra.cerca<1.16)
 for(const k of ['subir','cruzar','bajar','recibir'])assert.ok(muestra.salto.includes(k))
 for(const k of ['beber','comer'])assert.ok(muestra.estados.includes(k))
 await page.evaluate(()=>{
  lab.libre()
  Object.assign(lab.ctrl.player,{x:1.66,z:4.92,yaw:-1.13,pitch:-1})
 })
 await page.keyboard.press('k')
 await page.evaluate(()=>lab.amiga.paso(1/60))
 assert.equal(await page.evaluate(()=>lab.amiga.id),'caricia')
 await page.keyboard.press('F6')
 await page.keyboard.press('F7')
 assert.equal(await page.evaluate(()=>lab.amiga.estado.comida),2)
 console.log('Teclas K, F6 y F7')
 if(process.argv.includes('--render')){
  const info=await page.evaluate(()=>{
   const {renderer:r,amiga:a}=lab,gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
   const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'sin información'
   const pix=new Uint8Array(4)
   function cuadro(){
    const t=performance.now();lab.draw(1/60);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pix)
    return {ms:performance.now()-t,llamadas:r.info.render.calls,triangulos:r.info.render.triangles}
   }
   a.encadenar([{id:'sentada',duracion:10}]);cuadro()
   const datos=Array.from({length:6},cuadro)
   return {gpu,ancho:gl.drawingBufferWidth,alto:gl.drawingBufferHeight,datos,fps:6000/datos.reduce((s,d)=>s+d.ms,0)}
  })
  console.log(JSON.stringify(info))
 }
 assert.deepEqual(fallos,[])
}finally{await browser.close()}
