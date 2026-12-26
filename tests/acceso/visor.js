// BROWSER=/ruta/chromium node tests/acceso/visor.js
import {chromium} from 'playwright'
import {build} from 'esbuild'
import assert from 'node:assert/strict'

const {outputFiles}=await build({bundle:true,write:false,loader:{'.css':'text'},stdin:{resolveDir:process.cwd(),contents:`
 import {crearCamara} from './src/campana/camara.js'
 import {estilo} from './src/tactil/estilo.js'
 import {PerspectiveCamera,Scene,WebGLRenderer} from 'three'
 const renderer=new WebGLRenderer({canvas:document.querySelector('canvas')})
 const camera=new PerspectiveCamera(65,1,.01,60),album=[]
 const prensa=window.prensa?{camara:true,activa:'a',ofertas:[{id:'a',revista:'corola',clave:'O001'}],publicadas:[]}:null
 const ctx={camera,scene:new Scene(),renderer,ctrl:{ajustes:{}},huerto:{ejemplar(){},efecto:{parar(){}}},
  hit(){},sonido(){},equipar(util){ctx.util=util;return true},avisar(){},
  juego:{leer:()=>({id:'visor',prensa,vivero:{regalo:true},album}),accion(k,datos){album.push(datos);return {ok:true}}}}
 document.head.appendChild(document.createElement('style')).textContent=estilo
 document.body.classList.toggle('modoTactil',!!navigator.maxTouchPoints)
 const camara=crearCamara(ctx,{foto(){}})
 camara.tecla('KeyF')
 camara.dibujar()
 window.lab={camara,camera,album}
`}})
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 for(const [tactil,prensa] of [[true,false],[true,true],[false,false]]){
  const p=await b.newPage({hasTouch:tactil,isMobile:tactil,offline:true,viewport:{width:844,height:390}})
  p.setDefaultTimeout(5000)
  const errores=[]
  p.on('pageerror',error=>{errores.push(error.message);console.error(error)})
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:#6e8a6c"><canvas style="display:none"></canvas>')
  await p.evaluate(v=>window.prensa=v,prensa)
  await p.addScriptTag({content:outputFiles[0].text})
  const visor=p.locator('#visorFoto')
  const zoom=()=>p.evaluate(()=>lab.camera.zoom)
  const tocar=async selector=>{
   await visor.locator(selector).tap()
   await p.evaluate(()=>lab.camara.dibujar())
  }
  if(tactil){
   for(const [width,height] of [[480,320],[428,440],[560,400],[844,390],[568,320],[640,360],[760,360],[360,740],[320,568],[390,844],[1024,768],[740,480],[768,1024]]){
    await p.setViewportSize({width,height})
    await p.evaluate(()=>{lab.camera.aspect=innerWidth/innerHeight;lab.camara.dibujar()})
    if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+(prensa?'/revistas-':'/visor-')+width+'.png'})
    const rects=await visor.locator('button:visible,.cuadro,.sujeto,output:visible').evaluateAll(nodes=>nodes.map(n=>({
     ...n.getBoundingClientRect().toJSON(),nombre:n.dataset.tecla||n.getAttribute('aria-label')||n.className
    })))
    for(const [i,r] of rects.entries()){
     assert.ok(r.left>=0&&r.right<=width&&r.top>=0&&r.bottom<=height,JSON.stringify([width,r]))
     if(r.nombre&&r.nombre!=='sujeto')assert.ok(r.width>=44&&r.height>=44,JSON.stringify([width,r]))
     for(const otro of rects.slice(i+1))
      assert.ok(r.right<=otro.left||r.left>=otro.right||r.bottom<=otro.top||r.top>=otro.bottom,JSON.stringify([width,r,otro]))
    }
   }
   if(prensa){
    assert.equal(await visor.locator('.formato').textContent(),'Vertical')
    await tocar('[data-tecla=KeyV]')
    assert.equal(await visor.locator('.formato').textContent(),'Horizontal')
    await tocar('[data-tecla=KeyV]')
    await tocar('[data-tecla=KeyX]')
    assert.equal(await visor.locator('.pelicula').textContent(),'Ámbar')
    await tocar('[data-tecla=KeyR]')
   }
   await tocar('[data-zoom="-1"]')
   assert.equal(await zoom(),2.25)
   assert.equal(await visor.locator('.aumento').textContent(),'2.25×')
   await tocar('[data-zoom="1"]')
   assert.equal(await zoom(),2)
   await tocar('[data-tecla=ArrowLeft]')
   await tocar('[data-tecla=ArrowUp]')
   await tocar('[data-tecla=Enter]')
   assert.deepEqual(await p.evaluate(()=>[lab.album.length,lab.album[0].apertura,lab.album[0].exposicion]),[1,2.8,.5])
   if(prensa)assert.equal(await p.evaluate(()=>lab.album[0].vertical),true)
   await tocar('[data-tecla=KeyT]')
   assert.equal(await visor.locator('.af').textContent(),'Una planta')
   await tocar('[data-tecla=KeyR]')
   assert.equal(await visor.locator('.af').textContent(),'Enfoque auto')
   await visor.locator('[data-tecla=KeyF]').tap()
  }else{
   assert.equal(await visor.locator('[data-zoom]:visible').count(),0)
   await p.evaluate(()=>lab.camara.rueda(-1))
   assert.equal(await zoom(),2.25)
   await visor.locator('[data-tecla=KeyF]').click()
  }
  assert.ok(await visor.isHidden())
  assert.equal(await zoom(),1)
  assert.deepEqual(errores,[])
  await p.close()
 }
 console.log('Visor · Zoom, recorte, enfoque, apertura, exposición, disparo y salida en móvil y rueda en escritorio.')
}finally{await b.close()}
