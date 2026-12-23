// Partida opcional de demostración. Solo se crea en el navegador aislado de
// pruebas y sale por el mismo exportador JSON que el disquete del jugador.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {semillero} from './avanzada.js'
import {exportarRespaldo} from '../../src/respaldo.js'
import {trabajador} from '../../src/personas/apariencia.js'
import {nuevoMedio} from '../../src/huerto/medio.js'
import {porClave} from '../../src/vivero/catalogo.js'

const {j,almacen,cerrar}=semillero(undefined,['F001','O001','F001'])
for(let i=0;i<3;i++){cerrar(i);j.accion('dormir')}
assert.ok(j.accion('vivero',{orden:{tipo:'cuidar',accion:'riego'}}).ok)
const estado=JSON.parse(almacen.dato),{vivero:s,campana:a}=estado
a.nombre='Jardín de Cata'
Object.assign(a.mundo.compras,{'salud.carro':1,'salud.goteo':1,'foco.fotometro':1,'foco.panel':1})
a.mundo.perfil=trabajador({base:0,gorro:0},'Sol')
a.mundo.visita={x:11.87,z:5.32,yaw:.08,pitch:-.44,dia:a.dia,hora:10}
Object.assign(a.mundo.prologo,{paso:7,llamada:3,instalado:true,foto:4,correo:true})
s.medio={...nuevoMedio(),kit:6,apertura:true,mezcla:40000}
s.medio.agua.regadera=4000
for(const [i,clave] of ['F019','F030','O001','F001','X001','O021'].entries()){
 const lugar='sector-'+i
 const [min,max]=porClave.get(clave).humedad
 s.plantas[lugar]={id:++s.serie,lugar,clave,edad:7,plaga:false,manual:true,revisada:true,
  agua:(min+max)/2,variante:0,semillaVisual:9021+i,collar:!i,aporcada:!i}
}
s.plantas['sector-3'].cuidados={N:11,P:50,K:53,micro:49,ph:6.5,aire:95,sales:0,maleza:false,edad:7,estres:0,exposicion:{},revisiones:0}
s.plantas['sector-3'].avisoCuidados='Falta N · Busca el frasco en Cuidados'
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1280,height:720}})
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack)})
 await p.addInitScript(estado=>{
  localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:85}))
  requestAnimationFrame(function inicio(){if(!window.lab){requestAnimationFrame(inicio);return}lab.paused=true})
 },estado)
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>window.lab)
 const espera=()=>p.locator('#germinando').waitFor({state:'hidden'})
 await espera()
 await p.evaluate(()=>{document.querySelector('[data-id=campanas]').click();document.querySelector('[data-id=espacio1]').click()})
 await espera()
 const {datos,libre,hitos}=await p.evaluate(()=>{
  const {mundo,juego,ctrl,scene,hud,clock}=lab
  scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.016);mundo.guardar();ctrl.guardarDistribucion()
  lab.draw();hud.paso(juego.leer(),clock,false,mundo.pista());hud.visible(true)
  return {datos:{...localStorage},libre:juego.destino('placita').pendiente,hitos:juego.leer().hitos}
 })
 assert.ok(!libre&&hitos.cajon&&hitos.grupos===2&&hitos.floracion)
 const vista=JSON.parse(datos['invernadero.campana.v1'])
 const json=exportarRespaldo({getItem:k=>datos[k]},{id:a.id,revision:vista.revision,sede:'hoja'},{teclas:{}})
 await writeFile('dist/Invernadero_Dia_4.json',json)
 if(process.env.CAPTURAS)await p.screenshot({path:'dist/dia4.jpg',quality:94})
 const r=await p.evaluate(()=>{
  const {mundo,juego,ctrl}=lab,{ctx}=mundo
  Object.assign(ctrl.player,{x:-2.42,z:5.44,bob:0,side:0})
  function mover(dx,dy){
   ctx.mirar(-2.42,.21,6.81)
   ctrl.update();mundo.paso(.02)
   ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
   mundo.paso(.02)
   window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:dy}))
   window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
  }
  const antes=juego.leer().saldo
  const pedido=juego.accion('encargarInsumos',{lineas:[{id:'ampliacion.1',precio:1150000}],revision:juego.leer().revision})
  if(!pedido.ok)throw Error(pedido.mensaje)
  const paso=()=>juego.leer().envios.at(-1).paso
  const espera=ctx.viveroAccion({tipo:'tiempo',segundos:359})
  if(!espera.ok)throw Error(espera.mensaje)
  mover(0,120)
  if(paso()!==0)throw Error('Antes del plazo se abrió la caja')
  ctx.viveroAccion({tipo:'tiempo',segundos:2})
  for(let i=0;i<500&&!juego.leer().reparto?.fin;i++)mundo.reparto.paso(.2)
  const pasos=[]
  for(const [x,y] of [[0,18],[0,120],[-120,0],[120,0],[0,-120]]){
   mover(x,y);mundo.paso(.02);pasos.push(paso())
  }
  const e=juego.leer()
  return {m:e.mundo.expansion.modulos,pago:antes-e.saldo,guia:mundo.pista().texto,recibido:e.envios.at(-1).recibido,pasos}
 })
 assert.equal(r.m,6,JSON.stringify(r))
 assert.equal(r.pago,1150000)
 assert.deepEqual(r.pasos,[0,1,2,3,4])
 assert.ok(r.recibido)
 assert.deepEqual(errores,[])
 console.log('Día 4 · Seis cultivos, pedido de ampliación, despacho en el plazo, apertura real en la vereda y cobro único verificados.')
}finally{await b.close()}
