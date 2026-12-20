import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {ampliada} from './avanzada.js'

const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const errores=[]
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1120,height:670}})
 p.setDefaultTimeout(60000)
 p.on('pageerror',e=>{errores.push(e.stack);console.error(e.stack)})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errores.push(r.url())})
 const {almacen,j}=ampliada(),saldo=j.leer().saldo
 await p.addInitScript(dato=>{
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:50}))
  if(!localStorage.getItem('invernadero.campana.v1'))localStorage.setItem('invernadero.campana.v1',dato)
  requestAnimationFrame(function bucle(){if(!window.lab){requestAnimationFrame(bucle);return}lab.paused=true})
 },almacen.dato)
 const esperar=()=>p.locator('#germinando').waitFor({state:'hidden'})
 const entrar=async()=>{
  await p.waitForFunction(()=>window.lab)
  await esperar()
  await p.evaluate(()=>lab.ir('continuar'))
  await esperar()
 }
 const estado=()=>p.evaluate(()=>{
  const {sede,saldo,vivero,mundo,ventas}=lab.juego.leer()
  return {sede,saldo,plantas:Object.keys(vivero.plantas),ventas,compras:mundo.compras,pendientes:lab.mundo.obras.faltas()}
 })
 await p.goto(pathToFileURL('dist/test.html').href)
 await entrar()
 console.log('Partida',await estado())
 const libro=await p.evaluate(()=>{
  const {mundo,ctrl,scene,juego}=lab,{ctx}=mundo
  Object.assign(ctrl.player,{x:10.68,z:1.32,bob:0,side:0})
  ctx.mirar(10.68,1.55,.16)
  scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.05)
  const paginas=[mundo.pista().texto]
  for(let i=0;i<2;i++){
   ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
   mundo.paso(.02)
   window.dispatchEvent(new MouseEvent('mousemove',{movementX:-114}))
   window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
   mundo.paso(.02);paginas.push(mundo.pista().texto)
  }
  mundo.tecla('KeyE',{})
  lab.draw()
  return paginas
 })
 console.log('Libro de campo',libro)
 assert.match(libro[0],/La primera hoja/)
 assert.match(libro[1],/Diario/)
 assert.match(libro[2],/Lechuga/)
 if(process.env.CAPTURAS)await p.screenshot({path:'dist/ficha.jpg',quality:90})
 async function viajar(id,primera,carga){
  const pista=await p.evaluate(({id,primera,carga})=>{
   const {scene,mundo,ctrl}=lab,{ctx}=mundo
   function paso(){
    scene.updateMatrixWorld(true);ctrl.look();ctrl.update();mundo.paso(.02)
   }
   function deslizar(dx,dy){
    ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
    paso()
    window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:dy}))
    window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
   }
   if(carga)ctrl.begin(lab.objects.get(carga))
   Object.assign(ctrl.player,{x:-2.1,z:8.2,bob:0,side:0})
   ctx.mirar({hoja:-1.4,placita:-2.1,pasaje:-2.8}[id],1.62,9.91)
   paso();paso()
   const t=mundo.pista().texto
   deslizar(0,120)
   if(primera){paso();deslizar(134,0)}
   return t
  },{id,primera,carga})
  await esperar()
  const s=await estado()
  console.log(pista,s)
  assert.equal(s.sede,id)
  assert.deepEqual(s.pendientes,[])
  if(process.env.CAPTURAS){
   await p.evaluate(()=>{lab.draw();lab.hud.paso(lab.juego.leer(),lab.clock,false,lab.mundo.pista());lab.hud.visible(true)})
   await p.screenshot({path:'dist/'+id+'.jpg',quality:90})
  }
  return s
 }
 const feria=await viajar('placita',true,'vivero-3')
 assert.deepEqual(feria.plantas,['vivero-3'])
 assert.equal(feria.saldo,saldo-2500000)
 await viajar('pasaje',true)
 await p.reload();await entrar()
 assert.equal((await estado()).sede,'pasaje')
 const casa=await viajar('hoja',false)
 assert.equal(casa.saldo,saldo-5000000)
 assert.deepEqual(casa.plantas,['vivero-4'])
 assert.equal(casa.ventas,3)
 const regreso=await viajar('placita',false)
 assert.equal(regreso.saldo,casa.saldo)
 assert.deepEqual(regreso.plantas,feria.plantas)
 assert.deepEqual(errores,[])
 console.log('Dos arriendos con firma, maceta, recarga y dos regresos sin red OK')
}finally{await b.close()}
