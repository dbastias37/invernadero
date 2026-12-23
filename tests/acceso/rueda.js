// BROWSER=/ruta/chromium node tests/acceso/rueda.js
import {chromium} from 'playwright'
import {build} from 'esbuild'
import assert from 'node:assert/strict'

const {outputFiles}=await build({bundle:true,write:false,loader:{'.css':'text'},stdin:{resolveDir:process.cwd(),contents:`
 import {crearRueda} from './src/menu/rueda.js'
 import {crearAcceso} from './src/acceso.js'
 import {gruposAmiga} from './src/amiga/menu.js'
 const canvas=document.querySelector('canvas'),acciones=[],avisos=[],escena=[]
 const amiga={grupo:{visible:true},estado:{comida:2,agua:1},animo:'Con hambre',orden:k=>acciones.push(k)}
 const utiles=[['mano','Manos libres'],['pala','Pala'],['regadera','Regadera'],['balde','Balde'],['spray','Pulverizador'],['martillo','Martillo']]
 const grupo=pares=>pares.map(([k,n])=>[k,n,k,()=>acciones.push(k)])
 const opciones=()=>[['Herramientas',grupo(utiles)],['Vacío',[]],['Siembra',grupo([['turba','Turba × 12']])],...gruposAmiga(amiga)]
 const rueda=crearRueda({canvas,amiga,prefs:{quieto:true,ayudas:true},sonido(){},permitido:()=>true,opciones,
  actual:()=>'mano',liberar:()=>acciones.push('soltar'),avisar:t=>avisos.push(t)})
 for(const tipo of ['pointerdown','pointermove','pointerup','mousedown','mouseup','click'])
  canvas.addEventListener(tipo,()=>escena.push(tipo))
 const ctrl={player:{yaw:0,pitch:0},ajustes:{teclas:{},campana:true},look(){escena.push('giro')}}
 const acceso=crearAcceso({canvas,ctrl,rueda,prefs:{teclas:{}},avisar:t=>avisos.push(t),tocarEscena:()=>escena.push('siembra')})
 acceso.iniciar()
 window.lab={rueda,utiles,acciones,avisos,escena,acceso}
`}})
const navegador=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox']})
try{
 const p=await navegador.newPage({viewport:{width:812,height:375},hasTouch:true,isMobile:true,offline:true})
 p.setDefaultTimeout(3500)
 const errores=[]
 p.on('pageerror',e=>errores.push(e.message))
 await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:#9d9a79"><canvas style="width:100vw;height:100vh;touch-action:none"></canvas>')
 await p.addScriptTag({content:outputFiles[0].text})
 const panel=p.locator('#implementos'),nombre=()=>panel.locator('.nombre').textContent()
 const abrir=()=>p.evaluate(()=>lab.rueda.abrirTactil())
 const tactil=()=>p.evaluate(()=>lab.rueda.tactil)
 const acciones=()=>p.evaluate(()=>lab.acciones.splice(0))
 const cdp=await p.context().newCDPSession(p)
 const toque=(type,x,y,timestamp)=>cdp.send('Input.dispatchTouchEvent',{type,timestamp,touchPoints:x==null?[]:[{x,y}]})
 const deslizar=async(dx,dy,espera=0,cancelar=false)=>{
  const {x,y,width,height}=await panel.locator('.elegida').boundingBox()
  const cx=x+width/2,cy=y+height/2
  await toque('touchStart',cx,cy)
  if(espera)await p.waitForTimeout(espera)
  await toque('touchMove',cx+dx,cy+dy)
  await toque(cancelar?'touchCancel':'touchEnd')
 }
 const foto=n=>process.env.CAPTURAS&&p.screenshot({path:process.env.CAPTURAS+'/rueda-'+n+'.png'})
 const tirador=p.locator('[data-accion=utiles]')
 await tirador.tap()
 assert.equal(await tactil(),true)
 assert.ok(await tirador.isHidden())
 await panel.locator('.cerrarRueda').tap()
 await p.evaluate(()=>lab.acceso.paso(.016))
 assert.ok(await tirador.isVisible())
 const inicio=await tirador.boundingBox()
 const x=inicio.x+inicio.width/2,y=inicio.y+inicio.height/2
 await toque('touchStart',x,y)
 await toque('touchMove',x,y-73)
 await toque('touchEnd')
 assert.equal(await tactil(),true)
 assert.equal(await nombre(),'Manos libres')
 await foto('inicio')
 await deslizar(-70,0)
 assert.equal(await nombre(),'Pala')
 await deslizar(67,3)
 assert.equal(await nombre(),'Manos libres')
 await deslizar(1,-82)
 assert.equal(await nombre(),'Turba × 12')
 await foto('siembra')
 // El navegador recibe con retraso un gesto que ocurrió en solo 90 ms.
 const ahora=Date.now()/1000
 await toque('touchStart',320,80,ahora)
 await panel.locator('.avisoCerrar').waitFor()
 await toque('touchMove',318,140,ahora+.08)
 await toque('touchEnd',null,null,ahora+.09)
 assert.equal(await tactil(),true)
 assert.equal(await nombre(),'Manos libres')
 await panel.locator('.siguienteRueda').tap()
 assert.equal(await nombre(),'Pala')
 await panel.locator('.anteriorRueda').tap()
 assert.equal(await nombre(),'Manos libres')
 await panel.locator('.atajoAmiga').tap()
 assert.equal(await nombre(),'Llamar a Amiga')
 assert.match(await panel.locator('.raciones').textContent(),/Comida 2\/2 · Agua 1\/3/)
 await foto('amiga')
 await panel.locator('[data-orden=alimentar]').tap()
 assert.deepEqual(await acciones(),['alimentar'])
 assert.equal(await tactil(),false)
 await abrir()
 await panel.getByRole('button',{name:'Regadera',exact:true}).tap()
 assert.deepEqual(await acciones(),['soltar','regadera'])
 assert.equal(await tactil(),false)
 await abrir()
 await deslizar(12,0,0,true)
 await deslizar(0,18)
 assert.equal(await tactil(),true)
 assert.deepEqual(await acciones(),[])
 await deslizar(0,57,395)
 assert.equal(await tactil(),false)
 assert.deepEqual(await acciones(),[])
 await abrir()
 await p.touchscreen.tap(25,30)
 assert.equal(await tactil(),false)
 assert.deepEqual(await p.evaluate(()=>lab.escena),[])
 await abrir()
 await panel.locator('.cerrarRueda').tap()
 assert.equal(await tactil(),false)
 await abrir()
 await p.evaluate(()=>lab.utiles.splice(1,1))
 await panel.getByRole('button',{name:'Pala',exact:true}).tap()
 assert.deepEqual(await acciones(),[])
 assert.match(await p.evaluate(()=>lab.avisos[0]),/ya no está disponible/)
 for(const [width,height] of [[320,600],[360,740],[390,844],[568,320]]){
  await p.setViewportSize({width,height})
  await abrir()
  for(const modo of ['utiles','amiga']){
   if(modo==='amiga')await panel.locator('.atajoAmiga').tap()
   await foto(modo+width)
   const rectangulos=await panel.locator('button:visible').evaluateAll(b=>b.map(el=>el.getBoundingClientRect().toJSON()))
   for(const [i,r] of rectangulos.entries()){
    assert.ok(r.left>=0&&r.right<=width&&r.top>=0&&r.bottom<=height&&Math.round(r.width)>=44&&Math.round(r.height)>=44,JSON.stringify(r))
    for(const otro of rectangulos.slice(i+1))
     assert.ok(r.right<=otro.left||r.left>=otro.right||r.bottom<=otro.top||r.top>=otro.bottom,JSON.stringify([width,r,otro]))
   }
  }
  await panel.locator('.cerrarRueda').tap()
 }
 await p.evaluate(()=>lab.acceso.salir())
 await p.mouse.click(180,80,{button:'middle'})
 assert.equal(await tactil(),false)
 assert.ok(await panel.locator('.ratonGuia').isVisible())
 await p.mouse.click(180,80)
 assert.deepEqual(await acciones(),['soltar','mano'])
 assert.ok(await panel.isHidden())
 assert.deepEqual(errores,[])
 console.log('Rueda · Secciones, objetos, Amiga, cancelación, cierre, ratón e interacción táctil en cinco tamaños.')
}finally{await navegador.close()}
