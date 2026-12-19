import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const fotos=process.argv.includes('--fotos')
 const page=await browser.newPage({viewport:{width:fotos?1140:860,height:fotos?740:610},offline:true})
 const errores=[]
 page.setDefaultTimeout(90000)
 page.on('pageerror',e=>{console.error(e);errores.push(e.message)})
 const foto=async nombre=>{if(fotos)await page.screenshot({path:'dist/'+nombre+'.png',timeout:90000})}
 await page.goto(pathToFileURL(resolve('dist/test.html')).href)
 const iniciar=async()=>{
  await page.waitForFunction(()=>window.lab?.precios)
  await page.evaluate(()=>{
   lab.paused=true
   const {precios,ctrl,objects}=lab
   window.vista=(x,z,px,py,pz)=>{
    Object.assign(ctrl.player,{x,z,yaw:Math.atan2(x-px,z-pz),pitch:Math.atan2(py-1.62,Math.hypot(x-px,z-pz))})
    lab.draw();precios.mostrar(0)
   }
   window.simular=(fase,max=2500)=>{
    for(let i=0;i<max;i++){
     ctrl.step();precios.paso(1/60)
     if((precios.clientes.visita?.fase??null)===fase){
      precios.mostrar(i/60);return i
     }
    }
    throw Error('No llegó a '+fase+' desde '+(precios.clientes.visita?.fase||'espera')+' '+precios.clientes.alerta)
   }
   window.puesto=id=>precios.tienda.estado.puestos[id]
   window.maceta=id=>objects.get(id)
  })
 }
 await iniciar()
 const p=()=>page.keyboard.press('KeyP')
 const abrir=async id=>{await p();await page.selectOption('#pMaceta',id)}
 const etiquetar=async valor=>{await page.fill('#pValor',valor);await page.click('#precioEnviar')}
 await page.evaluate(()=>vista(3.23,4.04,3.20,.9,2.85))
 console.log('Foco',await page.evaluate(()=>lab.ctrl.hover))
 await p()
 await foto('inicio')
 await page.click('#pBuscar')
 await page.fill('#pFiltro','O101')
 assert.ok((await page.textContent('#ranking tbody')).toLowerCase().includes('pasiflora'))
 await page.click('#pMuestras')
 await page.selectOption('#pMaceta','negra')
 const saldo=await page.evaluate(()=>lab.vivero.estado.saldo)
 assert.equal(await page.locator('#ranking tbody tr').count(),7)
 await page.fill('#pValor','-50')
 assert.ok(await page.isDisabled('#precioEnviar'))
 await page.fill('#pValor','12.500')
 await foto('editor')
 await page.click('#precioEnviar')
 await page.evaluate(()=>vista(3.22,3.53,3.20,.91,2.85))
 await foto('cordel')
 assert.equal(await page.evaluate(()=>puesto('negra').precio),12500)
 const lectura=await page.evaluate(()=>{
  simular('leer')
  const v=lab.precios.clientes.visita
  vista(1.49,4.87,v.pos.x,1.22,v.pos.z-.33)
  return [v.texto,v.emocion,v.pos.toArray(),document.querySelector('#idea').hidden]
 })
 console.log('Primera lectura',lectura)
 assert.equal(lectura[1],'caro')
 assert.equal(lectura[3],false)
 await foto('duda')
 await abrir('negra')
 await page.click('#pNotas')
 assert.ok((await page.textContent('#historial')).includes(lectura[0]))
 await page.click('#pIgual')
 await page.click('#pBajar')
 await page.click('#precioEnviar')
 assert.equal(await page.evaluate(()=>{simular('leer');return lab.precios.clientes.visita.decision.precio}),7890)
 await page.evaluate(()=>{simular('pagar');vista(5.31,3.28,6.05,1.13,5.28)})
 await foto('cobro')
 assert.equal(await page.evaluate(()=>lab.precios.tienda.estado.ingresos),0)
 await page.evaluate(()=>{simular('despedir');simular(null)})
 assert.equal(await page.evaluate(()=>lab.precios.tienda.estado.ingresos),7890)
 await page.reload();await iniciar()
 assert.equal(await page.evaluate(()=>maceta('negra').node.parent===maceta('plato').node&&!puesto('negra')&&!maceta('negra').sembrado),true)
 assert.equal(await page.evaluate(()=>lab.vivero.estado.saldo),saldo+7890)
 assert.equal(await page.evaluate(()=>lab.vivero.estado.ventas[0].monto),7890)
 await abrir('cacao-1')
 assert.equal(await page.locator('#ranking tbody tr').first().textContent(),'Lavanda$7.9901')
 await page.click('#pNotas');await foto('libro')
 await page.click('#pSolo')
 await page.reload();await iniciar()
 assert.equal(await page.evaluate(()=>puesto('cacao-1').precio),3890)
 await abrir('cacao-1');await page.click('#pQuitar')
 assert.equal(await page.evaluate(()=>!!maceta('cacao-1').node.getObjectByName('Etiqueta de precio')),false)
 await p();await page.keyboard.press('Escape')
 assert.equal(await page.evaluate(()=>!lab.precios.abierto&&!lab.meson.abierto),true)
 assert.deepEqual(errores,[])
 console.log('OK · Etiqueta, queja visible, rebaja, pago, ventas, liberación y persistencia.')
}finally{await browser.close()}
