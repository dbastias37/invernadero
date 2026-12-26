import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import path from 'node:path'

const agenda=process.env.AGENDA==='1'
const rechazar=process.env.RECHAZAR==='1'
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:720,height:410}})
 if(process.env.CAPTURAS){
  await page.setViewportSize({width:1366,height:768})
  await page.exposeFunction('capturarTrato',async()=>{await page.screenshot({path:'dist/Trato.jpg',quality:93})})
 }
 const errores=[]
 page.on('pageerror',e=>{errores.push(e.message);console.error(e)})
 page.on('console',m=>{if(m.type()==='error')errores.push(m.text())})
 await page.goto(pathToFileURL(path.resolve(process.argv[2]||'dist/test.html')).href)
 await page.waitForFunction(()=>!!window.lab,null,{timeout:60000})
 await page.evaluate(()=>{lab.paused=true})
 // Preparar una partida de campaña ya restaurada. No se toca la evolución
 // de los clientes, el precio, la interacción ni la lógica de caja.
 const prueba=await page.evaluate(async ({agenda,rechazar})=>{
  const {juego:j,barrio,ctrl,objects,mundo,vivero,menu,T}=lab
  const {ctx,ventas}=mundo
  const orden=(tipo,d)=>{const r=j.accion(tipo,d);if(!r.ok)throw Error(tipo+' · '+r.mensaje)}
  const lugar='vivero-4'
  orden('nueva',{espacio:1,nombre:'Casa del Sol',fuente:'tinta',fisica:true})
  orden('restaurar',{fisica:true})
  const viveroAccion=(tipo,datos)=>orden('vivero',{orden:{tipo,lugar,id:1,...datos},lugares:[lugar]})
  viveroAccion('regalo')
  viveroAccion('plantar',{clave:'F001'})
  for(let i=0;i<25&&j.leer().vivero.plantas[lugar].edad<5;i++){
   const p=j.leer().vivero.plantas[lugar]
   if(p.agua<57)viveroAccion('regar')
   viveroAccion('tiempo',{segundos:60})
  }
  if(j.leer().vivero.plantas[lugar].agua<57)viveroAccion('regar')
  if(j.leer().vivero.plantas[lugar].plaga)viveroAccion('revisar')
  menu.ocultar()
  document.querySelector('#germinando').hidden=true
  vivero.seleccionar(j.leer())
  ctrl.suspender(false)
  mundo.iniciar(null)
  const paso=()=>{ctrl.update();mundo.paso(.033)}
  const mirar=(id,alto)=>{
   const o=objects.get(id)
   const pos=o.node.localToWorld(new T.Vector3(0,alto,0))
   ctx.mirar(pos.x,pos.y,pos.z)
   paso()
  }
  const gesto=(x,y)=>{
   const evento=(el,t,extra)=>el.dispatchEvent(new MouseEvent(t,{button:0,...extra,bubbles:true}))
   evento(ctx.canvas,'mousedown',{})
   paso()
   evento(window,'mousemove',{movementX:x,movementY:y})
   paso()
   evento(window,'mouseup',{})
   paso()
  }
  Object.assign(ctrl.player,{x:7.54,z:5.86})
  const libreta=objects.get('mostrador').node.getObjectByName('Precios y encargos del barrio')
  ctx.mirar(...libreta.localToWorld(new T.Vector3(0,.008,0)).toArray())
  paso()
  const pagina=mundo.pista().texto
  gesto(93,0)
  const retiros=mundo.pista().texto
  Object.assign(ctrl.player,{x:7.52,z:4.53})
  mirar(lugar,.075)
  if(ctrl.hover!==lugar)throw Error('Mira · '+ctrl.hover)
  mundo.tecla('KeyT',{})
  paso()
  ventas.rueda(-120)
  gesto(95,0)
  const precio=j.leer().vivero.plantas[lugar].precio
  if(!precio)throw Error('Etiqueta · '+JSON.stringify(mundo.pista()))
  const tag=!!objects.get(lugar).node.getObjectByName('Etiqueta de precio')
  const maceta=objects.get(lugar)
  if(!agenda){
   const isla=objects.get('isla-1')
   isla.node.add(maceta.node);maceta.parent=isla
   maceta.node.position.set(-.22,isla.shelves[0].y,-.16)
   maceta.node.updateWorldMatrix(true,true)
  }
  const origen=maceta.node.position.clone(),estante=maceta.node.parent
  ventas.registrar()
  if(agenda){
   orden('agenda',{accion:'cita',tipo:'retiro',dia:1,especie:'lactuca_sativa_hoja'})
   orden('agenda',{accion:'evento',tipo:'rebajas',dia:1})
  }
  orden('abrir')
  if(agenda){
   paso()
   if(!j.leer().cliente.retira||j.leer().mercado.cupo!==6)throw Error('No llegó el retiro al turno de rebajas.')
  }
  const saldo=j.leer().saldo
  let inspeccion=false,transportada=false
  for(let i=0;i<700&&!barrio.listo;i++){
   for(let k=0;k<6;k++)ctrl.step()
   barrio.paso(.1,j.leer())
   if(barrio.mirando)inspeccion=true
   if(barrio.maceta&&!barrio.listo&&!barrio.mirando){
    if(maceta.node.parent===estante||!maceta.node.position.equals(origen))throw Error('Anclaje del ejemplar')
    ctrl.begin(maceta)
    if(ctrl.moving)throw Error('Se tomó la misma maceta dos veces')
    transportada=true
   }
  }
  if(!barrio.listo)throw Error('Ruta bloqueada · '+JSON.stringify(barrio.posicion))
  mirar('caja',.25)
  const contenido=()=>document.querySelector('#vozVecinal').textContent
  const inicio=contenido()
  if(mundo.tecla('KeyC',{})||contenido()!==inicio)throw Error('Agacharse no elige una respuesta')
  mundo.tecla('Digit1',{})
  paso()
  const pregunta=contenido()
  if(rechazar){
   mundo.tecla('Digit3',{})
   for(let i=0;i<600&&maceta.enConsulta;i++)barrio.paso(.1,j.leer())
   return {devuelta:maceta.node.parent===estante&&maceta.node.position.equals(origen),
    id:j.leer().vivero.plantas[lugar]?.id,ventas:j.leer().ventas,saldo:j.leer().saldo-saldo,transportada}
  }
  mundo.tecla('Digit2',{})
  paso()
  const trato=contenido()
  if(window.capturarTrato){
   ctx.mirar(barrio.posicion.x,1.34,barrio.posicion.z)
   lab.draw(.05)
   lab.hud.paso(j.leer(),lab.clock,false,mundo.pista())
   lab.hud.visible(true)
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   await window.capturarTrato()
   mirar('caja',.25)
  }
  mundo.tecla('Digit1',{})
  paso()
  const acuerdo=j.leer().mercado.acuerdo
  if(!acuerdo)throw Error('Negociación · '+contenido())
  const pista=mundo.pista()
  lab.hud.paso(j.leer(),lab.clock,false,pista)
  const icono=document.querySelector('#tablero .meta svg')?.dataset.gesto
  gesto(0,-75)
  const e=j.leer()
  return {precio,tag,pagina,retiros,inspeccion,transportada,inicio,pregunta,trato,total:acuerdo.total,pista,icono,ventas:e.ventas,
   diferencia:e.saldo-saldo,vacia:!e.vivero.plantas[lugar],xp:e.mercado.xp,entrega:e.mercado.entrega}
 },{agenda,rechazar})
 console.log(prueba)
 if(rechazar){
  assert.deepEqual(prueba,{devuelta:true,id:1,ventas:0,saldo:0,transportada:true})
  assert.deepEqual(errores,[])
 }else{
  assert.equal(prueba.precio,2290)
  assert.ok(prueba.tag)
  assert.match(prueba.pagina,/buscan hoy/)
  assert.match(prueba.retiros,/Retiros pendientes/)
  if(agenda){
   assert.equal(prueba.total,1832)
   assert.match(prueba.trato,/20 % de descuento/)
   assert.match(prueba.pista.texto,/1\.832/)
  }else{
   assert.ok(prueba.inspeccion&&prueba.transportada)
   assert.match(prueba.inicio,/Traje esta maceta de .*¿Qué cuidados necesita/)
  }
  assert.doesNotMatch(prueba.inicio+prueba.pregunta+prueba.trato,/undefined|null|NaN/)
  assert.notEqual(prueba.inicio,prueba.pregunta)
  assert.notEqual(prueba.pregunta,prueba.trato)
  assert.equal(prueba.icono,'arriba')
  assert.equal(prueba.ventas,1)
  assert.equal(prueba.diferencia,prueba.total)
  assert.ok(prueba.vacia&&prueba.xp>0)
  assert.equal(prueba.entrega.clave,'F001')
  assert.deepEqual(errores,[])
 }
}finally{await browser.close()}
