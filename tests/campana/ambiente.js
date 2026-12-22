// Ejecutar después de node build.js --test.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {writeFile} from 'node:fs/promises'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']})
try{
 const p=await b.newPage({viewport:{width:1200,height:720},offline:true})
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack)})
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text());errores.push(m.text())}})
 p.setDefaultTimeout(60000)
 await p.addInitScript(e=>{
  localStorage.setItem('invernadero.campana.v1',JSON.stringify(e.estado))
  localStorage.setItem('invernadero.segunda-hoja.local.'+e.estado.campana.id,JSON.stringify(e.planos.hoja))
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({calidad:75,teclas:{},quieto:false}))
  requestAnimationFrame(function pausa(){if(!window.lab)return requestAnimationFrame(pausa);lab.paused=true})
 },ejemplo)
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>window.lab)
 const listo=()=>p.locator('#germinando').waitFor({state:'hidden'})
 await listo();await p.locator('[data-id=campanas]').click();await p.locator('[data-id=espacio1]').click();await listo()
 await p.waitForFunction(()=>lab.mundo.activo)
 const foto=async(n,pc=false)=>{
  if(!process.env.CAPTURAS)return
  if(pc){
   const s=await p.evaluate(()=>lab.mundo.prologo.pc.hoja.toDataURL())
   await writeFile('dist/'+n+'.png',Buffer.from(s.split(',')[1],'base64'))
  }else await p.screenshot({path:'dist/'+n+'.png'})
 }
 const tecla=k=>p.keyboard.press(k)
 const scroll=async d=>{await p.mouse.wheel(0,d);await p.waitForTimeout(130)}
 const boton=()=>p.mouse.click(600,345,{button:'middle'})
 const nombre=()=>p.locator('#implementos .nombre').textContent()
 const categoria=()=>p.locator('#implementos .marca').textContent()
 const mover=async(d,button='left')=>{
  await p.mouse.move(600,340);await p.mouse.down({button});await p.mouse.move(600,340+d);await p.mouse.up({button})
 }
 await p.evaluate(()=>{
  lab.scene.updateMatrixWorld(true)
  lab.draw(.1);lab.hud.paso(lab.juego.leer(),lab.clock,false,lab.mundo.pista());lab.hud.visible(true)
 })
 await p.mouse.move(600,345)
 await scroll(-110);assert.equal(await nombre(),'Plano azul')
 await scroll(110);assert.equal(await nombre(),'Manos libres')
 for(const herramienta of ['Plano azul','Dos planos enrollados','Pala']){
  await scroll(-110);assert.equal(await nombre(),herramienta)
 }
 await foto('Rueda')
 await p.mouse.click(600,345);assert.equal(await p.evaluate(()=>lab.ctrl.moving?.id),'pala')
 await scroll(-110);assert.equal(await nombre(),'Regadera')
 await p.mouse.click(600,345);assert.equal(await p.evaluate(()=>lab.ctrl.moving?.id),'regadera')
 await scroll(-100);await mover(52);assert.match(await categoria(),/Taller/i)
 await mover(-52,'middle');assert.match(await categoria(),/Herramientas/i)
 await mover(52);await p.mouse.click(600,345);assert.equal(await p.evaluate(()=>lab.mundo.ctx.util),'escoba')
 await tecla('q')
 for(const [grupo,prefijo] of [['Siembra','huerto-sobre'],['Cuidados','cuidados-'],['Iluminación','luz-'],['Biblioteca','objetivo']]){
  await boton()
  // El número de categorías depende del equipo recibido.
  for(let i=0;i<12&&!(await categoria()).includes(grupo);i++)await tecla('ArrowDown')
  assert.ok((await categoria()).includes(grupo),grupo)
  await p.mouse.click(600,345);assert.ok((await p.evaluate(()=>lab.mundo.ctx.util))?.startsWith(prefijo),grupo)
  if(grupo==='Biblioteca'){
   const antes=await p.evaluate(()=>lab.camera.zoom)
   await scroll(-120);assert.ok(await p.evaluate(()=>lab.camera.zoom)>antes)
  }
  await tecla('q');await p.evaluate(()=>lab.mundo.paso(.04))
 }
 console.log('Carrusel, selección, devolución y gestos OK')
 await tecla('b');await p.locator('.lb-cinta').click()
 assert.equal(await p.locator('.lb-cinta').getAttribute('aria-pressed'),'true')
 await tecla('Escape');await tecla('b')
 await p.locator('[data-k=marcas]').click()
 assert.equal(await p.locator('.lb-lista .lb-fila').count(),1)
 await p.waitForTimeout(300);await foto('Libro')
 await tecla('n');await p.locator('[data-accion=tiempo]').click()
 assert.match(await p.locator('.lb-derecha').innerText(),/35 %/)
 await tecla('Escape')
 console.log('Guía y marcadores OK')
 const cambio=await p.evaluate(()=>{
  const {vivero}=lab
  const e=structuredClone(vivero.estado)
  vivero.mundo.paso(3)
  e.plantas['vivero-3'].edad+=.06
  vivero.mundo.sincronizar(e)
  const g=vivero.mundo.vistos.get('vivero-3').g
  let m;g.traverse(o=>{if(o.morphTargetInfluences&&o.geometry.attributes.color&&!o.userData.retirar)m=o})
  const a=m.morphTargetInfluences[0]
  vivero.mundo.paso(1);lab.draw(.05)
  const b=m.morphTargetInfluences[0]
  vivero.mundo.paso(10)
  return [a,b,m.morphTargetInfluences[0]]
 })
 assert.ok(cambio[0]===1&&cambio[1]>0&&cambio[1]<1&&cambio[2]===0)
 console.log('Interpolación de malla OK')
 const ambiente=(tipo,dt)=>p.evaluate(([tipo,dt])=>{
  const {clock,ctrl,mundo,lluvia}=lab
  clock.ensayoClima=tipo
  Object.assign(ctrl.player,{x:15.5,z:4.6})
  mundo.ctx.mirar(20.4,2.4,4.6)
  lab.draw(dt)
  lab.hud.paso(lab.juego.leer(),clock,false,mundo.pista())
  return [lluvia.fuga.visible,lluvia.trazos.visible,clock.clima.sol]
 },[tipo,dt])
 assert.deepEqual(await ambiente('lluvia',3),[true,true,.36])
 await foto('Lluvia')
 assert.deepEqual(await ambiente('sol',4),[false,false,1])
 await foto('Sol')
 assert.deepEqual(await ambiente('tormenta',2),[true,true,.18])
 const bruma=await ambiente('garua',4);assert.equal(bruma[0],false)
 const parcial=await ambiente('parcial',2);assert.ok(parcial[2]>=.65&&parcial[2]<=1)
 console.log('Precipitación, luz y secado OK')
 await p.evaluate(()=>{
  const {ctrl,mundo,T}=lab
  const pc=mundo.prologo.pc.pantalla
  const v=pc.localToWorld(new T.Vector3(0,0,.99))
  Object.assign(ctrl.player,{x:v.x,z:v.z})
  const centro=pc.localToWorld(new T.Vector3())
  mundo.ctx.mirar(centro.x,centro.y,centro.z);lab.draw(.05)
 })
 await tecla('e')
 const app=()=>p.evaluate(()=>lab.mundo.prologo.catalogo.escritorio.app)
 assert.equal(await app(),'Entrar')
 await p.evaluate(()=>lab.draw(.05))
 await foto('Sesion',true);await tecla('Enter');assert.equal(await app(),'')
 await foto('Escritorio',true)
 const clic=async(x,y)=>{
  const [a,b]=await p.evaluate(([x,y])=>{
   const {T,mundo,camera}=lab
   const v=mundo.prologo.pc.pantalla.localToWorld(new T.Vector3((x/1260-.5)*.3528,(.5-y/750)*.21,0)).project(camera)
   return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]
  },[x,y])
  await p.mouse.click(a,b)
 }
 await clic(100,72);assert.equal(await app(),'Insumos')
 await p.waitForTimeout(320);await foto('Web',true)
 await tecla('Tab')
 await clic(1133,23);assert.equal(await app(),'')
 await clic(106,724);assert.equal(await app(),'Insumos')
 await clic(1183,22);assert.equal(await app(),'Insumos')
 await clic(1090,75);assert.equal(await app(),'Insumos')
 await clic(1133,23);assert.equal(await app(),'')
 await clic(169,717);assert.equal(await app(),'Correo')
 await clic(1234,22);assert.equal(await app(),'')
 for(const [k,v] of [['i','Cata'],['l','Locales'],['g','Archivo'],['w','Insumos']]){
  await tecla(k);assert.equal(await app(),v)
 }
 await tecla('Escape')
 assert.equal(await p.evaluate(()=>lab.mundo.ctx.enModal),false)
 console.log('Escritorio, barra de tareas y ventanas OK')
 assert.deepEqual(errores,[])
}finally{await b.close()}
