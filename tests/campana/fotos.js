import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
import {exportarRespaldo} from '../../src/respaldo.js'
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1120,height:680}}),errores=[]
 p.on('console',msg=>{if(msg.type()==='error'){errores.push(msg.text());console.error(msg.text())}})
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
 const entrar=async()=>{await espera();await p.evaluate(()=>{document.querySelector('[data-id=campanas]').click();document.querySelector('[data-id=espacio1]').click()});await espera()}
 await entrar()
 // Una pulsación larga no alterna por repetición. La postura sobrevive al soltar C.
 await p.keyboard.down('c');await p.keyboard.down('c');await p.keyboard.up('c')
 const altura=()=>p.evaluate(()=>{lab.ctrl.look();return lab.camera.position.y})
 assert.equal(await altura(),1.02)
 await p.keyboard.press('Control+c')
 assert.equal(await altura(),1.02)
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
  const alternar=()=>{
   for(const tipo of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(tipo,{code:'KeyC'}))
   ctrl.look()
   return camera.position.y
  }
  const dePie=alternar(),baja=alternar(),zoom=camera.zoom
  ctx.canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:-35,cancelable:true}))
  const cerca=camera.zoom
  foto(112)
  mundo.tecla('KeyQ',{});draw(.02)
  const salida=camera.position.y
  alternar()
  Object.assign(ctrl.player,{x:10.47,z:1.44,bob:0,side:0})
  const libro=lab.objects.get('escritorio').node.localToWorld(new lab.T.Vector3(.12,.803,-.656))
  ctx.mirar(libro.x,libro.y,libro.z);draw(.02)
  return {base,cerca,fin:camera.zoom,pasos,dePie,baja,zoom,salida,libro:mundo.pista().texto}
 })
 console.log(r)
 assert.deepEqual([r.dePie,r.baja,r.salida,r.zoom],[1.62,1.02,1.02,r.base])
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
  const semillero=objects.get('repisa-fondo').node.getObjectByName('Semillero · dos niveles')
  const sobre=semillero.children.find(o=>o.visible&&o.userData.clave==='F001-0')
  const q=sobre.localToWorld(new T.Vector3(0,.065,0))
  mirar(11.6,2.14,q.x,q.y,q.z)
  const estante=mundo.pista().texto
  mundo.tecla('KeyE',{})
  if(mundo.huerto.sobreEnMano!=='F001-0')throw Error('No se tomó el sobre de lechuga · '+estante)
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
 await p.reload();await p.waitForFunction(()=>window.lab);await entrar()
 assert.equal(await p.evaluate(()=>lab.juego.leer().album.length),2)
 // El original HD debe seguir disponible al volver a abrir el juego.
 await p.keyboard.press('f')
 await p.keyboard.press('b')
 await libro.locator('.lb-derecha .lb-ampliar').click()
 const visor=p.locator('dialog.fotoOriginal')
 assert.deepEqual(await visor.locator('img').evaluate(async i=>{await i.decode();return [i.naturalWidth,i.naturalHeight]}),[1920,1440])
 const [archivo]=await Promise.all([p.waitForEvent('download'),visor.locator('a').click()])
 assert.match(archivo.suggestedFilename(),/^Invernadero-\d+\.jpg$/)
 assert.equal(await archivo.failure(),null)
 await p.keyboard.press('Escape')
 await visor.waitFor({state:'detached'})
 await libro.waitFor()
 await p.keyboard.press('Escape')
 await libro.waitFor({state:'detached'})
 const grupo=await p.evaluate(()=>{
  const {scene,ctrl,mundo,juego,draw,camera}=lab,{ctx}=mundo
  scene.updateMatrixWorld(true)
  Object.assign(ctrl.player,{x:11.8,z:5.32,bob:0,side:0})
  ctx.mirar(11.8,.4,3.6);draw(.02)
  mundo.tecla('KeyF',{})
  while(camera.zoom>1.5)mundo.camara.rueda(1)
  ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
  window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
  draw(.02)
  const anillos=[]
  scene.traverseVisible(o=>{if(o.geometry?.type==='RingGeometry'&&o.material?.color?.getHex()===0xffec47)anillos.push(o.id)})
  const {tipo,cantidad,apertura}=juego.leer().album.at(-1)
  return {tipo,cantidad,apertura,anillos}
 })
 assert.deepEqual(grupo,{tipo:'conjunto',cantidad:6,apertura:5.6,anillos:[]})
 await p.evaluate(()=>{
  const {ctrl,mundo,draw}=lab
  Object.assign(ctrl.player,{x:2.15,z:3.65})
  mundo.ctx.mirar(7,.96,4.2);draw(.02)
 })
 await p.keyboard.press('ArrowLeft')
 await p.keyboard.press('ArrowUp')
 await p.keyboard.press('Enter')
 const escena=await p.evaluate(()=>{
  lab.draw(.02)
  const {tipo,apertura,exposicion,clave}=lab.juego.leer().album.at(-1)
  return {tipo,apertura,exposicion,clave,errorGL:lab.renderer.getContext().getError(),total:lab.juego.leer().album.length}
 })
 assert.deepEqual(escena,{tipo:'escena',apertura:2.8,exposicion:.5,clave:undefined,errorGL:0,total:4})
 await p.keyboard.press('f')
 assert.deepEqual(await p.evaluate(()=>[lab.camera.zoom,lab.ctrl.ajustes.foto,lab.mundo.ctx.util]),[1,false,null])
 assert.deepEqual(errores,[])
 console.log('Cultivo, banco de seis plantas, vista general, ajustes, libro, copia, recarga y descarga HD verificados.')
}finally{await b.close()}
