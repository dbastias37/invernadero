// node build.js --test && node tests/menu/navegador.js
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
const navegador=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
try{
 const p=await navegador.newPage({offline:true,viewport:{width:1280,height:720},reducedMotion:'no-preference'})
 const errores=[]
 p.setDefaultTimeout(80000)
 p.on('pageerror',e=>{errores.push(e.stack);console.error(e.stack)})
 await p.addInitScript(()=>{
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{KeyR:'KeyU',KeyW:'KeyI'},quieto:false,calidad:75}))
  let motor
  Object.defineProperty(window,'lab',{get:()=>motor,set:v=>{motor=v;v.paused=true}})
 })
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>!!window.lab)
 await p.locator('#germinando').waitFor({state:'hidden'})
 const foto=async id=>{
  if(!process.env.CAPTURAS)return
  await p.evaluate(()=>{lab.draw(.02);lab.hud.avisar('')})
  await p.screenshot({path:'dist/ayuda-'+id+'.jpg',quality:91})
 }
 await p.locator('#letras [data-id=tutorial]').click()
 await p.locator('#letras [data-id=guia0]').click()
 for(let n=0;n<9;n++){
  const guia=p.locator('#letras')
  if(n===1){
   assert.ok((await guia.locator('kbd').allTextContents()).includes('U'))
   assert.equal(await guia.locator('.hojita svg').getAttribute('data-gesto'),'lateral')
  }
  if(n===3||n===5||n===8)assert.equal(await guia.locator('.hojita svg').getAttribute('data-gesto'),'arriba')
  if(process.env.CAPTURAS&&[1,2,3,5].includes(n))await p.screenshot({path:'dist/ayuda-guia'+n+'.jpg',quality:91})
  if(n<8)await guia.locator('[data-id=guia'+(n+1)+']').click()
 }
 const meta=p.locator('#tablero .meta')
 const gesto=async(tipo,accion)=>{
  assert.match(await meta.innerText(),accion)
  assert.equal(await meta.locator('svg').getAttribute('data-gesto'),tipo)
  assert.ok(await meta.locator('svg').isVisible())
 }
 await p.evaluate(()=>{
  const {juego,menu,ctrl,mundo,vivero,clock,hud,scene,objects,T}=lab
  menu.ocultar();lab.renderer.shadowMap.enabled=false
  juego.accion('nueva',{espacio:1,nombre:'Los Aromos',fuente:'jardin',fisica:true})
  ctrl.seleccionar(juego.leer().id);vivero.seleccionar(juego.leer());mundo.iniciar(null)
  window.refrescar=()=>{
   scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.02)
   mundo.misiones.leer(true);hud.paso(juego.leer(),clock,false,mundo.pista());hud.avisar('');hud.visible(true)
  }
  window.apuntar=(k,mano,x=10.08,z=5.76)=>{
   ctrl.cancel();mundo.ctx.equipar(null)
   if(mano)ctrl.begin(objects.get(mano))
   Object.assign(ctrl.player,{x,z,side:0,bob:0})
   const o=objects.get(k),q=vivero.posicion(k)||o.node.localToWorld(new T.Vector3(0,o.h*.5,0))
   mundo.ctx.mirar(q.x,q.y,q.z)
   refrescar();refrescar()
  }
 })
 assert.match(await p.locator('.pistaPC').innerText(),/Enter/)
 await foto('correo')
 await p.keyboard.press('Enter')
 await p.evaluate(()=>refrescar())
 assert.match(await meta.innerText(),/Notebook/)
 assert.match(await p.locator('#tablero .atajos').innerText(),/Caminar/)
 assert.deepEqual((await p.locator('#tablero .atajos kbd').allTextContents()).slice(0,4),['I','A','S','D'])
 await foto('inicio')
 await p.evaluate(()=>{
  const {mundo,ctrl}=lab
  Object.assign(ctrl.player,{x:-2,z:5})
  mundo.ctx.mirar(0,1.5,4.8);refrescar()
 })
 assert.match(await p.locator('.rumbo').innerText(),/Entrada/)
 await foto('rumbo')
 await p.evaluate(()=>{
  const {mundo}=lab,ctx=mundo.ctx
  Object.assign(ctx.datos.compras,{tierra:1,meson:1,bandeja:1,kit:1})
  Object.assign(ctx.datos.prologo,{llamada:3,instalado:true})
  ctx.viveroAccion({tipo:'regalo'});mundo.prologo.recibir()
  apuntar('saco',null,11.16,2.22)
 })
 await gesto('lateral',/hilo del saco/)
 assert.equal(await meta.locator('.cuerpoGuia').evaluate(n=>getComputedStyle(n).animationName),'ladoMouse')
 await foto('saco')
 await p.evaluate(()=>{
  const {mundo}=lab
  const hacer=(dx,dy)=>{
   mundo.ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
   window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:dy}))
   window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
   refrescar()
  }
  hacer(85,0)
  apuntar('celda-6','saco')
 })
 await gesto('mantener',/Llenar/)
 await foto('llenar')
 const estable=await p.evaluate(()=>{
  const {mundo}=lab
  const dibujo=document.querySelector('.meta svg')
  mundo.ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
  for(let i=0;i<16;i++)refrescar()
  const mismo=dibujo===document.querySelector('.meta svg')
  for(let i=0;i<25;i++)refrescar()
  window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
  apuntar('celda-6')
  return mismo
 })
 assert.ok(estable,'No reiniciar la animación al cambiar los mililitros')
 await gesto('lateral',/Aplanar/)
 await foto('nivelar')
 await p.evaluate(()=>{
  const {mundo}=lab
  const f=mundo.huerto.foco()
  f.gesto({dt:.1,dx:45,dy:0,inicio:true});f.soltar()
  mundo.ctx.viveroAccion({tipo:'plantar',manual:true,lugar:'celda-6',clave:'F001',variante:0})
  apuntar('celda-6','spray')
 })
 await gesto('mantener',/Pulverizar/)
 await foto('regar')
 await p.evaluate(()=>{
  const {mundo}=lab
  mundo.ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
  for(let i=0;i<56;i++)refrescar()
  window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
  mundo.ctx.viveroAccion({tipo:'tiempo',segundos:150})
  apuntar('celda-6','pala')
 })
 await gesto('arriba',/cepellón/)
 await foto('cepellon')
 assert.ok(await p.locator('.rumbo').isHidden())
 await p.evaluate(()=>apuntar('agua','regadera',11.7,6.23))
 await gesto('mantener',/Recargar/)
 await foto('recarga')
 await p.keyboard.press('u')
 await p.evaluate(()=>refrescar())
 await gesto('lateral',/Fijar ángulo/)
 await foto('girar')
 await p.keyboard.press('e');await p.evaluate(()=>refrescar())
 assert.equal(await p.evaluate(()=>lab.ctrl.turning),false)
 await p.evaluate(()=>{lab.mundo.ctx.prefs.quieto=true;refrescar()})
 assert.equal(await meta.locator('svg').evaluate(s=>s.getAnimations({subtree:true}).length),0)
 await p.evaluate(()=>{lab.mundo.ctx.prefs.ayudas=false;refrescar()})
 assert.equal(await meta.locator('svg').count(),0)
 assert.equal(await p.locator('.rumbo').isVisible(),false)
 assert.deepEqual(errores,[])
 console.log('Guía visual · Correo, teclas reasignadas, rumbo, cultivo, palanca, agua, giro y accesibilidad OK')
}finally{await navegador.close()}
