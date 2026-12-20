// BROWSER=/ruta/chromium node tests/prologo/tienda.js
// Se prueban los gráficos que luego se proyectan dentro de la tapa del notebook.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {build} from 'esbuild'
const {outputFiles}=await build({bundle:true,write:false,define:{__TEST__:'true'},stdin:{resolveDir:process.cwd(),contents:`
 import {tienda} from './src/prologo/pantalla.js'
 import {crearCampana} from './src/campana/index.js'
 import ejemplo from './src/campana/ejemplo.json' with {type:'json'}
 import {ofertas} from './src/prologo/ofertas.js'
 import {productos,discos,semillas} from './src/prologo/pedido.js'
 import {expositor} from './src/prologo/expositor.js'
 const almacen={dato:JSON.stringify(ejemplo.estado),setItem(k,v){this.dato=v},getItem(){return this.dato}}
 const juego=crearCampana({almacen})
 const hoja=document.getElementById('tienda'),b=hoja.getContext('2d')
 const id=juego.leer().id
 const ctx={juego,datos:structuredClone(juego.leer().mundo),canvas:hoja,sonido(){},avisar(){},
  destino:juego.destino,hitos:()=>juego.leer().hitos,guardar(){juego.accion('bitacora',{id,mundo:this.datos})}}
 let dibujos=0
 const pc={hoja,cursor:e=>[e.clientX,e.clientY],actualizar(){dibujos++}}
 const datos={llamar(){},voz:{callar(){}},recibir(){},cerrar(){}}
 const t=tienda(ctx,pc,datos)
 const textos=[],escribir=b.fillText.bind(b)
 const pintar=b.drawImage.bind(b)
 let imagenes=0
 b.drawImage=(...args)=>{imagenes++;pintar(...args)}
 const actualizar=pc.actualizar
 pc.actualizar=()=>{pc.conImagen=imagenes>0;imagenes=0;actualizar()}
 b.fillText=(s,...args)=>{textos.push(s);escribir(s,...args)}
 window.t={ctx,t,hoja,textos,pc,ofertas,productos,discos,semillas,expositor,get dibujos(){return dibujos}}
 hoja.onpointerdown=e=>t.apuntar(e,true)
 hoja.onpointermove=e=>t.apuntar(e)
 document.onkeydown=e=>{e.preventDefault();t.tecla(e)}
 hoja.onwheel=e=>t.mover(Math.sign(e.deltaY),e)
 requestAnimationFrame(function mover(){t.paso(.03);requestAnimationFrame(mover)})
 t.abrir(false)
`}})
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({offline:true,viewport:{width:1260,height:750}})
 const errores=[]
 p.on('pageerror',e=>errores.push(e.message))
 p.on('console',m=>{if(m.text().startsWith('Rama y Clavo'))errores.push(m.text())})
 await p.setContent('<body style="margin:0"><canvas id="tienda" width="1260" height="750"></canvas></body>')
 await p.addScriptTag({content:outputFiles[0].text})
 const foto=async nombre=>{if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/'+nombre+'.jpg',quality:92})}
 const imagen=()=>p.evaluate(()=>{const c=document.createElement('canvas');c.width=180;c.height=150;c.getContext('2d').drawImage(t.hoja,399,240,380,276,0,0,180,150);return c.toDataURL()})
 const ver=()=>p.waitForFunction(()=>t.pc.conImagen&&t.textos.at(-1)==='Archivo')
 await ver();await foto('01-insumos')
 const original=await imagen()
 await p.mouse.move(596,343);await p.mouse.down();await p.mouse.move(718,408,{steps:2});await p.mouse.up()
 await p.waitForFunction(()=>t.dibujos>2)
 assert.notEqual(await imagen(),original)
 await p.keyboard.press('f');await foto('02-foto')
 assert.notEqual(await imagen(),original)
 await p.keyboard.press('Tab');await ver();await foto('03-semillas')
 await p.keyboard.press('Tab');await ver();await foto('04-macetas')
 const vacia=await imagen()
 await p.mouse.click(581,554);await ver()
 assert.notEqual(await imagen(),vacia)
 await foto('05-probar')
 await p.mouse.click(528,724)
 await p.keyboard.press('ArrowDown');await ver()
 await p.mouse.click(528,724)
 assert.ok(await p.evaluate(()=>t.textos.slice(-40).includes('REFERENCIA')))
 await foto('05-comparar')
 await p.keyboard.press('Escape')
 await p.mouse.click(776,724)
 await p.mouse.click(80,724);await ver()
 await p.mouse.click(243,724);await ver()
 assert.ok(await p.evaluate(()=>t.textos.slice(-20).includes('Ver · Disponibles')))
 await p.keyboard.press('Tab');await ver();await foto('06-cuidados')
 await p.keyboard.press('Tab');await ver();await foto('07-luz')
 await p.keyboard.press('Tab');await ver();await foto('08-cosecha')
 await p.keyboard.press('Tab');await ver();await foto('09-obras')
 await p.keyboard.press('Tab');await ver();await foto('10-accesorios')
 await p.keyboard.press('Tab');await ver();await foto('11-bodega')
 await p.keyboard.press('Tab');await foto('12-entregas')
 await p.keyboard.press('l');await foto('13-locales')
 await p.keyboard.press('/');await p.keyboard.type('goteo');await p.keyboard.press('Enter');await ver()
 await foto('14-buscar')
 const antes=await p.evaluate(()=>t.ctx.juego.leer().saldo)
 await p.keyboard.press('/');await p.keyboard.press('Backspace')
 await p.keyboard.press('Escape');await p.mouse.click(145,114);await ver()
 await p.keyboard.press('Space');await p.keyboard.press('Space');await p.keyboard.press('c')
 await foto('15-cesta')
 assert.equal(await p.evaluate(()=>t.ctx.juego.leer().saldo),antes)
 await p.keyboard.press('g')
 await p.keyboard.press('Enter')
 assert.equal(await p.evaluate(()=>t.ctx.juego.leer().saldo),antes)
 await p.keyboard.press('c')
 await p.keyboard.press('Enter')
 const resumen=await p.evaluate(()=>{
  const e=t.ctx.juego.leer(),q=e.envios?.at(-1)
  return {saldo:e.saldo,n:q?.items.length,pagado:q?.items.reduce((s,r)=>s+r.precio,0),ultima:t.textos.slice(-4)}
 })
 assert.equal(resumen.n,2,JSON.stringify(resumen))
 assert.equal(resumen.saldo,antes-resumen.pagado)
 await p.evaluate(()=>t.t.abrir(false))
 await p.mouse.click(1085,115)
 assert.ok(await p.evaluate(()=>t.textos.slice(-35).includes('En ruta')))
 assert.ok(await p.evaluate(()=>t.textos.slice(-35).some(s=>s.includes('Lechuga de hoja  × 2'))))
 await foto('16-seguimiento')
 if(process.env.TODO){
  const vistos=await p.evaluate(async()=>{
   const v=t.expositor(()=>{}),fallos=[]
   const semillas=t.semillas(t.ctx.juego.leer()).filter((_,i)=>i<7||i%29===0)
   const qs=t.ofertas(t.ctx).concat(t.productos,t.discos,semillas)
   for(const q of qs){await v.preparar(q);if(!v.listo)fallos.push(q.id)}
   v.quitar()
   return {n:qs.length,fallos}
  })
  assert.deepEqual(vistos.fallos,[])
  console.log('Vistas comprobadas de equipos, obras, insumos y especies',vistos.n)
 }
 assert.deepEqual(errores,[])
 console.log('Tienda del notebook · Giro, foto, filtro, comparador, cesta, búsqueda, macetas y despacho verificados.')
}finally{await b.close()}
