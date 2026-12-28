// node build.js --test && BROWSER=/ruta/a/chromium node tests/prologo/cata.js
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {writeFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import {agenda} from '../../src/prologo/promociones.js'
import {semillero} from '../campana/avanzada.js'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
const navegador=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
try{
 const p=await navegador.newPage({offline:true,viewport:{width:1366,height:768},reducedMotion:'reduce'})
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.stack);console.error(e.stack)})
 p.setDefaultTimeout(120000)
 await p.addInitScript(()=>{
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:70}))
  let motor
  Object.defineProperty(window,'lab',{get:()=>motor,set:v=>{motor=v;v.paused=true}})
 })
 await p.goto(pathToFileURL('dist/test.html').href,{waitUntil:'commit'})
 await p.waitForFunction(()=>!!window.lab)
 await p.locator('#germinando').waitFor({state:'hidden'})
 await p.evaluate(()=>{
  const {menu,mundo,juego,ctrl,vivero,scene,renderer}=lab
  menu.ocultar();renderer.shadowMap.enabled=false
  juego.accion('nueva',{espacio:1,nombre:'Flor de barrio',fuente:'jardin',fisica:true})
  ctrl.seleccionar(juego.leer().id);vivero.seleccionar(juego.leer());mundo.iniciar(null)
  window.pasoPC=()=>{scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.02)}
  window.letras=[]
  for(const c of [mundo.prologo.pc.hoja,mundo.prologo.catalogo.escritorio.pagina]){
   const b=c.getContext('2d'),escribir=b.fillText.bind(b)
   b.fillText=(s,...args)=>{letras.push(String(s));escribir(s,...args)}
  }
 })
 const app=()=>p.evaluate(()=>lab.mundo.prologo.catalogo.escritorio.app)
 const texto=()=>p.evaluate(()=>letras.splice(0).join(' '))
 const estado=()=>p.evaluate(()=>lab.juego.leer().mundo.prologo)
 const tecla=k=>p.keyboard.press(k)
 const foto=async nombre=>{
  if(!process.env.CAPTURAS)return
  const img=await p.evaluate(()=>lab.mundo.prologo.pc.hoja.toDataURL('image/jpeg',.91).split(',')[1])
  await writeFile('dist/cata-'+nombre+'.jpg',Buffer.from(img,'base64'))
 }
 const abrir=async()=>{
  const hay=await p.evaluate(()=>{
   pasoPC()
   const f=lab.mundo.prologo.foco()
   if(f?.id!=='notebook')return false
   f.usar()
   return true
  })
  assert.ok(hay,'Notebook bajo la mira')
  if(await app()==='Entrar')await tecla('Enter')
  assert.equal(await app(),'')
 }
 // Proyección inversa para probar las zonas desde la cámara, incluyendo el marco.
 const clic=async(x,y,contenido=true)=>{
  const [u,v]=await p.evaluate(([x,y])=>{
   const {mundo,camera,T}=lab
   const q=mundo.prologo.pc.pantalla.localToWorld(new T.Vector3((x/1260-.5)*.3528,(.5-y/750)*.21,0)).project(camera)
   return [(1+q.x)*innerWidth/2,(1-q.y)*innerHeight/2]
  },[x,contenido?44+y*650/750:y])
  await p.mouse.click(u,v)
 }
 const globo=p.locator('.aviso-cata')
 assert.ok(await globo.isHidden())
 await tecla('Enter')
 await p.evaluate(()=>pasoPC())
 assert.ok(await globo.isVisible())
 if(process.env.CAPTURAS){
  await p.evaluate(()=>lab.draw(.01))
  await p.screenshot({path:'dist/cata-globo.jpg'})
 }
 await abrir()
 assert.ok(await globo.isHidden())
 assert.match(await texto(),/Pide el equipo inicial/)
 await foto('escritorio')
 await clic(980,565,false)
 assert.equal(await app(),'Cata')
 assert.match(await texto(),/fuera de Santiago.*Pide el equipo inicial/)
 assert.equal((await estado()).leidoCata,'1/1')
 await foto('inicio')
 await clic(185,681)
 assert.equal(await app(),'Insumos')
 await tecla('i')
 assert.equal((await estado()).notasCata.length,1)
 await clic(522,683)
 assert.ok(await p.locator('#misionesDia').isVisible())
 await tecla('Escape')
 await p.evaluate(()=>pasoPC())
 assert.ok(await globo.isHidden())
 await abrir()
 await texto()
 await clic(982,568,false)
 assert.equal(await app(),'')
 await tecla('Escape')
 console.log('Correo, insignia, aviso, equipo inicial y diario OK')
 const cargar=dato=>p.evaluate(dato=>{
  const {juego,ctrl,vivero,mundo,T}=lab
  mundo.salir();juego.cerrar()
  localStorage.setItem('invernadero.campana.v1',JSON.stringify(dato))
  juego.abrir(1,dato.campana.id)
  ctrl.seleccionar(juego.leer().id);vivero.seleccionar(juego.leer());mundo.iniciar(dato.campana.mundo.perfil)
  const pantalla=mundo.prologo.pc.pantalla
  const punto=pantalla.localToWorld(new T.Vector3()),lugar=pantalla.localToWorld(new T.Vector3(0,0,.99))
  Object.assign(ctrl.player,{x:lugar.x,z:lugar.z})
  mundo.ctx.mirar(punto.x,punto.y,punto.z);pasoPC()
 },dato)
 await cargar(ejemplo.estado)
 assert.ok(await globo.isVisible())
 await abrir()
 await texto()
 await tecla('i')
 const inicio=await estado(),clave=inicio.encargoCata.clave
 assert.equal(inicio.leidoCata,'4/2')
 const mensaje=await texto()
 assert.match(mensaje,/Encargo de Cata/)
 assert.match(mensaje,/Casa&Jardín/)
 await foto('dia4')
 const promo=agenda(ejemplo.estado.campana).find(p=>mensaje.includes(p.titulo))
 assert.ok(promo)
 await clic(1165,644)
 assert.equal(await app(),'Insumos')
 assert.ok((await texto()).includes(promo.titulo))
 await foto('oferta')
 await tecla('i')
 await clic(849,540)
 assert.equal(await app(),'Plantipedia')
 assert.ok((await texto()).includes(clave))
 await tecla('Escape')
 await tecla('i')
 await clic(1100,56)
 assert.match(await texto(),/Mensajes guardados/)
 await foto('historial')
 await clic(936,50)
 const saldo=()=>p.evaluate(()=>lab.juego.leer().saldo)
 const antes=await saldo()
 await clic(1069,547)
 assert.equal(await app(),'Insumos')
 assert.ok((await texto()).includes(clave))
 assert.equal(await saldo(),antes)
 await tecla('Space')
 await tecla('i')
 assert.match(await texto(),/Ya está en la cesta/)
 await clic(1070,541)
 await tecla('Enter')
 const envio=await p.evaluate(()=>lab.juego.leer().envios.at(-1).items[0])
 assert.equal(envio.clave,clave)
 assert.equal(await saldo(),antes-envio.precio)
 await tecla('i')
 assert.match(await texto(),/Gracias por pedirlo/)
 assert.equal((await estado()).notasCata.length,1)
 console.log('Aviso por sede, encargo, ficha de especie, historial, cesta y despacho OK')
 await tecla('Escape')
 const prueba=semillero()
 prueba.cerrar(0)
 const jardin=JSON.parse(prueba.almacen.dato)
 jardin.campana.mundo.prologo.foto=4
 await cargar(jardin)
 await abrir()
 await tecla('i')
 assert.match(await texto(),/Agendar mañana/)
 await foto('pedido')
 await clic(1080,543)
 assert.equal(await p.evaluate(()=>lab.juego.leer().mercado.encargos.length),1)
 assert.match(await texto(),/Pedido agendado/)
 await tecla('Escape')
 const guardado=await p.evaluate(()=>JSON.parse(localStorage.getItem('invernadero.campana.v1')))
 await cargar(guardado)
 assert.ok(await globo.isHidden())
 assert.equal(await p.evaluate(()=>lab.juego.leer().mercado.encargos.length),1)
 assert.deepEqual(errores,[])
 console.log('Recomendación, pizarra y recarga de la campaña OK')
}finally{await navegador.close()}
