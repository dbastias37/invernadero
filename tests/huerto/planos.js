// Con node build.js --test se habilita la cámara de pruebas. La rueda,
// el menú del proveedor y los gestos usan los eventos del juego distribuido.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}

const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const errores=[]
 const p=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1280,height:720}})
 p.setDefaultTimeout(80000)
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack)})
 await p.addInitScript(({estado,planos})=>{
  if(!localStorage.getItem('invernadero.campana.v1')){
   localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
   localStorage.setItem('invernadero.segunda-hoja.local.'+estado.campana.id,JSON.stringify(planos.hoja))
   localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:100}))
  }
  requestAnimationFrame(function pausa(){
   if(!window.lab){requestAnimationFrame(pausa);return}
   lab.paused=true
   if(!lab.mundo.activo)lab.renderer.shadowMap.enabled=false
  })
 },ejemplo)
 async function cargar(){
  await p.goto(pathToFileURL('dist/test.html').href)
  await p.waitForFunction(()=>window.lab)
  const carga=()=>p.locator('#germinando').waitFor({state:'hidden'})
  await carga();await p.evaluate(()=>{document.querySelector('[data-id=campanas]').click();document.querySelector('[data-id=espacio1]').click()});await carga()
  await p.evaluate(()=>{
   const {scene,ctrl,mundo,hud,clock,juego}=lab
   window.frame=()=>{
    scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.02)
    hud.visible(true);hud.paso(juego.leer(),clock,false,mundo.pista())
   }
   window.mirar=(x,z,px=x,pz=z+2.1,y=0)=>{
    Object.assign(ctrl.player,{x:px,z:pz,bob:0,side:0})
    mundo.ctx.mirar(x,y,z);frame();frame()
   }
  })
 }
 await cargar()
 const foto=async id=>{
  if(!process.env.CAPTURAS)return
  await p.evaluate(()=>{frame();lab.draw(.02)})
  await p.screenshot({path:process.env.CAPTURAS+'/'+id+'.jpg',quality:92})
 }
 const mirar=(...a)=>p.evaluate(a=>mirar(...a),a)
 const tecla=async k=>{await p.keyboard.press(k);await p.evaluate(()=>frame())}
 const plano=()=>p.evaluate(()=>lab.juego.leer().mundo.trazado)
 const saldo=()=>p.evaluate(()=>lab.juego.leer().saldo)
 const pista=()=>p.evaluate(()=>lab.mundo.pista().texto)
 const rueda=async (n,nombre)=>{
  await p.mouse.move(640,360)
  while(n--)await p.mouse.wheel(0,-110)
  await p.waitForFunction(nombre=>document.querySelector('#implementos .nombre').textContent===nombre,nombre)
  await foto('rueda-'+nombre.split(' ')[0])
  await p.mouse.click(640,360)
  assert.ok(await p.locator('#implementos').isHidden())
  await p.evaluate(()=>frame())
 }
 const inicio=await saldo()
 await mirar(14,3.2,14.8,6.3)
 await p.mouse.click(640,360,{button:'middle'})
 assert.ok(await p.locator('#implementos .ratonGuia').isVisible())
 await p.mouse.down()
 await p.mouse.move(640,412)
 await p.mouse.up()
 assert.match(await p.locator('#implementos .marca').textContent(),/Taller/)
 await tecla('Escape')
 await rueda(1,'Plano azul')
 await tecla('e')
 await mirar(15.6,4.4,14.8,6.3)
 await foto('lamina')
 await tecla('e')
 const original={w:4,d:3,x:14.8,z:3.8}
 assert.deepEqual(await plano(),original,await pista())
 await mirar(14.8,3.8)
 await foto('guardado')
 assert.equal(await saldo(),inicio)
 await tecla('e')
 await mirar(17,4.5);await tecla('r');await tecla('q')
 assert.deepEqual(await plano(),original)
 await rueda(2,'Dos planos enrollados')
 await mirar(17,4.5)
 await tecla('r')
 await foto('rollos')
 await tecla('e')
 assert.deepEqual(await plano(),{x:17,z:4.5,w:3,d:4})
 await p.keyboard.down('h');await foto('mapa');await p.keyboard.up('h')
 await p.evaluate(()=>{
  const {objects,T}=lab,panel=objects.get('pc').node.getObjectByName('Escritorio del notebook')
  const q=panel.localToWorld(new T.Vector3()),l=panel.localToWorld(new T.Vector3(0,0,.99))
  mirar(q.x,q.z,l.x,l.z,q.y)
 })
 await p.keyboard.press('e')
 assert.ok(await p.evaluate(()=>lab.mundo.enModal))
 await p.keyboard.press('/');await p.keyboard.type('bancal')
 for(let i=0;i<3;i++)await p.keyboard.press('Enter')
 const pedido=await p.evaluate(()=>lab.juego.leer().envios.at(-1))
 assert.equal(pedido.items[0].id,'bancal.medida')
 const costo=pedido.items[0].precio
 assert.equal(await saldo(),inicio-costo)
 await p.evaluate(()=>lab.mundo.prologo.cerrar())
 await mirar(17,4.5);await tecla('e');await tecla('r');await mirar(15,4.4)
 await tecla('e')
 const nuevo={x:15,z:4.4,w:4,d:3}
 assert.deepEqual(await plano(),nuevo,await pista())
 assert.equal((await p.evaluate(()=>lab.objects.get('bancal-1').node.visible)),false)
 await cargar()
 assert.deepEqual(await plano(),nuevo)
 await mirar(15,4.4)
 assert.match(await pista(),/vereda/)
 await p.evaluate(()=>{
  const {ctx}=lab.mundo
  ctx.viveroAccion({tipo:'tiempo',segundos:121})
  for(let i=0;i<500&&!lab.juego.leer().reparto?.fin;i++)lab.mundo.reparto.paso(.2)
  window.arrastrar=(dx,dy)=>{
   ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
   frame()
   window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:dy}))
   window.dispatchEvent(new MouseEvent('mouseup',{button:0}));frame()
  }
  for(const [dx,dy] of [[0,120],[-120,0],[120,0],[0,-120]]){
   mirar(-2.42,6.81,-2.42,5.54,.22)
   arrastrar(dx,dy)
  }
 })
 assert.deepEqual(await plano(),{...nuevo,entregado:true},await pista())
 await mirar(15,4.4)
 assert.match(await pista(),/instalar/)
 await tecla('e');await mirar(16,3.9);await tecla('e')
 await foto('listo')
 await p.evaluate(()=>arrastrar(90,0))
 assert.equal(await plano(),undefined,await pista())
 const final=await p.evaluate(()=>lab.juego.leer().vivero)
 assert.equal(final.kitPagado,undefined)
 assert.equal(final.medio.bancales[0].x,16)
 assert.equal(final.medio.bancales[0].paso,0)
 assert.equal(await saldo(),inicio-costo)
 assert.deepEqual(errores,[])
 console.log('Herramientas, cancelar, dos visuales, pedido real, traslado en ruta, recarga, vereda e instalación sin recargo OK')
}finally{await browser.close()}
