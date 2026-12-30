// BROWSER=/ruta/chromium node tests/proveedor/bonsai.js (después de node build.js --test).
import {configurarCursor,clicar} from '../acceso/cursor.js'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
import {crearCampana} from '../../src/campana/index.js'
import {repartir,abrirCaja} from './repartir.js'
import {porId} from '../../src/bonsai/catalogo.js'
const almacen={dato:JSON.stringify({...ejemplo.estado,pegatinas:{O060:1}}),setItem(k,d){this.dato=d},getItem(){return this.dato}}
const j=crearCampana({almacen}),lineas=['arbol-0','kit-0','maceta-12','mezcla-0','alambre-2','piedra-2','abono-0'].map(q=>porId.get('bonsai.'+q))
assert.ok(j.accion('encargarInsumos',{lineas,revision:j.leer().revision}).ok)
assert.ok(j.accion('vivero',{orden:{tipo:'tiempo',segundos:180}}).ok)
repartir(j)
for(const q of j.leer().envios.filter(x=>!x.recibido))abrirCaja(j,q)
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox','--use-gl=angle','--use-angle=swiftshader']})
try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1280,height:768}}),errores=[]
 p.setDefaultTimeout(60000)
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack?.slice(0,500))})
 const foto=async nombre=>{if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/bon-'+nombre+'.png'})}
 await p.addInitScript(configurarCursor)
 await p.addInitScript(({estado,planos})=>{
  if(!localStorage.getItem('invernadero.campana.v1')){
   localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
   localStorage.setItem('invernadero.segunda-hoja.local.'+estado.campana.id,JSON.stringify(planos.hoja))
   localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:53}))
  }
  requestAnimationFrame(function inicio(){if(!window.lab){requestAnimationFrame(inicio);return}lab.paused=true;lab.renderer.shadowMap.enabled=false})
 },{estado:JSON.parse(almacen.dato),planos:ejemplo.planos})
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>window.lab)
 const espera=()=>p.locator('#germinando').waitFor({state:'hidden'})
 await espera();await p.evaluate(()=>{document.querySelector('[data-id=campanas]').click();document.querySelector('[data-id=espacio1]').click()});await espera()
 await p.keyboard.press("Shift")
 const iniciar=await p.evaluate(()=>{
  const {mundo,ctrl,scene,juego}=lab,bon=mundo.ctx.bonsai
  scene.updateMatrixWorld(true)
  const opciones=bon.herramientas()
  opciones[0][3]()
  const o=ctrl.moving
  if(!o?.bonsai)throw Error('Falta el árbol en la rueda')
  ubicar: for(const x of [10,11,12,13,14,15,7,6,1,3])for(const z of [4,6,3,7]){
   Object.assign(ctrl.player,{x,z,bob:0,side:0})
   mundo.ctx.mirar(x,0,z-.95)
   const d=ctrl.destination(o)
   if(!d||d.parent)continue
   ctrl.commit()
   if(!ctrl.moving)break ubicar
  }
  if(ctrl.moving)throw Error('No se encontró superficie')
  const pos=juego.leer().vivero.bonsai.arboles[0].pos
  if(!pos)throw Error('La posición no se guardó')
  const [x,y,z]=pos.p
  Object.assign(ctrl.player,{x,z:z+.9,bob:0,side:0})
  mundo.ctx.mirar(x,y+.1,z)
  scene.updateMatrixWorld(true)
  ctrl.update();mundo.paso(.02)
  const foco=bon.foco()?.texto
  const tecla=mundo.tecla('KeyE',{})
  return {pos,foco,tecla,abierto:bon.abierto,hit:ctrl.pick().o?.id}
 })
 console.log(iniciar)
 assert.ok(iniciar.abierto)
 const click=async k=>{
  const boton=p.locator('#taller-bonsai [data-b="'+k+'"]')
  await boton.scrollIntoViewIfNeeded()
  const a=await boton.boundingBox()
  await clicar(p,a.x+a.width/2,a.y+a.height/2)
 }
 const seleccionar=(k,v)=>p.locator('#taller-bonsai [data-c="'+k+'"]').selectOption(v)
 const estado=()=>p.evaluate(()=>lab.juego.leer().vivero.bonsai)
 await foto('poda')
 await click('pinch')
 assert.equal((await estado()).arboles[0].S.cut[0].pinched,1)
 await click('tab1')
 await p.locator('#taller-bonsai [data-r="bend"]').waitFor()
 await p.locator('[data-r="bend"]').fill('18')
 await click('guiar')
 assert.equal((await estado()).arboles[0].S.cut[0].bend,18)
 await click('detalle')
 await seleccionar('tema','2')
 await foto('alambre')
 await click('inicio')
 await click('tab2')
 await seleccionar('pot','12')
 await click('trasplantar')
 assert.equal((await estado()).arboles[0].S.pot,12)
 await seleccionar('stone','2')
 await click('paisaje')
 assert.equal((await estado()).arboles[0].S.stone,2)
 await click('tab3')
 await foto('cuidados')
 await p.waitForFunction(()=>lab.musica.pista==='Último andén',null,{timeout:8000})
 const pista=await p.evaluate(()=>lab.musica.pista)
 console.log('Tema',pista)
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>lab.mundo.enModal),false)
 assert.notEqual(await p.evaluate(()=>lab.musica.pista),'Último andén')
 await p.evaluate(()=>{lab.mundo.paso(.01);lab.mundo.tecla('KeyE',{})})
 assert.equal(await p.evaluate(()=>lab.mundo.ctx.bonsai.abierto),true)
 await click('cerrar')
 assert.deepEqual(errores,[])
 console.log('Bonsáis · colocación, E, pinzado, alambre, trasplante, paisaje y regreso a campaña verificados.')
}finally{await b.close()}
