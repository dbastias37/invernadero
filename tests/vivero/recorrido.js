import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1376,height:864},offline:true})
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.message);console.log('Error',e.stack.slice(0,420))})
 p.on('console',m=>{if(m.type()==='error'){errores.push(m.text().slice(0,290));console.log(m.text().slice(0,290))}})
 p.setDefaultTimeout(60000)
 await p.goto(pathToFileURL('dist/'+(process.env.PROD?'Invernadero':'test')+'.html').href)
 const foto=async n=>{if(!process.env.CAPTURAS)return;await p.waitForTimeout(300);await p.screenshot({path:'dist/'+n+'.jpg',quality:90})}
 const pulsa=async k=>p.locator('#vivero [data-accion="'+k+'"]').click()
 const tienda=async()=>p.click('[data-tab="0"]')
 const consultar=async q=>{await p.fill('#vBuscar',q);await p.locator('#vLista button').first().click()}
 const abierto=()=>p.waitForSelector('#vivero[open]')
 const abrir=async()=>{await p.waitForSelector('#abrirVivero');await p.keyboard.press('n');await abierto()}
 const salir=async()=>{await p.keyboard.press('Escape');await p.waitForSelector('#vivero',{state:'hidden'})}
 const datos=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('invernadero.segunda-hoja.vivero.v1')))
 await abrir();await foto('Tienda')
 assert.equal(await p.locator('#vLista button').count(),303)
 console.log('Tienda',await p.innerText('#vNombre'))
 await consultar('pasiflora')
 assert.equal(await p.inputValue('#vVar'),'0')
 await p.selectOption('#vVar','1')
 await p.click('[data-vista=sobre]');await foto('Etiqueta')
 assert.equal(await p.locator('#vivero [data-accion=comprar]').isDisabled(),true)
 // Guardado de nivel cinco para comprobar la segunda variante de la pasiflora.
 await salir()
 await p.keyboard.press('m')
 await p.waitForSelector('#barrio')
 await p.keyboard.press('Escape')
 await p.evaluate(()=>{
  const k='invernadero.segunda-hoja.vivero.v1'
  const x=JSON.parse(localStorage.getItem(k))
  x.barrio.xp=560
  x.revision++
  localStorage.setItem(k,JSON.stringify(x))
 })
 await p.reload()
 await abrir();await consultar('pasiflora');await p.selectOption('#vVar','1')
 await pulsa('comprar')
 assert.equal((await datos()).lotes['O101-1'],1)
 await p.selectOption('#vLugar','vivero-0')
 await pulsa('plantar');await pulsa('regar')
 let antes=await datos();assert.equal(antes.plantas['vivero-0'].variante,1)
 await pulsa('avanzar');await foto('Cultivo')
 await salir()
 if(!process.env.PROD){
  const ancla=await p.evaluate(()=>{
   const {objects,ctrl,draw}=window.lab,maceta=objects.get('vivero-0'),ej=maceta.node.children.find(x=>x.name.includes('O101'))
   ctrl.begin(maceta);draw()
   const sigue=ej.parent===maceta.node&&ctrl.moving===maceta
   ctrl.cancel();draw();return sigue&&ej.parent===maceta.node
  })
  assert.ok(ancla)
 }
 await p.reload();await abrir()
 assert.equal((await datos()).plantas['vivero-0'].id,antes.plantas['vivero-0'].id)
 console.log('Compra, riego, transporte y guardado OK')
 async function crecer(k,hasta){
  for(let i=0;i<42;i++){
   const planta=(await datos()).plantas[k]
   if(planta.plaga)await pulsa('revisar')
   if(await p.locator('[data-accion=regar]').isEnabled())await pulsa('regar')
   if(planta.edad>=hasta)return
   await pulsa('avanzar')
  }
  throw Error(k+' no alcanzó '+hasta)
 }
 await crecer('vivero-0',7);await foto('Madura')
 await pulsa('mirar');await foto('EnMaceta')
 await pulsa('girarDer');await pulsa('volver')
 await abierto()
 if(!process.env.PROD){
  await salir()
  await p.evaluate(()=>{
   let {ctrl,draw,objects,T}=lab
   const a=objects.get('vivero-0').node.localToWorld(new T.Vector3(0,.31,0))
   Object.assign(ctrl.player,{x:a.x-.78,z:a.z+.06,pitch:-.58,yaw:-1.63});draw()
  })
  await foto('Local');await abrir()
 }
 await pulsa('cosechar');assert.equal((await datos()).cosecha.length,1);await foto('Cosecha')
 const saldo=(await datos()).saldo
 await pulsa('cobrar')
 assert.ok((await datos()).saldo>saldo)
 assert.equal((await datos()).ventas.length,1)
 await tienda();await consultar('F001')
 await pulsa('regalo');await p.locator('#vLista [data-clave="F001"]').click()
 await p.selectOption('#vLugar','celda-0')
 await pulsa('plantar');await pulsa('regar')
 await crecer('celda-0',3)
 assert.equal((await datos()).lotes['F001-0'],19)
 const id=(await datos()).plantas['celda-0'].id
 await p.selectOption('#vDestino','vivero-2');await pulsa('trasplantar')
 assert.equal((await datos()).plantas['vivero-2'].id,id)
 await crecer('vivero-2',5);await pulsa('vender')
 assert.equal((await datos()).ventas.length,2);assert.equal(Object.keys((await datos()).plantas).length,0)
 console.log('Pasiflora y lechuga. Trasplante, cosecha, venta y saldo OK')
 await tienda()
 for(let k of ['X096','X098','X055','F101','O002','O100']){await consultar(k);await p.click('[data-vista=inicio]');await p.click('[data-vista=sobre]');await p.click('[data-vista=ciclo]')}
 await p.setViewportSize({width:390,height:844});await consultar('O101');await foto('Movil')
 await p.setViewportSize({width:1376,height:864});await salir()
 assert.deepEqual(errores,[])
 console.log('OK')
}finally{await browser.close()}
