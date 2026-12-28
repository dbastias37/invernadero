// BROWSER=/ruta/chromium node tests/prologo/tienda.js
// Se prueban los gráficos que luego se proyectan dentro de la tapa del notebook.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {build} from 'esbuild'
const {outputFiles}=await build({bundle:true,write:false,loader:{'.webp':'dataurl','.woff2':'dataurl'},define:{__TEST__:'true'},stdin:{resolveDir:process.cwd(),contents:`
 import {tienda} from './src/prologo/pantalla.js'
 import {crearCampana} from './src/campana/index.js'
 import ejemplo from './src/campana/ejemplo.json' with {type:'json'}
 import {ofertas} from './src/prologo/ofertas.js'
 import {productos,discos,semillas} from './src/prologo/pedido.js'
 import {expositor} from './src/prologo/expositor.js'
 const almacen={dato:JSON.stringify(ejemplo.estado),setItem(k,v){this.dato=v},getItem(){return this.dato}}
 const juego=crearCampana({almacen})
 const hoja=document.getElementById('tienda'),b=hoja.getContext('2d')
 b.scale(2,2)
 const id=juego.leer().id
 const ctx={clock:{hour:10},juego,datos:structuredClone(juego.leer().mundo),canvas:hoja,sonido(){},avisar(){},
  destino:juego.destino,hitos:()=>juego.leer().hitos,guardar(){juego.accion('bitacora',{id,mundo:this.datos})}}
 let dibujos=0
 const pc={hoja,cursor:e=>[e.clientX,e.clientY],actualizar(){dibujos++}}
 const datos={llamar(){},voz:{callar(){}},recibir(){},cerrar(){}}
 const t=tienda(ctx,pc,datos)
 const page=t.escritorio.pagina.getContext('2d')
 const colores={},textos=[],escribir=page.fillText.bind(page)
 const pintar=page.drawImage.bind(page)
 let imagenes=0,modelo=false
 page.drawImage=(...args)=>{
  imagenes++
  if(args[0].width===704&&args[0].height===594&&args[3]===514)modelo=true
  pintar(...args)
 }
 const actualizar=pc.actualizar
 pc.actualizar=()=>{pc.conImagen=imagenes>0;pc.modelo=modelo;modelo=false;imagenes=0;actualizar()}
 page.fillText=(s,...args)=>{colores[s]=page.fillStyle;textos.push(s);escribir(s,...args)}
 window.t={ctx,t,hoja,colores,textos,pc,ofertas,productos,discos,semillas,expositor,get dibujos(){return dibujos}}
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
 p.on('console',m=>{if(m.text().startsWith('Casa&Jardín'))errores.push(m.text())})
 await p.setContent('<body style="margin:0"><canvas id="tienda" style="width:1260px;height:750px" width="2520" height="1500"></canvas></body>')
 await p.addScriptTag({content:outputFiles[0].text})
 const foto=async nombre=>{if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/'+nombre+'.jpg',quality:92})}
 const imagen=()=>p.evaluate(()=>{const c=document.createElement('canvas');c.width=180;c.height=150;c.getContext('2d').drawImage(t.hoja,798,480,760,552,0,0,180,150);return c.toDataURL()})
 const ver=()=>p.waitForFunction(()=>t.pc.modelo)
 await p.keyboard.press('Enter')
 await foto('00-escritorio')
 await p.mouse.click(282,76)
 assert.equal(await p.evaluate(()=>t.t.escritorio.app),'Lumina')
 assert.ok(await p.evaluate(()=>t.textos.includes('Sin paneles adaptativos')))
 await p.evaluate(()=>{
  t.ctx.datos.fotones={lamparas:{F1:{equipo:'panel',celdas:['sector-0'],inicio:8,fin:16,nivel:'normal',altura:.9}},serie:1,mapa:{}}
  t.t.escritorio.abrir('Lumina')
 })
 await p.mouse.click(795,44+236*650/750)
 assert.equal(await p.evaluate(()=>t.ctx.juego.leer().mundo.fotones.lamparas.F1.plan[0].horas),9)
 await p.mouse.click(795,44+236*650/750)
 assert.equal(await p.evaluate(()=>t.ctx.juego.leer().mundo.fotones.lamparas.F1.plan[0].horas),10)
 await foto('00-lumina')
 await p.evaluate(()=>t.t.escritorio.abrir(''))
 await p.mouse.click(103,76)
 const app=()=>p.evaluate(()=>t.t.escritorio.app)
 const vistaTienda=()=>p.evaluate(()=>t.textos.slice(t.textos.lastIndexOf('Casa')))
 await p.waitForFunction(()=>t.pc.conImagen)
 for(const y of [80,177,314,445,564]) {
  await p.mouse.click(18,y)
  assert.equal(await app(),'Insumos')
 }
 await p.mouse.click(1185,20)
 await p.mouse.click(113,328)
 assert.equal(await app(),'Insumos')
 await p.mouse.click(31,720)
 await p.mouse.click(70,258)
 assert.equal(await app(),'Insumos')
 await p.mouse.click(1080,72)
 const click=(x,y)=>p.mouse.click(x,44+y*650/750)
 await p.waitForFunction(()=>t.pc.conImagen);await foto('01-portada')
 for(const [x,y,nombre] of [[691,249,'Tomate cherry compacto'],[825,312,'Greda'],[972,243,'Lechuga de hoja']]){
  await p.mouse.move(x,44+y*650/750)
  await p.waitForFunction(n=>Object.keys(t.colores).some(k=>k.startsWith(n)&&k.includes('$')&&t.colores[k]==='#134635'),nombre)
 }
 await click(529,380)
 assert.ok((await vistaTienda()).some(x=>x.includes('Días 1 a 7')))
 await click(80,295);await p.waitForFunction(()=>t.pc.conImagen)
 await click(799,653)
 assert.ok((await vistaTienda()).includes('Ir a la cesta  →'))
 await click(1217,179)
 await p.keyboard.press('Escape')
 await click(630,118);await click(110,300)
 await ver();await foto('01-insumos')
 assert.ok(await p.evaluate(()=>t.textos.join('').includes('Casa&Jardín')))
 const original=await imagen()
 await p.mouse.move(596,343);await p.mouse.down();await p.mouse.move(718,408,{steps:2});await p.mouse.up()
 await p.waitForFunction(()=>t.dibujos>2)
 assert.notEqual(await imagen(),original)
 await p.keyboard.press('f');await ver();await foto('02-foto')
 assert.notEqual(await imagen(),original)
 await p.keyboard.press('Tab');await ver();await foto('03-semillas')
 await p.keyboard.press('Tab');await ver();await foto('04-macetas')
 const vacia=await imagen()
 await click(581,554);await ver()
 assert.notEqual(await imagen(),vacia)
 await foto('05-probar')
 await click(528,724)
 await p.keyboard.press('ArrowDown');await ver()
 await click(528,724)
 assert.ok(await p.evaluate(()=>t.textos.slice(-40).includes('REFERENCIA')))
 await foto('05-comparar')
 await p.keyboard.press('Escape')
 await click(776,724)
 await click(80,724);await ver()
 await click(243,724);await ver()
 assert.ok(await p.evaluate(()=>t.textos.slice(-20).includes('Ver · Disponibles')))
 await p.keyboard.press('Tab');await ver();await foto('aereas')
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
 await p.keyboard.press('Escape');await click(165,114);await click(85,285);await ver()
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
 assert.equal(await app(),'Insumos')
 assert.ok((await vistaTienda()).includes('Cesta (0)'))
 await click(783,63)
 assert.ok(await p.evaluate(()=>t.textos.slice(-35).includes('En preparación')))
 assert.ok(await p.evaluate(()=>t.textos.slice(-35).some(s=>s.includes('Lechuga de hoja  × 2'))))
 await foto('16-seguimiento')
 // Llenar la cesta, confirmar con el mouse y volver a comprar desde la
 // misma búsqueda, sin cerrar el notebook ni volver a abrir la aplicación.
 await p.keyboard.press('/')
 await p.keyboard.type('lechuga de hoja')
 await p.keyboard.press('Enter')
 await click(243,724)
 const compras=()=>p.evaluate(()=>{
  const e=t.ctx.juego.leer()
  return {saldo:e.saldo,envios:e.envios.map(q=>q.items.length)}
 })
 const previas=await compras()
 for(let i=0;i<8;i++)await p.keyboard.press('Space')
 assert.ok((await vistaTienda()).includes('8 de 8 artículos'))
 await click(560,280) // La novena unidad no se agrega ni se cobra.
 assert.deepEqual(await compras(),previas)
 await foto('17-cesta-llena')
 await click(1030,610)
 const precio=resumen.pagado/2
 assert.deepEqual(await compras(),{saldo:previas.saldo-8*precio,envios:[...previas.envios,8]})
 assert.equal(await app(),'Insumos')
 const pagina=await vistaTienda()
 for(const frase of ['lechuga de hoja','Ver · Disponibles','Cesta (0)','Agregar a cesta'])assert.ok(pagina.includes(frase),frase)
 await foto('18-seguir-comprando')
 await click(810,650)
 await click(1104,706)
 await click(1040,613)
 assert.deepEqual(await compras(),{saldo:previas.saldo-9*precio,envios:[...previas.envios,8,1]})
 assert.equal(await app(),'Insumos')
 await p.mouse.click(1230,22)
 assert.equal(await app(),'')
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
