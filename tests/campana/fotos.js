import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
import {exportarRespaldo} from '../../src/respaldo.js'
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1120,height:680}}),errores=[]
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack)})
 await p.addInitScript(({estado,planos})=>{
  if(!localStorage.getItem('invernadero.campana.v1')){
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
 const r=await p.evaluate(()=>{
  const {scene,ctrl,mundo,camera,juego,vivero,draw}=lab,{ctx}=mundo
  scene.updateMatrixWorld(true)
  const {x,y,z}=vivero.posicion('sector-3')
  Object.assign(ctrl.player,{x,z:z+.84,bob:0,side:0})
  ctx.mirar(x,y+.09,z);draw(.02)
  const pasos=[mundo.pista().texto]
  mundo.tecla('KeyF',{});draw(.02)
  function foto(dy){
   ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
   mundo.paso(.02)
   window.dispatchEvent(new MouseEvent('mousemove',{movementY:dy}))
   window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
   draw(.02);pasos.push(mundo.pista().texto,juego.leer().album?.length||0)
  }
  foto(8);foto(130)
  const base=camera.zoom
  ctx.canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:-35,cancelable:true}))
  const cerca=camera.zoom
  foto(112)
  mundo.tecla('KeyQ',{});draw(.02)
  Object.assign(ctrl.player,{x:10.47,z:1.44,bob:0,side:0})
  const libro=lab.objects.get('escritorio').node.localToWorld(new lab.T.Vector3(.12,.803,-.656))
  ctx.mirar(libro.x,libro.y,libro.z);draw(.02)
  return {base,cerca,fin:camera.zoom,pasos,libro:mundo.pista().texto}
 })
 console.log(r)
 assert.equal(r.pasos[2],0);assert.equal(r.pasos[4],1);assert.equal(r.pasos[6],2)
 assert.ok(r.cerca>r.base&&r.fin===1)
 assert.match(r.libro,/Lo que creció aquí/)
 await p.keyboard.press('e')
 const libro=p.locator('#libroBotanico')
 await libro.waitFor()
 const imagenes=libro.locator('img')
 assert.equal(await imagenes.count(),2)
 await imagenes.evaluateAll(lista=>Promise.all(lista.map(i=>i.decode())))
 assert.match(await libro.innerText(),/Lechuga/)
 if(process.env.CAPTURAS)await p.screenshot({path:'dist/fotos.jpg',quality:94})
 await p.keyboard.press('b')
 const buscar=libro.locator('input')
 await buscar.fill('tomáte')
 await p.keyboard.press('Enter')
 await libro.locator('canvas.impresa').waitFor()
 assert.match(await libro.locator('.lb-derecha h3').innerText(),/Tomate/)
 await p.keyboard.press('e')
 assert.equal(await libro.locator('.raiz').getAttribute('aria-pressed'),'true')
 await p.keyboard.press('Escape')
 await libro.waitFor({state:'detached'})
 await p.evaluate(()=>{
  const {ctrl,mundo,vivero,draw}=lab,{ctx}=mundo
  const {x,y,z}=vivero.posicion('sector-3')
  Object.assign(ctrl.player,{x,z:z+.84,bob:0,side:0})
  ctx.mirar(x,y+.09,z);draw(.02)
  ctx.equipar('prueba')
 })
 await p.keyboard.press('n')
 await libro.waitFor()
 assert.match(await libro.locator('.lb-derecha h3').innerText(),/Lechuga/)
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>lab.mundo.ctx.util),'prueba')
 await p.evaluate(()=>lab.mundo.ctx.equipar(null))
 const correo=await p.evaluate(()=>{
  const {juego,ctrl,scene,T,objects,mundo}=lab,{ctx}=mundo
  const saldo=juego.leer().saldo
  const r=ctx.viveroAccion({tipo:'comprar',clave:'F001',variante:0})
  if(!r.ok)throw Error(r.mensaje)
  const mirar=(x,z,a,b,c)=>{
   Object.assign(ctrl.player,{x,z,bob:0,side:0})
   ctx.mirar(a,b,c);scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.05)
  }
  const q=objects.get('repisa-fondo').node.localToWorld(new T.Vector3(-.5775,.862,.153))
  mirar(11.6,2.14,q.x,q.y,q.z)
  const estante=mundo.pista().texto
  mundo.tecla('KeyE',{})
  mirar(-1.5,3.89,-.38,1.44,3.68)
  const correo=mundo.pista().texto
  for(const n of [24,169]){
   ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
   mundo.paso(.02)
   window.dispatchEvent(new MouseEvent('mousemove',{movementY:n}))
   window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
   mundo.paso(.02)
   if(n===24&&saldo===juego.leer().saldo)throw Error('Se devolvió con un gesto corto.')
  }
  return {estante,correo,util:ctx.util,saldo,fin:juego.leer().saldo}
 })
 console.log(correo)
 assert.match(correo.correo,/devolverlo/)
 assert.equal(correo.util,null)
 assert.equal(correo.saldo,correo.fin)
 const datos=await p.evaluate(()=>({...localStorage}))
 const estado=JSON.parse(datos['invernadero.campana.v1'])
 const json=exportarRespaldo({getItem:k=>datos[k]},{id:estado.campana.id,revision:estado.revision,sede:'hoja'},{teclas:{}})
 const fotos=JSON.parse(json).estado.album
 assert.equal(fotos.length,2)
 assert.notEqual(fotos[0].jpeg,fotos[1].jpeg)
 assert.ok(fotos.every(v=>v.jpeg.length>1800))
 await p.reload();await p.waitForFunction(()=>window.lab)
 assert.equal(await p.evaluate(()=>lab.juego.leer().album.length),2)
 assert.deepEqual(errores,[])
 console.log('Dos tomas del cultivo, foco, libro, copia y recarga verificados.')
}finally{await b.close()}
