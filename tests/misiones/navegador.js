// node build.js --test && BROWSER=/ruta/a/chromium node tests/misiones/navegador.js
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import {semillero} from '../campana/avanzada.js'

const navegador=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
try{
 const p=await navegador.newPage({offline:true,viewport:{width:1366,height:768},reducedMotion:'reduce'})
 const errores=[]
 p.setDefaultTimeout(90000)
 p.on('pageerror',e=>{errores.push(e.stack);console.error(e.stack)})
 await p.addInitScript(()=>{
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:70}))
  let motor
  Object.defineProperty(window,'lab',{get:()=>motor,set:v=>{motor=v;v.paused=true}})
 })
 await p.goto(pathToFileURL('dist/test.html').href,{waitUntil:'commit'})
 await p.waitForFunction(()=>!!window.lab)
 await p.locator('#germinando').waitFor({state:'hidden'})
 const hud=p.locator('#tablero .tarea'),lista=p.locator('#misionesDia')
 const foto=async nombre=>{if(process.env.CAPTURAS)await p.screenshot({path:'dist/misiones-'+nombre+'.jpg',quality:94})}
 await p.evaluate(dibujar=>{
  const {juego,menu,ctrl,mundo,vivero,clock,hud,scene}=lab
  menu.ocultar()
  lab.renderer.shadowMap.enabled=false
  juego.accion('nueva',{espacio:1,nombre:'Flor de barrio',fuente:'jardin',fisica:true})
  ctrl.seleccionar(juego.leer().id);vivero.seleccionar(juego.leer());mundo.iniciar(null)
  window.actualizarHUD=()=>{
   scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.01)
   if(dibujar)lab.draw(.01)
   mundo.misiones.leer(true);hud.paso(juego.leer(),clock,false,mundo.pista());hud.avisar('');hud.visible(true)
  }
 },!!process.env.CAPTURAS)
 await p.keyboard.press('Enter')
 await p.evaluate(()=>actualizarHUD())
 assert.match(await hud.innerText(),/Pide el equipo inicial/)
 assert.equal(await hud.locator('li.hecha').count(),1)
 assert.equal(await hud.locator('li.siguiente').count(),1)
 assert.equal(await hud.locator('svg.gema').count(),1)
 const medidas=()=>p.evaluate(()=>{
  const el=s=>document.querySelector('#tablero '+s)
  const r=el('.tarea').getBoundingClientRect()
  return {abajo:r.bottom,arriba:r.top,reloj:el('.estado').getBoundingClientRect().bottom,
   ancho:r.right,alto:innerHeight,centro:innerWidth/2,
   peso:[...el('.tarea').querySelectorAll('li')].slice(0,2).map(li=>getComputedStyle(li).fontWeight)}
 })
 const inicial=await medidas()
 assert.deepEqual(inicial.peso,['700','400'])
 assert.ok(inicial.arriba>inicial.reloj&&inicial.ancho<inicial.centro)
 await foto('inicio')
 console.log('Inicio',inicial)
 await p.keyboard.press('Tab')
 await lista.waitFor()
 // La recogida y la colocación de la caja de Cata tienen sus propias filas.
 assert.equal(await lista.locator('[data-grupo=inicio]>ul>li').count(),8)
 const barrido=lista.locator('[data-grupo=obras]>ul>li').filter({hasText:'Barre el salón y la vereda'})
 assert.equal(await barrido.locator('ul>li').count(),2)
 assert.match(await barrido.innerText(),/Salón · 0 %/)
 assert.match(await barrido.innerText(),/Frontis · 0 %/)
 assert.ok(await lista.locator('[data-grupo=obras] li').count()>25)
 assert.equal(await p.evaluate(()=>lab.mundo.enModal),true)
 await foto('lista')
 await p.keyboard.press('Tab')
 await lista.waitFor({state:'hidden'})
 assert.equal(await p.evaluate(()=>lab.mundo.enModal),false)
 await p.keyboard.down('h')
 assert.equal(await hud.isVisible(),false)
 await p.keyboard.up('h')
 await p.evaluate(()=>{
  const {mundo,ctrl}=lab
  mundo.ctx.datos.obras.avance.moverIsla=1
  Object.assign(ctrl.player,{x:3.8,z:4.5});mundo.ctx.mirar(6,1,3)
  mundo.obras.implementos().find(v=>v[0]==='escoba')[3]()
  actualizarHUD()
 })
 assert.match(await hud.innerText(),/Barre el salón/)
 await foto('salon')
 await hud.locator('button').click()
 await lista.waitFor()
 await p.keyboard.press('Escape')
 await lista.waitFor({state:'hidden'})
 await p.evaluate(()=>{
  const {mundo,ctrl}=lab
  mundo.ctx.equipar(null)
  Object.assign(ctrl.player,{x:11,z:4});mundo.ctx.mirar(12,1,2)
  mundo.ctx.viveroAccion({tipo:'regalo'})
  mundo.ctx.datos.prologo.instalado=true
  Object.assign(mundo.ctx.datos.compras,{tierra:1,meson:1,bandeja:1})
  actualizarHUD()
 })
 assert.match(await hud.innerText(),/primer almácigo/)
 await foto('siembra')
 for(const [width,height] of [[844,390],[600,360],[390,844],[1280,720]]){
  await p.setViewportSize({width,height})
  const m=await medidas()
  console.log(width,height,m)
  assert.ok(m.arriba>=m.reloj&&m.ancho<m.centro&&m.abajo<m.alto*.85)
 }
 await p.evaluate(()=>{
  lab.mundo.ctx.prefs.ayudas=false
  actualizarHUD()
 })
 assert.equal(await hud.isVisible(),false)
 await p.keyboard.press('Tab')
 await lista.waitFor()
 await lista.locator('button').click()
 await lista.waitFor({state:'hidden'})
 await p.setViewportSize({width:1366,height:768})
 const {almacen}=semillero()
 await p.evaluate(dato=>{
  const {juego,ctrl,vivero,mundo}=lab
  mundo.salir();juego.cerrar()
  localStorage.setItem('invernadero.campana.v1',dato)
  juego.abrir(1,JSON.parse(dato).campana.id)
  ctrl.seleccionar(juego.leer().id)
  vivero.seleccionar(juego.leer())
  mundo.iniciar(null)
  mundo.ctx.prefs.ayudas=true
  Object.assign(ctrl.player,{x:3.8,z:4.5});mundo.ctx.mirar(6,1,3)
  const ordenar=(tipo,d)=>{const r=juego.accion(tipo,d);if(!r.ok)throw Error(r.mensaje)}
  ordenar('agenda',{accion:'cita',dia:1,tipo:'retiro',especie:'lactuca_sativa_hoja',n:2})
  ordenar('agenda',{accion:'evento',tipo:'nocturna',dia:1})
  actualizarHUD()
 },almacen.dato)
 await p.keyboard.press('Tab')
 await lista.waitFor()
 assert.match(await lista.locator('[data-grupo=citas]').innerText(),/2 × Lechuga de hoja/)
 assert.match(await lista.locator('[data-grupo=evento]').innerText(),/19:00/)
 assert.equal(await lista.locator('[data-grupo=demanda]>ul>li').count(),5)
 await p.keyboard.press('Escape')
 await p.evaluate(()=>{
  const {juego}=lab
  juego.accion('local',{tipo:'exponer',expuestas:[1,2]})
  const r=juego.accion('abrir')
  if(!r.ok)throw Error(r.mensaje)
  actualizarHUD()
 })
 assert.match(await hud.innerText(),/Retiro de/)
 assert.match(await hud.innerText(),/Venta nocturna/)
 await foto('retiro')
 await p.evaluate(()=>{
  const {juego}=lab
  const r=juego.accion('local',{tipo:'acordar',cliente:juego.leer().cliente.id,lote:[1,2],total:4380})
  if(!r.ok)throw Error(r.mensaje)
  actualizarHUD()
 })
 assert.match(await hud.innerText(),/Lleva al mostrador/)
 assert.equal(await hud.locator('li.hecha').count(),2)
 await foto('cobro')
 await p.evaluate(()=>{
  const {juego}=lab
  const r=juego.accion('local',{tipo:'cobrar',cliente:juego.leer().cliente.id,mostrador:[1,2]})
  if(!r.ok)throw Error(r.mensaje)
  actualizarHUD()
 })
 await p.keyboard.press('Tab')
 assert.equal(await lista.locator('[data-grupo=cobros] li.hecha').count(),1)
 assert.equal(await lista.locator('[data-grupo=citas]').count(),0)
 await p.keyboard.press('Tab')
 assert.deepEqual(errores,[])
 console.log('HUD, guía, lista, gestos y tamaños OK')
}finally{await navegador.close()}
