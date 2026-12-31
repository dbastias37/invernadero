// BROWSER=/ruta/chromium node tests/cafe/navegador.js después de node build.js --test
import {configurarCursor,clicar} from '../acceso/cursor.js'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
import {crearCampana} from '../../src/campana/index.js'
import {repartir,abrirCaja} from '../proveedor/repartir.js'
import {listado} from '../../src/prologo/ofertas.js'
const almacen={dato:JSON.stringify(ejemplo.estado),setItem(k,d){this.dato=d},getItem(){return this.dato}}
const j=crearCampana({almacen}),lineas=[listado(j.leer()).find(p=>p.id==='cafetera')]
assert.ok(j.accion('encargarInsumos',{lineas,revision:j.leer().revision}).ok)
assert.ok(j.accion('vivero',{orden:{tipo:'tiempo',segundos:180}}).ok)
repartir(j)
for(const q of j.leer().envios.filter(x=>!x.recibido))abrirCaja(j,q)
assert.equal(j.leer().mundo.compras.cafetera,1)
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox','--use-gl=angle','--use-angle=swiftshader']})
try{
 const p=await b.newPage({offline:true,viewport:{width:1200,height:760}}),errores=[]
 p.setDefaultTimeout(300000)
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack?.slice(0,500))})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,340))})
 const foto=async nombre=>{if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/'+nombre+'.jpg',quality:91})}
 await p.addInitScript(configurarCursor)
 await p.addInitScript(({estado,planos})=>{
  if(!localStorage.getItem('invernadero.campana.v1')){
   localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
   localStorage.setItem('invernadero.segunda-hoja.local.'+estado.campana.id,JSON.stringify(planos.hoja))
   localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:false,calidad:55}))
  }
  requestAnimationFrame(function inicio(){if(!window.lab){requestAnimationFrame(inicio);return}lab.paused=true;lab.renderer.shadowMap.enabled=false})
 },{estado:JSON.parse(almacen.dato),planos:ejemplo.planos})
 const inicio=async()=>{
  await p.goto(pathToFileURL('dist/test.html').href)
  await p.waitForFunction(()=>window.lab)
  const espera=()=>p.locator('#germinando').waitFor({state:'hidden'})
  await espera();await p.evaluate(()=>{document.querySelector('[data-id=campanas]').click();document.querySelector('[data-id=espacio1]').click()});await espera()
  await p.keyboard.press("Shift")
 }
 await inicio()
 console.log('Campaña abierta')
 const estado=()=>p.evaluate(()=>lab.mundo.ctx.datos.cafe)
 const ver=async(dt,nombre)=>{
  if(process.env.CAPTURAS&&nombre)await p.evaluate(dt=>lab.draw(dt),dt)
  else await p.evaluate(dt=>{lab.ctrl.update();lab.mundo.paso(dt)},dt)
  if(nombre)await foto(nombre)
 }
 const click=async sel=>{
  const boton=p.locator('#vajilla '+sel)
  await boton.scrollIntoViewIfNeeded()
  const a=await boton.boundingBox()
  await clicar(p,a.x+a.width/2,a.y+a.height/2)
 }
 const datos=await p.evaluate(()=>{
  const {mundo,ctrl,scene,objects}=lab,ctx=mundo.ctx,o=objects.get('cafetera')
  window.apuntar=(x,z,y=.79,d=.86)=>{
   Object.assign(ctrl.player,{x,z:z+d,bob:0,side:0})
   scene.updateMatrixWorld(true)
   ctx.mirar(x,y,z)
   ctrl.update();mundo.paso(.01)
  }
  window.colocar=(x,z,y)=>{
   apuntar(x,z,y)
   const d=ctrl.destination(o),objetivo=ctrl.pick().o?.id
   ctrl.commit()
   if(ctrl.moving)throw Error('No se pudo apoyar en '+objetivo)
   apuntar(x,z,y+.2)
   return [d?.parent?.id??null,ctx.cafe.foco()?.texto]
  }
  ctx.cafe.herramientas()[0][3]()
  const piso=colocar(3.2,4.4,0)
  ctx.cafe.paso(32)
  const nivel=ctx.datos.cafe.tiempo
  mundo.tecla('KeyE',{})
  const isla=colocar(3.64,2.94,.79)
  return {piso,nivel,isla}
 })
 console.log(datos)
 assert.equal(datos.piso[0],null);assert.match(datos.piso[1],/peligroso/)
 assert.equal(datos.nivel,null);assert.equal(datos.isla[0],'isla-1')
 await p.keyboard.press('e')
 assert.equal((await estado()).tiempo,0)
 await p.evaluate(()=>{
  lab.ctrl.player.flexion=1;lab.ctrl.player.agachado=true
  apuntar(3.64,2.94,.99,.58)
  lab.mundo.ctx.cafe.paso(14)
 })
 await ver(.01,'01-preparando')
 await p.evaluate(()=>lab.mundo.ctx.cafe.paso(16))
 await ver(.01,'02-lista')
 assert.equal((await estado()).jarra,4)
 const saldo=()=>p.evaluate(()=>lab.juego.leer().saldo)
 const inicial=await saldo()
 await p.keyboard.press('e')
 assert.equal(await p.locator('#vajilla .serie button').count(),20)
 await click('.serie button:nth-child(3)')
 await foto('03-eleccion')
 await click('footer button')
 assert.equal(await saldo(),inicial)
 assert.equal((await estado()).tazon,2)
 await ver(1.35,'04-servir')
 await ver(1.36,'05-lleno')
 assert.equal((await estado()).jarra,3)
 assert.equal((await estado()).quedan,5)
 for(let i=1;i<=5;i++){
  if(i===1)await p.mouse.click(600,380)
  else await p.keyboard.press('e')
  await ver(1.03,'06-sorbo-'+i)
  await ver(.8)
  assert.equal((await estado()).quedan,5-i)
 }
 const opcion=await p.evaluate(()=>{
  const r=lab.mundo.rueda
  if(!r.girar(1))throw Error('No se abrió la rueda')
  r.tecla('ArrowDown');r.tecla('ArrowRight')
  const texto=document.querySelector('#implementos .nombre').textContent
  r.tecla('Enter')
  return texto
 })
 assert.equal(opcion,'Tazón')
 console.log('Rueda de equipos OK')
 assert.ok(await p.locator('#vajilla').isVisible())
 await click('.serie button:nth-child(11)')
 await click('footer button')
 assert.equal(await saldo(),inicial-9990)
 assert.equal((await estado()).tazon,10)
 await p.keyboard.press('e')
 await ver(2.7)
 await p.keyboard.press('e')
 await ver(1.8,'07-rosas')
 assert.equal((await estado()).quedan,4)
 console.log('Cambio de diseño OK')
 const antes=await estado()
 await p.reload();await p.waitForFunction(()=>window.lab)
 await p.locator('#germinando').waitFor({state:'hidden'})
 await p.evaluate(()=>{document.querySelector('[data-id=campanas]').click();document.querySelector('[data-id=espacio1]').click()})
 await p.locator('#germinando').waitFor({state:'hidden'})
 assert.deepEqual(await estado(),antes)
 assert.equal(await p.evaluate(()=>lab.objects.get('cafetera').parent?.id),'isla-1')
 assert.deepEqual(errores,[])
 console.log('Cafetera, mesón, regalo, cinco sorbos, cambio y recarga OK')
}finally{await b.close()}
