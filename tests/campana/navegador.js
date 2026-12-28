import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

// El navegador está sin red y la interacción usa los mismos eventos que el
// HTML distribuido. Solo acortamos los desplazamientos entre estaciones.
// El launcher usa un perfil de disco. Aislarlo en una carpeta temporal
// para verificar también las recargas de la partida desde el HTML local.
const b=await chromium.launchPersistentContext('',{
 viewport:{width:1152,height:648},offline:true,reducedMotion:'reduce',executablePath:process.env.BROWSER||undefined,
 args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
const capturas=!!process.env.CAPTURAS
const responderAlInstalar=!!process.env.CATA_TARDIA
const p=await b.newPage()
// Este recorrido usa posiciones absolutas y también valida el modo sin
// permiso de captura. tests/acceso/puntero.js recorre la versión capturada.
await p.addInitScript(()=>{delete Element.prototype.requestPointerLock})
const errores=[]
p.setDefaultTimeout(90000)
p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack)})
p.on('request',r=>{if(/^https?:/.test(r.url()))errores.push(r.url())})
if(!capturas)await p.addInitScript(()=>{
 // En entornos sin GPU, en vez de esperar un render completo por cada tecla,
 // dibujamos el estudio, el mundo y la caja cuando llegamos a cada estación.
 requestAnimationFrame(function inicio(){
  if(!window.lab){requestAnimationFrame(inicio);return}
  lab.paused=true
  lab.renderer.shadowMap.enabled=false
 })
 if(!localStorage.getItem('invernadero.preferencias.v2'))
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({calidad:50,teclas:{},quieto:true}))
})
const esperar=()=>p.locator('#germinando').waitFor({state:'hidden'})
const tecla=k=>p.keyboard.press(k)
const menu=k=>p.locator('#portada [data-id="'+k+'"]').click()
const foto=async k=>{
 console.log(k)
 if(process.env.FOTO_PLANO&&['PlanoMeson','PlanoOcupado','PuertaInterior','Meson','Vereda','Transporte','Caja','Tarjeta','Sobres','Regador','Carta'].includes(k)){
  await p.evaluate(()=>{
   const {draw,hud,juego,clock,mundo}=lab
   draw(.016);hud.avisar('');hud.paso(juego.leer(),clock,false,mundo.pista());hud.visible(!mundo.ctx.enModal)
  })
  await p.screenshot({path:'dist/'+k+'.png'})
 }else if(capturas)await p.screenshot({path:'dist/'+k+'.jpg',quality:92})
 else if(['Personaje','Correo','Caja'].includes(k))await p.evaluate(()=>{
  if(lab.personas.abierto)lab.personas.paso(1/60)
  else lab.draw(1/60)
 })
}
const datos=()=>p.evaluate(()=>lab.juego.leer())
const historia=()=>p.evaluate(()=>lab.mundo.ctx.datos.prologo)
const estado=()=>p.evaluate(()=>({
 menu:window.lab?.menu.pagina,
 aspecto:window.lab?.mundo?.ctx.datos.perfil,
 prologo:window.lab?.mundo?.ctx.datos.prologo,
 modal:window.lab?.mundo?.ctx.enModal,
 mano:window.lab?.ctrl.moving?.id,objetivo:window.lab?.ctrl.hover,
 texto:document.body.innerText.slice(-900)
}))
async function inicio(){
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>window.lab)
 await esperar()
}
async function mirarMesa(){
 await p.evaluate(()=>{
  const {ctrl,mundo,objects,scene}=lab
  Object.assign(ctrl.player,{x:10.35,z:6.1,bob:0,side:0})
  const m=objects.get('meson')
  mundo.ctx.mirar(m.node.position.x,m.h,m.node.position.z)
  scene.updateMatrixWorld(true)
  ctrl.update();mundo.paso(1/60)
 })
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
}
async function comprobarMarcha(){
 const [normal,izquierda,derecha]=await p.evaluate(()=>{
  const {ctrl}=lab,antes={...ctrl.player}
  const emitir=(code,tipo)=>window.dispatchEvent(new KeyboardEvent(tipo,{code}))
  const andar=modificador=>{
   Object.assign(ctrl.player,{x:15,z:5,yaw:-Math.PI/2,pitch:0})
   if(modificador)emitir(modificador,'keydown')
   emitir('KeyW','keydown')
   for(let i=0;i<30;i++)ctrl.step()
   emitir('KeyW','keyup')
   if(modificador)emitir(modificador,'keyup')
   return ctrl.player.x-15
  }
  const medidas=[andar(),andar('ShiftLeft'),andar('ShiftRight')]
  Object.assign(ctrl.player,antes);ctrl.update()
  return medidas
 })
 assert.ok(normal>1&&izquierda>normal*1.5,'Shift debe acelerar la marcha')
 assert.equal(izquierda,derecha)
}
async function arrastrar(dx,dy){
 await p.mouse.move(576,324)
 await p.mouse.down()
 await p.mouse.move(576+dx,324+dy,{steps:5})
 await p.mouse.up()
}
async function continuar(){
 await p.reload()
 await p.waitForFunction(()=>window.lab)
 await esperar()
 await menu('campanas')
 await menu('espacio1')
 await esperar()
}
try{
 await inicio()
 assert.equal(await p.locator('#portada h1').innerText(),'Invernadero')
 await foto('Portada')
 await menu('campanas');await menu('espacio1')
 await p.fill('#nombreLocal','Rincón de Azucenas')
 await menu('tiporomance')
 await menu('firma')
 await menu('confirmar')
 const aspecto=k=>p.locator('#vestidor [data-persona="'+k+'"]').click()
 await p.fill('#vestidor input[name=nombre]','Catalina Paz')
 await aspecto('jardinero')
 await aspecto('jardinera')
 await aspecto('tela:4')
 await aspecto('rostro')
 await aspecto('base:+')
 await aspecto('pelo')
 await aspecto('peinado:+')
 await aspecto('tinte:3')
 await foto('Personaje')
 await aspecto('confirmar')
 await esperar()
 await p.waitForFunction(()=>lab.mundo.ctx.enModal)
 assert.equal(await p.evaluate(()=>lab.menu.previa),false,'Al entrar, la cámara deja la fachada')
 const partida=await datos()
 assert.equal(partida.nombre,'Rincón de Azucenas')
 assert.equal(partida.fuente,'romance')
 assert.equal(partida.saldo,12000000)
 assert.equal(partida.restaurada,false)
 assert.equal(partida.abierta,false)
 const perfil=await p.evaluate(()=>lab.mundo.ctx.datos.perfil)
 assert.equal(perfil.nombre,'Catalina Paz')
 assert.equal(perfil.base,2)
 assert.equal(perfil.apariencia.tela,4)
 assert.equal(perfil.apariencia.peinado,19)
 assert.equal(perfil.apariencia.tinte,3)
 await foto('Correo')
 await tecla('r')
 await tecla('Enter')
 await p.waitForFunction(()=>!lab.mundo.ctx.enModal)
 assert.equal((await historia()).linea,1)
 assert.equal((await historia()).correo,true)
 assert.equal(await p.evaluate(()=>lab.objects.get('meson').node.visible),false)
 await comprobarMarcha()
 // La toma se puede fijar antes de comprar el mesón, incluso en su
 // antigua posición de entrega. Es permanente durante toda la campaña.
 const grifo=()=>p.evaluate(()=>{
  const o=lab.objects.get('agua')
  return [o.fixed,...o.node.position.toArray(),o.node.rotation.y]
 })
 await p.evaluate(()=>{
  const {objects,ctrl}=lab,agua=objects.get('agua')
  ctrl.begin(agua);agua.node.position.copy(objects.get('meson').node.position);ctrl.commit()
 })
 const fija=await grifo()
 assert.ok(fija[0])
 // Los atajos antiguos no pueden restaurar, abrir, comprar, vender ni regar.
 for(const k of ['o','n','l','j','g','z'])await tecla(k)
 assert.equal(await p.evaluate(()=>lab.mundo.ctx.enModal||!!document.querySelector('#vivero[open],#libroBotanico[open]')),false)
 assert.equal((await datos()).restaurada,false)
 assert.equal((await datos()).dia,1)
 await tecla('e')
 await p.waitForFunction(()=>lab.mundo.ctx.enModal)
 // La misma E que abre el notebook permite entrar sin cortar la jornada.
 const escritorio=()=>p.evaluate(()=>lab.mundo.prologo.catalogo.escritorio.app)
 await tecla('e')
 assert.equal(await escritorio(),'')
 const clicPC=(x,y)=>p.evaluate(([x,y])=>lab.mundo.prologo.catalogo.escritorio.puntero([x,y],true,1),[x,y])
 await clicPC(30,716)
 await clicPC(46,653)
 assert.equal(await escritorio(),'Entrar')
 await clicPC(630,628)
 await clicPC(630,628)
 for(const k of ['e','Enter','Space'])await tecla(k)
 assert.ok(await p.evaluate(()=>lab.mundo.prologo.catalogo.escritorio.confirmando&&lab.mundo.ctx.enModal))
 await tecla('Escape')
 await tecla('e')
 assert.equal(await escritorio(),'')
 assert.equal((await datos()).dia,1)
 await tecla('a')
 assert.match(await p.locator('.cata-tel p').textContent(),/Plantas en persona/)
 assert.equal(await p.locator('.cata-tel img[hidden]').isVisible(),false)
 await foto('Llamada')
 assert.equal((await datos()).saldo,partida.saldo)
 await tecla('2')
 assert.equal((await historia()).llamada,2)
 assert.equal((await historia()).duda,true)
 assert.match(await p.locator('.cata-tel p').textContent(),/¡Revísalo!/)
 const responderCata=async()=>{
  await p.locator('.cata-tel [data-elige="1"]').click()
  assert.equal((await historia()).llamada,3)
  assert.equal((await historia()).broma,true)
 }
 if(!responderAlInstalar)await responderCata()
 await tecla('Enter')
 assert.equal(await escritorio(),'Insumos')
 assert.ok(await p.evaluate(()=>lab.mundo.ctx.enModal))
 await tecla('Escape')
 await p.waitForFunction(()=>!lab.mundo.ctx.enModal)
 const pagado=partida.saldo-181480
 assert.equal((await datos()).saldo,pagado)
 assert.equal((await datos()).envios[0].items.length,3)
 await p.evaluate(()=>{
  const {mundo,ctrl,juego,scene}=lab,{ctx}=mundo
  for(let i=0;i<500&&!juego.leer().reparto?.fin;i++)mundo.reparto.paso(.2)
  const {x,z}=juego.leer().envios[0].suelo
  Object.assign(ctrl.player,{x,z:z-1.25,bob:0,side:0})
  ctx.mirar(x,.2,z);scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.02)
  for(const [dx,dy] of [[0,120],[-120,0],[120,0],[0,-120]]){
   const sentido=dx<0?'izquierda':dx>0?'derecha':dy<0?'arriba':'abajo'
   if(mundo.pista().movimiento!==sentido)throw Error('Falta el gesto de la caja hacia '+sentido)
   ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
   mundo.paso(.02)
   window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:dy}))
   window.dispatchEvent(new MouseEvent('mouseup',{button:0}));mundo.paso(.02)
  }
 })
 assert.ok((await datos()).envios[0].recibido)
 const pendiente=()=>p.evaluate(()=>lab.mundo.prologo.ubicando&&!lab.objects.get('meson').node.visible&&!lab.objects.get('almaciguero').node.visible)
 assert.ok(await pendiente())
 await tecla('e')
 assert.ok(await pendiente(),'No se puede instalar desde la vereda')
 const regalo=async()=>(await datos()).envios.find(q=>q.cata)
 const recoger=async()=>{
  await p.evaluate(()=>{
   const {ctrl,mundo,scene,juego}=lab
   const {x,z}=juego.leer().envios.find(q=>q.cata).suelo
   Object.assign(ctrl.player,{x:x-1.05,z,bob:0,side:0})
   mundo.ctx.mirar(x,.27,z);scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.02)
  })
  assert.match(await p.evaluate(()=>lab.mundo.pista().texto),/Tomar la caja de Cata/)
  await foto('Vereda')
  await tecla('e')
  assert.equal((await regalo()).ubicacion,'manos')
  assert.equal((await regalo()).suelo,undefined)
  await foto('Transporte')
 }
 assert.equal((await regalo()).origen,'Concepción')
 assert.ok((await regalo()).suelo)
 if(!responderAlInstalar)await recoger()
 await continuar()
 assert.equal(await p.evaluate(()=>lab.mundo.prologo.llevando),!responderAlInstalar)
 assert.ok(await pendiente(),'Se conserva el pedido abierto, sin materializar la mesa')
 // E conserva el acceso por las dos puertas antes de colocar la mesa.
 for(const [id,x,z] of [['calle',0,4.8],['servicio',8.4,8.6]]){
  await p.evaluate(([x,z])=>{
   const {ctrl,mundo}=lab
   Object.assign(ctrl.player,{x:x-1.18,z,bob:0,side:0})
   mundo.ctx.mirar(x,1.3,z)
  },[x,z])
  await tecla('e')
  assert.equal(await p.evaluate(id=>{
   const {ctrl}=lab
   for(let i=0;i<90;i++)ctrl.step()
   return ctrl.actuators[id].t
  },id),1)
  assert.ok(await pendiente())
 }
 await p.evaluate(()=>{
  const {ctrl,mundo,clock}=lab
  clock.ensayoClima='tormenta'
  Object.assign(ctrl.player,{x:10.75,z:6.89,bob:0,side:0})
  mundo.ctx.mirar(8.9,1.24,7.95)
 })
 await foto('PuertaInterior')
 const proyectar=async(x,z)=>p.evaluate(([x,z])=>{
  const {ctrl,mundo,scene}=lab
  Object.assign(ctrl.player,{x:10.35,z:6.1,bob:0,side:0})
  mundo.ctx.mirar(x,0,z)
  scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.016)
  return mundo.pista().plano
 },[x,z])
 assert.match((await proyectar(9.3,6.1)).detalle,/lavadero/)
 await foto('PlanoOcupado')
 await tecla('e')
 assert.ok(await pendiente())
 assert.match((await proyectar(9.3,5.21)).detalle,/lavadero/)
 await tecla('e')
 assert.ok(await pendiente())
 assert.ok((await proyectar(10.35,8.45)).error)
 await tecla('e')
 assert.ok(await pendiente())
 await p.mouse.click(576,324,{button:'middle'})
 assert.equal(await p.evaluate(()=>lab.mundo.rueda.abierta),false)
 assert.equal((await proyectar(12.05,5.85)).error,false)
 await tecla('r')
 const angulo=Math.PI/2
 assert.equal((await proyectar(12.05,5.85)).error,false)
 await foto('PlanoMeson')
 await tecla('e')
 assert.ok(await p.evaluate(()=>!lab.ctrl.moving&&lab.mundo.ctx.datos.prologo.instalado&&lab.objects.get('almaciguero').node.visible))
 assert.deepEqual(await grifo(),fija)
 assert.ok(Math.abs(await p.evaluate(()=>lab.objects.get('meson').node.rotation.y)-angulo)<.001)
 await mirarMesa()
 // La llamada puede terminar después de instalar la mesa. La caja espera afuera.
 if(responderAlInstalar){
  await responderCata()
  assert.ok((await regalo()).suelo)
  assert.equal(await p.evaluate(()=>lab.scene.getObjectByName('Regalo de Cata').visible),false)
  await recoger()
  await mirarMesa()
 }
 assert.match(await p.evaluate(()=>lab.mundo.pista().texto),/Dejar la caja de Cata/)
 await tecla('e')
 assert.equal((await regalo()).ubicacion,'meson')
 assert.equal(await p.evaluate(()=>lab.mundo.ctx.enModal),false)
 await mirarMesa()
 await foto('Meson')
 await tecla('e')
 await p.waitForFunction(()=>lab.mundo.ctx.enModal)
 await p.waitForFunction(()=>document.querySelector('.cata-guia strong')?.textContent.includes('1 / 7'))
 await foto('Caja')
 // Un clic sin arrastre o un movimiento en sentido opuesto no abre la caja.
 await p.mouse.click(576,324)
 assert.equal((await historia()).paso||0,0)
 await arrastrar(0,-120)
 assert.equal((await historia()).paso||0,0)
 const gestos=[[0,190],[-190,0],[190,0],[0,-190],[0,190],[-190,0],[0,-190]]
 for(const [i,[x,y]] of gestos.entries()){
  const sentido=x<0?'izquierda':x>0?'derecha':y<0?'arriba':'abajo'
  assert.equal(await p.locator('.cata-guia svg.ratonGuia').getAttribute('data-gesto'),sentido)
  await arrastrar(x,y)
  await p.waitForFunction(n=>lab.mundo.ctx.datos.prologo.paso===n,i+1)
  if(i===2)await foto('Tarjeta')
  if(i===3){
   assert.match(await p.locator('.cata-guia').getAttribute('aria-label'),/sentir compañía en tu nueva tienda/)
   await foto('Carta')
  }
  if(i===4)await foto('Sobres')
  if(i===5)await foto('Regador')
  if(i<6)assert.equal((await datos()).vivero.regalo,false)
  if(i===2){
   await tecla('Escape')
   await p.waitForFunction(()=>!lab.mundo.ctx.enModal)
   await continuar()
   assert.equal((await historia()).paso,3)
   assert.equal((await datos()).vivero.regalo,false)
   assert.equal((await datos()).saldo,pagado)
   await mirarMesa()
   await tecla('e')
   await p.waitForFunction(()=>lab.mundo.ctx.enModal)
   await p.waitForFunction(()=>document.querySelector('.cata-guia strong')?.textContent.includes('4 / 7'))
  }
 }
 await p.waitForFunction(()=>lab.juego.leer().vivero.regalo)
 const entrega=await datos()
 assert.ok((await regalo()).recibido)
 assert.equal(Object.keys(entrega.vivero.lotes).length,6)
 assert.equal(entrega.saldo,pagado)
 assert.equal(entrega.vivero.sustrato,10000)
 assert.equal(entrega.stock.length,0)
 assert.equal(entrega.ventas,0)
 await foto('Regalo')
 await continuar()
 const vuelta=await datos()
 assert.equal(vuelta.id,partida.id)
 assert.deepEqual(await grifo(),fija)
 assert.deepEqual(vuelta.vivero.lotes,entrega.vivero.lotes)
 assert.equal(vuelta.saldo,pagado)
 assert.equal((await historia()).paso,7)
 assert.equal((await historia()).llamada,3)
 assert.deepEqual(await p.evaluate(()=>lab.mundo.ctx.datos.perfil),perfil)
 assert.ok(Math.abs(await p.evaluate(()=>lab.objects.get('meson').node.rotation.y)-angulo)<.001)
 // Perchero en la pared del invernadero. Cambiar accesorios sin crear otro perfil.
 await p.evaluate(()=>{
  const {ctrl,mundo,scene}=lab
  Object.assign(ctrl.player,{x:9.57,z:1.42,bob:0,side:0})
  mundo.ctx.mirar(9.57,1.862,.2)
  scene.updateMatrixWorld(true)
  ctrl.update();mundo.paso(1/60)
 })
 await tecla('e')
 await p.waitForFunction(()=>lab.personas.abierto,null,{timeout:5000})
 await aspecto('zapatos:+')
 await aspecto('gorro:+')
 await aspecto('accesorios')
 await aspecto('collar:+')
 await aspecto('lentes:+')
 await aspecto('confirmar')
 await continuar()
 const vestido=await p.evaluate(()=>lab.mundo.ctx.datos.perfil)
 assert.deepEqual(vestido,{...perfil,apariencia:{...perfil.apariencia,zapatos:1,gorro:1,collar:1,lentes:1}})
 // También se rescata una distribución antigua marcada como instalada,
 // con el regalo ya abierto y con sus seis sobres en el inventario.
 await p.evaluate(()=>{
  const {objects,ctrl}=lab
  objects.get('meson').node.position.copy(objects.get('agua').node.position)
  ctrl.guardarDistribucion()
 })
 await continuar()
 assert.ok(await pendiente())
 assert.equal((await proyectar(12.05,5.85)).error,false)
 await tecla('e')
 assert.equal(await p.evaluate(()=>lab.mundo.prologo.ubicando),false)
 assert.deepEqual((await datos()).vivero.lotes,entrega.vivero.lotes)
 assert.equal((await historia()).paso,7)
 assert.deepEqual(await grifo(),fija)
 assert.deepEqual(errores,[])
 console.log('Inicio, personaje, correo, movimiento, compra, Cata, giro, apertura manual y recarga sin red OK')
}catch(error){
 console.error(await estado().catch(()=>errores))
 throw error
}finally{await b.close()}
