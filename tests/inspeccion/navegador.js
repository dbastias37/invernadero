// node build.js --test && node tests/inspeccion/navegador.js
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']})
try{
 const p=await b.newPage({offline:true,hasTouch:true,viewport:{width:1080,height:660}})
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.stack);console.error(e.stack)})
 p.on('console',m=>{if(m.type()==='error'){errores.push(m.text());console.error(m.text())}})
 p.setDefaultTimeout(120000)
 await p.addInitScript(({estado,planos})=>{
  localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
  localStorage.setItem('invernadero.segunda-hoja.local.'+estado.campana.id,JSON.stringify(planos.hoja))
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:80}))
  requestAnimationFrame(function pausa(){if(!window.lab)return requestAnimationFrame(pausa);lab.paused=true})
 },ejemplo)
 await p.goto(pathToFileURL('dist/test.html').href,{timeout:120000})
 const listo=()=>p.locator('#germinando').waitFor({state:'hidden'})
 await listo();await p.evaluate(()=>{document.querySelector('[data-id=campanas]').click();document.querySelector('[data-id=espacio1]').click()});await listo()
 await p.waitForFunction(()=>lab.mundo.activo)
 const mirar=()=>p.evaluate(()=>{
  const {ctrl,mundo,scene,vivero}=lab,q=vivero.posicion('sector-3')
  Object.assign(ctrl.player,{x:q.x,z:q.z+.84,bob:0,side:0})
  mundo.ctx.mirar(q.x,q.y+.09,q.z)
  scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.026)
  return mundo.pista().texto
 })
 const estado=()=>p.evaluate(()=>JSON.stringify(lab.juego.leer().vivero))
 const lupa=p.locator('#lupaBotanica')
 const pintar=()=>p.evaluate(()=>{
  const m=lab.mundo.inspeccion
  m.dibujar(performance.now())
  return m.vista
 })
 assert.match(await mirar(),/inspeccionar/)
 const antes=await estado()
 await p.mouse.click(540,330)
 await lupa.waitFor()
 const a=await pintar()
 assert.equal(a.zona,'planta')
 assert.match(await lupa.textContent(),/Lechuga de hoja/)
 await p.mouse.move(143,248);await p.mouse.down()
 await p.mouse.move(994,266,{steps:6});await p.mouse.up()
 const rotada=await pintar()
 assert.ok(Math.abs(rotada.angulo-a.angulo)>Math.PI*2)
 await p.mouse.move(540,330);await p.mouse.wheel(0,-180)
 await p.waitForTimeout(75)
 const mas=await pintar()
 assert.ok(mas.alto<a.alto)
 assert.equal(await p.evaluate(()=>lab.mundo.rueda.abierta),false)
 const ir=async id=>{
  await p.locator('#lupaBotanica [data-ir='+id+']').click()
  const v=await pintar()
  assert.equal(v.zona,id)
  return v
 }
 await ir('enves');await ir('hoja')
 await ir('suelo')
 await p.mouse.click(458,329)
 const suelo=await pintar()
 assert.equal(suelo.zona,'suelo')
 assert.ok(suelo.centro.every(Number.isFinite))
 await p.mouse.click(540,330,{button:'right'})
 await lupa.waitFor({state:'hidden'})
 assert.equal(await estado(),antes)
 assert.equal(await p.evaluate(()=>lab.mundo.enModal),false)
 // La vista libre se abre con el cursor táctil y se cierra con Escape.
 await mirar();await p.touchscreen.tap(540,330)
 await lupa.waitFor()
 await pintar()
 await p.keyboard.press('Escape')
 await lupa.waitFor({state:'hidden'})
 const prueba=await p.evaluate(()=>{
  const {mundo,juego,renderer}=lab,m=mundo.inspeccion
  const reg=juego.leer().vivero.plantas['sector-3']
  const tiempos=[],mem=[]
  for(const edad of [0,1.5,3,4,7,0]){
   const t=performance.now()
   m.abrir({p:{...reg,edad},r:.176})
   const preparar=performance.now()-t
   m.dibujar(performance.now())
   tiempos.push([edad,Math.round(preparar),Math.round(performance.now()-t)])
   m.salir()
   mem.push({...renderer.info.memory})
  }
  m.abrir({p:{...reg,plaga:true,cuarentena:true,cuidados:{...reg.cuidados,foco:'acaros',severidad:80}},r:.176})
  m.dibujar(performance.now())
  return {tiempos,mem}
 })
 console.log('Etapa, montaje y envío del primer cuadro en milisegundos',prueba.tiempos)
 console.log('Recursos entre muestras',prueba.mem)
 assert.deepEqual(prueba.mem[0],prueba.mem.at(-1))
 const cerca=await ir('foco')
 assert.ok(cerca.alto<a.alto*.1)
 await p.setViewportSize({width:390,height:844})
 await pintar()
 assert.ok(await lupa.evaluate(el=>[...el.querySelectorAll('button:not([hidden])')].every(b=>{
  const r=b.getBoundingClientRect()
  return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight
 })))
 await p.getByRole('button',{name:'Salir de la inspección'}).click()
 await lupa.waitFor({state:'hidden'})
 assert.equal(await estado(),antes)
 assert.deepEqual(errores,[])
 console.log('Campaña sin conexión · órbita, zoom, microfauna, suelo, clic, tacto, retorno y memoria correctos.')
}finally{await b.close()}
