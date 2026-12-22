import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const fuente=`
import * as T from 'three'
import {crearHuerto} from './src/huerto/index.js'
import {nombres,luminaria} from './src/fotones/equipo.js'
import {crearFotones} from './src/fotones/index.js'
import {crearCampana} from './src/campana/index.js'
import {objects as armar} from './src/objects.js'
import {huerto,ubicaciones} from './src/vivero/escena.js'
import {controls} from './src/interact.js'
import {makeBuilding} from './src/building.js'
import {clocks} from './src/time.js'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,16/9,.025,100)
const objects=armar(scene),building=makeBuilding(scene),canvas=document.querySelector('canvas')
const clock=clocks(),ctrl=controls(canvas,scene,camera,building,objects,clock)
const juego=crearCampana({almacen:null}),lugares=ubicaciones(objects)
const mundo=huerto(lugares),vivero={lugares,mundo}
const ray=new T.Raycaster(),v=(...p)=>new T.Vector3(...p)
ray.far=3.48
const precios=[]
const ctx={scene,camera,clock,ctrl,objects,vivero,juego,ray,hit:ctrl.pick,
 modal(abierto){ctx.enModal=abierto},
 datos:{huerto:{},compras:{kit:1,'foco.pinza':1,'foco.regleta':1,'foco.panel':1,'foco.fotometro':1,'foco.hps':1}},avisar:console.log,sonido:()=>{},util:null,guardar(){},
 comprar(k,n){precios.push(n);ctx.datos.compras[k]=(ctx.datos.compras[k]||0)+1;return {ok:true}},
 equipar(u,m){ctx.util=u;ctx.modelo=m},
 viveroAccion:orden=>juego.accion('vivero',{orden,lugares:[...lugares.espacios.keys()]})}
juego.accion('nueva',{nombre:'Luz',fuente:'jardin',fisica:true})
juego.suscribir(e=>mundo.sincronizar(e.vivero))
ctx.viveroAccion({tipo:"regalo"})
const cultivo=crearHuerto(ctx)
cultivo.iniciar()
for(let i=0;i<6;i++)ctx.viveroAccion({tipo:'armar',paso:i,manual:true})
const sis=crearFotones(ctx)
sis.iniciar()
function apuntar(x,z,q){
 const p=ctrl.player
 p.x=x;p.z=z;p.yaw=Math.atan2(x-q.x,z-q.z);p.pitch=Math.atan2(q.y-1.62,Math.hypot(q.x-x,q.z-z))
 let f
 for(let j=0;j<2;j++){
  scene.updateMatrixWorld(true);ctrl.update();ray.setFromCamera(new T.Vector2(),camera)
  cultivo.paso(.02);sis.paso(.02);f=sis.foco()
 }
 if(!f)throw Error('Sin foco a '+JSON.stringify(q)+' · '+ctrl.pick().o?.id)
 return f
}
function taller(tipo){
 const placa=scene.getObjectByName('Estuche · '+nombres[tipo])
 const q=placa.localToWorld(tipo==='pinza'?v(0,.12,-.008):v(0,0,0))
 const f=apuntar(q.x,1.92,q)
 if(!f.usar)throw Error('Sin muestra · '+f.texto)
 f.usar()
 if(ctx.util!=='luz-'+tipo)throw Error('Sin equipo · '+tipo+' · '+f.texto)
}
function arrastrar(f,dx,dy){
 if(!f.gesto)throw Error('Sin gesto · '+f.texto)
 f.gesto({inicio:true,dx,dy,dt:0});f.soltar()
}
function bancal(){
 const a=lugares.espacios.get('sector-0')
 return apuntar(11.43,2.52,a.o.node.localToWorld(v(a.x,a.y,a.z)))
}
function mirar(pieza,tipo='panel'){
 const foco=scene.getObjectByName(nombres[tipo])
 const q=foco.localToWorld(v(...pieza))
 const p=foco.localToWorld(v(0,0,1))
 return apuntar(p.x,p.z,q)
}
function comprobarVisores(){
 // El reloj debe repintarse una vez por cambio, incluso sin fuentes del sistema.
 const soporte=new T.Group()
 const datos={etapa:'Vegetación',estado:'Óptimo',tono:0xb5daff,restante:789}
 for(const tipo of ['regleta','panel','pinza']){
  const unidad=luminaria(soporte,tipo)
  let visor,emisores
  unidad.g.traverse(o=>{
   if(o.material?.isMeshBasicMaterial&&o.material.map)visor=o.material.map
   if(o.material?.emissiveMap)emisores=o.material
  })
  if(!visor||!emisores)throw Error('Sin visor o diodos en '+tipo)
  const actualizar=(f,info)=>unidad.estado(.76,1.1,f,true,{},info)
  actualizar(1,datos)
  const version=visor.version,imagen=visor.image.toDataURL()
  actualizar(1,datos)
  if(visor.version!==version)throw Error('El visor se repinta sin cambios')
  actualizar(0,{...datos,estado:'Descanso',restante:480})
  if(emisores.emissiveIntensity||visor.image.toDataURL()===imagen)throw Error('No se reconoce el descanso')
  actualizar(1,{...datos,etapa:'Floración',estado:'Conflicto',tono:0xff8299})
  if(!emisores.emissiveIntensity||emisores.emissive.getHex()!==0xff8299)throw Error('Sin cambio de espectro')
 }
}
function comprobarPinza(){
 const a=lugares.espacios.get('negra')
 const q=a.o.node.localToWorld(v(0,a.y-.016,0))
 if(q.x>=8.4)throw Error('La maceta de prueba debe estar en la tienda')
 taller('pinza')
 const lugar=apuntar(q.x,q.z+.79,q)
 arrastrar(lugar,0,108)
 const luces=ctx.datos.fotones.lamparas
 const pinza=luces.F3
 if(pinza?.equipo!=='pinza'||pinza.celdas.length!==1||pinza.celdas[0]!=='negra')throw Error('Pinza fuera de la maceta')
 const f=apuntar(q.x,q.z+.79,q.clone().add(v(0,pinza.altura+.016,0)))
 f.usar()
 const panel=document.querySelector('#luzCuadro')
 if(!panel||panel.querySelectorAll('article').length!==1)throw Error('Sin vista de una maceta')
 panel.querySelector('[data-accion="vista"]').click()
 if(!sis.vista.position.toArray().every(Number.isFinite))throw Error('Visor fuera del campo')
 panel.querySelector('[data-accion="quitar"]').click()
 if(luces.F3||ctx.enModal)throw Error('No se ha retirado la pinza')
}
function comprobarReflector(){
 taller('hps')
 const a=lugares.espacios.get('sector-1')
 const q=a.o.node.localToWorld(v(a.x,a.y,a.z))
 arrastrar(apuntar(q.x,q.z-.76,q),0,100)
 const luces=ctx.datos.fotones.lamparas,l=luces.F4
 const f=mirar([.183,.007,.132],'hps')
 f.usar()
 const panel=document.querySelector('#luzCuadro')
 const boton=a=>panel.querySelector('[data-accion="'+a+'"]').click()
 boton('vista')
 if(!sis.vista.position.toArray().every(Number.isFinite))throw Error('Reloj mecánico fuera del campo')
 boton('cambiar')
 if(l.ampolleta!=='mh'||!panel.textContent.includes('Haluro')||panel.querySelector('[data-campo="espectro"]'))throw Error('Cambio de haluro')
 boton('cambiar')
 if(l.ampolleta!=='hps'||!panel.textContent.includes('Sodio'))throw Error('Cambio de sodio')
 boton('quitar')
 if(luces.F4||ctx.enModal)throw Error('No se ha retirado el reflector')
}
function probar(){
 comprobarVisores()
 taller('fotometro')
 const lectura=bancal().texto
 ctx.equipar(null)
 for(const tipo of ['hps','regleta','pinza']){
  taller(tipo)
  ctx.equipar(null)
 }
 taller('panel')
 arrastrar(bancal(),0,0)
 if(precios.length||ctx.datos.fotones.lamparas.F1)throw Error('Un clic sin arrastre instaló o compró una lámpara')
 arrastrar(bancal(),0,96)
 const luces=ctx.datos.fotones.lamparas
 if(!luces.F1)throw Error('Sin instalación · '+JSON.stringify(ctx.datos.fotones))
 const base=mirar([.2,0,.137])
 if(!base.id.endsWith('cuerpo'))throw Error('Sin rueda · '+base.texto)
 sis.rueda(-1)
 const reloj=mirar([0,0,.15])
 if(!reloj.id.endsWith('reloj'))throw Error('Sin reloj · '+reloj.texto)
 sis.rueda(-1)
 arrastrar(reloj,40,0)
 const polea=mirar([-.215,.188,.017])
 if(!polea.id.endsWith('polea'))throw Error('Sin polea · '+polea.texto)
 sis.rueda(1)
 const l=structuredClone(luces.F1)
 sis.salir();sis.iniciar()
 arrastrar(mirar([-.215,.188,.017]),0,-110)
 if(luces.F1)throw Error('No se pudo descolgar la lámpara')
 taller('panel')
 arrastrar(bancal(),0,110)
 if(!luces.F2)throw Error('No se pudo reinstalar la lámpara')
 comprobarPinza()
 comprobarReflector()
 taller('regleta')
 const a=lugares.espacios.get('sector-1'),q=a.o.node.localToWorld(v(a.x,a.y,a.z))
 arrastrar(apuntar(q.x,q.z-.76,q),0,100)
 mirar([.2,0,.137],'regleta').usar()
 const panel=document.querySelector('#luzCuadro')
 for(const [campo,valor] of [['fase',3],['espectro','calido'],['inicio',20],['horas',12]]){
  const control=panel.querySelector('[data-campo="'+campo+'"]')
  control.value=valor
  control.dispatchEvent(new Event('change',{bubbles:true}))
 }
 const digital=luces.F5
 if(digital.fase!==3||digital.espectro!=='calido'||digital.fin!==8)throw Error('Programa del panel digital')
 panel.querySelector('[data-accion="quitar"]').click()
 return {lectura,l,precios}
}
window.probar=probar
window.abrir=()=>{
 const base=mirar([.2,0,.137])
 if(!base.usar)throw Error('Sin acceso a la configuración')
 base.usar()
 return !!ctx.enModal
}
window.configurando=()=>ctx.enModal
`
const {outputFiles}=await build({stdin:{contents:fuente,resolveDir:process.cwd()},bundle:true,write:false,minify:true,target:'es2021'})
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER||undefined,args:['--no-sandbox']})
try{
 const page=await browser.newPage(),errores=[]
 page.on('pageerror',e=>errores.push(e.message))
 await page.setContent('<canvas></canvas>')
 await page.addScriptTag({content:outputFiles[0].text})
 const r=await page.evaluate(()=>window.probar())
 assert.match(r.lectura,/DLI previsto/)
 assert.deepEqual(r.precios,[])
 const {equipo,celdas,nivel,inicio,fin,altura}=r.l
 assert.deepEqual({equipo,celdas,nivel,inicio,fin,altura},{equipo:'panel',celdas:['sector-0','sector-3'],nivel:'alta',inicio:9,fin:19,altura:.85})
 assert.ok(await page.evaluate(()=>window.abrir()))
 const panel=page.locator('#luzCuadro')
 await panel.locator('[data-accion="vista"]').click()
 await panel.locator('[data-accion="toggle"]').click()
 assert.equal(await panel.locator('[data-tiempo]').textContent(),'OFF')
 await panel.locator('[data-accion="toggle"]').click()
 await panel.locator('[data-campo="horas"]').selectOption('13')
 assert.equal(await panel.locator('[data-campo="horas"]').inputValue(),'13')
 await page.keyboard.press('Escape')
 await page.waitForFunction(()=>!window.configurando(),undefined,{timeout:3000})
 assert.equal(await panel.count(),0)
 assert.deepEqual(errores,[])
 console.log('Taller, fotómetro, cuatro luminarias, anclaje por arrastre, altura, reloj, nivel, carga y reutilización verificados.')
}finally{await browser.close()}
