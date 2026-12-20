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
a.nombre='Segunda Hoja'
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
 await p.evaluate(()=>lab.ir('continuar'))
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
  Object.assign(ctrl.player,{x:18.87,z:8.34,bob:0,side:0})
  ctx.mirar(20.26,1.51,8.34)
  function mover(dx,dy){
   ctrl.update();mundo.paso(.02)
   ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
   mundo.paso(.02)
   window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:dy}))
   window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
  }
  const antes=juego.leer().saldo
  mover(180,0);mover(0,180)
  return {m:juego.leer().mundo.expansion.modulos,pago:antes-juego.leer().saldo,guia:mundo.pista().texto}
 })
 assert.equal(r.m,6,JSON.stringify(r))
 assert.equal(r.pago,1150000)
 assert.deepEqual(errores,[])
 console.log('Partida exportada, día 4, seis cultivos y primera ampliación sobre campaña verificados.')
}finally{await b.close()}
