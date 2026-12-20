// BROWSER=/ruta/a/chromium node tests/barrios/viajes.js
import {strict as assert} from 'node:assert'
import {build} from 'esbuild'
import {chromium} from 'playwright'

const bundle=await build({
 stdin:{resolveDir:process.cwd(),contents:`
 import {crearBarrios} from './src/barrios/index.js'
 import {makeBuilding} from './src/building.js'
 import {crearFachada} from './src/fachada/index.js'
 import {street} from './src/street.js'
 import {T} from './src/art.js'
 const estado={sede:'hoja',dia:4,hitos:{jornadas:3},mercado:{fisica:true}}
 const scene=new T.Scene(),ray=new T.Raycaster(),ctrl={player:{x:5.25,z:7.30}},avisos=[]
 const ctx={scene,ray,ctrl,juego:{leer:()=>estado,accion:(tipo,d)=>{
  if(tipo!=='carta')throw Error('Acción inesperada')
  estado.mercado.carta={...d,dia:estado.dia}
  return {ok:true,mensaje:'Respuesta'}
 }},avisar:m=>avisos.push(m)}
 const barrios=crearBarrios(ctx)
 function local(sede){
  estado.sede=sede
  barrios.iniciar()
  barrios.paso(.3)
  return ['Feria de La Placita','Balcones del Pasaje Claro'].filter(n=>scene.getObjectByName(n))
 }
 function mirar(x,y,z,tx,ty,tz){
  ray.ray.origin.set(x,y,z)
  ray.ray.direction.set(tx-x,ty-y,tz-z).normalize()
  return barrios.foco()?.texto||null
 }
 function carta(){return mirar(5.25,1.62,7.3,5.25,1.39,9.04)}
 function responder(dx,dy){
  carta()
  const f=barrios.foco()
  f.gesto({inicio:true,dx,dy})
  f.soltar()
  return estado.mercado.carta?.respuesta||null
 }
 Object.assign(window,{ctx,estado,local,responder,avisos,barrios,mirar,carta,render:()=>{
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  r.setSize(960,540);document.body.appendChild(r.domElement)
  const camera=new T.PerspectiveCamera(65,960/540,.01,80)
  const luz=new T.DirectionalLight(0xffdfaf,1.79)
  luz.position.set(4,9,-4)
  scene.add(luz,new T.HemisphereLight(0xfffdff,0xdfb781,1.88));scene.background=new T.Color(0xa9cde6)
  const casa=makeBuilding(scene)
  street(scene,casa.lamps)
  crearFachada(scene,casa).actualizar({restaurada:true,nombre:'Menta',fuente:'jardin'})
  camera.position.set(5.25,1.62,7.85);camera.lookAt(5.25,1.39,9.04)
  r.render(scene,camera)
 }})
 `},bundle:true,write:false})
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:960,height:540}})
 const errores=[]
 page.on('pageerror',e=>errores.push(e.message))
 await page.setContent('<body style="margin:0"></body>')
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 assert.deepEqual(await page.evaluate(()=>local('hoja')),[])
 assert.match(await page.evaluate(()=>barrios.objetivo()),/muelle/)
 // Ya no hay llaves, partes ni buzón de oficina en la vereda.
 for(const x of [-3.74,-2.1,-.53])assert.equal(await page.evaluate(x=>mirar(x,1.62,8.2,x,1.62,10),x),null)
 assert.equal(await page.evaluate(()=>mirar(5.25,1.62,4.1,5.25,1.39,9.04)),null)
 assert.match(await page.evaluate(()=>carta()),/sobre/)
 assert.match(await page.evaluate(()=>{ctx.ctrl.moving={id:'greda'};responder(0,-125);return carta()}),/libre/)
 assert.match(await page.evaluate(()=>{ctx.ctrl.moving=null;responder(0,-69);return carta()}),/sobre/)
 assert.equal(await page.evaluate(()=>responder(0,-103)),null)
 assert.match(await page.evaluate(()=>carta()),/Aceptar dos/)
 if(process.env.VISTAS){
  await page.evaluate(()=>render())
  await page.screenshot({path:'/tmp/oficina-carta.png'})
 }
 assert.equal(await page.evaluate(()=>responder(0,120)),'despues')
 assert.equal(await page.evaluate(()=>carta()),null)
 assert.deepEqual(await page.evaluate(()=>{estado.dia++;return local('placita')}),['Feria de La Placita'])
 assert.equal(await page.evaluate(()=>carta()),null)
 assert.deepEqual(await page.evaluate(()=>local('pasaje')),['Balcones del Pasaje Claro'])
 assert.equal(await page.evaluate(()=>carta()),null)
 assert.deepEqual(await page.evaluate(()=>local('hoja')),[])
 assert.match(await page.evaluate(()=>carta()),/sobre/)
 assert.equal(await page.evaluate(()=>{responder(0,-105);return responder(105,0)}),'encargo')
 assert.equal(await page.evaluate(()=>carta()),null)
 assert.equal(await page.evaluate(()=>{estado.dia++;barrios.paso(.25);return carta()}),null)
 assert.deepEqual(errores,[])
 console.log('Entornos excluyentes, retiro del llavero y lectura de carta en el muelle comprobados')
}finally{await browser.close()}
