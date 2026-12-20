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
 const estado={sede:'hoja',dia:4,hitos:{jornadas:3},mercado:{fisica:true},vivero:{plantas:{greda:{}}}}
 const scene=new T.Scene(),ray=new T.Raycaster(),ctrl={player:{x:-2.1,z:8.2}},viajes=[],avisos=[]
 const parte={dia:5,semillero:3,macetas:4,flores:2,nuevas:1,cosechas:2,secas:3,revision:1,encargos:3,ml:1220}
 const ids=['hoja','placita','pasaje'],alquiladas=new Set(['hoja'])
 let pendiente='',falla=false
 const ctx={scene,ray,ctrl,juego:{leer:()=>estado,accion:(tipo,d)=>{
  if(tipo!=='carta')throw Error('Acción inesperada')
  estado.mercado.carta={...d,dia:estado.dia}
  return {ok:true,mensaje:'Respuesta'}
 }},avisar:m=>avisos.push(m),
 destino:id=>({estado:parte,informe:viajes.length?parte:null,jornadas:3,riego:true,vecina:'¡Yo cuido la primera tienda!',actual:id===estado.sede,nombre:['Segunda Hoja','La Placita','Pasaje Claro'][ids.indexOf(id)],
 alquilada:alquiladas.has(id),precio:alquiladas.has(id)?0:2500000,pendiente,resumen:'Está cerrada'}),
 viajar:(id,lugar)=>{
  if(falla)return {ok:false,mensaje:'No hay espacio en el destino'}
  estado.sede=id
  viajes.push([id,lugar||null]);alquiladas.add(id)
  barrios.iniciar()
  return {ok:true}
 }}
 const barrios=crearBarrios(ctx)
 barrios.iniciar()
 function mirar(id){
  ray.ray.origin.set(-2.1,1.62,8.2)
  ray.ray.direction.set((1-ids.indexOf(id))*.7,0,1.71).normalize()
 }
 function tirar(id,dx,dy){
  mirar(id)
  const f=barrios.foco()
  f.gesto({inicio:true,dx,dy})
  f.soltar()
 }
 function responder(dx,dy){
  ray.ray.origin.set(-.53,1.62,8.64)
  ray.ray.direction.set(0,0,1)
  const f=barrios.foco()
  f.gesto({inicio:true,dx,dy})
  f.soltar()
  return estado.mercado.carta?.respuesta||null
 }
 Object.assign(window,{ctx,responder,viajes,avisos,barrios,mirar,tirar,bloquear:m=>pendiente=m,fallar:x=>falla=x,render:()=>{
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  r.setSize(960,540);document.body.appendChild(r.domElement)
  const camera=new T.PerspectiveCamera(65,960/540,.01,80)
  const luz=new T.DirectionalLight(0xffdfaf,1.79)
  luz.position.set(4,9,-4)
  scene.add(luz,new T.HemisphereLight(0xfffdff,0xdfb781,1.88));scene.background=new T.Color(0xa9cde6)
  street(scene,new T.MeshBasicMaterial({color:0xffffff}))
  const casa=makeBuilding(scene)
  crearFachada(scene,casa).actualizar({restaurada:true,nombre:'Menta',fuente:'jardin'})
  window.mostrar=(pos,destino)=>{
   camera.position.set(...pos);camera.lookAt(...destino);r.render(scene,camera)
  }
 }})
 `},bundle:true,write:false})
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:960,height:540}})
 const errores=[]
 page.on('pageerror',e=>errores.push(e.message))
 await page.setContent('<body style="margin:0"></body>')
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 if(process.env.VISTAS){
  await page.evaluate(()=>{render();mostrar([-2.1,1.62,8.25],[-2.1,1.62,10])})
  await page.screenshot({path:'/tmp/llaves.png'})
  await page.evaluate(()=>mostrar([-3.74,1.62,8.67],[-3.74,1.62,10]))
  await page.screenshot({path:'/tmp/requisitos-viaje.png'})
 }
 const paginas=await page.evaluate(()=>{
  ctx.ray.ray.origin.set(-3.74,1.62,8.67)
  ctx.ray.ray.direction.set(0,0,1)
  const vistas=[barrios.foco().texto]
  for(const dx of [43,98,-113]){
   const foco=barrios.foco()
   foco.gesto({inicio:true,dx,dy:0})
   foco.soltar()
   vistas.push(barrios.foco().texto)
  }
  return vistas
 })
 assert.match(paginas[0],/Ver el parte/)
 assert.equal(paginas[0],paginas[1])
 assert.match(paginas[2],/Antes de salir hacia La Placita/)
 assert.equal(paginas[0],paginas[3])
 assert.equal(await page.evaluate(()=>responder(0,-103)),null)
 if(process.env.VISTAS){
  await page.evaluate(()=>mostrar([-.53,1.62,8.91],[-.53,1.62,10]))
  await page.screenshot({path:'/tmp/oficina-carta.png'})
 }
 assert.equal(await page.evaluate(()=>responder(103,0)),'encargo')
 assert.deepEqual(await page.evaluate(()=>{
  mirar('placita');barrios.foco().usar()
  tirar('placita',0,-120);tirar('placita',0,45);tirar('placita',0,55)
  bloquear('Falta un día de ganancias')
  tirar('placita',0,100);tirar('placita',140,0)
  bloquear('')
  tirar('placita',0,110);barrios.paso(18);tirar('placita',120,0)
  tirar('placita',0,110);tirar('placita',-120,0)
  return viajes
 }),[])
 assert.deepEqual(await page.evaluate(()=>{
  tirar('placita',140,0)
  return viajes
 }),[['placita',null]])
 if(process.env.VISTAS){
  await page.evaluate(()=>mostrar([-2,1.62,4.8],[-10,2,4.8]))
  await page.screenshot({path:'/tmp/feria.png'})
  await page.evaluate(()=>mostrar([-4.6,1.62,4.8],[0,2.25,4.8]))
  await page.screenshot({path:'/tmp/feria-local.png'})
  await page.evaluate(()=>mostrar([-3.74,1.62,8.67],[-3.74,1.62,10]))
  await page.screenshot({path:'/tmp/parte-viaje.png'})
 }
 assert.deepEqual(await page.evaluate(()=>{
  ctx.ctrl.moving={id:'caja'}
  tirar('hoja',0,100)
  ctx.ctrl.moving={id:'greda'};fallar(true);tirar('hoja',0,100);fallar(false)
  tirar('hoja',0,100)
  ctx.ctrl.moving=null
  tirar('pasaje',0,100);tirar('pasaje',120,0)
  return viajes
 }),[['placita',null],['hoja','greda'],['pasaje',null]])
 if(process.env.VISTAS){
  await page.evaluate(()=>mostrar([-2,1.62,4.8],[-10,3,4.8]))
  await page.screenshot({path:'/tmp/pasaje.png'})
  await page.evaluate(()=>mostrar([-4.6,1.62,4.8],[0,2.26,4.8]))
  await page.screenshot({path:'/tmp/pasaje-local.png'})
  await page.evaluate(()=>mostrar([.73,1.62,4.8],[5,1.83,4.8]))
  await page.screenshot({path:'/tmp/pasaje-dentro.png'})
 }
 assert.deepEqual(await page.evaluate(()=>{
  ctx.ray.ray.origin.z=3
  if(barrios.foco())throw Error('Se puede viajar a distancia')
  barrios.salir()
  return avisos.filter(m=>m.includes('No hay espacio'))
 }),['No hay espacio en el destino'])
 assert.deepEqual(errores,[])
 console.log('Parte de viaje, carta, llaves, arriendo, distancia, traslado y reversión comprobados')
}finally{await browser.close()}
