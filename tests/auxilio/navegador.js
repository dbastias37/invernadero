// node build.js --test && node tests/auxilio/navegador.js
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {crearCampana} from '../../src/campana/index.js'

const almacen={dato:null,getItem(){return this.dato},setItem(k,v){this.k=k;this.dato=v}}
const juego=crearCampana({almacen})
assert.ok(juego.accion('nueva',{nombre:'La semilla',fuente:'jardin',fisica:true}).ok)
const mundo={perfil:{nombre:'Rosa'},compras:{},prologo:{correo:true}}
const {id,saldo}=juego.leer()
assert.ok(juego.accion('equipo',{id,mundo,sku:'inversion',precio:saldo,cantidad:1}).ok)
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:1160,height:648},offline:true,reducedMotion:'reduce'})
const errores=[]
p.on('pageerror',e=>{errores.push(e.message);console.log(e.stack)})
p.setDefaultTimeout(30000)
await p.addInitScript(({k,dato})=>{
 // La captura real del puntero no está disponible en el navegador sin ventana.
 delete Element.prototype.requestPointerLock
 if(!localStorage.getItem(k))localStorage.setItem(k,dato)
 requestAnimationFrame(function iniciar(){
  if(!window.lab){requestAnimationFrame(iniciar);return}
  lab.paused=true;lab.renderer.shadowMap.enabled=false
 })
},{k:almacen.k,dato:almacen.dato})
const abrir=async()=>{
 await p.goto(pathToFileURL(process.env.HTML||'dist/test.html').href)
 await p.waitForFunction(()=>window.lab)
 await p.locator('#germinando').waitFor({state:'hidden'})
 await p.locator('[data-id=campanas]').click();await p.locator('[data-id=espacio1]').click()
 await p.locator('#germinando').waitFor({state:'hidden'})
 await p.waitForFunction(()=>lab.mundo.ctx.datos.perfil?.nombre==='Rosa')
}
const mirar=()=>p.evaluate(()=>{
 const {ctrl,mundo,scene}=lab
 Object.assign(ctrl.player,{x:-1.5,z:3.89,bob:0,side:0})
 mundo.ctx.mirar(-.38,1.44,3.68)
 scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.016)
 return mundo.pista().texto
})
const gesto=async(dx,dy)=>{
 await p.mouse.move(580,324)
 await mirar()
 await p.mouse.down()
 await p.mouse.move(580+dx,324+dy,{steps:5})
 await p.mouse.up()
 await p.evaluate(()=>lab.mundo.paso(.016))
}
const foto=async k=>{
 if(!process.env.CAPTURAS)return
 await p.evaluate(()=>lab.draw(.016))
 await p.screenshot({path:process.env.CAPTURAS+'/'+k+'.jpg',quality:94})
}
try{
 await abrir()
 assert.match(await mirar(),/carta/)
 await foto('buzon')
 await gesto(25,0)
 assert.match(await mirar(),/carta/)
 await gesto(160,0)
 assert.match(await mirar(),/retirar/)
 assert.equal(await p.evaluate(()=>lab.objects.get('meson').node.visible),false)
 await foto('envio')
 await abrir()
 assert.match(await mirar(),/retirar/)
 await gesto(0,-160)
 const datos=await p.evaluate(()=>({saldo:lab.juego.leer().saldo,compras:lab.juego.leer().mundo.compras,
  visible:lab.objects.get('meson').node.visible,kit:lab.mundo.ctx.datos.planoCajon?.entregado,
  regalo:lab.juego.leer().vivero.regalo,pendiente:lab.juego.leer().vivero.auxilio.pendiente}))
 assert.deepEqual(datos,{saldo:0,compras:{inversion:1,meson:1,bandeja:1,tierra:1,kit:1},visible:false,kit:true,regalo:false,pendiente:false})
 assert.ok(await p.evaluate(()=>lab.mundo.prologo.ubicando))
 await p.evaluate(()=>{
  const {ctrl,mundo}=lab
  Object.assign(ctrl.player,{x:13.7,z:5.9,bob:0,side:0})
  mundo.ctx.mirar(14.9,0,5.9)
  ctrl.update();mundo.paso(.016)
 })
 await p.keyboard.press('e')
 assert.ok(await p.evaluate(()=>lab.objects.get('meson').node.visible&&!lab.mundo.prologo.ubicando))
 assert.deepEqual(errores,[])
 console.log('Buzón · Gastos iniciales, gesto corto, carta, recarga y retiro sin duplicar el regalo.')
}finally{await b.close()}
