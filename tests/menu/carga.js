// node build.js --test && node tests/menu/carga.js
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
import {diaDePoda} from '../../src/aereas/practica.js'

const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const p=await b.newPage({offline:true,viewport:{width:1024,height:640}})
 p.setDefaultTimeout(120000)
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.stack);console.error(e.stack)})
 p.on('console',m=>{if(m.type()==='error'){errores.push(m.text());console.error(m.text().slice(0,500))}
  else if(m.type()==='log')console.log(m.text())})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errores.push(r.url())})
 await p.addInitScript(({estado,planos})=>{
  localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
  localStorage.setItem('invernadero.segunda-hoja.local.'+estado.campana.id,JSON.stringify(planos.hoja))
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:false,calidad:50}))
  let juego
  Object.defineProperty(window,'lab',{get:()=>juego,set:v=>{juego=v;v.paused=true}})
  window.pasos=[]
  new MutationObserver(()=>{
   const panel=document.querySelector('#germinando')
   if(!panel||panel.hidden)return
   const barra=panel.querySelector('[role=progressbar]')
   if(!barra?.hasAttribute('aria-valuenow'))return
   const n=Number(barra.getAttribute('aria-valuenow'))
   const tarea=panel.querySelector('[role=status]').textContent
   const previo=pasos.at(-1)
   if(previo?.n===n&&previo.tarea===tarea)return
   const t=performance.now()
   console.log(Math.round(t),n,tarea)
   pasos.push({n,tarea,t,cuadros:juego?.renderer.info.render.frame})
  }).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-valuenow','hidden']})
 },{estado:diaDePoda(),planos:ejemplo.planos})
 const fin=()=>p.locator('#germinando').waitFor({state:'hidden'})
 const etapa=async texto=>p.waitForFunction(t=>document.querySelector('#germinando [role=status]')?.textContent.includes(t),texto)
 const revisar=async()=>{
  await fin()
  const pasos=await p.evaluate(()=>window.pasos.splice(0))
  assert.equal(pasos[0].n,0)
  assert.equal(pasos.at(-1).n,100)
  assert.ok(pasos.every(p=>(p.tarea==='Todo listo')===(p.n===100)))
  assert.ok(pasos.at(-1).cuadros>0)
  let inicio=pasos[0]
  for(const [i,paso]of pasos.entries()){
   if(i)assert.ok(paso.n>=pasos[i-1].n)
   if(paso.tarea!==inicio.tarea){
    assert.ok(paso.t-inicio.t>=1500,inicio.tarea)
    inicio=paso
   }
  }
  assert.ok(new Set(pasos.map(q=>q.tarea)).size>=4)
  assert.deepEqual(errores,[])
 }
 const foto=async nombre=>{if(process.env.CAPTURAS)await p.screenshot({path:'dist/'+nombre+'.png'})}
 await p.goto(pathToFileURL('dist/test.html').href)
 await etapa('catálogo')
 const altura=()=>p.locator('#germinando .crecer').evaluate(e=>e.getBoundingClientRect().height)
 const inicial=await altura()
 await foto('carga-inicio')
 await etapa('herramientas')
 assert.ok(await altura()>inicial)
 await foto('carga-tienda')
 await revisar()
 await p.setViewportSize({width:390,height:844})
 await p.evaluate(()=>{
  document.querySelector('[data-id=campanas]').click()
  document.querySelector('[data-id=espacio1]').click()
 })
 await etapa('Recuperando')
 await foto('carga-campana')
 await p.keyboard.press('Escape')
 await etapa('macetas')
 await foto('carga-cultivos')
 await p.setViewportSize({width:812,height:375})
 await etapa('sombras')
 await foto('carga-sombras')
 await revisar()
 const datos=await p.evaluate(()=>({
  id:lab.juego.leer().id,activo:lab.mundo.activo,plantas:[...lab.vivero.mundo.vistos.keys()].sort(),
  esperadas:Object.keys(lab.juego.leer().vivero.plantas).sort()
 }))
 assert.equal(datos.id,'ensayo-aereas')
 assert.ok(datos.activo&&datos.esperadas.length>8)
 assert.deepEqual(datos.plantas,datos.esperadas)
 console.log('Inicio y recuperación sin red con '+datos.plantas.length+' cultivos.')
}finally{await b.close()}
