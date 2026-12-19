import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='tests/estudio/cien/'
await mkdir(dir,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1300,height:800},offline:true})
 let errores=[]
 p.on('pageerror',err=>{errores.push(err.message);console.error(err.message)})
 await p.goto(pathToFileURL('tests/estudio/tmp/Prueba.html').href+'#raices')
 await p.waitForFunction(()=>window.huertaQA)
 const prueba=await p.evaluate(async()=>{
  const {cargar,crearRaiz,cultivos}=huertaQA
  const total={sobres:0,etiquetas:0,abiertos:0}
  for(let e of cultivos)for(let variante of [0,1]){
   await cargar(e,variante)
   for(let serie of [0,1]){
    const o=crearRaiz(e,{variante,serie,pose:7,modo:'sobre'})
    const [x,y,z]=o.medir().medidas
    if(![x,y,z].every(Number.isFinite))throw Error(e.clave)
    if(e.sembrar!==false){
     if(Math.abs(x-.08)>.0001||Math.abs(y-.11)>.0001||z<.010||z>.014||o.raiz.children.filter(x=>x.isMesh).length!==6)throw Error('Sobre '+e.clave)
     total.sobres++
    }else{if(z<=0||y<=.11)throw Error('Etiqueta '+e.clave);total.etiquetas++}
    o.destruir()
   }
   if(e.sembrar!==false&&variante===0){
    const o=crearRaiz(e,{variante,serie:0,pose:7,modo:'sobre',apertura:1})
    if(o.medir().medidas[1]>=.108)throw Error('Apertura '+e.clave)
    o.destruir();total.abiertos++
   }
  }
  return total
 })
 console.log(prueba)
 await p.click('#abrirSobres')
 assert.equal(await p.locator('#papelesR button').count(),226)
 await p.selectOption('#sGrupo',{label:'Sobres de semillas'})
 assert.equal(await p.locator('#papelesR button').count(),prueba.abiertos)
 await p.selectOption('#sGrupo',{label:'Cactus'})
 assert.equal(await p.locator('#papelesR button').count(),20)
 await p.selectOption('#sSerie',{index:1});await p.selectOption('#sVar',{index:1})
 await p.locator('#papelesR button').first().click()
 await p.waitForFunction(()=>document.querySelector('#nombreR').innerText==='Asiento de suegra')
 assert.equal(await p.inputValue('#varR'),'1')
 await p.click('#atrasR');await p.locator('#abrirR').fill('76');await p.click('#saveR')
 await p.reload();await p.click('#loadR');await p.waitForFunction(()=>document.querySelector('#abrirR').value==='76')
 await p.click('#packR');await p.click('[data-mode=extraccion]');await p.click('#firstR')
 await p.locator('#desliza').fill('7.6');await p.click('#cancelarR')
 assert.equal(await p.inputValue('#desliza'),'7')
 await p.click('[data-mode=ciclo]');await p.fill('#filtroR','calendula');await p.press('#filtroR','Enter')
 assert.equal(await p.innerText('#nombreR'),'Caléndula')
 await p.locator('#sedR').fill('88');await p.locator('#sedR').fill('0')
 await p.click('#playR'); await p.waitForTimeout(650); await p.click('#playR'); assert.ok((await p.inputValue('#desliza'))*1<6)
 await p.click('#resetR'); assert.equal(await p.inputValue('#desliza'),'0')
 await p.click('#previos');await p.waitForSelector('#especie6')
 await p.click('#original nav button:first-child');await p.waitForSelector('#varR')
 assert.deepEqual(errores,[])
 console.log('OK')
 await writeFile(dir+'impresos.json',JSON.stringify({prueba,errores}))
}finally{await b.close()}
