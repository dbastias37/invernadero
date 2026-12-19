import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import './demo.js'
const executablePath=process.env.BROWSER||undefined
const browser=await chromium.launch({headless:true,executablePath})
try {
  const page=await browser.newPage({offline:true})
  const errores=[]
  page.on('pageerror',e=>errores.push(e.message))
  await page.goto(new URL('./.local/SegundaHoja.html?pruebas',import.meta.url).href)
  await page.click('#iniciar')
  await page.waitForFunction(()=>!document.querySelector('#iniciar').disabled)
  assert.deepEqual(errores,[])
  assert.match(await page.innerText('#estado'),/Caja conciliada/)
  assert.equal(await page.locator('#sobres tr').count(),6)
  assert.equal(await page.locator('#punto option').count(),8)
  for(const width of [390,1200]) {
    await page.setViewportSize({width,height:980})
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
  }
  const race=await page.evaluate(async()=>{
    const {sesion,crearIndexedDB}=window.puertos
    const a=await sesion(crearIndexedDB({partida:'prueba'})),b=await sesion(crearIndexedDB({partida:'prueba'}))
    const p={renglones:[{sku:'semilla.lactuca_sativa_hoja.temporada',cantidad:1}]}
    const recibos=await Promise.all([a,b].map((s,i)=>s.juego.enviar(s.comando('comprar',p,'pestana'+i))))
    await a.almacenamiento.cerrar()
    await b.almacenamiento.cerrar()
    return recibos.map(r=>r.codigo).sort()
  })
  assert.deepEqual(race,['OK','REVISION'])
  await page.reload()
  const datos=await page.evaluate(async()=>{
    const bd=window.puertos.crearIndexedDB({partida:'prueba'}),s=await window.puertos.sesion(bd)
    await s.hacer('avanzar',{seg:1})
    const anterior=await bd.respaldo()
    await bd.cerrar()
    return [s.l().saldoCLP,s.leer().revision,anterior.revision,anterior.logistica.caja.length]
  })
  assert.deepEqual(datos,[11998010,2,1,1])
  const rescate=await page.evaluate(async()=>{
    // Simulación de un registro ilegible en la base efímera de esta prueba.
    await new Promise((resolve,reject)=>{
      const abrir=indexedDB.open('invernadero.segunda-hoja.logistica.prueba')
      abrir.onerror=()=>reject(abrir.error)
      abrir.onsuccess=()=>{
        const db=abrir.result,tx=db.transaction('estado','readwrite')
        tx.objectStore('estado').put({version:1,revision:2,logistica:null},'actual')
        tx.oncomplete=()=>{db.close();resolve()}
        tx.onabort=()=>reject(tx.error)
      }
    })
    const bd=window.puertos.crearIndexedDB({partida:'prueba'}),s=await window.puertos.sesion(bd)
    const revision=s.leer().revision
    await s.hacer('avanzar',{seg:2})
    const e=await bd.cargar()
    await bd.cerrar()
    return [revision,e.revision,e.logistica.caja.length,e.reloj.cultivoSeg]
  })
  assert.deepEqual(rescate,[1,2,1,2])
  console.log('Chromium · caja, relectura, anchos 390 y 1200, conflicto entre conexiones y respaldo correctos')
} finally {await browser.close()}
