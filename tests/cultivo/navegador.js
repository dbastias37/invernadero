import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const url=pathToFileURL(resolve('tests/cultivo/dist/Segunda_Hoja_02C.html')).href
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
  for(const width of [1366,1920]){
    const context=await browser.newContext({offline:true,reducedMotion:'reduce',viewport:{width,height:width===1366?768:1080}})
    const page=await context.newPage()
    page.setDefaultTimeout(45000)
    const errores=[]
    page.on('pageerror',e=>{console.log(e);errores.push(e.message)})
    page.on('console',msg=>{if(msg.type()==='error'){console.log(msg.text());errores.push(msg.text())}})
    const b=k=>page.locator('[data-a="'+k+'"]').first()
    const click=async k=>{console.log(width,k);await b(k).click()}
    const esc=()=>page.keyboard.press('Escape')
    const estado=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('invernadero:02c:demo:1')))
    const foto=async nombre=>{
      await page.waitForTimeout(500)
      await page.screenshot({path:'tests/cultivo/capturas/'+nombre+'-'+width+'.jpg',quality:87})
    }
    await mkdir('tests/cultivo/capturas',{recursive:true})
    await page.goto(url)
    await b('perfil').waitFor()
    await foto('fachada')
    await click('perfil')
    await foto('personaje')
    await click('comenzar');await click('volver')
    await foto('meson')
    await click('notebook');await click('tienda')
    await click('grupo:Maceteros')
    await b('v:girar').click()
    await b('v:base').click()
    await b('v:base').click()
    await page.locator('.visor canvas').press('ArrowLeft')
    await foto('tienda')
    await click('comparativa')
    await click('sku:macetero.basalto.1000ml')
    await click('comparativa');await click('comparar');await esc()
    await page.locator('[data-i=q]').fill('Basalto')
    assert.equal((await estado()).logistica.saldo,12000000)
    await click('inicioCompra');await click('contestar')
    await b('pagar').dblclick()
    await b('recibir:pedido-01').waitFor()
    const s=await estado()
    assert.equal(s.logistica.saldo,12000000-181480)
    assert.equal(Object.keys(s.logistica.pedidos).length,1)
    await click('recibir:pedido-01');await click('armar');await foto('cata')
    await click('abrir');await click('abrir');await click('irSemillero')
    await click('preparar');await click('llenar');await click('hidratar')
    await foto('siembra')
    await click('sembrar')
    assert.equal((await estado()).logistica.lotes['semilla.lactuca_sativa_hoja.temporada'].cantidad,19)
    await click('ver:rescate');await click('diagnostico');await foto('diagnostico')
    assert.ok((await estado()).cultivo.plantas.rescate.problemas.pulgon.confirmado)
    await click('diagnostico');await esc()
    await click('semillero')
    await page.locator('[data-i=lote]').selectOption('semilla.lavandula_angustifolia.temporada')
    await click('preparar')
    await click('hidratar');await click('sembrar')
    const cultivo=(await estado()).cultivo
    assert.equal(cultivo.plantas['planta-2'].especie,'lavandula_angustifolia')
    await esc()
    await b('pausa').waitFor();await esc()
    const relojPausado=(await estado()).cultivo.seg
    await page.waitForTimeout(1100)
    assert.equal((await estado()).cultivo.seg,relojPausado)
    await click('preferencias');await click('tecla:notebook');await page.keyboard.press('m')
    await esc();await esc()
    await page.keyboard.press('m')
    await b('tienda').waitFor()
    const doble=await page.context().newPage()
    await doble.goto(url)
    await doble.locator('.campana[inert]').waitFor({timeout:12000})
    await doble.close()
    const semilla=(await estado()).cultivo.plantas['planta-1'].semillaVisual
    await page.reload();await click('continuar')
    await page.locator('[data-vista="mundo"],[data-vista="regreso"]').waitFor()
    assert.equal((await estado()).cultivo.plantas['planta-1'].semillaVisual,semilla)
    if(width===1366){
      // Simular cierres cambiando UTC solo en el documento de la siguiente carga.
      const ausencia=async segundos=>{
        await page.addInitScript(ms=>{const leer=Date.now;Date.now=()=>leer()+ms},segundos*1000)
        await page.reload();await click('continuar')
        await page.locator('[data-vista="regreso"]').waitFor()
        await esc()
      }
      if(await page.locator('[data-vista="regreso"]').count())await esc()
      await click('obra');await click('pagar')
      await ausencia(180)
      await click('pedidos');await click('recibir:pedido-02');await esc()
      const traslado=async()=>{
        await click('plantas');await click('ver:planta-1')
        await click('preparar')
        if(await b('llenar').count())await click('llenar')
        await click('hidratar');await click('extraer');await click('asentar')
      }
      await traslado()
      await ausencia(180);await traslado()
      await ausencia(70)
      await click('plantas');await click('ver:planta-1');await click('exhibir')
      await esc();await click('local')
      for(const t of (await estado()).logistica.tareas)await click('tarea:'+t)
      await click('cartel:Abierto')
      const dinero=(await estado()).logistica.saldo
      await click('vender:planta-1')
      assert.equal((await estado()).logistica.saldo,dinero+2190)
      await foto('cobro')
    }
    assert.deepEqual(errores,[])
    await context.close()
  }
}finally{await browser.close()}
