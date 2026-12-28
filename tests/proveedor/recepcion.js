import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1120,height:680}}),errores=[]
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack)})
 await p.addInitScript(({estado,planos})=>{
  if(!localStorage.getItem('invernadero.campana.v1')){
   estado.vivero.restosOrganicos=1
   localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
   localStorage.setItem('invernadero.segunda-hoja.local.'+estado.campana.id,JSON.stringify(planos.hoja))
   localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:90}))
  }
  requestAnimationFrame(function inicio(){if(!window.lab){requestAnimationFrame(inicio);return}lab.paused=true})
 },ejemplo)
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>window.lab)
 const espera=()=>p.locator('#germinando').waitFor({state:'hidden'})
 await espera();await p.evaluate(()=>{document.querySelector('[data-id=campanas]').click();document.querySelector('[data-id=espacio1]').click()});await espera()
 const inicio=await p.evaluate(()=>{
  const {mundo,ctrl,objects,scene,T,juego,draw}=lab
  scene.updateMatrixWorld(true)
  const panel=objects.get('pc').node.getObjectByName('Escritorio del notebook')
  const q=panel.localToWorld(new T.Vector3())
  const {x,z}=panel.localToWorld(new T.Vector3(0,0,.99))
  Object.assign(ctrl.player,{x,z,bob:0,side:0})
  mundo.ctx.mirar(q.x,q.y,q.z);draw(.02);draw(.02)
  mundo.tecla('KeyE',{})
  if(!mundo.enModal)throw Error('No abrió el notebook · '+mundo.pista().texto)
  const {saldo,vivero}=juego.leer()
  return {saldo,sustrato:vivero.sustrato}
 })
 await p.keyboard.press('/')
 await p.keyboard.type('compostera')
 for(let n=0;n<3;n++)await p.keyboard.press('Enter')
 // La tienda sigue abierta para otro pedido. Salir antes de ir a la vereda.
 await p.keyboard.press('Escape')
 const r=await p.evaluate(()=>{
  const {mundo,ctrl,juego,scene}=lab,{ctx}=mundo
  const envio=()=>juego.leer().envios.at(-1)
  if(envio()?.items[0].id!=='compostera')throw Error('Error de búsqueda o compra '+JSON.stringify(envio()))
  function esperar(segundos){
   const r=ctx.viveroAccion({tipo:'tiempo',segundos})
   if(!r.ok)throw Error(r.mensaje)
  }
  function mover(x,z,q,y,w,dx,dy){
   Object.assign(ctrl.player,{x,z,bob:0,side:0})
   ctx.mirar(q,y,w)
   scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.02)
   ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
   mundo.paso(.02)
   window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:dy}))
   window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
   mundo.paso(.02)
  }
  function descargar(){
   for(let i=0;i<450&&!envio().suelo;i++)mundo.reparto.paso(.2)
   if(!envio().suelo)throw Error('No se completó la entrega · '+mundo.reparto.viaje?.fase)
  }
  const abrir=(dx,dy)=>{
   const {x,z}=envio().suelo||{x:-2.42,z:6.81}
   mover(x,z-1.25,x,.23,z,dx,dy)
  }
  esperar(179);abrir(0,120)
  if(envio().paso!==0||juego.leer().mundo.compras.compostera)throw Error('Se entregó antes del plazo')
  esperar(2);descargar()
  // La caja queda intacta si el jugador cancela la devolución.
  abrir(0,-125);abrir(0,125)
  if(envio().paso!==0||envio().recibido)throw Error('La cancelación retiró el envío')
  const pasos=[]
  for(const [dx,dy] of [[0,120],[-120,0],[120,0],[0,-120]]){
   abrir(dx,dy);pasos.push(envio().paso)
  }
  const gestos=[],pistas=[]
  function compost(dx,dy){
   mover(18.34,6.60,19.76,.65,6.60,dx,dy)
   gestos.push(juego.leer().vivero.compost?.paso)
   pistas.push(mundo.pista()?.texto)
  }
  compost(0,125);compost(220,0);compost(0,125)
  esperar(181);compost(0,125)
  const {saldo,vivero:{sustrato,restosOrganicos}}=juego.leer()
  const pedido=juego.accion('encargarInsumos',{revision:juego.leer().revision,lineas:[{id:'tierra',precio:9990}]})
  if(!pedido.ok)throw Error(pedido.mensaje)
  esperar(61)
  for(let i=0;i<200;i++)mundo.reparto.paso(.2)
  if(envio().suelo)throw Error('Pasó dos veces el mismo día')
  juego.accion('amanecer');descargar();abrir(0,-125)
  if(envio().recibido||juego.leer().saldo!==saldo-9990)throw Error('Faltó confirmar la devolución')
  abrir(-140,0)
  if(!envio().devuelto||juego.leer().saldo!==saldo||juego.leer().vivero.sustrato!==sustrato)
   throw Error('La caja sellada no volvió al proveedor · '+mundo.pista()?.texto)
  return {pasos,gestos,pistas,saldo,sustrato,restosOrganicos}
 })
 console.log(r)
 assert.deepEqual(r.pasos,[1,2,3,4])
 assert.deepEqual(r.gestos,[1,2,2,0])
 assert.equal(r.saldo,inicio.saldo-42990)
 assert.equal(r.restosOrganicos,0)
 assert.equal(r.sustrato,inicio.sustrato+3000)
 assert.deepEqual(errores,[])
 console.log('Compostera desde el buscador hasta el sustrato · Compra, espera, recepción, giro y maduración OK')
}finally{await b.close()}
