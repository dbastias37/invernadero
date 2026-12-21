// Recorrido por la versión de producción, sin cambiar el estado interno.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {clavePartida} from '../../src/campana/espacios.js'
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const p=await b.newPage({viewport:{width:1152,height:680},offline:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(60000)
 const errores=[]
 p.on('pageerror',e=>{console.error(e);errores.push(e.message)})
 const click=id=>p.locator('#portada [data-id="'+id+'"]').click()
 const esperar=()=>p.locator('#germinando').waitFor({state:'hidden'})
 const leer=n=>p.evaluate(k=>localStorage.getItem(k),clavePartida(n))
 const foto=async k=>{if(process.env.CAPTURAS)await p.screenshot({path:'dist/'+k+'.jpg'})}
 const pausa=async()=>{
  await p.locator('#tablero').waitFor({state:'visible'})
  await p.keyboard.press('Escape')
  await p.locator('#letras[data-pagina=pausa]').waitFor({state:'visible'})
 }
 // Sin GPU, omitir solo los dibujos 3D. La interfaz, el reloj y los controles
 // siguen usando el bucle de producción.
 if(process.env.SIN_GPU)await p.addInitScript(()=>{
  for(const op of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])
   WebGL2RenderingContext.prototype[op]=()=>{}
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},calidad:50,quieto:true}))
 })
 await p.goto(pathToFileURL('dist/index.html').href)
 await esperar()
 assert.equal(await p.title(),'Invernadero')
 await foto('inicio')
 await click('campanas')
 assert.equal(await p.locator('.espacio').count(),4)
 await click('espacio2')
 await p.keyboard.press('Escape')
 assert.equal(await leer(2),null)
 const nombres=['Los Copihues','Luz & Tierra','Jardín de la Cordillera','Dalias del Sur']
 const guardados=[]
 for(const n of [1,2,3,4]){
  await click('espacio'+n)
  await p.fill('#nombreLocal',nombres[n-1])
  await click('firma');await click('confirmar')
  await p.fill('#vestidor input[name=nombre]',['Sol','Ana','Eva','Luz'][n-1])
  await p.locator('[data-persona=confirmar]').click()
  await esperar()
  await p.keyboard.press('Enter')
  await pausa()
  await click('guardar')
  assert.match(await p.locator('#aviso').innerText(),new RegExp('Espacio '+n))
  if(n===1)await foto('pausa')
  assert.equal(await p.locator('[data-id=inicio]').innerText(),'Salir de la campaña')
  await click('inicio')
  await p.locator('[data-id=espacio1]').waitFor()
  guardados[n]=await leer(n)
  assert.equal(JSON.parse(guardados[n]).campana.nombre,nombres[n-1])
  for(let i=1;i<n;i++)assert.equal(await leer(i),guardados[i])
  console.log('Creación y salida',n)
 }
 await foto('selector')
 await p.reload();await esperar();await click('campanas')
 for(const n of [3,1,4,2]){
  await click('espacio'+n);await esperar();await pausa()
  assert.equal(await p.locator('.tienda').innerText(),nombres[n-1])
  await click('inicio')
  await p.locator('[data-id=espacio1]').waitFor()
  const nuevo=await leer(n)
  assert.equal(JSON.parse(nuevo).campana.id,JSON.parse(guardados[n]).campana.id)
  guardados[n]=nuevo
  for(const i of [1,2,3,4])assert.equal(await leer(i),guardados[i])
  console.log('Reanudación y salida',n)
 }
 assert.deepEqual(errores,[])
}finally{await b.close()}
