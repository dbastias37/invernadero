// node build.js --test && node tests/patio/navegador.js
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}

const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const p=await browser.newPage({offline:true,viewport:{width:1120,height:680}})
 const errores=[]
 p.on('pageerror',e=>errores.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errores.push(m.text())})
 await p.addInitScript(({estado,planos})=>{
  if(!localStorage.getItem('invernadero.campana.v1')){
   const a=estado.campana
   a.mercado.encargos=[{npc:3,id:'tagetes_patula',n:2,rasgos:[],anticipo:1250}]
   a.envios=[{numero:'patio',llega:5000,paso:0,items:['Pala','Regadera','Balde','Tierra'].map(nombre=>({nombre}))}]
   localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
   localStorage.setItem('invernadero.segunda-hoja.local.'+a.id,JSON.stringify(planos.hoja))
  }
  requestAnimationFrame(function inicio(){if(!window.lab){requestAnimationFrame(inicio);return}lab.paused=true})
 },ejemplo)
 async function abrir(){
  await p.goto(pathToFileURL('dist/test.html').href)
  const espera=()=>p.locator('#germinando').waitFor({state:'hidden'})
  await espera();await p.evaluate(()=>lab.ir('continuar'));await espera()
  await p.evaluate(()=>{
   const {mundo,scene,ctrl}=lab
   const tab=scene.getObjectByName('Pizarra de pedidos'),z=tab.position.x
   Object.assign(ctrl.player,{x:18.6,z,bob:0,side:0})
   mundo.ctx.mirar(20.4,tab.position.y,z);scene.updateMatrixWorld(true)
   lab.draw(.01)
  })
 }
 await abrir()
 assert.match(await p.evaluate(()=>lab.mundo.pista().texto),/Pedidos/)
 await p.keyboard.press('e')
 const dialogo=p.getByRole('dialog',{name:'Pedidos de la sucursal'})
 await dialogo.waitFor()
 const leer=()=>dialogo.locator('canvas').getAttribute('aria-label')
 assert.match(await leer(),/Tagete.*Abono/)
 await dialogo.getByText('Siguiente ›').click()
 assert.match(await leer(),/Tierra/)
 await dialogo.getByText('Cerrar').click()
 await p.waitForFunction(()=>!lab.mundo.enModal)
 const retiro=await p.evaluate(()=>{
  const {mundo,scene,juego}=lab
  mundo.ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
  mundo.paso(.025)
  for(let i=0;i<8;i++){
   window.dispatchEvent(new MouseEvent('mousemove',{movementX:-55,movementY:5}))
   mundo.paso(.025)
  }
  window.dispatchEvent(new MouseEvent('mouseup',{button:0}));mundo.paso(.025)
  return juego.leer().mundo.ventas?.pizarra
 })
 assert.ok(Math.abs(retiro.z-1.62)<.001&&Math.abs(retiro.y-1.5)<.001)
 await abrir()
 const datos=await p.evaluate(()=>{
  const {scene,building,clock,mundo,draw,renderer,jardin,juego}=lab
  const tablero=scene.getObjectByName('Pizarra de pedidos')
  const planta=scene.getObjectByName('Corolas del jardín')
  const lluvia=scene.getObjectByName('Lluvia exterior')
  const position=planta.geometry.attributes.position
  const paso=h=>{
   clock.preview=h;draw(.23)
   return {cierre:planta.morphTargetInfluences[0],llueve:lluvia.visible,triangulos:renderer.info.render.triangles}
  }
  const dia=paso(13),noche=paso(22)
  const lluviaDia=Array.from({length:96},(_,i)=>jardin.paso(.02,i*.25,juego.leer(),false).lluvia)
  building.galeria.aplicar({modulos:9})
  jardin.paso(.1,22,juego.leer(),false)
  return {dia,noche,max:Math.max(...lluviaDia),min:Math.min(...lluviaDia),
   estable:planta.geometry.attributes.position===position,
   offset:lluvia.material.uniforms.extra.value,
   posicion:tablero.getWorldPosition(new lab.T.Vector3()).toArray()}
 })
 assert.ok(datos.estable&&datos.dia.cierre<.3&&datos.noche.cierre===1)
 assert.ok(datos.max===1&&datos.min===0)
 assert.ok(Math.abs(datos.offset-9.6)<.001)
 assert.ok(Math.abs(datos.posicion[0]-29.955)<.001)
 assert.equal(datos.posicion[1],retiro.y)
 assert.equal(datos.posicion[2],retiro.z)
 assert.deepEqual(errores,[])
 console.log('Lectura, entregas, arrastre, reapertura, ampliación, sol y lluvia correctos.',datos)
}finally{await browser.close()}
