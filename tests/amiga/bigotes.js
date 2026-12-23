// BROWSER=/ruta/chromium node tests/amiga/bigotes.js
// Escritorio y pedidos reales, con el cursor en coordenadas de la tapa.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {build} from 'esbuild'
import {laminas} from '../../scripts/comprimir-laminas.js'

const {outputFiles}=await build({plugins:[laminas],bundle:true,write:false,minify:true,
 loader:{'.webp':'dataurl','.woff2':'dataurl'},define:{__TEST__:'true'},stdin:{resolveDir:process.cwd(),contents:`
 import {modelo} from './src/amiga/modelos.js'
 import {tienda} from './src/prologo/pantalla.js'
 import {crearCampana} from './src/campana/index.js'
 import ejemplo from './src/campana/ejemplo.json' with {type:'json'}
 const almacen={datos:JSON.stringify(ejemplo.estado),getItem(){return this.datos},setItem(k,v){this.datos=v}}
 const juego=crearCampana({almacen})
 const hoja=document.querySelector('canvas')
 hoja.getContext('2d').scale(2,2)
 const ctx={juego,canvas:hoja,datos:juego.leer().mundo,clock:{hour:10},sonido(){},guardar(){}}
 const pc={hoja,cursor:e=>[e.clientX,e.clientY],actualizar(){}}
 const t=tienda(ctx,pc,{voz:{callar(){}},cerrar(){}})
 const b=t.escritorio.pagina.getContext('2d'),textos=[]
 const escribir=b.fillText.bind(b)
 b.fillText=(s,...args)=>{
  if(s==='Bigotes')textos.length=0
  textos.push(s);escribir(s,...args)
 }
 window.prueba={juego,t,textos,ctx,modelo}
 hoja.onpointerdown=e=>t.apuntar(e,true)
 hoja.onpointermove=e=>t.apuntar(e)
 hoja.onwheel=e=>t.mover(Math.sign(e.deltaY),e)
 document.onkeydown=e=>{e.preventDefault();t.tecla(e)}
 t.abrir(false)
`}})
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1260,height:750},offline:true})
 const errores=[]
 p.on('pageerror',e=>{console.error(e.stack);errores.push(e.message)})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errores.push(r.url())})
 await p.setContent('<body style="margin:0"><canvas width="2520" height="1500" style="width:1260px;height:750px"></canvas></body>')
 await p.addScriptTag({content:outputFiles[0].text})
 const click=(x,y)=>p.mouse.click(x,44+y)
 const tecla=k=>p.keyboard.press(k)
 const foto=async nombre=>{if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/'+nombre+'.png'})}
 const verificar=async(...esperados)=>{
  const textos=await p.evaluate(()=>prueba.textos)
  for(const s of esperados)assert.ok(textos.includes(s),s+' / '+textos.join(' | '))
 }
 const saldo=()=>p.evaluate(()=>prueba.juego.leer().saldo)
 await tecla('Enter');await tecla('p')
 await p.waitForFunction(()=>document.fonts.check('700 40px FrauncesBigotes')&&Array.from(document.fonts).some(f=>f.family==='FrauncesBigotes'))
 await p.waitForFunction(()=>['atun','crema','pollo'].every(id=>{
  const etiquetas=prueba.modelo(id).children.filter(m=>m.material.name==='envase.'+id)
  return etiquetas.length&&etiquetas.every(m=>m.material.map?.image.width>=256)
 }))
 await verificar('Atún en trocitos','Churu de salmón','Croquetas de pollo')
 await click(1120,620);await verificar('Aquí podrás seguir los pedidos de Amiga.')
 await tecla('Escape');await verificar('Atún en trocitos')
 const inicial=await saldo()
 await click(716,551)
 assert.equal(await saldo(),inicial-1450)
 await verificar('Mis pedidos (1)','En preparación')
 await click(525,35);await verificar('Canasto de junco')
 await foto('camas')
 await click(520,550);await click(520,550)
 assert.equal(await saldo(),inicial-1450-5800)
 await verificar('Pedido hecho','Mis pedidos (2)')
 await tecla('Tab');await verificar('Marea','Limón')
 await foto('pelotas')
 await tecla('ArrowRight');await verificar('Rosita de satén','Medallita')
 await foto('accesorios')
 await click(1099,550);await click(1120,620)
 await verificar('Mis pedidos','Churu de salmón','Nido de muselina','Medallita','En preparación')
 await foto('pedidos')
 await p.evaluate(()=>{
  const {juego:j,t}=prueba
  const accion=(tipo,d)=>{
   const r=j.accion(tipo,d)
   if(!r.ok)throw Error(r.mensaje)
  }
  accion('vivero',{orden:{tipo:'tiempo',segundos:180}})
  accion('reparto',{accion:'salir'})
  t.paso(1)
 })
 await verificar('En reparto')
 await p.evaluate(()=>{
  const {juego:j,t}=prueba
  const {numero}=j.leer().envios.find(q=>!q.recibido)
  const r=j.accion('reparto',{accion:'dejar',numero,punto:{x:-2,z:7,a:0}})
  if(!r.ok)throw Error(r.mensaje)
  t.paso(1)
 })
 await verificar('En la vereda')
 await p.evaluate(()=>{
  const {juego:j,t}=prueba
  const {numero}=j.leer().envios.find(q=>!q.recibido)
  for(let paso=0;paso<4;paso++){
   const r=j.accion('recibirEnvio',{numero,paso})
   if(!r.ok)throw Error(r.mensaje)
  }
  t.paso(1)
 })
 await verificar('Recibido')
 await click(139,608);await verificar('Medallita')
 await p.mouse.wheel(0,100)
 await p.waitForFunction(()=>prueba.textos.includes('Churu de salmón'))
 await verificar('En uso · 2 porciones','Guardar')
 const antes=await saldo()
 await click(631,552);await verificar('Guardado · 2 porciones','Usar')
 assert.equal(await saldo(),antes)
 await click(631,552);await click(745,551)
 await verificar('En uso · 2 porciones','Mañana')
 await foto('reposicion')
 assert.equal(await saldo(),antes-1450)
 await click(330,551);await click(330,551);await click(1120,620)
 await verificar('1 / 2');await click(1144,605);await verificar('2 / 2','Recibido')
 await tecla('Escape')
 await p.evaluate(()=>{
  const {ctx,t,juego}=prueba
  ctx.juego={leer:()=>({...juego.leer(),saldo:0})}
  t.paso(1)
 })
 await verificar('Falta saldo')
 await p.evaluate(()=>{
  const {ctx,t,juego}=prueba
  ctx.juego={leer:()=>({...juego.leer(),restaurada:false})}
  t.escritorio.abrir('Mascotas')
 })
 await verificar('Cerrado')
 assert.deepEqual(errores,[])
 console.log('Bigotes · Navegación, pedidos, reparto, uso, reposición, saldo y restauración sin conexión.')
}finally{await browser.close()}
