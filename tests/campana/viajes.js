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
  await p.evaluate(()=>{document.querySelector('[data-id=campanas]').click();document.querySelector('[data-id=espacio1]').click()})
  await esperar()
 }
 const estado=()=>p.evaluate(()=>{
  const {sede,saldo,vivero,mundo,ventas}=lab.juego.leer()
  return {sede,saldo,plantas:Object.keys(vivero.plantas),ventas,compras:mundo.compras,pendientes:lab.mundo.obras.faltas()}
 })
 await p.goto(pathToFileURL('dist/test.html').href)
 await entrar()
 console.log('Partida',await estado())
 await p.keyboard.press('n')
 const libro=p.locator('#libroBotanico')
 await libro.waitFor()
 await libro.locator('canvas.impresa').waitFor()
 assert.match(await libro.innerText(),/La primera hoja/)
 await libro.locator('[data-k=diario]').click()
 assert.match(await libro.innerText(),/Diario de la tienda/)
 await libro.locator('[data-k=herbario]').click()
 assert.match(await libro.innerText(),/Lechuga/)
 await libro.locator('canvas.impresa').waitFor()
 if(process.env.CAPTURAS)await p.screenshot({path:'dist/ficha.jpg',quality:90})
 await p.keyboard.press('Escape')
 await libro.waitFor({state:'detached'})
 async function viajar(id,primera,carga){
  // El punto UV se convierte a pantalla con la cámara y el panel del PC
  // real. De esta forma se ensayan la selección, la revisión y la firma.
  const pista=await p.evaluate(({id,carga})=>{
   const {scene,mundo,ctrl,camera,T,objects,juego,draw}=lab,{ctx}=mundo
   const panel=objects.get('pc').node.getObjectByName('Rama y Clavo')
   function paso(){
    scene.updateMatrixWorld(true);ctrl.look();ctrl.update();mundo.paso(.02)
   }
   function mirar(x,z,q){
    Object.assign(ctrl.player,{x,z,bob:0,side:0})
    ctx.mirar(q.x,q.y,q.z)
    paso();paso()
   }
   if(carga){
    // Llevar una maceta y dejar la otra en el escaparate de la primera sede.
    ctrl.begin(objects.get('vivero-4'))
    mirar(3.78,3.5,{x:3.78,y:.79,z:2.54})
    ctrl.commit();paso()
    if(!mundo.ventas.exhibidas())throw Error('La segunda planta no está en una vitrina.')
   }
   const q=panel.localToWorld(new T.Vector3())
   const lugar=panel.localToWorld(new T.Vector3(0,0,.99))
   mirar(lugar.x,lugar.z,q)
   const t=mundo.pista().texto
   mundo.tecla('KeyE',{})
   if(!mundo.enModal)throw Error('No abrió el notebook · '+t)
   draw()
   function clic(x,y){
    const {width,height}=panel.geometry.parameters
    const v=panel.localToWorld(new T.Vector3((x/1260-.5)*width,(.5-y/750)*height,0)).project(camera)
    const r=ctx.canvas.getBoundingClientRect()
    const pt={clientX:r.left+(v.x+1)*r.width/2,clientY:r.top+(1-v.y)*r.height/2,bubbles:true,button:0}
    for(const tipo of ['pointermove','pointerdown','pointerup'])ctx.canvas.dispatchEvent(new PointerEvent(tipo,pt))
   }
   window.probarGestion=clic
   window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL',key:'l'}))
   if(carga){
    clic(770,188)
    clic(1051,332)
    clic(1007,622)
    if(juego.leer().balance.sedes.hoja.modo!=='vender')throw Error('No se encargó la vitrina')
    clic(1050,190)
    clic(694,632)
    clic(1014,632)
   }
   clic(170,264+107*['hoja','placita','pasaje'].indexOf(id))
   if(carga)clic(846,597)
   const caja=juego.leer().saldo
   clic(1047,600)
   if(!mundo.enModal||juego.leer().saldo!==caja)throw Error('Una vista previa inició el arriendo.')
   draw()
   return t
  },{id,carga})
  if(process.env.CAPTURAS)await p.screenshot({path:'dist/contrato-'+id+'.jpg',quality:90})
  await p.evaluate(()=>window.probarGestion(1047,600))
  await esperar()
  const s=await estado()
  console.log(pista,s)
  assert.equal(s.sede,id)
  assert.deepEqual(s.pendientes,[])
  assert.equal(await p.evaluate(()=>lab.mundo.enModal),false)
  if(process.env.CAPTURAS){
   await p.evaluate(()=>{lab.draw();lab.hud.paso(lab.juego.leer(),lab.clock,false,lab.mundo.pista());lab.hud.visible(true)})
   await p.screenshot({path:'dist/'+id+'.jpg',quality:90})
  }
  return s
 }
 const feria=await viajar('placita',true,'vivero-3')
 assert.deepEqual(feria.plantas,['vivero-3'])
 assert.equal(feria.saldo,saldo-2500000)
 const delegada=await p.evaluate(()=>{
  const {juego}=lab
  const r=juego.accion('vivero',{orden:{tipo:'tiempo',segundos:90,hora:10}})
  if(!r.ok)throw Error(r.mensaje)
  return juego.leer().balance.sedes.hoja
 })
 assert.equal(delegada.delegadas,1)
 assert.equal(delegada.comision,175)
 await viajar('pasaje',true)
 await p.reload();await entrar()
 assert.equal((await estado()).sede,'pasaje')
 const casa=await viajar('hoja',false)
 assert.equal(casa.saldo,saldo-5000000+2190-175)
 assert.deepEqual(casa.plantas,[])
 assert.equal(casa.ventas,4)
 assert.equal(await p.evaluate(()=>lab.juego.destino('hoja').informe.delegadas),1)
 const regreso=await viajar('placita',false)
 assert.equal(regreso.saldo,casa.saldo)
 assert.deepEqual(regreso.plantas,feria.plantas)
 assert.deepEqual(errores,[])
 console.log('Notebook · Delegación, dos arriendos, traslado, recarga e informe verificados sin red.')
}finally{await b.close()}
