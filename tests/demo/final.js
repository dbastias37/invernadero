// BROWSER=/ruta/chromium node tests/demo/final.js
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'

const entrada=`
 import {telefono} from './src/prologo/cata.js'
 import {crearAcceso} from './src/acceso.js'
 const ctx=window.ctx={
  tactil:true,datos:{prologo:{}},juego:{leer:()=>({ventas:1,vivero:{regalo:true}})},
  prefs:{silencio:true,quieto:true},canvas:document.querySelector('canvas'),
  ctrl:{ajustes:{campana:true}},renderer:{render(){}},sonido(){},
  avisar(m){window.aviso=m},guardar(){window.guardado=structuredClone(ctx.datos)},
  hit:()=>({o:{id:window.objeto}})
 }
 const tel=window.tel=telefono(ctx,()=>{})
 const acceso=crearAcceso(ctx)
 acceso.iniciar()
 window.paso=dt=>{tel.paso(dt);acceso.contextual({})}
 window.addEventListener('keydown',e=>tel.tecla(e.code))
`
const compilar=async demo=>(await build({bundle:true,write:false,define:{__DEMO__:String(demo)},
 stdin:{resolveDir:process.cwd(),contents:entrada}})).outputFiles[0].text
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox']})
try{
 const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
 const abrir=async(demo=true)=>{
  await p.reload()
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><canvas></canvas>')
  await p.addScriptTag({content:await compilar(demo)})
 }
 await abrir()
 await p.evaluate(()=>{tel.iniciar();paso(.01)})
 await p.getByText('Ya se la llevaron.').tap()
 await p.evaluate(()=>{paso(2);paso(2)})
 await p.getByText('Tomar la foto').tap()
 assert.match(await p.evaluate(()=>window.aviso),/Apunta al mueble/)
 await p.evaluate(()=>{window.objeto='repisa-frontal-1'})
 await p.getByRole('button',{name:'Más acciones'}).tap()
 await p.getByRole('button',{name:'Enviar foto'}).tap()
 assert.equal(await p.evaluate(()=>guardado.prologo.foto),4)
 await p.evaluate(()=>paso(6))
 await p.getByText('Seguir en mi florería').tap()
 const datos=await p.evaluate(()=>guardado)
 assert.equal(datos.prologo.finDemo,true)
 await abrir()
 await p.evaluate(d=>{ctx.datos=d;tel.iniciar();paso(.1)},datos)
 assert.ok(await p.locator('.cata-tel').isHidden())
 await p.evaluate(()=>{delete ctx.datos.prologo.finDemo;ctx.juego.ensayo=true;tel.iniciar();paso(.1)})
 assert.ok(await p.locator('.cata-tel').isHidden())
 await abrir(false)
 await p.evaluate(d=>{ctx.datos=d;delete ctx.datos.prologo.finDemo;tel.iniciar();paso(.1)},datos)
 assert.ok(await p.locator('.cata-tel').isHidden())
 console.log('Foto de la primera venta, cierre de capítulo, HUD táctil y continuidad verificados.')
}finally{await browser.close()}
