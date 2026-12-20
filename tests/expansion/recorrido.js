// BROWSER=/ruta/a/chromium node tests/expansion/recorrido.js
// Construir el escenario en memoria, sin archivos distribuidos ni red.
import {chromium} from 'playwright'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
const {outputFiles}=await build({bundle:true,write:false,stdin:{resolveDir:process.cwd(),contents:`
 import * as T from 'three'
 import {makeBuilding} from './src/building.js'
 import {street} from './src/street.js'
 import {objects} from './src/objects.js'
 import {installation} from './src/site.js'
 import {equipos,recibirEquipo} from './src/expansion/tienda.js'
 import ejemplo from './src/campana/ejemplo.json'
 import {hitos} from './src/campana/red.js'
 import {crearExpansion} from './src/expansion/index.js'
 import * as fisica from './src/physics.js'
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,16/9,.025,115),ray=new T.Raycaster()
 const building=makeBuilding(scene)
 street(scene,building.lamps)
 const cosas=objects(scene)
 scene.add(new T.HemisphereLight(0xfff7de,0x998478,2.1))
 scene.background=new T.Color(0x89bcdf)
 const sol=new T.DirectionalLight(0xfef3ce,1.7)
 sol.position.set(8,14,-2);scene.add(sol)
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(960,540)
 document.body.appendChild(renderer.domElement)
 const avisos=[],compras=[],player={}
 let saldo=0;const e=ejemplo.estado;const l=e.logistica.sedes[e.sede]
 const ctx={scene,building,ray,ctrl:{player},datos:e.campana.mundo,
  hit:()=>({hit:ray.intersectObject(building.g,true)[0]}),avisar:s=>avisos.push(s),sonido(){},guardar(){},
  comprar(sku,precio){
   if(precio>saldo)return {ok:false,mensaje:'Saldo insuficiente'}
   saldo-=precio;compras.push([sku,precio]);return {ok:true}
  }}
 const exp=crearExpansion(ctx),galeria=building.galeria
 function pedir(id){
  const f=equipos({mundo:ctx.datos,hitos:hitos(e),vivero:e.vivero}).find(v=>v.id===id)
  if(!f||f.bloqueada)return false
  const r=ctx.comprar(id,f.precio)
  if(!r.ok){avisos.push(r.mensaje);return false}
  recibirEquipo(e,id);exp.paso(0)
  return true
 }
 function mirar(x,z,a,y,b){
  Object.assign(player,{x,z})
  camera.position.set(x,1.62,z);camera.lookAt(a,y,b);camera.updateMatrixWorld(true)
  ray.setFromCamera(new T.Vector2(),camera);ray.far=3.48
  exp.paso(.5);scene.updateMatrixWorld(true)
 }
 function dibujar(){renderer.render(scene,camera)}
 function gesto(dx,dy){
  const f=exp.foco()
  if(!f?.gesto)throw new Error('No hay gesto: '+f?.texto+' en '+JSON.stringify(player))
  f.gesto({dx,dy,dt:.016,inicio:true});f.soltar?.()
 }
 function estado(){
  const piezas=[]
  galeria.g.traverse(p=>piezas.push(p.name))
  return {fin:fisica.testero,fondo:galeria.fondo.position.x,patio:scene.getObjectByName('Patio del invernadero').position.x,
   tramos:piezas.filter(n=>n.startsWith('Tramo de cultivo')).length,
   paños:piezas.filter(n=>n.startsWith('Testero ·')).length,
   faldones:piezas.filter(n=>n.startsWith('Faldón')).length,
   saldo,compras,avisos,d:ctx.datos.expansion}
 }
 function probarSitio(){
  const sitio=installation(cosas,scene),opcional=Array.from(cosas.values()).filter(o=>o.ampliable)
  sitio.seleccionar('central')
  cosas.get('bancal-1').node.position.set(28,0,5)
  opcional.at(-1).node.position.set(29.5,0,.71)
  sitio.save()
  sitio.seleccionar('otra')
  const otro=cosas.get('bancal-1').node.position.x
  sitio.seleccionar('central')
  return {otro,central:cosas.get('bancal-1').node.position.x,maceta:opcional.at(-1).node.position.x}
 }
 window.lab={exp,ctx,estado,probarSitio,dibujar,gesto,pedir,
  habilitar(){
   Object.assign(e.vivero,{cosechado:true,aislamiento:true,riego:true})
   l.hitos.encargo_multiple=l.hitos.floracion=true
   for(let i=0;i<6;i++)l.subgrupos['grupo'+i]=true
  },pagar(){saldo=8000000},
  fondo(){const x=fisica.testero;mirar(x-1.25,8.34,x-.16,1.51,8.34)},
  mando(){mirar(28.8,7.64,28.8,1.69,8.95)},
  vista(){mirar(18.8,8.34,25,2.08,5.05)}
 }
 exp.iniciar()
`}})
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:960,height:540},offline:true})
const errores=[]
p.on('pageerror',e=>errores.push(e.message))
p.on('console',m=>{if(m.type()==='error')errores.push(m.text())})
try{
 await p.setContent('<body style="margin:0">')
 await p.addScriptTag({content:outputFiles[0].text})
 assert.deepEqual(errores,[])
 const foto=async nombre=>{
  await p.evaluate(()=>lab.dibujar())
  if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/'+nombre+'.jpg',quality:95})
 }
 const estado=()=>p.evaluate(()=>lab.estado())
 const pedir=k=>p.evaluate(id=>lab.pedir(id),k)
 assert.deepEqual(await p.evaluate(()=>lab.probarSitio()),{otro:12,central:28,maceta:29.5})
 assert.equal(await p.evaluate(()=>{lab.fondo();return !!lab.exp.foco()?.gesto}),false)
 await foto('plano')
 await p.evaluate(()=>lab.habilitar())
 assert.equal((await estado()).fin,20.4)
 assert.equal(await pedir('ampliacion.1'),false)
 const fallo=await estado()
 assert.equal(fallo.fin,20.4);assert.equal(fallo.tramos,5)
 assert.equal(fallo.avisos.at(-1),'Saldo insuficiente')
 await p.evaluate(()=>lab.pagar())
 for(const [i,x] of [22.8,25.2,27.6,30].entries()){
  assert.equal(await pedir('ampliacion.'+(i+1)),true)
  const e=await estado()
  assert.equal(e.fin,x);assert.equal(e.fondo,x);assert.equal(e.patio,x-20.4)
  assert.equal(e.tramos,6+i);assert.equal(e.faldones,(6+i)*2);assert.equal(e.paños,4)
 }
 assert.equal((await estado()).saldo,1200000)
 assert.equal(await p.evaluate(()=>{lab.fondo();return !!lab.exp.foco()?.gesto}),false)
 assert.equal(await pedir('ampliacion.5'),false)
 for(const id of ['techo.restaurado.9','techo.alta.9','mejora.sombra.9'])assert.equal(await pedir(id),true)
 assert.equal(await pedir('techo.restaurado.9'),false)
 await p.evaluate(()=>lab.mando())
 await foto('muestras')
 const techo=await estado()
 assert.equal(techo.saldo,642010)
 assert.equal(techo.d.vidrios[8],.86)
 assert.equal(techo.d.sombras[8],.4)
 await p.evaluate(()=>lab.gesto(0,-220))
 assert.equal((await estado()).d.sombras[8],0)
 await p.evaluate(()=>{lab.gesto(0,216);lab.vista()})
 await foto('nueve')
 await p.evaluate(()=>{lab.copia=JSON.stringify(lab.ctx.datos);lab.exp.salir();lab.ctx.datos={};lab.exp.iniciar()})
 assert.equal((await estado()).fin,20.4)
 await p.evaluate(()=>{lab.exp.salir();lab.ctx.datos=JSON.parse(lab.copia);lab.exp.iniciar()})
 assert.deepEqual((await estado()).d,techo.d)
 assert.equal((await estado()).fin,30)
 assert.deepEqual(errores,[])
 console.log('Cuatro obras, 9 módulos, 4 paños, dos vidrios, estor, saldo y dos planos correctos.')
}finally{await b.close()}
