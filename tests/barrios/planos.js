// BROWSER=/ruta/chromium node tests/barrios/planos.js
import {strict as assert} from 'node:assert'
import {build} from 'esbuild'
import {chromium} from 'playwright'
const bundle=await build({stdin:{resolveDir:process.cwd(),contents:`
import {T} from './src/art.js'
import {makeBuilding} from './src/building.js'
import {objects} from './src/objects.js'
import {ambientar} from './src/barrios/rincones.js'
import {crearFachada} from './src/fachada/index.js'
import {street} from './src/street.js'
import {lighting} from './src/light.js'
import {installation} from './src/site.js'
import {frente,camino} from './src/barrio/ruta.js'
import {prepararMesa} from './src/cosechas/modelos.js'
import {huellaMueble,footprint,connected,validGround,touches,fijos,sedeActiva} from './src/physics.js'
import {plano} from './src/menu/plano.js'
const scene=new T.Scene(),building=makeBuilding(scene),items=objects(scene)
street(scene,building.lamps)
const fachada=crearFachada(scene,building),sitio=installation(items,scene),caja=items.get('mostrador')
const lavabo=prepararMesa(caja)
const player={x:1.29,z:4.8,yaw:-Math.PI/2}
const guia=document.createElement('div')
document.body.appendChild(guia)
const guiaMapa=plano(guia,{player},items)
fachada.obra(true)
let entorno
function elegir(sede){
 entorno?.retirar()
 sitio.seleccionar('barrio'+(sede==='hoja'?'':'.'+sede))
 entorno=ambientar(scene,sede)
 fachada.actualizar({sede,restaurada:true,nombre:'Mi tienda',fuente:'romance',abierta:true})
 scene.updateMatrixWorld(true)
 const muebles=[...items.values()].filter(o=>!o.parent&&o.node.visible)
 const bases=muebles.map(huellaMueble)
 const ocupados=muebles.filter((o,i)=>!validGround(bases[i],bases.filter((_,j)=>i!==j),player,footprint(sitio.sink))).map(o=>o.id)
 const destino=frente(items),ruta=camino(items,player,destino)
 const acceso=connected(bases,player,footprint(sitio.sink))
 guiaMapa()
 const o=items.get('isla-1')
 const servicio=caja.node.getObjectByName('Preparación de cosecha')
 return {sede:sedeActiva,ocupados,ruta,acceso,destino,
  mapa:guia.querySelector('h3')?.textContent,
  mostrador:caja.d,largo:caja.shelves[0].d,mesa:servicio.position.z,
  ubicacion:o.node.position.toArray(),giro:o.node.rotation.y,
  medianera:fijos.some(b=>touches(b,1.4,1.2)),
  fruta:fijos.some(b=>touches(b,7.73,5.21)),
  atril:fijos.some(b=>touches(b,5.25,9.04))&&!fijos.some(b=>touches(b,5.75,8.77)),
  contenedor:fijos.some(b=>touches(b,19.76,5.75))}
}
function mover(){
 const isla=items.get('isla-1')
 isla.node.position.x+=.08
 sitio.save()
 return isla.node.position.toArray()
}
function render(){
 guia.style.display='none'
 const motor=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 motor.setSize(960,540)
 document.body.appendChild(motor.domElement)
 const camera=new T.PerspectiveCamera(68,960/540,.025,115)
 const luz=lighting(scene,motor,building.lamps)
 window.toma=(a,b)=>{
  camera.position.set(...a);camera.lookAt(...b)
  luz(13,camera);motor.render(scene,camera)
 }
}
Object.assign(window,{elegir,mover,render})
`},bundle:true,write:false,loader:{'.webp':'dataurl'}})
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:540},offline:true})
 const errores=[]
 p.on('pageerror',e=>errores.push(e.stack))
 await p.route('https://local.test/**',ruta=>ruta.fulfill({contentType:'text/html',body:'<body style="margin:0"></body>'}))
 await p.goto('https://local.test/prueba')
 await p.addScriptTag({content:bundle.outputFiles[0].text})
 if(process.env.VISTAS)await p.evaluate(()=>render())
 const planos={},guardados={}
 for(const sede of ['hoja','placita','pasaje']){
  const r=await p.evaluate(k=>elegir(k),sede)
  planos[sede]=r
  console.log(sede,r)
  if(process.env.VISTAS){
   const vistas=[
    ['frente',[-4.49,1.74,4.83],[.3,2.33,4.8]],
    ['entrada',[1.34,1.62,4.8],[6.16,1.3,4.8]],
    ['caja',[2.05,1.62,5.13],[5.3,1.05,2.5]],
    ['salida',[7.08,1.62,7.42],[1.7,1.07,4.28]]]
   for(const [nombre,a,q] of vistas){
    await p.evaluate(([a,q])=>toma(a,q),[a,q])
    await p.screenshot({path:'/tmp/'+sede+'-'+nombre+'.jpg',quality:91})
   }
  }
  guardados[sede]=await p.evaluate(()=>mover())
 }
 for(const [k,r] of Object.entries(planos)){
  assert.equal(r.sede,k)
  assert.equal(r.mapa,'Plano · '+({hoja:'Local principal',placita:'La Placita',pasaje:'Pasaje Claro'})[k])
  assert.deepEqual(r.ocupados,[])
  assert.ok(r.acceso&&r.atril&&r.contenedor)
  assert.equal(r.medianera,k==='pasaje')
  assert.equal(r.fruta,k==='placita')
  assert.equal(r.mostrador,k==='placita'?4.22:2.78)
  assert.equal(r.largo,r.mostrador-.02)
  assert.ok(Math.abs(r.mesa+r.mostrador/2+.29)<1e-8)
  const fin=r.ruta.at(-1)
  assert.ok(Math.hypot(fin.x-r.destino.x,fin.z-r.destino.z)<.16)
  const otraVisita=await p.evaluate(k=>elegir(k),k)
  assert.deepEqual(otraVisita.ubicacion,guardados[k])
 }
 // Probar además el guardado persistente sin reutilizar el caché de la escena.
 await p.reload()
 await p.addScriptTag({content:bundle.outputFiles[0].text})
 for(const [sede,ubicacion] of Object.entries(guardados)){
  const recuperado=await p.evaluate(k=>elegir(k),sede)
  assert.deepEqual(recuperado.ubicacion,ubicacion)
  assert.deepEqual(recuperado.ocupados,[])
 }
 assert.deepEqual(errores,[])
 console.log('Plantas, mostrador, accesos, ruta a caja, atril y persistencia por sede OK')
}finally{await b.close()}
