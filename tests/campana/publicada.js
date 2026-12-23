// Sin instrumentación del juego, movimientos de cámara ni cambios de estado.
// Abre el HTML entregable, entra en la tienda e interactúa desde el teclado.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const navegador=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const p=await navegador.newPage({viewport:{width:1056,height:640},offline:true,reducedMotion:'reduce'})
 const errores=[]
 p.setDefaultTimeout(90000)
 p.on('pageerror',e=>errores.push(e.stack))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errores.push(r.url())})
 const menu=clave=>p.locator('#portada [data-id="'+clave+'"]').click()
 const salirCarga=()=>p.locator('#germinando').waitFor({state:'hidden'})
 const foto=async k=>{console.log(k);if(process.env.CAPTURAS)await p.screenshot({path:'dist/'+k+'.jpg',quality:90})}
 const leer=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('invernadero.campana.v1')))
 // Se puede pasar también la página extraída del ZIP del Taller.
 await p.goto(pathToFileURL(process.argv[2]||'dist/index.html').href)
 await salirCarga()
 assert.equal(await p.evaluate(()=>typeof window.lab),'undefined')
 await menu('campanas');await menu('espacio1')
 await p.fill('#nombreLocal','Raíces del Sur')
 await menu('firma');await menu('confirmar')
 await p.fill('#vestidor input[name=nombre]','Antonia')
 await p.locator('#vestidor [data-persona="confirmar"]').click()
 await salirCarga()
 await p.waitForFunction(()=>localStorage.getItem('invernadero.campana.v1')&&JSON.parse(localStorage.getItem('invernadero.campana.v1')).campana.mundo?.perfil)
 await foto('InicioReal')
 await p.keyboard.press('Enter')
 await p.locator('#tablero').waitFor({state:'visible'})
 const meta=p.locator('#tablero .meta')
 assert.match(await meta.innerText(),/Notebook/i)
 await foto('EscritorioReal')
 await p.keyboard.press('e')
 await p.locator('#tablero').waitFor({state:'hidden'})
 await p.keyboard.press('e')
 await p.keyboard.press('n')
 await p.keyboard.press('/')
 const campo=p.getByRole('searchbox',{name:'Buscar en Plantipedia'})
 await campo.waitFor({state:'attached'})
 await p.keyboard.insertText('tagete francés')
 assert.equal(await campo.inputValue(),'tagete francés')
 await p.keyboard.press('Enter')
 await p.keyboard.press('Tab')
 await foto('PlantipediaReal')
 await p.keyboard.press('Escape')
 assert.equal((await leer()).campana.dia,1)
 await p.keyboard.press('a')
 await p.locator('.cata-tel p').waitFor({state:'visible'})
 await foto('TiendaReal')
 await p.keyboard.press('1');await p.keyboard.press('2')
 await p.keyboard.press('Enter')
 // El kit queda pagado en el notebook. Se incorpora al inventario al abrir
 // la caja de Q-Express, así que aquí corresponde verificar el envío.
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('invernadero.campana.v1')).campana.envios?.[0]?.items.some(i=>i.id==='tierra'))
 await p.locator('#tablero').waitFor({state:'visible'})
 const estado=await leer()
 assert.equal(estado.campana.mundo.prologo.llamada,3)
 assert.equal(estado.logistica.saldoCLP,12000000-181480)
 const pos=estado.campana.mundo.visita
 await p.keyboard.down('s')
 await p.waitForFunction(([x,z])=>{
  const v=JSON.parse(localStorage.getItem('invernadero.campana.v1')).campana.mundo.visita
  return Math.hypot(x-v.x,z-v.z)>.15
 },[pos.x,pos.z])
 await p.keyboard.up('s')
 await p.keyboard.down('h')
 await p.locator('#tablero .plano').waitFor({state:'visible'})
 await foto('CaminataReal')
 await p.keyboard.up('h')
 await p.reload()
 await salirCarga()
 await menu('campanas')
 await menu('espacio1')
 await salirCarga()
 await p.locator('#tablero').waitFor({state:'visible'})
 const reanudada=await leer()
 assert.equal(reanudada.campana.id,estado.campana.id)
 assert.equal(reanudada.logistica.saldoCLP,estado.logistica.saldoCLP)
 assert.equal(reanudada.campana.envios[0].numero,estado.campana.envios[0].numero)
 assert.deepEqual(reanudada.campana.envios[0].items,estado.campana.envios[0].items)
 assert.equal(reanudada.campana.envios[0].items.filter(i=>i.id==='tierra').length,1)
 assert.ok(!reanudada.campana.mundo.compras.tierra)
 assert.deepEqual(errores,[])
 console.log('Sin red ni instrumentación. Registro, editor, correo, Plantipedia, compra, llamada, marcha y reanudación OK')
}finally{await navegador.close()}
