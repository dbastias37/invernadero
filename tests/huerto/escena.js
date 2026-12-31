// Prueba de integración de la mira, herramientas y mallas sin recorrer el
// prólogo. El reloj avanza únicamente en los dos controles de crecimiento.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const fuente=`
import * as T from 'three'
import {crearBancales} from './src/bancales/index.js'
import {crearHuerto} from './src/huerto/index.js'
import {crearCampana} from './src/campana/index.js'
import {objects as armar} from './src/objects.js'
import {huerto,ubicaciones} from './src/vivero/escena.js'
import {controls} from './src/interact.js'
import {makeBuilding} from './src/building.js'
import {clocks} from './src/time.js'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,16/9,.025,100)
const objects=armar(scene),building=makeBuilding(scene),canvas=document.querySelector('canvas')
const ctrl=controls(canvas,scene,camera,building,objects,clocks())
const juego=crearCampana({almacen:null}),lugares=ubicaciones(objects)
const mundo=huerto(lugares),vivero={lugares,mundo}
const ray=new T.Raycaster(),v=(...p)=>new T.Vector3(...p)
const ctx={canvas,scene,camera,ctrl,objects,vivero,juego,ray,hit:ctrl.pick,
 datos:{huerto:{},compras:{kit:1}},avisar:console.log,sonido:()=>{},util:null,
 equipar(u,m){ctx.util=u;ctx.modelo=m},
 viveroAccion:orden=>juego.accion('vivero',{orden,lugares:[...lugares.espacios.keys()]})}
juego.accion('nueva',{nombre:'Huerto',fuente:'jardin',fisica:true})
juego.suscribir(e=>mundo.sincronizar(e.vivero))
ctx.viveroAccion({tipo:'regalo'})
const sistema=crearHuerto(ctx),taller=crearBancales(ctx)
ctx.huerto=sistema
ctx.guardar=()=>juego.accion('bitacora',{id:juego.leer().id,mundo:ctx.datos})
ctx.encargo=(id,precio)=>{
 ctx.guardar()
 const r=juego.accion('encargarInsumos',{lineas:[{id,precio}],revision:juego.leer().revision})
 if(!r.ok)throw Error(id+' '+r.mensaje)
 const q=juego.leer().envios.at(-1)
 ctx.viveroAccion({tipo:'tiempo',segundos:120})
 if(juego.leer().reparto)juego.accion('amanecer')
 juego.accion('reparto',{accion:'salir'})
 juego.accion('reparto',{accion:'dejar',numero:q.numero,punto:{x:-2,z:7,a:0}})
 juego.accion('reparto',{accion:'cerrar'})
 for(let paso=0;paso<4;paso++){
  const a=juego.accion('recibirEnvio',{numero:q.numero,paso})
  if(!a.ok)throw Error(a.mensaje)
 }
 Object.assign(ctx.datos,structuredClone(juego.leer().mundo))
 taller.recibir()
}
ctx.comprar=(sku,precio)=>{
 const r=juego.accion('equipo',{id:juego.leer().id,sku,precio,cantidad:1,mundo:ctx.datos})
 if(r.ok)ctx.datos.compras[sku]=1
 return r
}
taller.iniciar();sistema.iniciar()
function frame(){
 scene.updateMatrixWorld(true);ctrl.update()
 ray.setFromCamera(new T.Vector2(),camera)
 sistema.paso(1/20)
 taller.paso(1/20)
 return taller.foco()||sistema.foco()
}
function apuntar([x,z],n,pt){
 const sitio=lugares.espacios.get(n)
 const o=objects.get(n)||sitio?.o
 const q=o.node.localToWorld(pt?v(...pt):v(sitio?.x||0,sitio?.y??o.h*.5,sitio?.z||0))
 const p=ctrl.player
 p.x=x;p.z=z;p.yaw=Math.atan2(x-q.x,z-q.z);p.pitch=Math.atan2(q.y-1.62,Math.hypot(q.x-x,q.z-z))
 frame();const f=frame()
 return [ctrl.pick().o?.id,f?.id,f?.texto]
}
function hacer(accion,duracion=1.25){
 const f=frame()
 if(!f?.id?.startsWith(accion+'-'))throw Error(accion+' no disponible · '+JSON.stringify([f?.id,f?.texto,ctrl.pick().o?.id]))
 for(let n=0;n<duracion*20;n++){
  const h=frame()
  if(h?.id!==f.id)break
  h.gesto({dt:.05,dx:4,dy:2,inicio:!n})
 }
 f.soltar();frame()
}
function apuntarSobre(pos,clave){
 const repisa=objects.get('repisa-fondo').node
 const envase=repisa.getObjectByName('Semillero · dos niveles').children.find(o=>o.visible&&o.userData.clave===clave)
 const centro=repisa.worldToLocal(envase.localToWorld(v(0,.065,0)))
 apuntar(pos,'repisa-fondo',centro.toArray())
 sobre()
}
function sobre(){
 const f=frame()
 if(!f?.usar)throw Error('No aparece el sobre · '+JSON.stringify([f?.id,f?.texto,ctrl.pick().o?.id]))
 f.usar()
}
function tomar(id){
 ctrl.cancel();ctx.util=null
 if(id)ctrl.begin(objects.get(id))
 frame()
}
function tocarEscena(x,y){
 const r=canvas.getBoundingClientRect(),dedo=new T.Raycaster()
 dedo.setFromCamera(new T.Vector2(2*(x-r.left)/r.width-1,1-2*(y-r.top)/r.height),camera)
 dedo.far=3.48
 return sistema.tocar(dedo,ctrl.pick(dedo))
}
window.t={ctrl,ctx,sistema,taller,apuntar,apuntarSobre,hacer,tomar,sobre,frame,tocarEscena,
 esperar:segundos=>ctx.viveroAccion({tipo:'tiempo',segundos}),leer:()=>juego.leer().vivero}
