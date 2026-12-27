// node tests/plantipedia/notebook.js · la misma textura, ventanas y eventos del notebook.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {build} from 'esbuild'
import {laminas} from '../../scripts/comprimir-laminas.js'
const {outputFiles}=await build({plugins:[laminas],bundle:true,write:false,loader:{'.webp':'dataurl','.woff2':'dataurl'},minify:true,define:{__TEST__:'true'},stdin:{resolveDir:process.cwd(),contents:`
 import {tienda} from './src/prologo/pantalla.js'
 import ejemplo from './src/campana/ejemplo.json' with {type:'json'}
 import {crearCampana} from './src/campana/index.js'
 import fotos from './assets/plantipedia/fotos.json'
 import estampas from './src/estudio/estampas.json'
 window.verificarFotos=async()=>{
  const claves=Object.keys(fotos)
  for(const src of [...Object.values(fotos),...Object.values(estampas).flat()]){
   const img=new Image()
   img.src=src
   await img.decode()
   if(!img.width||!img.height)throw Error('Imagen sin dimensiones')
  }
  return claves.length
 }
 const juego=crearCampana({almacen:{getItem:()=>JSON.stringify(ejemplo.estado)}})
 const hoja=document.querySelector('canvas')
 hoja.getContext('2d').scale(2,2)
 const estado=structuredClone(juego.leer())
 const ctx={clock:{hour:10},juego:{leer:()=>estado},datos:estado.mundo,canvas:hoja,sonido(){},avisar(){},guardar(){}}
 const pc={hoja,cursor:e=>[e.clientX,e.clientY],actualizar(){}}
 const t=tienda(ctx,pc,{llamar(){},voz:{callar(){}},recibir(){},cerrar(){}})
 const b=t.escritorio.pagina.getContext('2d')
 const textos=[],texto=b.fillText.bind(b),fuentes=new Set()
 b.fillText=(s,...args)=>{
  if(t.escritorio.app==='Plantipedia')fuentes.add(b.font)
  textos.push(s);texto(s,...args)
 }
 window.pc={t,textos,estado,fuentes}
 hoja.onpointerdown=e=>{e.preventDefault();t.apuntar(e,true)}
 hoja.onpointermove=e=>t.apuntar(e)
 document.onkeydown=e=>{
  if(t.campoWiki(e)&&!['Escape','Enter','Tab'].includes(e.code))return
  e.preventDefault();t.tecla(e)
 }
 hoja.onwheel=e=>t.mover(Math.sign(e.deltaY),e)
 t.abrir(false)
`}})
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({offline:true,viewport:{width:1260,height:750}})
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack)})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errores.push(r.url())})
 await p.setContent('<body style="margin:0"><canvas style="width:1260px;height:750px" width="2520" height="1500"></canvas></body>')
 await p.addScriptTag({content:outputFiles[0].text})
 const app=()=>p.evaluate(()=>pc.t.escritorio.app)
 const foto=async nombre=>{
  if(!process.env.CAPTURAS)return
  await p.waitForTimeout(220)
  await p.screenshot({path:process.env.CAPTURAS+'/'+nombre+'.png'})
 }
 const ver=async s=>{
  const textos=await p.evaluate(()=>pc.textos.splice(0))
  assert.ok(textos.some(t=>String(t).includes(s)),s+' / '+textos.slice(-30))
 }
 const click=(x,y)=>p.mouse.click(x,44+y*650/750)
 const tecla=k=>p.keyboard.press(k)
 await tecla('Enter');await foto('escritorio')
 await p.mouse.click(282,177);assert.equal(await app(),'Plantipedia')
 await p.waitForFunction(()=>Array.from(document.fonts).some(f=>f.family==='RobotoPlantipedia'&&f.status==='loaded'))
 await foto('ficha');await ver('Pasiflora azul')
 await click(1125,49);await foto('ejemplos');await ver('Pistas del mesón')
 await click(550,201);await ver('2 fichas')
 await click(625,721);await ver('Pasiflora azul')
 await click(500,400);await foto('ampliada');await ver('iNaturalist')
 await tecla('Escape');await click(573,240);await foto('cuidados');await ver('oscuridad')
 await click(1190,242);await tecla('ArrowDown');await foto('grande')
 await click(712,248);await foto('cultivo');await ver('Multiplicación')
 await click(530,53);await p.keyboard.type('tagete francés')
 assert.equal(await p.locator('input[type=search]').inputValue(),'tagete francés');await ver('Tagetes patula')
 await tecla('Control+a');await p.keyboard.type('cola de burro');await tecla('Enter')
 await foto('busqueda');await ver('Sedum morganianum')
 await click(837,250);await foto('familia');await ver('Crassulaceae')
 await click(708,453);await foto('parentesco')
 await click(921,247);await foto('fuentes');await ver('Wikimedia Commons')
 await click(1057,247);await foto('malezas');await ver('Diente de león')
 for(let i=0;i<20;i++)await tecla('ArrowDown')
 await ver('Malva de flor pequeña')
 await click(112,51);await click(921,52);await foto('filtros');await ver('Poco riego')
 await click(110,348);await click(1093,706)
 await ver('Con filtros')
 await tecla('Escape');assert.equal(await app(),'')
 await p.evaluate(()=>{
  pc.estado.cliente={nombre:'Julia'}
  pc.estado.mercado.actual={id:null,n:2,tope:27990,salud:65,rasgos:['poco','suculenta']}
 })
 await tecla('n');await click(1083,42);await foto('pedido')
 await ver('Julia   ·   Poco riego y Suculenta')
 await click(394,40);await p.keyboard.type('zzzx');await tecla('Enter');await foto('sin-resultados')
 await click(160,53);await tecla('Escape')
 await p.mouse.click(31,719);await p.mouse.click(99,598)
 assert.equal(await app(),'Plantipedia')
 assert.equal(await p.evaluate(()=>window.verificarFotos()),303)
 const fuentes=await p.evaluate(()=>Array.from(pc.fuentes))
 assert.ok(fuentes.length>3)
 for(const fuente of fuentes)assert.match(fuente,/RobotoPlantipedia/)
 assert.deepEqual(errores,[])
 console.log('Plantipedia · escritorio, búsqueda, cuidados, cultivo, familia, fuentes, malezas, filtros, pedido y 303 fotos sin conexión.')
}finally{await b.close()}
