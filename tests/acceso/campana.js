// node build.js --test && BROWSER=/ruta/chromium node tests/acceso/campana.js
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:812,height:375},offline:true,reducedMotion:'reduce'})
 const errores=[]
 p.on('pageerror',e=>{console.error(e);errores.push(e.message)})
 p.setDefaultTimeout(8000)
 await p.addInitScript(()=>{
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:60}))
  let juego
  Object.defineProperty(window,'lab',{get:()=>juego,set:v=>{juego=v;v.paused=true}})
 })
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>window.lab,null,{timeout:90000})
 await p.locator('#germinando').waitFor({state:'hidden',timeout:90000})
 await p.evaluate(()=>{
  const {juego,ir,renderer}=lab
  renderer.shadowMap.enabled=false
  const alta=juego.accion('nueva',{espacio:1,nombre:'Magnolia',fuente:'romance',fisica:true})
  if(!alta.ok)throw Error(alta.mensaje)
  juego.accion('vivero',{orden:{tipo:'regalo'},lugares:[]})
  const mundo={prologo:{instalado:true},obras:{},huerto:{},ventas:{},perfil:{nombre:'María'},compras:{meson:1,bandeja:1,discos:1,tierra:1,kit:1}}
  const r=juego.accion('bitacora',{id:juego.leer().id,mundo})
  if(!r.ok)throw Error(r.mensaje)
  ir('continuar')
 })
 await p.locator('#germinando').waitFor({state:'hidden',timeout:90000})
 await p.evaluate(()=>{
  const {scene,mundo,hud,ctrl,camera,juego,clock,vivero}=lab
  const actualizar=()=>{
   scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.016)
   hud.paso(juego.leer(),clock,false,mundo.pista())
   hud.visible(!mundo.enModal)
  }
  const punto=i=>{
   const {o,x,y,z}=vivero.lugares.espacios.get('celda-'+i)
   return o.node.localToWorld(new lab.T.Vector3(x,y,z))
  }
  const celda=i=>{
   const {x,y}=punto(i).project(camera)
   return [Math.round((x+1)*innerWidth/2),Math.round((1-y)*innerHeight/2)]
  }
  Object.assign(ctrl.player,{x:10.08,z:5.76,bob:0,side:0})
  actualizar()
  mundo.ctx.mirar(...punto(6).toArray())
  actualizar();actualizar()
  window.prueba={actualizar,celda}
 })
 const paso=()=>p.evaluate(()=>prueba.actualizar())
 const foto=async nombre=>{
  if(!process.env.CAPTURAS)return
  await p.evaluate(()=>{if(!lab.menu.abierto){lab.draw(.016);prueba.actualizar()}})
  await p.screenshot({path:process.env.CAPTURAS+'/'+nombre+'.png'})
 }
 const boton=k=>p.locator('#mandosHoja [data-accion='+k+']')
 const tocar=async k=>{await boton(k).tap();await paso()}
 const enMano=()=>p.evaluate(()=>lab.mundo.ctx.util||lab.ctrl.moving?.id)
 const celda=i=>p.evaluate(i=>prueba.celda(i),i)
 const suelos=()=>p.evaluate(()=>Object.keys(lab.juego.leer().vivero.medio?.suelos||{}))
 const tapCelda=async i=>{await p.touchscreen.tap(...await celda(i));await paso()}
 const cdp=await p.context().newCDPSession(p)
 const dedo=(type,...xy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:xy.map(([x,y],id)=>({x,y,id}))})
 assert.ok(await boton('utiles').isVisible())
 await foto('bandeja')
 await tocar('opciones')
 await foto('acciones')
 await tocar('guia')
 assert.ok(await p.locator('#tablero .guia').isVisible())
 await p.locator('[data-tecla=cerrarGuia]').tap()
 await p.locator('#tablero .pendiente').tap()
 assert.ok(await p.locator('#misionesDia').isVisible())
 assert.ok(await boton('utiles').isHidden())
 await p.locator('#misionesDia button').tap()
 await paso()
 await tocar('utiles')
 const rueda=p.locator('#implementos')
 assert.ok(await rueda.isVisible())
 for(let i=0;i<8&&!/Siembra/.test(await rueda.locator('.marca').textContent());i++)await rueda.locator('.seccionRueda').tap()
 assert.match(await rueda.locator('.nombre').textContent(),/Turba/)
 await foto('siembra')
 await rueda.locator('.elegida').tap()
 await paso()
 assert.equal(await enMano(),'abrir-turba')
 await foto('precinto')
 for(let i=1;i<=3;i++){
  await tocar('arrastre')
  assert.equal(await p.evaluate(()=>lab.juego.leer().vivero.medio.cajasTurba[0].paso),i)
 }
 await foto('abierta')
 await tocar('KeyE')
 assert.equal(await enMano(),'discos-turba')
 await foto('turba')
 const punto=await celda(1)
 await dedo('touchStart',punto)
 await dedo('touchCancel')
 await dedo('touchStart',punto)
 await dedo('touchStart',punto,await celda(2))
 await dedo('touchEnd')
 assert.deepEqual(await suelos(),[])
 await tapCelda(1);await tapCelda(1);await tapCelda(10)
 assert.deepEqual((await suelos()).sort(),['celda-1','celda-10'])
 await foto('colocados')
 await tocar('KeyQ')
 assert.ok(!await enMano())
 await p.evaluate(()=>{
  const {viveroAccion}=lab.mundo.ctx
  for(const orden of [{tipo:'abrirSaco'},{tipo:'verterTierra',lugar:'celda-3',ml:100},{tipo:'verterTierra',lugar:'celda-6',ml:100}]){
   const r=viveroAccion({...orden,manual:true})
   if(!r.ok)throw Error(r.mensaje)
  }
  prueba.actualizar()
 })
 await tapCelda(3)
 assert.deepEqual(await p.evaluate(()=>[3,6].map(i=>!!lab.juego.leer().vivero.medio.suelos['celda-'+i].llano)),[true,false])
 await tocar('arrastre')
 assert.ok(await p.evaluate(()=>lab.juego.leer().vivero.medio.suelos['celda-6'].llano))
 const original=await p.evaluate(()=>lab.ctrl.player.yaw)
 const [x,y]=await celda(6)
 await dedo('touchStart',[x,y])
 await dedo('touchMove',[x+49,y])
 await dedo('touchEnd')
 assert.ok(await p.evaluate(()=>lab.ctrl.player.yaw)<original)
 await tocar('KeyP')
 await foto('pausa')
 assert.ok(await boton('KeyE').isHidden())
 await p.locator('#portada [data-id=seguir]').tap()
 await paso()
 assert.ok(await boton('KeyE').isVisible())
 for(const [width,height] of [[640,320],[375,812],[320,568],[900,420]]){
  await p.setViewportSize({width,height});await paso()
  await p.waitForFunction(w=>innerWidth===w&&Math.abs(visualViewport.scale-1)<.02,width,{timeout:3000})
  await foto('movil-'+width)
  const fuera=await p.locator('#mandosHoja :is(button,.palanca):visible').evaluateAll(bs=>bs.filter(b=>{
   const {left,right,top,bottom,width,height}=b.getBoundingClientRect()
   return left<0||right>innerWidth||top<0||bottom>innerHeight||width<43||height<43
  }).map(b=>b.dataset.accion))
  assert.deepEqual(fuera,[])
 }
 assert.deepEqual(errores,[])
 console.log('Campaña móvil · HUD, guía, misiones, rueda, turba, multitáctil, aplanado, cámara, pausa y giro de pantalla OK')
}finally{await b.close()}
