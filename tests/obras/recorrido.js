// Prueba de integración independiente. Usa las mallas y rayos del recorrido,
// con cámara guiada para verificar umbrales reproducibles sin el prólogo.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
export async function recorrerTaller(continuar){
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const p=await browser.newPage({viewport:{width:960,height:540},offline:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(90000)
 p.on('pageerror',e=>console.error(e))
 if(!process.env.FOTO_OBRAS)await p.addInitScript(()=>localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:50})))
 await p.goto(pathToFileURL(process.env.HTML||'dist/test.html').href)
 await p.waitForFunction(()=>window.lab)
 await p.locator('#germinando').waitFor({state:'hidden'})
 await p.evaluate(()=>{
  const {juego,mundo,ctrl,scene,menu}=lab
  lab.paused=true;menu.ocultar()
  const nueva=juego.accion('nueva',{espacio:1,nombre:'Prueba de obras',fuente:'romance',fisica:true})
  if(!nueva.ok)throw Error(nueva.mensaje)
  juego.accion('vivero',{orden:{tipo:'regalo'},lugares:[]})
  const id=juego.leer().id
  const datos={prologo:{instalado:true},obras:{},huerto:{},ventas:{},compras:{meson:1,bandeja:1,tierra:1,kit:1}}
  juego.accion('bitacora',{id,mundo:datos})
  lab.vivero.seleccionar(juego.leer())
  mundo.iniciar({nombre:'Macarena'})
  const {ctx,obras}=mundo
  if(!ctx.comprar('adorno',5490).ok)throw Error('Fondos de decoración')
  ctrl.suspender(false)
  scene.updateMatrixWorld(true)
  let previo=''
  function mirar(x,z,u,h,v){
   const p=ctrl.player
   p.x=x;p.z=z;p.bob=p.side=0
   ctx.mirar(u,h,v)
   mundo.paso(.016)
   return obras.foco()
  }
  function aplicar(f,n=1){
   if(!f?.gesto)throw Error('Sin gesto '+f?.texto+' · '+ctx.util)
   if(previo!==f.id){
    window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
    ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
    mundo.paso(.016)
   }
   for(let i=0;i<n;i++){
    const orientacion={yaw:ctrl.player.yaw,pitch:ctrl.player.pitch}
    window.dispatchEvent(new MouseEvent('mousemove',{movementX:19,movementY:15}))
    Object.assign(ctrl.player,orientacion)
    ctrl.look()
    mundo.paso(.033)
   }
   previo=f.id
  }
  function usar(id,...pos){
   window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
   const f=mirar(...pos)
   if(f?.id!==id||!f?.usar)throw Error(id+' no encontrado, '+f?.id+' / '+f?.texto+' / '+JSON.stringify(mundo.pista()))
   if(!mundo.tecla('KeyE',{}))throw Error('No se pudo usar '+id)
   previo=''
  }
  window.taller={usar,mirar,aplicar,obras,ctx}
 })
 if(process.env.FOTO_OBRAS){
  for(const [nombre,pos] of [['Taller',[6.7,7.6,6.74,1.12,9.42]],['Sala',[6.19,6.95,.3,1.03,3.25]],['Escoba',[3.22,4.6,2.05,.09,3.42]]]){
   await p.evaluate(({nombre,pos})=>{
    if(nombre==='Escoba')taller.usar('escoba',7.3,7.84,7.98,1.13,9.265)
    taller.mirar(...pos);lab.draw()
   },{nombre,pos})
   await p.screenshot({path:process.env.FOTO_OBRAS+'/'+nombre+'.jpg',quality:89})
  }
  await p.evaluate(()=>{lab.mundo.ctx.equipar(null);lab.mundo.paso(.01)})
 }
 const result=await p.evaluate(()=>{
  const {usar,mirar,aplicar,obras,ctx}=window.taller
  const equipo=(id,x,y)=>usar(id,7.3,7.84,x,y,9.265)
  const progreso=()=>ctx.datos.obras
  const inicio=obras.faltas()
  equipo('escoba',7.98,1.13)
  for(const [x,z] of [[2.07,3.49],[3.66,6.94],[5.82,1.94]]){
   for(const a of [-.244,.244])for(const k of [-.67,.67])aplicar(mirar(x,z+1.34,x+k,0,z+a))
   aplicar(mirar(x,z+1.34,x,.035,z),5)
  }
  usar('tomarbolsa0',2.34,5.41,1.66,.133,5.93)
  aplicar(mirar(18.48,5.36,19.76,.5,5.75),4)
  aplicar(mirar(2,6.9,2.24,.112,7.85),5)
  usar('tomarbolsa3',2,6.9,2.24,.143,7.85)
  aplicar(mirar(18.48,5.36,19.76,.5,5.75),4)
  equipo('llave',7.53,1.12)
  for(const z of [2.27,7.33])aplicar(mirar(2.13,z,.81,.4,z),7)
  aplicar(mirar(5.64,5.22,6.68,1.22,5.28),7)
  for(const z of [1.94,7.66])aplicar(mirar(2.02,z,.03,1.46,z),10)
  equipo('plumilla',7.08,1.09)
  for(const z of [1.94,7.66])for(const s of [1,-1]){
   aplicar(mirar(1.91*s,z,.045*s,1.46,z),5)
   for(const y of [.62,1.15,1.68,2.22])for(const u of [-1.42,1.42]){
    const f=mirar(1.91*s,z,.045*s,y,z+u)
    if(f?.gesto)aplicar(f)
   }
  }
  equipo('tinte0',7.714,.395)
  obras.rueda(1)
  for(const z of [.018,9.582]){
   for(const x of [.12,1,1.86,2.72,3.58,4.44,5.3,6.16,7.02,7.88,8.27])for(const y of [1.04,1.72,2.844]){
    const f=mirar(x,z<1?1.89:7.63,x,y,z)
    if(f?.gesto)aplicar(f)
   }
  }
  equipo('cuadro',7.972,1.913)
  aplicar(mirar(2.91,5.53,2.91,0,6.96),6)
  equipo('adorno',7.524,1.913)
  aplicar(mirar(4.63,6.3,4.63,0,7.59),6)
  window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
  lab.mundo.salir();lab.mundo.iniciar({nombre:'Macarena'})
  return {inicio,restan:obras.faltas(),galeria:progreso().decoracion,capas:progreso().capas}
 })
 assert.ok(result.inicio.length>10)
 assert.deepEqual(result.restan,[])
 assert.equal(result.galeria.length,2)
 assert.deepEqual(result.capas.pared0.color,[0,1])
 if(continuar)await continuar(p)
 console.log('Restauración, decoración y carga verificadas a través de la mira.')
}finally{await browser.close()}
}
if(import.meta.url===pathToFileURL(process.argv[1]).href)await recorrerTaller()
