// Ejecutar después de node build.js --test.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {writeFile} from 'node:fs/promises'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']})
try{
 const p=await b.newPage({viewport:{width:1200,height:720},offline:true})
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack)})
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text());errores.push(m.text())}})
 p.setDefaultTimeout(60000)
 await p.addInitScript(e=>{
  localStorage.setItem('invernadero.campana.v1',JSON.stringify(e.estado))
  localStorage.setItem('invernadero.segunda-hoja.local.'+e.estado.campana.id,JSON.stringify(e.planos.hoja))
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({calidad:75,teclas:{},quieto:false}))
  requestAnimationFrame(function pausa(){if(!window.lab)return requestAnimationFrame(pausa);lab.paused=true})
 },ejemplo)
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>window.lab)
 const listo=()=>p.locator('#germinando').waitFor({state:'hidden'})
 await listo();await p.locator('[data-id=campanas]').click();await p.locator('[data-id=espacio1]').click();await listo()
 await p.waitForFunction(()=>lab.mundo.activo)
 const panel=p.locator('#implementos')
 const clic=button=>p.mouse.click(600,305,{button})
 const tecla=k=>p.keyboard.press(k)
 const captura=async nombre=>{
  if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/'+nombre+'.png'})
 }
 await p.evaluate(()=>{lab.scene.updateMatrixWorld(true);lab.draw(.05)})
 await clic('middle')
 await clic('middle')
 assert.ok(await panel.isVisible())
 for(let i=0;i<12&&!/Siembra/.test(await panel.locator('.marca').textContent());i++)await tecla('ArrowDown')
 await panel.locator('.elegida img').waitFor({timeout:5000})
 await captura('siembra')
 await p.evaluate(()=>{
  const {ctx}=lab.mundo,original=ctx.equipar
  ctx.equipar=(id,modelo)=>{
   ctx.equipar=original
   window.sobre=modelo
   return original(id,modelo)
  }
 })
 await clic('left')
 assert.equal(await p.evaluate(()=>lab.mundo.huerto.sobreEnMano),'F001-0')
 await p.waitForFunction(()=>window.sobre?.getObjectByName('Frente impreso'))
 const caras=await p.evaluate(()=>['Frente impreso','Dorso con solapa'].map(nombre=>{
  const {map}=window.sobre.getObjectByName(nombre).material
  const {width:w,height:h}=map.image
  // Centro del título de la lechuga. El papel vacío también tiene grano.
  const y=nombre==='Frente impreso'?.074:.18
  const {data}=map.image.getContext('2d').getImageData(w*.32,h*y,w*.42,h*.055)
  let tinta=0
  for(let i=0;i<data.length;i+=4)if(data[i+1]<125)tinta++
  return [w,h,tinta>1000,map.generateMipmaps,map.anisotropy>=8]
 }))
 assert.deepEqual(caras,Array(2).fill([1440,1980,true,true,true]))
 await p.evaluate(()=>lab.draw(.05))
 await captura('mano')
 await tecla('q')
 await p.evaluate(()=>lab.mundo.paso(.05))
 await clic('middle')
 for(let i=0;i<12&&!/Siembra/.test(await panel.locator('.marca').textContent());i++)await tecla('ArrowDown')
 await tecla('ArrowLeft')
 assert.match(await panel.locator('.nombre').textContent(),/Colgar semillero/)
 await clic('left')
 await p.evaluate(()=>{
  Object.assign(lab.ctrl.player,{x:14,z:1.9})
  lab.mundo.ctx.mirar(14,1.45,0)
  lab.mundo.paso(.05);lab.draw(.05)
 })
 await tecla('e')
 const resultado=await p.evaluate(()=>{
  lab.mundo.paso(.05);lab.draw(.05)
  const g=lab.scene.getObjectByName('Semillero · dos niveles')
  return {pos:lab.juego.leer().mundo.huerto.mural,filas:g.children.filter(o=>o.name==='Sobre'&&o.visible).map(o=>o.position.y)}
 })
 assert.equal(resultado.pos?.lado,1)
 assert.equal(resultado.filas.length,6)
 assert.equal(new Set(resultado.filas).size,2)
 await p.waitForFunction(()=>lab.scene.getObjectByName('Semillero · dos niveles')
  .children.filter(o=>o.name==='Sobre'&&o.visible).every(o=>o.material.map))
 const impresos=await p.evaluate(()=>{
  const caras=lab.scene.getObjectByName('Semillero · dos niveles').children.filter(o=>o.name==='Sobre'&&o.visible)
  return caras.every(o=>{
   const a=o.material.map.image
   return a instanceof HTMLCanvasElement&&a.width===640&&a.height===880
  })
 })
 assert.ok(impresos,'La repisa usa portadas impresas sin comprimir')
 await captura('mural')
 await p.evaluate(()=>{
  const g=lab.scene.getObjectByName('Semillero · dos niveles')
  const paquete=g.children.find(o=>o.userData.clave==='F030-0')
  const v=paquete.localToWorld(new lab.T.Vector3(0,.065,0))
  lab.mundo.ctx.mirar(v.x,v.y,v.z)
  lab.mundo.paso(.05)
 })
 await tecla('e')
 assert.equal(await p.evaluate(()=>lab.mundo.huerto.sobreEnMano),'F030-0')
 await tecla('q')
 await p.evaluate(()=>{
  const {mundo}=lab
  mundo.paso(.05)
  mundo.huerto.implementos().find(a=>a[0]==='semillero')[3]()
  mundo.ctx.mirar(15,1.35,0);mundo.paso(.05)
 })
 await tecla('q')
 await p.evaluate(()=>lab.mundo.paso(.05))
 assert.equal(await p.evaluate(()=>lab.scene.getObjectByName('Semillero · dos niveles').position.x),14)
 assert.deepEqual(errores,[])
 console.log('OK',resultado)
}finally{await b.close()}
