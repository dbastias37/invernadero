// BROWSER=/ruta/a/chromium node tests/agenda/entrega.js tras node build.js --test
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {semillero} from '../campana/avanzada.js'
import {conCarro} from './carro.js'

const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']})
try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1200,height:720}})
 const errores=[]
 p.setDefaultTimeout(90000)
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack)})
 const {j,almacen}=conCarro(semillero)
 assert.ok(j.accion('agenda',{accion:'evento',tipo:'vecinal',dia:1}).ok)
 await p.addInitScript(dato=>{
  localStorage.setItem('invernadero.campana.v1',dato)
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:90}))
  let motor
  Object.defineProperty(window,'lab',{get:()=>motor,set:v=>{motor=v;v.paused=true;v.renderer.shadowMap.enabled=false}})
 },almacen.dato)
 await p.goto(pathToFileURL('dist/test.html').href)
 const esperar=()=>p.locator('#germinando').waitFor({state:'hidden'})
 const foto=async id=>{
  if(!process.env.CAPTURAS||process.env.CAPTURAS!=='1'&&id!==process.env.CAPTURAS)return
  await p.evaluate(()=>{lab.draw(.02);lab.hud.avisar('')})
  await p.screenshot({path:'dist/rescate-'+id+'.jpg',quality:91})
 }
 await p.waitForFunction(()=>window.lab)
 await esperar()
 await p.locator('[data-id=campanas]').click()
 await p.locator('[data-id=espacio1]').click()
 await esperar()
 await p.evaluate(()=>{
  const {ctrl,juego,scene,mundo,barrio}=lab
  const {ctx}=mundo
  const e=juego.leer
  const ok=(r,m)=>{if(!r)throw Error(m+' · '+mundo.pista()?.texto)}
  const tick=()=>{
   for(let n=0;n<6;n++)ctrl.step()
   barrio.paso(.1,e())
  }
  const mirar=(x,z,q,y,w)=>{
   Object.assign(ctrl.player,{x,z,bob:0,side:0})
   ctx.mirar(q,y,w)
   scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.02)
  }
  const usar=()=>{mundo.tecla('KeyE',{});mundo.paso(.02)}
  const soltar=()=>{mundo.tecla('KeyQ',{});mundo.paso(.02)}
  const meson=()=>{
   const {x,z}=barrio.posicion
   mirar(x+1.65,z+.35,x,1.26,z)
  }
  const carro=()=>mirar(19,8.95,18.657,.838,7.85)
  const maceta=id=>scene.getObjectByName('Rescate · '+id)
  Object.assign(window,{e,ok,tick,mirar,usar,soltar,carro,meson,maceta})
  ok(juego.accion('local',{tipo:'exponer',expuestas:[1]}).ok,'Exposición')
  ok(juego.accion('abrir').ok,'Apertura')
  mirar(2.53,5.55,0,1.17,4.8)
 })
 for(let i=0;i<3;i++){
  const id=await p.evaluate(()=>{
   const {barrio,ctrl,mundo}=lab
   const {id,nombre,rescate}=e().cliente
   ok(rescate&&!e().vivero.vecinal.paciente,'Todavía no hay paciente')
   for(let n=0;n<270&&barrio.clienteId!==id;n++)tick()
   ok(barrio.posicion.x<0&&maceta(id)?.parent.visible,'Llega por la vereda con la planta de '+nombre)
   ok(!barrio.listo,'No se puede entregar antes de llegar')
   for(let n=0;n<300&&barrio.posicion.x<.05;n++)tick()
   ok(barrio.posicion.x>0&&barrio.posicion.x<.3&&ctrl.actuators.calle.t>=.77,'Cruza la puerta abierta')
   ok(maceta(id).parent.visible&&!e().vivero.vecinal.paciente,'No duplica la planta')
   mirar(2.56,5.4,0,1.06,4.8)
   return id
  })
  if(i===0)await foto('entrada')
  await p.evaluate(()=>{
   const {barrio,mundo}=lab
   for(let n=0;n<300&&!barrio.listo;n++)tick()
   ok(barrio.listo,'No llegó al mostrador')
   meson()
   ok(mundo.pista().texto.includes('Recibir'),'Falta la recepción en el mesón')
  })
  if(i===0)await foto('meson')
  await p.evaluate(id=>{
   const {mundo,barrio}=lab
   usar()
   ok(mundo.ctx.util==='cuidados-vecinal'&&!maceta(id).parent.visible,'Tomar la maceta')
   soltar()
   ok(maceta(id).parent.visible,'Cancelar devuelve la planta')
   usar()
   carro()
   ok(!mundo.cuidados.ejemplar(),'La planta aún no está sobre el carro')
   usar()
   ok(e().vivero.vecinal.paciente?.id===id&&mundo.cuidados.ejemplar()?.id===id,'Apoyar la maceta en Rescate')
  },id)
  if(i===0)await foto('bandeja')
  await p.evaluate(id=>{
   const {mundo,barrio}=lab
   const cuidar=(accion,producto)=>{
    const r=mundo.ctx.viveroAccion({tipo:'cuidar',lugar:'vecinal',accion,producto,id})
    ok(r.ok,r.mensaje)
   }
   cuidar('sonda')
   const {caso,cuarentena}=e().vivero.vecinal.paciente
   if(cuarentena){
    cuidar('aro');cuidar('tratar',caso);cuidar('lavar');cuidar('sonda');cuidar('sonda');cuidar('aro')
   }else{
    if(caso==='nitrogeno_bajo')cuidar('nutrir','N')
    else cuidar('horquilla')
    cuidar('sonda')
   }
   carro();usar()
   ok(mundo.ctx.util==='cuidados-vecinal'&&!mundo.cuidados.ejemplar(),'Llevar la planta recuperada')
   soltar()
   ok(mundo.cuidados.ejemplar()?.id===id,'Cancelar devuelve la planta al carro')
   usar();meson();usar()
   ok(!e().vivero.vecinal.paciente&&e().cliente.id!==id,'Solo se da de alta al devolverla')
   tick()
   ok(maceta(id)?.parent.visible,'Sale con su planta recuperada')
   mirar(2.56,5.4,0,1.06,4.8)
  },id)
 }
 assert.ok(await p.evaluate(()=>e().agenda.eventos[1].terminado&&!e().cliente.rescate&&e().mercado.numero===1))
 assert.deepEqual(errores,[])
 console.log('Tres vecinos entran por la puerta, entregan y retiran sus plantas. La primera venta sigue intacta.')
}finally{await b.close()}
