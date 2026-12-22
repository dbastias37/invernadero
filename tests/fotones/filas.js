// Prueba de integración WebGL. Ejecutar con node tests/fotones/filas.js
import {chromium} from 'playwright'
import {build} from 'esbuild'
import assert from 'node:assert/strict'

const contents=`
import {crearFilas,circuitosTecho} from './src/fotones/filas.js'
import {makeBuilding} from './src/building.js'
import {lighting} from './src/light.js'
import {escritorio} from './src/prologo/mesa.js'
import * as T from 'three'

const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.02,50)
const building=makeBuilding(scene),renderer=new T.WebGLRenderer()
renderer.setSize(256,256)
const luz=lighting(scene,renderer,building.lamps)
const filas=circuitosTecho(building.lamps)
const ray=new T.Raycaster()
const datos={fotones:{lamparas:{F1:{inicio:6,nivel:'alta'}}}}
const previos=JSON.stringify(datos.fotones)
const ctx={scene,building,camera,datos,ray,ctrl:{},guardar(){},sonido(){},hit(){return {hit:ray.intersectObject(building.g,true)[0]}}}
const mandos=crearFilas(ctx)
mandos.iniciar()
scene.updateMatrixWorld(true)
const luces=scene.children.filter(m=>m.isPointLight)
function tomar(){
 luz(23,camera)
 return luces.map(l=>l.intensity)
}
function tocar(x,z){
 camera.position.set(x+1,1.36,z);camera.lookAt(x,1.36,z)
 camera.updateMatrixWorld()
 ray.setFromCamera(new T.Vector2(),camera)
 const f=mandos.foco()
 if(!f)throw Error('Sin interruptor en '+x+' '+z)
 f.usar()
 for(let i=0;i<30;i++)mandos.paso(1/60)
}
const base=tomar()
tocar(0,5.966)
const parcial=tomar()
tocar(0,5.874)
const tienda=tomar()
tocar(8.4,7.816)
tocar(8.4,7.724)
const noche=tomar()
mandos.salir()
const restaurado=tomar()
mandos.iniciar()
building.galeria.aplicar({modulos:7})
const reanudado=tomar()
const nueva=building.galeria.modulos[6].g.children.filter(m=>m.material===filas.invernadero[0].difusor)
const pc={node:new T.Group(),fixed:true,h:.26}
scene.add(pc.node);pc.node.position.set(9.25,.8,5)
const sesion=escritorio(pc)
sesion.mostrar(true)
camera.position.set(9.7,1.15,5);camera.lookAt(9.25,.83,5)
const reflejo=pc.node.getObjectByName('Reflejo de la pantalla')
sesion.cerrarTapa(0)
const activo=reflejo.visible
renderer.shadowMap.enabled=false
renderer.render(scene,camera)
sesion.cerrarTapa(1)
window.resultado={base,parcial,tienda,noche,restaurado,reanudado,nuevo:nueva.length,
 encendido:activo,apagado:!reflejo.visible,iguales:previos===JSON.stringify(datos.fotones)}
`
const f=await build({stdin:{contents,resolveDir:process.cwd()},write:false,bundle:true})
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage(),errores=[]
 p.on('pageerror',e=>errores.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errores.push(m.text())})
 await p.addScriptTag({content:f.outputFiles[0].text})
 const r=await p.evaluate(()=>window.resultado)
 assert.deepEqual(errores,[])
 assert.deepEqual(r.base,[15,13,11.5,12])
 assert.deepEqual(r.parcial,[7.5,13,11.5,12])
 assert.deepEqual(r.tienda,[0,13,11.5,12])
 assert.deepEqual(r.noche,[0,0,0,12])
 assert.deepEqual(r.restaurado,r.base)
 assert.deepEqual(r.reanudado,r.noche)
 assert.ok(r.nuevo&&r.encendido&&r.apagado&&r.iguales)
 console.log('Cuatro filas, ampliación, regletas independientes, escritorio y restauración verificados.')
}finally{await b.close()}
