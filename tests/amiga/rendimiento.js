// BROWSER=/ruta/a/chromium node tests/amiga/rendimiento.js [dist/test.html] [cuadros]
// Un único navegador, cámara, recorrido y punto de sincronización CPU/GPU.
import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const frames=Number(process.argv[3]||24)
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:640,height:360},deviceScaleFactor:1,offline:true})
 const errores=[]
 page.on('pageerror',e=>{errores.push(e.message);console.error(e.message)})
 page.on('console',m=>{if(m.type()==='error'){errores.push(m.text());console.error(m.text().slice(0,500))}})
 await page.addInitScript(()=>{
  const r=requestAnimationFrame
  window.requestAnimationFrame=f=>r(t=>{if(window.lab)lab.paused=true;f(t)})
 })
 await page.goto(pathToFileURL(resolve(process.argv[2]||'dist/test.html')).href+'#recorrido',{waitUntil:'domcontentloaded',timeout:180000})
 await page.waitForFunction(()=>window.lab?.amiga?.mapa,null,{timeout:180000})
 if(process.env.PLANO){
  const plano=await page.evaluate(()=>[...lab.objects.values()].filter(o=>o.node.visible&&!o.prologoInactivo).map(o=>({id:o.id,type:o.type,w:o.w,h:o.h,d:o.d,xyz:o.node.position.toArray(),a:o.node.rotation.y,parent:o.parent?.id,lavado:!!o.moduloLavado?.visible})))
  await writeFile(process.env.PLANO,JSON.stringify(plano))
 }
 console.log('Salón',await page.evaluate(()=>{
  const {renderer:r,amiga:a,ctrl}=lab,gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
  const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'desconocida'
  Object.assign(ctrl.player,{x:3.85,z:4.55,yaw:Math.PI/2,pitch:-.78})
  a.gato.rotation.y=Math.PI/2
  a.encadenar([{id:'sentada',duracion:60}])
  return {gpu,ancho:gl.drawingBufferWidth,alto:gl.drawingBufferHeight,sitios:a.mapa.sitios.length,pos:a.gato.position.toArray()}
 }))
 for(const accion of ['sentada','paso']){
  const datos=await page.evaluate(({accion,frames})=>{
   const {renderer:r,amiga:a,camera}=lab,gl=r.getContext(),pix=new Uint8Array(4)
   if(accion==='paso'){
    a.gato.rotation.y=0
    a.encadenar([{id:'paso',destino:{x:2.42,z:5.6}}])
   }
   const tiempos=[],cpu=[],base=a.paso,preparar=a.prepararVista
   let coste=0
   a.paso=dt=>{const t=performance.now();base(dt);coste=performance.now()-t}
   if(preparar)a.prepararVista=(...args)=>{const t=performance.now();preparar(...args);coste+=performance.now()-t}
   lab.paused=false // no forzar la reconstrucción de sombras de una pantalla en pausa
   try{
    for(let i=-6;i<frames;i++){
     const t=performance.now()
     lab.draw(1/60)
     gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pix)
     if(i>=0){tiempos.push(performance.now()-t);cpu.push(coste)}
    }
   }finally{lab.paused=true;a.paso=base;if(preparar)a.prepararVista=preparar}
   const media=t=>t.reduce((s,x)=>s+x,0)/t.length
   const st=t=>({media:media(t),p50:t.sort((a,b)=>a-b)[Math.floor(frames*.5)],p95:t[Math.floor(frames*.95)]})
   return {accion:a.id,n:frames,fps:1000/media(tiempos),cuadroMs:st(tiempos),amigaMs:st(cpu),camara:camera.position.toArray(),pos:a.gato.position.toArray(),estadoGL:gl.getError(),llamadas:r.info.render.calls,triangulos:r.info.render.triangles}
  },{accion,frames})
  console.log(JSON.stringify(datos))
  assert.equal(datos.accion,accion)
  assert.equal(datos.estadoGL,0)
  if(process.env.CAPTURA)await page.screenshot({path:process.env.CAPTURA+'-'+accion+'.png'})
 }
 if(process.argv.includes('--meson')){
  const transito=await page.evaluate(()=>{
   const {amiga:a,renderer:r,ctrl}=lab,gl=r.getContext(),pixel=new Uint8Array(4)
   Object.assign(ctrl.player,{x:5.54,z:6.52,yaw:-.23,pitch:-.44})
   a.iniciar()
   const muestras={}
   const esperar=id=>{
    for(let i=0;i<1600&&a.id!==id;i++)a.paso(1/60)
    if(a.id!==id)throw Error('Falta la fase '+id)
   }
   lab.paused=false
   try{
    const cuadro=()=>{
     const t=performance.now()
     lab.draw(1/60)
     gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
     return performance.now()-t
    }
    a.orden('descansar');esperar('preparar')
    for(let i=0;i<5;i++)cuadro()
    for(const fase of ['subir','bajar']){
     if(fase==='bajar'){
      esperar('siesta')
      if(a.apoyo?.id!=='mostrador')throw Error('Se durmió fuera del mesón')
      a.orden('bajar')
     }
     esperar(fase)
     let n=0,ms=0
     while(a.id===fase&&n<180){ms+=cuadro();n++}
     muestras[fase]={n,ms,fps:1000*n/ms}
    }
    for(let i=0;i<46;i++)a.paso(1/60)
    return {...muestras,altura:a.gato.position.y,estadoGL:gl.getError()}
   }finally{lab.paused=true}
  })
  console.log(JSON.stringify(transito))
  assert.ok(transito.altura<.005&&transito.subir.n>0&&transito.bajar.n>0)
  assert.equal(transito.estadoGL,0)
 }
 assert.deepEqual(errores,[])
}finally{await browser.close()}
