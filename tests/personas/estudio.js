// Prueba de humo sin depender de los datos de la campaña.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
 import * as T from 'three'
 import {crearPersonas} from './src/personas/index.js'
 import {figura} from './src/barrio/figura.js'
 import {handsLayer} from './src/grip.js'
 const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true})
 window.addEventListener('resize',()=>renderer.setSize(innerWidth,innerHeight))
 renderer.setSize(innerWidth,innerHeight)
 const ctrl={arms:handsLayer()}
 const vestidor=crearPersonas({renderer,ctrl})
 const escena=new T.Scene(),camara=new T.PerspectiveCamera(33,innerWidth/innerHeight,.01,35)
 escena.background=new T.Color('#a8bca7')
 const lampara=new T.DirectionalLight('#fff8e8',2.4)
 lampara.position.set(-3,3,4)
 escena.add(new T.HemisphereLight('#fff','#ffc4a4',1.87),lampara)
 camara.position.set(0,.93,4)
 const fila=[]
 for(let i=0;i<5;i++){
  const f=figura([0,46,73,84,11][i]);fila.push(f)
  f.raiz.position.x=(i-2)*.76
  f.raiz.rotation.y=(2-i)*.14
  escena.add(f.raiz)
 }
 window.listo=null
 vestidor.elegir(null,p=>window.listo=p)
 renderer.setAnimationLoop(t=>{
  if(vestidor.abierto)vestidor.paso(.04)
  else {
   fila.forEach((f,i)=>f.animar(.04,t*.001,i===2?.048:0,-.12,i===1?(t*.001%2):0))
   renderer.render(escena,camara)
  }
 })
`},loader:{'.css':'text'},write:false,bundle:true})
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1366,height:768}})
 const errores=[]
 p.on('pageerror',e=>errores.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errores.push(m.text())})
 await p.setContent('<style>body{margin:0}canvas{display:block}</style><canvas></canvas>')
 await p.addScriptTag({content:outputFiles[0].text})
 p.setDefaultTimeout(8000)
 const foto=async id=>{
  if(process.env.CAPTURA){
   await p.waitForTimeout(900)
   await p.screenshot({path:process.env.CAPTURA+'-'+id+'.png'})
  }
 }
 const pulsar=id=>p.locator('[data-persona="'+id+'"]').click()
 await foto('apertura')
 await p.locator('#vestidor input').fill('Pablo')
 await pulsar('jardinero')
 await pulsar('variante:-')
 await pulsar('tela:5')
 await pulsar('guantes:3')
 await pulsar('zapatos:+')
 await foto('calzado')
 await pulsar('rostro')
 await pulsar('base:+')
 await pulsar('ojos:+')
 await pulsar('pelo')
 await pulsar('peinado:+')
 await pulsar('barba:+')
 await pulsar('tinte:2')
 await pulsar('accesorios')
 assert.equal(await p.locator('[data-persona="aros:+"]').count(),0)
 await pulsar('jardinera')
 assert.equal(await p.locator('[data-persona="aros:+"]').count(),1)
 await pulsar('jardinero')
 await pulsar('lentes:+')
 await pulsar('collar:+')
 await foto('cara')
 await p.setViewportSize({width:390,height:844})
 await pulsar('uniforme')
 await pulsar('gorro:+')
 await pulsar('siguiente')
 await foto('movil')
 await p.setViewportSize({width:1366,height:768})
 await pulsar('confirmar')
 const resultado=await p.evaluate(()=>window.listo)
 assert.equal(resultado.nombre,'Pablo')
 assert.equal(resultado.base,3)
 assert.equal(resultado.variante,9)
 assert.equal(resultado.apariencia.guantes,3)
 assert.equal(resultado.apariencia.peinado,19)
 assert.equal(resultado.apariencia.tela,5)
 assert.equal(resultado.apariencia.zapatos,1)
 assert.equal(resultado.apariencia.collar,1)
 assert.equal(resultado.apariencia.aros,0)
 assert.equal(resultado.apariencia.barba,1)
 assert.equal(resultado.apariencia.lentes,1)
 assert.equal(resultado.apariencia.gorro,1)
 await p.waitForTimeout(300)
 await foto('vecinos')
 assert.deepEqual(errores,[])
 console.log('Estudio jugable, perfil confirmado y cinco vecinos animados.')
}finally{await browser.close()}
