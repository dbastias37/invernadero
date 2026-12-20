import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1340,height:810},offline:true})
 p.setDefaultTimeout(65000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,240))})
 await p.goto(pathToFileURL('dist/Invernadero.html').href)
 await p.click('[data-id=libre]');await p.waitForSelector('#germinando',{state:'hidden'})
 await p.keyboard.press('b')
 const f=p.frameLocator('#bancoJuego iframe')
 await f.locator('#nombreR').waitFor()
 console.log('Banco',await f.locator('#nombreR').innerText(),await f.locator('#menuR button').count())
 assert.equal(await f.locator('#menuR button').count(),296)
 await mkdir('tests/estudio/tmp',{recursive:true})
 const foto=async n=>{await p.waitForTimeout(440);await p.screenshot({path:'tests/estudio/tmp/'+n+'.jpg',quality:92})}
 await foto('Banco')
 async function buscar(x){await f.locator('#filtroR').fill(x);await f.locator('#filtroR').press('Enter')}
 await buscar('F082')
 await f.locator('#semillaR').click();await foto('Carozo')
 await buscar('O044')
 await f.locator('#macroR').click();await foto('Tulipan')
 await buscar('X033')
 await f.locator('#resetR').click();await foto('Verdolaga')
 await f.locator('#previos').click()
 await f.locator('#especie6').waitFor()
 await f.locator('#original nav button').first().click()
 await f.locator('#varR').waitFor()
 console.log('Cambio de colecciones OK')
 await f.locator('#filtroR').press('Escape')
 await p.waitForSelector('#bancoJuego',{state:'detached'})
 await p.keyboard.press('f')
 await p.waitForSelector('#accion',{state:'visible'})
 await p.keyboard.press('Escape')
 await p.click('[data-tecla=KeyB]')
 await f.locator('#varR').waitFor()
 assert.equal(await p.locator('#aVivero,#vivero').count(),0)
 await buscar('O101')
 assert.match(await f.locator('#nombreR').innerText(),/Pasiflora/i)
 await p.click('#bancoJuego > div > button')
 await p.waitForSelector('#bancoJuego',{state:'detached'})
 assert.deepEqual(errors,[]);console.log('Entrada, inspección y regreso OK')
}finally{await b.close()}
