// node build.js --test && BROWSER=/ruta/a/chromium node tests/prologo/fluidez.js
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
const navegador=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
try{
 const p=await navegador.newPage({offline:true,viewport:{width:960,height:600},reducedMotion:'reduce'})
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.stack);console.error(e.stack)})
 p.setDefaultTimeout(120000)
 await p.addInitScript(()=>{
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:70}))
  let motor
  Object.defineProperty(window,'lab',{get:()=>motor,set:v=>{motor=v;v.paused=true}})
 })
 await p.goto(pathToFileURL('dist/test.html').href,{waitUntil:'commit'})
 await p.waitForFunction(()=>!!window.lab)
 await p.locator('#germinando').waitFor({state:'hidden'})
 await p.evaluate(()=>{
  const {menu,mundo,juego,ctrl,vivero,scene,renderer}=lab
  menu.ocultar();renderer.shadowMap.enabled=false
  juego.accion('nueva',{espacio:1,nombre:'Flor de barrio',fuente:'jardin',fisica:true})
  ctrl.seleccionar(juego.leer().id);vivero.seleccionar(juego.leer());mundo.iniciar(null)
  window.pasoPC=()=>{scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.02)}
 })
 await p.keyboard.press('Enter')
 await p.evaluate(()=>{
  pasoPC()
  const pro=lab.mundo.prologo
  pro.foco().usar()
  pro.catalogo.escritorio.entrar()
  pro.catalogo.escritorio.abrir('Insumos')
  const render=lab.renderer.render.bind(lab.renderer)
  window.dibujos=0
  lab.renderer.render=(...args)=>{dibujos++;return render(...args)}
  lab.draw(.017)
 })
 console.log('Tienda abierta')
 const revisar=()=>p.evaluate(()=>{
  const {mundo,camera,T}=lab,{pc}=mundo.prologo
  const error=[]
  const r=pc.hoja.getBoundingClientRect()
  for(const [x,y] of [[1,1],[1210,725],[630,375],[100,120]]){
   const v=pc.pantalla.localToWorld(new T.Vector3((x/1260-.5)*.3528,(.5-y/750)*.21,0)).project(camera)
   const clientX=(1+v.x)*innerWidth/2,clientY=(1-v.y)*innerHeight/2
   const [u,w]=pc.cursor({clientX,clientY},camera,mundo.ctx.canvas)
   error.push(Math.abs(u-x),Math.abs(w-y),Math.abs(clientX-r.left-r.width*x/1260),Math.abs(clientY-r.top-r.height*y/750))
  }
  return {error:Math.max(...error),dibujos,ancho:r.width}
 })
 const a=await revisar()
 assert.ok(a.dibujos>0&&a.error<.1&&a.ancho>400,JSON.stringify(a))
 await p.waitForTimeout(180)
 const carga=await p.evaluate(()=>{
  const {pc,catalogo}=lab.mundo.prologo
  const r=pc.hoja.getBoundingClientRect()
  const mover=(x,y,click=false)=>catalogo.apuntar({clientX:r.left+r.width*x/1260,clientY:r.top+r.height*(44+y*650/750)/750,buttons:0},click)
  const pagina=catalogo.escritorio.pagina.getContext('2d')
  const dibujarImagen=pagina.drawImage.bind(pagina)
  window.fotos=new Set()
  pagina.drawImage=(f,...args)=>{
   if(f instanceof HTMLImageElement&&f.naturalWidth)fotos.add(f)
   dibujarImagen(f,...args)
  }
  let hojas=0
  const actualizar=pc.actualizar
  pc.actualizar=()=>{hojas++;actualizar()}
  mover(170,124,true)
  const version=pc.pantalla.material.map.version
  for(let i=0;i<15;i++){mover(100+i%5*246,310);lab.draw(.017)}
  hojas=0
  fotos.clear()
  for(let j=0;j<6;j++)catalogo.mover(1)
  lab.draw(.017)
  return {dibujos,hojas,subidas:pc.pantalla.material.map.version-version}
 })
 assert.deepEqual(carga,{dibujos:a.dibujos,hojas:1,subidas:0})
 console.log('Fondo fijo, 15 cambios de foco sin subir texturas y 6 pulsos de rueda en un dibujo',carga)
 // Aquí el bucle general está en pausa. Entregar manualmente los eventos
 // de carga de las fotos antes de comprobar el resultado del desplazamiento.
 await p.waitForFunction(()=>{
  lab.mundo.prologo.refrescarPC()
  return fotos.size===10
 })
 assert.equal(await p.evaluate(()=>dibujos),a.dibujos)
 if(process.env.CAPTURAS)await p.screenshot({path:'dist/tienda-foco.jpg'})
 await p.setViewportSize({width:1030,height:608})
 await p.evaluate(()=>{window.dispatchEvent(new Event('resize'));lab.draw(.017)})
 const b=await revisar()
 assert.ok(b.error<.1&&b.dibujos>a.dibujos,JSON.stringify(b))
 // Todas las aplicaciones usan la misma hoja sin volver a renderizar
 // el escenario ni transferir texturas cuando cambia el contenido.
 const cambios=await p.evaluate(()=>{
  const {pc,catalogo}=lab.mundo.prologo
  const {hoja}=pc,version=pc.pantalla.material.map.version
  for(const app of ['Cata','Correo','Locales','Archivo','Plantipedia','Mascotas','Lumina','Insumos']){
   catalogo.escritorio.abrir(app);lab.draw(.017)
   if(!hoja.isConnected||hoja!==pc.hoja||catalogo.escritorio.app!==app)return app
  }
  return {dibujos,subidas:pc.pantalla.material.map.version-version}
 })
 assert.deepEqual(cambios,{dibujos:b.dibujos,subidas:0})
 await p.keyboard.press('Escape')
 assert.ok(await p.evaluate(()=>!lab.mundo.prologo.pc.hoja.isConnected&&lab.mundo.prologo.modal===''))
 assert.deepEqual(errores,[])
 console.log('Cursor alineado con el panel en dos resoluciones. Cierre OK',a,b)
}finally{await navegador.close()}
