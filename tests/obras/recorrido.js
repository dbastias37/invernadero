// Prueba de integración independiente. Usa las mallas y rayos del recorrido,
// con cámara guiada para verificar umbrales reproducibles sin el prólogo.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
export async function recorrerTaller(continuar){
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--disable-accelerated-2d-canvas','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const p=await browser.newPage({viewport:{width:960,height:540},offline:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(90000)
 p.on('pageerror',e=>console.error(e))
 if(!process.env.FOTO_OBRAS)await p.addInitScript(()=>{
  let motor
  Object.defineProperty(window,'lab',{get:()=>motor,set:v=>{motor=v;v.paused=true}})
 })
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
  window.taller={usar,mirar,aplicar,obras,ctx,soltar(){previo='';window.dispatchEvent(new MouseEvent('mouseup',{button:0}))}}
 })
 if(process.env.FOTO_OBRAS){
  for(const [nombre,pos] of [['Puerta',[7.25,7.27,7.3,1.25,9.46]],['Taller',[7.3,70.53,7.3,1.15,72.7]],['Sala',[6.19,6.95,.3,1.03,3.25]],['Escoba',[3.22,4.6,2.05,.09,3.42]]]){
   await p.evaluate(({nombre,pos})=>{
    if(nombre==='Escoba')taller.usar('escoba',7.3,71.17,7.98,1.13,72.598)
    taller.mirar(...pos);lab.draw()
   },{nombre,pos})
   await p.screenshot({path:process.env.FOTO_OBRAS+'/'+nombre+'.jpg',quality:89})
  }
  await p.evaluate(()=>{lab.mundo.ctx.equipar(null);lab.mundo.paso(.01)})
 }
 const result=await p.evaluate(()=>{
  const {usar,mirar,aplicar,obras,ctx}=window.taller
  const equipo=(id,x,y)=>{
   usar("cuarto-servicio",7.3,7.84,7.3,1.34,9.46)
   usar(id,7.3,71.17,x,y,72.598)
   usar("cuarto-servicio",7.3,71.17,7.3,1.34,70.08)
  }
  const progreso=()=>ctx.datos.obras
  const inicio=obras.faltas()
  const {soltar}=window.taller
  function moverIsla(dz){
   soltar()
   lab.mundo.tecla('KeyQ',{})
   const {ctrl,objects}=lab,isla=objects.get('isla-1')
   const {x,z}=isla.node.position
   mirar(x,z+1.65,x,.5,z)
   ctrl.begin(isla);ctrl.player.z+=dz;ctrl.relocate();ctrl.commit()
   lab.mundo.paso(.033)
   if(ctrl.moving)throw Error('No se pudo correr la isla')
  }
  function barrer(id,x1,x2,z1,z2){
   const mundo=lab.mundo,nx=Math.ceil((x2-x1)/1.34),nz=Math.ceil((z2-z1)/.44)
   for(let j=0;j<nz;j++)for(let k=0;k<nx;k++){
    if(progreso().avance[id]===1)return
    const x=x1+(x2-x1)*(k+.5)/nx,z=z1+(z2-z1)*(j+.5)/nz
    const sentido=z<2.16||z>3.5&&z<4.68||z>6.25&&z<7.51?1:-1
    soltar()
    const f=mirar(x,z+sentido*.89,x,0,z)
    if(f?.id!==id||!f.gesto||!f.fijar)throw Error([id,x,z,f?.id,f?.texto].join(' · '))
    const yaw=lab.ctrl.player.yaw
    ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
    mundo.paso(.016)
    window.dispatchEvent(new MouseEvent('mousemove',{movementX:-190,movementY:0}))
    mundo.paso(.033);soltar()
    for(let i=0;i<16;i++)mundo.paso(.1)
    if(lab.ctrl.player.yaw!==yaw)throw Error('Se movió la cámara al barrer')
   }
  }
  function listo(id){
   const {avance,mascaras,barrido}=progreso()
   if(avance[id]!==1||mascaras[id]!=='1'||barrido[id])throw Error('Falta recoger '+id+' · '+avance[id])
  }
  moverIsla(1.65)
  equipo('escoba',7.98,1.13)
  barrer('isla',1.1,4.96,.94,3.5)
  listo('isla')
  moverIsla(-1.65)
  equipo('escoba',7.98,1.13)
  barrer('entrada',.24,4.96,3.5,6.26)
  barrer('greda',1.1,4.96,6.26,8.97)
  barrer('estantes',4.96,8.18,.94,3.5)
  barrer('cajaSuelo',4.96,6.28,3.5,6.26)
  barrer('cajaSuelo',7.06,8.18,3.5,6.26)
  barrer('taller',4.96,8.18,6.26,8.32)
  for(const id of ['entrada','greda','estantes','cajaSuelo','taller'])listo(id)
  for(let i=0;i<3;i++){
   barrer('calle'+i,-4.38,-.42,.21+i*3.06,3.27+i*3.06)
   listo('calle'+i)
  }
  const cubo=lab.scene.getObjectByName('Basurero'),tapa=cubo.getObjectByName('Tapa del basurero')
  function depositar(id){
   if(tapa.rotation.x!==0||!cubo.getObjectByName('Reciclaje'))throw Error('Basurero en reposo incorrecto')
   mirar(18.48,5.36,19.76,.5,5.75)
   for(let i=0;i<10;i++)obras.paso(.05)
   if(tapa.rotation.x>-Math.PI/2)throw Error('Tapa cerrada con '+id)
   aplicar(mirar(18.48,5.36,19.76,.5,5.75),4)
   for(let i=0;i<12;i++)obras.paso(.05)
   if(tapa.rotation.x!==0||ctx.util||progreso().avance[id]!==1)throw Error('No se completó el depósito de '+id)
  }
  usar('tomarbolsa0',2.34,5.41,1.66,.133,5.93)
  depositar('bolsa0')
  aplicar(mirar(2,6.9,2.24,.112,7.85),5)
  usar('tomarbolsa3',2,6.9,2.24,.143,7.85)
  depositar('bolsa3')
  equipo('llave',7.53,1.12)
  for(const z of [2.27,7.33])aplicar(mirar(2.13,z,.81,.4,z),7)
  aplicar(mirar(5.64,5.22,6.68,1.22,5.28),7)
  for(const z of [1.94,7.66])aplicar(mirar(2.02,z,.03,1.46,z),10)
  lab.mundo.tecla('KeyQ',{})
  function lavar(x,z,ancho){
   for(const s of [1,-1]){
    soltar()
    const f=mirar(x+1.91*s,z,x+.013*s,1.46,z)
    if(!f?.usar||!lab.mundo.tecla('KeyE',{}))throw Error('Falta rociador '+f?.texto)
    for(let i=0;i<26;i++)lab.mundo.paso(.05)
    if(ctx.util!=='plumilla'||!obras.foco()?.gesto)throw Error('El vidrio sigue seco '+obras.foco()?.texto)
    for(let k=0;k<9;k++)for(const u of [-1,1]){
     const y=(x===0&&ancho>2?.51:.38)+k*.245
     const f=mirar(x+1.91*s,z,x+.013*s,y,z+u*(ancho/2-.035))
     if(f?.gesto)aplicar(f)
    }
   }
  }
  for(const z of [1.94,7.66])lavar(0,z,2.94)
  for(const l of lab.building.leaves)lavar(l.x,l.z+l.s*l.w/2,l.w-.162)
  usar('cuarto-servicio',7.3,7.84,7.3,1.34,9.46)
  const vistos=new Set()
  for(const y of [.364,.509])for(let i=0;i<13;i++){
   const f=mirar(7.3,71.17,7.766-i*.105,y,72.47)
   if(!f?.id.startsWith('tinte'))throw Error('Muestra inaccesible '+[i,y,f?.id])
   vistos.add(f.id)
  }
  if(vistos.size!==26)throw Error('Tarros sin acceso '+vistos.size)
  usar('tinte25',7.3,71.17,6.506,.509,72.47)
  if(progreso().tinte!==25)throw Error('Tinte incorrecto')
  for(let i=0;i<12;i++)obras.rueda(1)
  if(progreso().acabado!==0)throw Error('Ciclo de acabados')
  usar('tinte0',7.3,71.17,7.661,.509,72.47)
  usar('cuarto-servicio',7.3,71.17,7.3,1.34,70.08)
  obras.rueda(1)
  for(const z of [.018,9.582]){
   for(let i=0;i<=21;i++)for(const y of [1.08,2.84]){
    const x=.16+i*.384
    const f=mirar(x,z<1?1.89:7.63,x,y,z)
    if(f?.gesto)aplicar(f)
   }
  }
  // Rematar el dintel y ambos costados sin apuntar a la puerta.
  for(const x of [6.53,8.07])for(const y of [1.08,2.84]){
   const f=mirar(x,7.63,x,y,9.582)
   if(f?.gesto)aplicar(f)
  }
  for(const y of [2.43,2.71,2.84])for(const x of [6.5,8.09]){
   const f=mirar(x,7.63,x,y,9.582)
   if(f?.gesto)aplicar(f)
  }
  for(const z of [.2,3.68,5.92,9.4]){
   soltar()
   for(const y of [.43,2.27]){
    const f=mirar(-1.7,z,-.21,y,z)
    if(f?.gesto)aplicar(f)
   }
  }
  // Al terminar el último pilar la cámara de Amiga toma el control de la mira.
  soltar()
  lab.mundo.paso(.016)
  for(let i=0;i<320&&lab.mundo.llegada.cine;i++)lab.mundo.paso(.05)
  if(lab.mundo.llegada.fase!=='puerta'||lab.mundo.enModal)throw Error('No terminó la llegada de Amiga')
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
