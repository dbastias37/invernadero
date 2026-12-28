// node build.js --test && node tests/revistas/navegador.js
import assert from 'node:assert/strict'
import {configurarCursor,clicar} from '../acceso/cursor.js'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {writeFile,readFile} from 'node:fs/promises'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}

const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']})
try{
 const p=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1280,height:768}})
 p.setDefaultTimeout(120000)
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack)})
 p.on('console',m=>{if(m.type()==='error')errores.push(m.text())})
 await p.addInitScript(configurarCursor)
 await p.addInitScript(({estado,planos})=>{
  if(!localStorage.getItem('invernadero.campana.v1')){
   localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
   localStorage.setItem('invernadero.segunda-hoja.local.'+estado.campana.id,JSON.stringify(planos.hoja))
   localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:78}))
  }
  requestAnimationFrame(function inicio(){if(!window.lab){requestAnimationFrame(inicio);return}lab.paused=true;lab.renderer.shadowMap.enabled=false})
 },ejemplo)
 const tecla=k=>p.keyboard.press(k)
 async function entrar(){
  await p.goto(pathToFileURL('dist/test.html').href)
  await p.waitForFunction(()=>window.lab)
  const espera=()=>p.locator('#germinando').waitFor({state:'hidden'})
  await espera()
  await p.evaluate(()=>{document.querySelector('[data-id=campanas]').click();document.querySelector('[data-id=espacio1]').click()})
  await espera()
  await p.evaluate(()=>{
   const b=lab.mundo.prologo.catalogo.escritorio.pagina.getContext('2d')
   const escribir=b.fillText.bind(b)
   window.rotulos=[]
   b.fillText=(s,...args)=>{rotulos.push(s);escribir(s,...args)}
  })
 }
 const tiene=s=>p.waitForFunction(t=>rotulos.includes(t),s)
 async function ver(n){
  if(!process.env.CAPTURAS)return
  const img=await p.evaluate(()=>lab.mundo.prologo.pc.hoja.toDataURL('image/png'))
  await writeFile('dist/revistas-'+n+'.png',Buffer.from(img.split(',')[1],'base64'))
 }
 async function clic(x,y){
  const [a,b]=await p.evaluate(([x,y])=>{
   const {T,mundo,camera}=lab
   const v=mundo.prologo.pc.pantalla.localToWorld(new T.Vector3((x/1260-.5)*.3528,(.5-(y+44)/750)*.21,0)).project(camera)
   rotulos.length=0
   return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]
  },[x,y])
  await clicar(p,a,b)
 }
 async function correo(){
  await p.evaluate(()=>{
   const {ctrl,mundo,T}=lab
   lab.scene.updateMatrixWorld(true)
   const pc=mundo.prologo.pc.pantalla
   const v=pc.localToWorld(new T.Vector3(0,0,.99))
   Object.assign(ctrl.player,{x:v.x,z:v.z})
   const centro=pc.localToWorld(new T.Vector3())
   mundo.ctx.mirar(centro.x,centro.y,centro.z);lab.draw(.05)
  })
  await tecla('e')
  await p.evaluate(()=>lab.draw(.05))
  if(await p.evaluate(()=>lab.mundo.prologo.catalogo.escritorio.app==='Entrar'))await tecla('Enter')
  await tecla('m')
  await tiene('Correo')
 }
 await entrar();await correo()
 const saldo=()=>p.evaluate(()=>lab.juego.leer().saldo)
 const antes=await saldo()
 await p.waitForFunction(()=>[...document.fonts].filter(f=>f.family.startsWith('Revista')&&f.status==='loaded').length===6)
 await ver('bandeja')
 await clic(576,585)
 await tiene('Ir a la cámara')
 await ver('aceptada')
 await clic(723,591)
 assert.equal(await p.evaluate(()=>lab.mundo.camara.activa),true)
 // Con la cámara vertical se puede bajar a la altura del cultivo.
 await tecla('c')
 assert.deepEqual(await p.evaluate(()=>{
  lab.ctrl.look();lab.draw(.01)
  return [lab.camera.position.y,lab.camera.zoom,document.querySelector('#visorFoto .formato').textContent]
 }),[1.02,2,'Vertical'])
 await tecla('c')
 assert.equal(await p.evaluate(()=>{lab.ctrl.look();return lab.camera.position.y}),1.62)
 await p.evaluate(()=>{
  const {ctrl,mundo,draw,vivero}=lab
  const {x,y,z}=vivero.posicion('sector-2')
  Object.assign(ctrl.player,{x:x+.13,z:z+.23,bob:0,side:0})
  mundo.ctx.mirar(x,y+.32,z);ctrl.update();mundo.paso(.02)
  for(let i=0;i<12;i++)mundo.camara.rueda(-1)
  draw(.01)
 })
 assert.match(await p.locator('#visorFoto output').textContent(),/Encuadre listo/)
 await tecla('v');await p.evaluate(()=>lab.draw(.01))
 assert.match(await p.locator('#visorFoto output').textContent(),/Vertical/)
 await tecla('v')
 for(let i=1;i<=2;i++){
  await tecla('x');await tecla('Enter');await p.evaluate(()=>lab.draw(.01))
  const f=await p.evaluate(()=>lab.juego.leer().album.at(-1))
  assert.equal(f.efecto,i);assert.equal(f.vertical,true);assert.equal(f.clave,'O001')
 }
 if(process.env.CAPTURAS)await p.screenshot({path:'dist/revistas-visor.png'})
 await tecla('f');await correo()
 await clic(980,593)
 await tiene('Tomar otra')
 await ver('tomas')
 await clic(146,300)
 await tiene('1440 × 1920 px    ·    Herbario')
 await ver('borrador')
 await clic(1120,443)
 await tiene('Ver portada')
 await clic(643,575)
 await clic(365,300)
 await tiene('1440 × 1920 px    ·    Ámbar')
 assert.equal(await saldo(),antes)
 await clic(253,269)
 const grande=p.locator('#pruebaPortada canvas')
 await grande.waitFor()
 const negativa=await grande.evaluate(c=>[c.width,c.height,c.toDataURL('image/jpeg',.97)])
 assert.deepEqual(negativa.slice(0,2),[1440,1920])
 await tecla('Escape');await grande.waitFor({state:'detached'})
 await clic(1017,569)
 await tiene('¡Tu foto está en portada!')
 await tiene('Descargar portada JPG')
 await ver('respuesta')
 assert.equal(await saldo(),antes+19000)
 const [d]=await Promise.all([p.waitForEvent('download'),clic(1036,575)])
 assert.equal(d.suggestedFilename(),'Corola-43.jpg')
 assert.equal((await readFile(await d.path())).toString('base64')===negativa[2].split(',')[1],true)
 await entrar();await correo();await clic(456,35)
 await tiene('Leer respuesta  →')
 await ver('coleccion')
 await clic(143,254);await tiene('Descargar portada JPG')
 assert.equal(await saldo(),antes+19000)
 assert.deepEqual(errores,[])
 console.log('Correo del notebook, dos tomas, cambio de adjunto, prueba y JPG idénticos, cobro, respuesta y colección tras recargar.')
}finally{await browser.close()}
