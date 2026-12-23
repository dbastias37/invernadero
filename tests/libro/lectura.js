// Comprueba el adaptador de la campaña con la encuadernación original y
// las mallas reales. Se interrumpe la prueba si el libro intenta una venta.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
const {outputFiles}=await build({bundle:true,write:false,loader:{'.css':'text'},stdin:{resolveDir:process.cwd(),contents:`
 import * as T from 'three'
 import {encuadernar} from './src/libro/lectura.js'
 const renderer=new T.WebGLRenderer({canvas:document.getElementById('mundo'),antialias:true})
 const ctx={renderer,prefs:{quieto:true},juego:{leer:()=>window.partida,accion(){throw Error('Solo se puede consultar')}},sonido(){},modal(b){window.leyendo=b}}
 window.libro=encuadernar(ctx)`}})
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:720},offline:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(30000)
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.stack);console.log(e.stack)})
 await p.setContent('<style>body{margin:0;background:#839567}canvas{width:100%;height:100%}</style><canvas id=mundo></canvas>')
 await p.addScriptTag({content:outputFiles[0].text})
 await p.evaluate(estado=>{
  window.partida={...estado.campana,vivero:estado.vivero,herbario:estado.herbario,hitos:{margen:1000,jornadas:2,grupos:2,subgrupos:4,red:1}}
  for(const k of ['O076','O101','X029','X035','F100'])partida.herbario[k]={dia:4,variantes:[0]}
  window.original=JSON.stringify(partida)
  libro.abrir('guia')
 },ejemplo.estado)
 const raiz=p.locator('#libroBotanico')
 const tecla=k=>p.keyboard.press(k)
 const tomar=async k=>{
  if(process.env.CAPTURA)await p.screenshot({path:process.env.CAPTURA+'-'+k+'.jpg',quality:95})
 }
 const pulsar=k=>raiz.locator('[data-k="'+k+'"]').click()
 const muestra=async()=>{
  await raiz.locator('canvas.impresa').waitFor()
  const pixeles=await raiz.locator('canvas.impresa').evaluate(c=>c.getContext('2d').getImageData(0,0,416,416).data.filter((x,i)=>i%4===3&&x>15).length)
  assert.ok(pixeles>100,'La ilustración debe ser visible')
 }
 await muestra();await tomar('guia')
 await pulsar('F019');await muestra();await tomar('papa')
 await raiz.locator('[data-accion=raiz]').click()
 assert.equal(await raiz.locator('.raiz').getAttribute('aria-pressed'),'true')
 await p.waitForFunction(()=>document.querySelector('.lb-ilustracion canvas').getContext('2d').getImageData(0,0,416,416).data.some(x=>x))
 await tomar('tuberculos')
 const laminas=new Set()
 for(const k of [4,0,1,2,3]){
  await pulsar(k)
  await p.waitForFunction(()=>document.querySelector('.lb-ilustracion canvas').getContext('2d').getImageData(0,0,416,416).data.some(x=>x))
  laminas.add(await raiz.locator('canvas').evaluate(c=>c.toDataURL().length))
 }
 assert.equal(laminas.size,5)
 await pulsar('herbario');await muestra();await tomar('herbario')
 await tecla('b')
 await raiz.locator('input').fill('luz indirecta')
 assert.match(await raiz.locator('.lb-lista').innerText(),/Monstera/)
 await raiz.locator('input').fill('monstera')
 await tecla('Enter');await muestra();await tomar('monstera')
 assert.match(await raiz.innerText(),/plants.ces.ncsu.edu/)
 await raiz.locator('[data-accion=girar]').click()
 await raiz.locator('[data-accion=historia]').click()
 assert.match(await raiz.innerText(),/Trasplante/)
 await tomar('hitos')
 await pulsar('diario');await tomar('diario')
 await p.setViewportSize({width:390,height:780})
 await pulsar('guia');await pulsar('O001');await muestra();await tomar('movil')
 await tecla('Escape')
 assert.equal(await p.evaluate(()=>window.leyendo),false)
 assert.equal(await p.evaluate(()=>JSON.stringify(partida)===original),true)
 await p.setViewportSize({width:1280,height:720})
 await p.evaluate(()=>{
  const jpeg=document.createElement('canvas').toDataURL('image/jpeg')
  const planta={clave:'F001',id:9,semilla:9024,dia:2,etapa:'Brote',agua:65,jpeg}
  partida.album=[planta,{tipo:'escena',dia:2,jpeg},{...planta,dia:3,agua:48,apertura:2.8,exposicion:.5},
   {tipo:'conjunto',dia:3,cantidad:6,jpeg,apertura:8,exposicion:0},{tipo:'escena',dia:4,jpeg}]
  partida.mundo={prologo:{album:jpeg}}
  window.original=JSON.stringify(partida)
  libro.abrir('album')
 })
 const pagina=raiz.locator('.lb-derecha')
 assert.match(await pagina.innerText(),/Vista general/)
 assert.doesNotMatch(await pagina.innerText(),/Agua|Ejemplar|undefined|Cata/)
 await tecla('ArrowRight')
 assert.match(await pagina.innerText(),/6 plantas/)
 assert.match(await pagina.innerText(),/f\/8 · 0 EV/i)
 assert.equal(await raiz.locator('.lb-fotografia').count(),1)
 await tecla('ArrowRight')
 assert.equal(await raiz.locator('.lb-fotografia').count(),2)
 assert.match(await pagina.innerText(),/f\/2\.8 · \+0\.5 EV/i)
 assert.match(await raiz.locator('.lb-izquierda').innerText(),/Agua 65 %/)
 await tecla('ArrowRight')
 assert.match(await pagina.innerText(),/Vista general/)
 await tecla('ArrowRight')
 assert.match(await pagina.innerText(),/La primera venta/)
 await tecla('Escape')
 assert.equal(await p.evaluate(()=>JSON.stringify(partida)===original),true)
 assert.deepEqual(errores,[])
 console.log('Guía, herbario, búsqueda, raíces, historial y lectura móvil sin modificar la partida.')
}finally{await browser.close()}
