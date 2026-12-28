// BROWSER=/ruta/chromium node tests/prologo/ventanas.js
// Mismas aplicaciones, fuentes y datos de campaña que en el notebook del juego.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {laminas} from '../../scripts/comprimir-laminas.js'

const {outputFiles}=await build({plugins:[laminas],bundle:true,write:false,minify:true,
 loader:{'.webp':'dataurl','.woff2':'dataurl'},define:{__TEST__:'true'},stdin:{resolveDir:process.cwd(),contents:`
 import {tienda} from './src/prologo/pantalla.js'
 import {instalarTipos} from './src/menu/tipos.js'
 import {crearCampana} from './src/campana/index.js'
 import ejemplo from './src/campana/ejemplo.json' with {type:'json'}
 import retrato from './assets/amiga/retrato.webp'
 const tipo=instalarTipos(document)
 const almacen={dato:JSON.stringify(ejemplo.estado),getItem(){return this.dato},setItem(k,v){this.dato=v}}
 const juego=crearCampana({almacen}),hoja=document.querySelector('canvas')
 hoja.getContext('2d').scale(2,2)
 const ctx={juego,datos:structuredClone(juego.leer().mundo),canvas:hoja,clock:{hour:10},sonido(){},avisar(){},
  destino:juego.destino,guardar(){return true}}
 ctx.datos.prologo.amiga={fase:'correo',jpeg:retrato}
 ctx.datos.prologo.historial=['¿Cómo va el día?','Tú · Bien, ya abrí la tienda.','¡Te tengo una noticia!']
 ctx.datos.prologo.notasCata=[{dia:2,cuerpo:'Una planta nueva. '.repeat(56)+'Fin de la carta.'}]
 const pc={hoja,cursor(e){
  const r=hoja.getBoundingClientRect()
  return [(e.clientX-r.x)*1260/r.width,(e.clientY-r.y)*750/r.height]
 },actualizar(){}}
 const t=tienda(ctx,pc,{cerrar(){},recibir(){}}),d=t.escritorio
 const textos=[],b=d.pagina.getContext('2d'),escribir=b.fillText.bind(b)
 b.fillText=(s,...a)=>{
  if((s==='Correo'||s==='Cata')&&a[1]<=45)textos.length=0
  textos.push(s);escribir(s,...a)
 }
 hoja.onpointerdown=e=>t.apuntar(e,true)
 hoja.onpointermove=e=>{t.apuntar(e);t.paso(.01)}
 hoja.onwheel=e=>t.mover(Math.sign(e.deltaY),e)
 document.onkeydown=e=>{e.preventDefault();t.tecla(e)}
 window.pc={t,d,ctx,textos,juego}
 tipo.then(()=>t.abrir(true))
`}})
const navegador=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
try{
 const p=await navegador.newPage({offline:true,viewport:{width:1260,height:750}})
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.stack);console.error(e.stack)})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errores.push(r.url())})
 await p.setContent('<body style="margin:0"><canvas width="2520" height="1500" style="display:block;width:100vw;height:100vh"></canvas></body>')
 await p.addScriptTag({content:outputFiles[0].text})
 const clic=(x,y)=>p.mouse.click(x,y)
 const foto=async k=>{if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/pc-'+k+'.png'})}
 const texto=s=>p.waitForFunction(s=>pc.textos.join(' ').includes(s),s,{timeout:8500})
 const app=()=>p.evaluate(()=>pc.d.app)
 await texto('Fuera de oficina')
 assert.deepEqual(await p.evaluate(()=>[pc.d.pagina.width,pc.d.pagina.height]),[2520,1300])
 await foto('respuesta')
 await clic(994,510)
 assert.equal(await p.evaluate(()=>pc.ctx.datos.prologo.linea),1)
 await clic(938,648)
 await p.evaluate(()=>{pc.t.abrir(false);pc.d.entrar()})
 await foto('escritorio')
 await clic(104,161)
 await texto('Colaborar con Corola')
 await p.evaluate(()=>document.fonts.ready)
 await foto('bandeja')
 await clic(95,291)
 await texto('Colaborar con Casa Patio')
 await clic(1136,23)
 assert.equal(await app(),'')
 await clic(170,728)
 await texto('Colaborar con Casa Patio')
 await clic(1120,76)
 await texto('Mi primera clienta')
 await foto('borrador')
 await clic(1186,22)
 await p.mouse.move(426,73);await p.mouse.down();await p.mouse.move(470,105);await p.mouse.up()
 await foto('movida')
 const centro=await p.evaluate(()=>pc.d.punto([144+530,83+44+547/2]))
 assert.ok(centro&&Math.abs(centro[0]-630)<.1&&Math.abs(centro[1]-375)<.1)
 await clic(1129,104)
 await clic(311,75)
 await texto('Colaborar con Corola')
 await clic(1233,21)
 assert.equal(await app(),'')
 await clic(100,281)
 assert.equal(await app(),'Cata')
 await texto('Encargo de Cata')
 if(process.env.CAPTURAS)await p.waitForTimeout(140)
 await foto('cata')
 await clic(1090,88)
 await texto('Mensajes guardados')
 await foto('historial')
 for(let i=0;i<2;i++)await clic(676,181)
 await texto('Fin de la carta.')
 await clic(1133,22);await clic(236,722)
 await texto('Mensajes guardados')
 await clic(1234,22)
 await clic(236,724)
 await texto('Para hoy')
 await clic(1234,22)
 for(const [k,i] of [['Locales',3],['Archivo',5],['Lumina',6],['Plantipedia',7],['Mascotas',4],['Insumos',0]]){
  await clic(106+64*i,720)
  assert.equal(await app(),k)
  if(process.env.CAPTURAS)await p.waitForTimeout(300)
  await foto(k)
 }
 for(const ancho of [960,1440,1920]){
  const s=ancho/1260
  await p.setViewportSize({width:ancho,height:Math.round(750*s)})
  await clic(171*s,722*s)
  assert.equal(await app(),'Correo')
  await clic(456*s,78*s)
  await texto('Tus portadas')
  await clic(1232*s,22*s)
  assert.equal(await app(),'')
 }
 assert.deepEqual(errores,[])
 console.log('Ventanas · Correo, adjunto, historial largo, ocho aplicaciones, arrastre y escalas verificados sin conexión.')
}finally{await navegador.close()}