`
const {outputFiles}=await build({stdin:{contents:fuente,resolveDir:process.cwd()},bundle:true,write:false,minify:true,target:'es2021'})
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER||undefined,args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(e))
 await page.setContent('<canvas style="margin:17px;width:704px;height:396px"></canvas>')
 await page.addScriptTag({content:outputFiles[0].text})
 const tactil=await page.evaluate(()=>{
  const {ctx,ctrl,tocarEscena,apuntar,frame,tomar,leer,hacer}=window.t
  const mesa=[10.08,5.76],repisa=[11.6,2.14]
  ctx.tactil=true
  const r=ctx.canvas.getBoundingClientRect()
  function tocar(p,esperado=true){
   const {x,y}=p.project(ctx.camera)
   const responde=tocarEscena(Math.round(r.left+(x+1)*r.width/2),Math.round(r.top+(1-y)*r.height/2))
   if(responde!==esperado)throw Error('Toque en '+[x,y]+' · '+JSON.stringify([ctx.util,leer().medio?.suelos]))
   frame()
  }
  function celda(k,esperado,desplazamiento=0){
   const {x,y,z,o}=ctx.vivero.lugares.espacios.get(k)
   tocar(o.node.localToWorld(o.node.position.clone().set(x+desplazamiento,y,z)),esperado)
  }
  const centro=()=>ctx.camera.localToWorld(ctx.camera.position.clone().set(0,0,-1))
  const orden=(tipo,lugar,ml)=>{
   const r=ctx.viveroAccion({manual:true,tipo,lugar,ml})
   if(!r.ok)throw Error(r.mensaje)
  }
  orden('abrirSaco')
  orden('verterTierra','celda-6',100)
  orden('verterTierra','celda-1',99)
  orden('verterTierra','vivero-3',1500)
  apuntar(mesa,'celda-6')
  celda('celda-1',false)
  celda('vivero-3')
  if(leer().medio.suelos['celda-6'].llano)throw Error('Se aplanó la celda de la mira')
  orden('verterTierra','celda-1',1)
  frame()
  celda('celda-1')
  celda('celda-1',false)
  if(leer().medio.suelos['celda-6'].llano)throw Error('Toque repetido alcanzó la mira')
  ctx.comprar('discos',3000)
  apuntar(repisa,'repisa-fondo',[0,1.266,.133])
  tocar(centro())
  if(ctx.util!=='abrir-turba')throw Error('El pack no llegó sellado')
  for(let i=0;i<3;i++){
   tocar(centro())
   for(let n=0;n<10;n++)frame()
  }
  tocar(centro())
  if(ctx.util!=='discos-turba')throw Error('No se retiraron los discos')
  apuntar(mesa,'celda-6')
  const mirada=()=>[ctrl.player.yaw,ctrl.player.pitch].join()
  const previa=mirada()
  if(tocarEscena(r.left+2,r.top+2))throw Error('Un toque vacío accionó el cultivo')
  celda('celda-6',false)
  celda('celda-10')
  celda('celda-10',false)
  ctx.enModal=true
  celda('celda-2',false)
  ctx.enModal=false
  if(mirada()!==previa)throw Error('El toque desplazó la cámara')
  // Desde este ángulo el tabique de la celda 3 asoma bajo la boca de la 2.
  apuntar([10.95,4.02],'celda-6')
  celda('celda-2',true,.028)
  tomar('spray')
  apuntar(mesa,'celda-10');hacer('verterAgua',2)
  tomar()
  const caja=ctx.objects.get('repisa-fondo').node.getObjectByName('Semillero · dos niveles')
  const sobre=caja.children.find(o=>o.visible&&o.userData.clave==='F001-0')
  apuntar(repisa,'repisa-fondo',[0,1.266,.133])
  tocar(sobre.localToWorld(sobre.position.clone().set(0,.065,0)))
  apuntar(mesa,'celda-1')
  const antes=leer().lotes['F001-0']
  celda('celda-2',false)
  celda('celda-10')
  celda('celda-10',false)
  const {medio,lotes,plantas}=leer()
  return [medio.suelos['vivero-3'].llano,medio.suelos['celda-1'].llano,medio.suelos['celda-6'].llano,
   medio.discosUsados,medio.suelos['celda-2'].disco,antes-(lotes['F001-0']||0),Object.keys(plantas)]
 })
 assert.deepEqual(tactil,[true,true,false,2,true,1,['celda-10']])
 console.log('Toques fuera de la mira · Aplanado, discos, sobres, siembra y rechazos sin duplicar acciones OK')
 await page.reload()
 await page.setContent('<canvas></canvas>')
 await page.addScriptTag({content:outputFiles[0].text})
 const resultado=await page.evaluate(()=>{
  const {apuntar,hacer,tomar,leer,esperar,sobre,ctx,sistema}=window.t
  const mesa=[10.08,5.76],repisa=[11.6,2.14],cama=[11.43,2.52]
  apuntar([11.16,2.22],'saco');hacer('abrirSaco')
  tomar('saco')
  apuntar(mesa,'celda-6');hacer('verterTierra')
  apuntar(mesa,'vivero-3');hacer('verterTierra')
  tomar()
  function barrido(k,dx){
   apuntar(mesa,k)
   const f=window.t.frame()
   f.gesto({dt:0,dx,dy:0,inicio:true});f.soltar()
   if(!leer().medio.suelos[k].llano)throw Error('Arrastre corto no aceptado en '+k)
  }
  barrido('celda-6',10)
  barrido('vivero-3',-21)
  window.t.apuntarSobre(repisa,'F001-0')
  apuntar(mesa,'celda-6');hacer('plantar')
  tomar('spray')
  apuntar(mesa,'celda-6');hacer('verterAgua',2)
  esperar(150)
  tomar('martillo')
  for(let n=0;n<6;n++){
   apuntar(cama,'cajon-01',[0,.07,0])
   const paso=window.t.frame()
   const lateral=n===0||n===4
   for(let j=0;j<12;j++)paso.gesto({dt:.15,dx:0,dy:0,inicio:!j})
   paso.gesto({dt:.05,dx:lateral?0:70,dy:lateral?70:0,inicio:false})
   if(leer().medio.kit!==n)throw Error('La espera o una dirección incorrecta avanzó el cajón')
   paso.gesto({dt:0,dx:lateral?-51:0,dy:lateral?0:41,inicio:false})
   if(n<5)window.t.frame().gesto({dt:.05,dx:80,dy:80,inicio:false})
   if(leer().medio.kit!==n+1)throw Error('Se debe resolver exactamente una etapa por gesto')
   paso.soltar()
  }
  tomar('saco')
  apuntar(cama,'sector-0');hacer('verterTierra',2.2)
  tomar()
  apuntar(cama,'sector-0');hacer('alisar')
  tomar('pala')
  apuntar(mesa,'celda-6');hacer('extraer')
  apuntar(cama,'sector-0');hacer('trasplantar')
  esperar(150)
  tomar()
  apuntar(cama,'sector-0');if(leer().plantas['sector-0'].plaga)hacer('revisar')
  tomar('pala')
  apuntar(cama,'sector-0');hacer('extraer')
  apuntar(mesa,'vivero-3');hacer('trasplantar')
  esperar(60)
  tomar('regadera')
  apuntar([11.7,6.23],'agua',[0,.71,0]);hacer('llenarAgua',2)
  tomar()
  sistema.salir()
  sistema.iniciar()
  return leer()
 })
 assert.equal(resultado.plantas['vivero-3'].edad,5)
 assert.equal(resultado.medio.agua.regadera,4000)
 assert.equal(resultado.plantas['vivero-3'].clave,'F001')
 assert.equal(resultado.medio.suelos['sector-0'].ml,39650)
 console.log('Mira física · Saco, bandeja, sobre, riego, cajón, dos trasplantes, enmacetado y recarga OK')
 const bancada=await page.evaluate(()=>{
  const {taller,frame,ctrl,ctx,sistema,tomar,apuntar,hacer,leer}=window.t
  const dirigir=(x,y,z,px,pz)=>{
   const p=ctrl.player
   Object.assign(p,{x:px,z:pz,yaw:Math.atan2(px-x,pz-z),pitch:Math.atan2(y-1.62,Math.hypot(px-x,pz-z))})
   frame();return frame()
  }
  const arrastrar=(f,dx,dy)=>{
   if(!f?.gesto)throw Error('No hay gesto disponible · '+f?.texto)
   f.gesto({inicio:true,dt:.05,dx,dy});f.soltar();frame()
  }
  const inicial=leer().saldo
  const maceta='greda-extra-1000-0'
  ctx.encargo('maceta.'+maceta,1000)
  ctx.encargo('maceta.cacao.9u',9990)
  if(!ctx.objects.get('cacao-extra-1000-8').node.visible)throw Error('No se entregaron las nueve macetas')
  const fondo=dirigir(18.69,1.409,.39,18.7,1.84)
  if(fondo?.usar)throw Error('Quedó una interacción invisible en la antigua mesa')
  const [azul,rollos]=taller.implementos()
  azul[3]()
  dirigir(14,0,3.2,14,2.2).usar()
  const medir=dirigir(15.6,0,4.4,15.6,5.6)
  if(!medir?.plano?.nombre.includes('4 × 3'))throw Error('Toma de medidas fallida · '+medir?.texto)
  medir.usar()
  const original=JSON.stringify(ctx.datos.trazado)
  if(!original||ctx.util)throw Error('No se guardó el plano')
  rollos[3]()
  taller.tecla('KeyR')
  const invalido=dirigir(11.8,0,3.6,13.5,3.6)
  if(!invalido.plano.error)throw Error('No detectó el cajón')
  invalido.usar()
  if(original!==JSON.stringify(ctx.datos.trazado)||!ctx.util)throw Error('Se sobrescribió un plano válido')
  dirigir(16.5,0,4,16.5,5.6).usar()
  if(ctx.datos.trazado.w!==3||ctx.datos.trazado.x!==16.5)throw Error('No se movió el plano')
  ctx.encargo('bancal.medida',14*1800+3*1800+12*2700+13*9990+8500)
  dirigir(16.5,0,4,16.5,5.6).usar()
  taller.tecla('KeyR')
  dirigir(14.8,0,3.8,14.8,5.6).usar()
  arrastrar(dirigir(14.8,0,3.8,14.8,5.6),60,0)
  if(!leer().medio.bancales?.length)throw Error('No se registró el bancal · '+frame()?.texto)
  tomar('martillo')
  for(let i=0;i<6;i++){
   apuntar([14.8,5.6],'bancal-1',[0,.05,0])
   arrastrar(frame(),i===0||i===4?58:0,i===0||i===4?0:58)
   if(i===3){
    tomar()
    sistema.salir();taller.salir()
    taller.iniciar();sistema.iniciar()
    tomar('martillo')
   }
  }
  tomar('saco')
  apuntar([14.3,5.4],'sector-B1-8')
  hacer('verterTierra',2.1)
  tomar()
  apuntar([14.3,5.4],'sector-B1-8')
  hacer('alisar')
  sistema.salir();taller.salir()
  taller.iniciar();sistema.iniciar()
  return {maceta,gasto:inicial-leer().saldo,sector:leer().medio.suelos['sector-B1-8'],paso:leer().medio.bancales[0].paso,
   visible:ctx.objects.get(maceta).node.visible,centro:ctx.vivero.lugares.espacios.has('sector-B1-5')}
 })
 assert.equal(bancada.maceta,'greda-extra-1000-0')
 assert.ok(bancada.visible&&bancada.centro&&bancada.sector.llano)
 assert.equal(bancada.sector.ml,40000)
 assert.equal(bancada.paso,6)
 assert.equal(bancada.gasto,1000+9990+14*1800+3*1800+12*2700+13*9990+8500)
 console.log('Despachos de Greda y Cacao × 9, trazado, rotación, cobro, reanudación y tierra del bancal 4 × 3 OK')
 await page.reload()
 await page.setContent('<canvas></canvas>')
 await page.addScriptTag({content:outputFiles[0].text})
 const turba=await page.evaluate(()=>{
  const {ctx,tomar,frame,apuntar,hacer,sobre,leer}=window.t
  ctx.comprar('discos',3000)
  ctx.objects.get('saco').node.visible=false
  const mesa=[10.08,5.76],repisa=[11.6,2.14]
  apuntar(repisa,'repisa-fondo',[0,1.266,.133])
  const {ctrl,sistema}=window.t
  const caja=ctrl.pick().o
  if(caja.type!=='cajaTurba')throw Error('No se encontró el pack')
  frame().usar()
  if(ctrl.moving!==caja)throw Error('No se puede tomar el pack sellado')
  frame();ctrl.cancel()
  frame().clic()
  const arrastrar=(dx,dy)=>{
   const f=frame()
   f.gesto({dt:.05,dx,dy,inicio:true});f.soltar();frame()
  }
  arrastrar(0,38)
  if(leer().medio?.cajasTurba)throw Error('Se despegó la cinta sin completar el arrastre')
  arrastrar(0,96)
  sistema.salir();sistema.iniciar()
  apuntar(repisa,'repisa-fondo',[0,1.266,.133])
  frame().clic()
  if(frame().movimiento!=='izquierda')throw Error('El precinto reapareció')
  arrastrar(-96,0);arrastrar(96,0)
  tomar()
  apuntar(repisa,'repisa-fondo',[0,1.266,.133])
  frame().usar()
  apuntar(repisa,'repisa-fondo',[.32,1.235,.117])
  ctrl.commit()
  if(ctrl.moving||ctx.datos.huerto.turba[0].x<.28)throw Error('No se pudo mover la caja abierta')
  sistema.salir();sistema.iniciar()
  apuntar(repisa,'repisa-fondo',[.32,1.266,.117])
  frame().clic()
  if(ctx.util!=='discos-turba')throw Error('No se encontró la caja de discos')
  apuntar(mesa,'celda-6')
  const f=frame()
  f.gesto({dt:0,dx:0,dy:32,inicio:true})
  f.soltar()
  tomar('spray')
  apuntar(mesa,'celda-6');hacer('verterAgua',2)
  tomar()
  window.t.apuntarSobre(repisa,'F001-0')
  apuntar(mesa,'celda-6');hacer('plantar')
  return leer()
 })
 assert.equal(turba.medio.apertura,false)
 assert.equal(turba.medio.discosUsados,1)
 assert.equal(turba.plantas['celda-6'].clave,'F001')
 console.log('Discos sin saco · Retiro, colocación, absorción y siembra con mira física OK')
 await page.reload()
 await page.setContent('<canvas></canvas>')
 await page.addScriptTag({content:outputFiles[0].text})
 const arreglo=await page.evaluate(()=>{
  const {ctx,tomar,frame,apuntar,hacer,leer,taller,sistema}=window.t
  const mesa=[10.08,5.76],tallerPos=[19.25,1.79],d='pliegue-extra-1500-0',k='vivero-3'
  ctx.encargo('maceta.'+d,6490)
  taller.salir();taller.iniciar()
  const act=(tipo,lugar,extras={})=>{
   const r=ctx.viveroAccion({manual:true,tipo,lugar,...extras})
   if(!r.ok)throw Error(tipo+' · '+r.mensaje)
  }
  act('abrirSaco')
  for(const lugar of [k,d,'vivero-2']){
   act('verterTierra',lugar,{ml:2000});act('alisar',lugar)
   if(lugar==='vivero-2')continue
   act('plantar',lugar,{clave:'X001'})
   act('verterAgua',lugar,{herramienta:'spray',id:leer().plantas[lugar].id,ml:300})
  }
  act('tiempo',null,{segundos:464,manual:false})
  tomar('pala')
  apuntar(mesa,k);hacer('extraer')
  apuntar(tallerPos,d);hacer('unirRosetas')
  tomar()
  const unido=leer().plantas[d]
  if(!unido.acompanante)throw Error('No se asentó la segunda roseta')
  sistema.salir();taller.salir()
  taller.iniciar();sistema.iniciar()
  const mallas=ctx.vivero.mundo.vistos.get(d).ejemplares
  if(mallas.size!==2)throw Error('Faltan las dos mallas')
  const elegidas=[]
  for(const [id,malla]of mallas){
   apuntar(tallerPos,d,[malla.position.x,.132,0])
   const elegida=ctx.huerto.ejemplar(ctx.hit())
   if(elegida.id!==id)throw Error('La mira no seleccionó la roseta '+id+' · '+elegida.id)
   elegidas.push(id)
  }
  tomar('pala')
  apuntar(tallerPos,d,[.04,.132,0]);hacer('extraerRoseta')
  tomar()
  if(![...mallas.values()].every(g=>g.visible))throw Error('Al soltar la pala se perdió una malla')
  tomar('pala')
  apuntar(tallerPos,d,[.04,.132,0]);hacer('extraerRoseta')
  apuntar(mesa,'vivero-2');hacer('separarRosetas')
  return {elegidas,queda:leer().plantas[d].id,sale:leer().plantas['vivero-2'].id,n:Object.keys(leer().plantas).length}
 })
 assert.deepEqual(arreglo,{elegidas:[2,1],queda:2,sale:1,n:2})
 console.log('Pliegue · Dos ejemplares, dos mallas, selección, recarga, cancelación y separación con pala OK')
 await page.reload()
 await page.setContent('<canvas></canvas>')
 await page.addScriptTag({content:outputFiles[0].text})
 const cajon=await page.evaluate(()=>{
  const {ctx,taller,sistema,frame,ctrl,leer,tomar,apuntar}=window.t
  delete ctx.datos.compras.kit;ctx.guardar();frame()
  const o=ctx.objects.get('cajon-01')
  function dirigir(x,z){
   Object.assign(ctrl.player,{x,z:z+1.6,yaw:0,pitch:-Math.atan2(1.62,1.6)})
   frame();return frame()
  }
  const gesto=(f,dx,dy)=>{
   if(!f?.gesto)throw Error('Gesto ausente · '+f?.texto)
   f.gesto({inicio:true,dx,dy,dt:.06});f.soltar();frame()
  }
  const saldo=leer().saldo
  taller.implementos()[0][3]()
  taller.tecla('KeyT')
  dirigir(14.7,3.2).usar()
  if(!ctx.datos.planoCajon||o.node.visible||ctx.datos.trazado||leer().saldo!==saldo)throw Error('Se materializó o cobró el cajón antes de tiempo')
  dirigir(14.7,3.2).usar()
  taller.tecla('KeyR');dirigir(15.5,4.3).usar()
  if(ctx.datos.planoCajon.w!==2||ctx.datos.planoCajon.x!==15.5)throw Error('No se movió el cajón')
  ctx.encargo('kit',125220)
  const f=dirigir(15.5,4.3)
  if(o.node.visible||!ctx.datos.planoCajon.entregado)throw Error('El kit no esperó la confirmación')
  if(taller.tecla('KeyT'))throw Error('Se permitió retirar un plano con materiales pagados')
  f.usar();dirigir(16.75,4.3).usar()
  sistema.salir();taller.salir();taller.iniciar();sistema.iniciar()
  gesto(dirigir(16.75,4.3),65,0)
  if(!o.node.visible||ctx.datos.planoCajon||o.node.rotation.y!==Math.PI/2||o.node.position.x!==16.75)throw Error('La posición final no coincide con el trazado')
  tomar('martillo')
  for(let n=0;n<6;n++){
   apuntar([16.75,5.6],'cajon-01',[0,.05,0])
   const lado=n===0||n===4
   gesto(frame(),lado?72:0,lado?0:72)
  }
  return [leer().medio.kit,leer().medio.mezcla,saldo-leer().saldo]
 })
 assert.deepEqual(cajon,[6,280000,125220])
 console.log('Cajón inicial · Plano antes de la compra, giro, recepción, reubicación, recarga y seis etapas OK')
}finally{await browser.close()}
