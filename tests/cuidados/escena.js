// BROWSER=/tmp/chromium node tests/cuidados/escena.js
// Prueba de puntería y geometría de las herramientas, sin tocar dist.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const js=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {crearCuidados} from './src/cuidados/index.js'
import {cuidar} from './src/cuidados/motor.js'
import {nueva} from './src/vivero/motor.js'
import {nuevoMedio} from './src/huerto/medio.js'
const s=nueva()
s.medio=nuevoMedio()
s.medio.suelos.greda={ml:1000,llano:true}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,1.45,.01,50)
cam.position.set(13.79,1.62,2.04);cam.lookAt(13.79,1.37,.19)
const renderer=new T.WebGLRenderer({antialias:true})
renderer.setSize(870,600)
document.body.append(renderer.domElement)
scene.background=new T.Color(0xeee0c8)
scene.add(new T.HemisphereLight(0xfffcf0,0xffeaab,2.55))
const dir=new T.DirectionalLight(0xffeccd,1.3)
dir.position.set(-2,2,3)
scene.add(dir)
const ctx={scene,ray:new T.Raycaster(),ctrl:{},datos:{},vivero:{lugares:{espacios:new Map()}},avisar(){},sonido(){},
 juego:{leer:()=>({vivero:s})},hit:()=>({}),huerto:{zona:()=>ctx.lugar},
 equipar(k,o){ctx.util=k;ctx.obj=o;return true},
 viveroAccion(orden){const r=cuidar(s,orden);if(r.error)throw Error(r.error);s.revision++;return {ok:true,mensaje:r.mensaje}}
}
const cuidados=crearCuidados(ctx)
cuidados.iniciar()
function apuntar(x,y){
 ctx.ray.ray.origin.copy(cam.position)
 ctx.ray.ray.direction.set(13.79+x,y,.325).sub(cam.position).normalize()
 cuidados.paso(.03)
 return cuidados.foco()
}
function equipar(x,y){
 const f=apuntar(x,y)
 if(!f?.usar)throw Error('Falta herramienta en '+[x,y]+' '+JSON.stringify(f))
 f.usar()
}
function gesto(x,y,dx,dy){
 const f=apuntar(x,y)
 if(!f?.gesto)throw Error('Falta gesto en '+[x,y]+' '+JSON.stringify(f))
 for(let i=0;i<10;i++){f.gesto({dx:dx/10,dy:dy/10,dt:.01,inicio:i===0});cuidados.paso(.01)}
 f.soltar()
}
renderer.render(scene,cam)
window.probar=()=>{
 const antes=s.saldo
 for(let y of [1.71,1.31])for(let i=-2;i<=2;i++)equipar(i*.353,y)
 equipar(-.706,1.31)
 gesto(-.62,.88,0,100)
 equipar(-.353,1.31)
 gesto(-.62,.88,0,100)
 equipar(.706,1.31)
 gesto(-.62,.88,120,0)
 gesto(0,.88,100,0)
 equipar(-.706,1.31)
 gesto(-.62,.88,0,100)
 gesto(-.62,.88,0,100)
 equipar(-.353,1.31)
 gesto(-.62,.88,0,-100)
 ctx.equipar(null)
 equipar(-.62,.88)
 ctx.lugar='greda'
 gesto(3,.88,0,120)
 equipar(-.706,1.71)
 gesto(3,.88,0,120)
 gesto(.62,.88,180,0)
 cuidados.salir()
 return {aislado:s.aislamiento,rescate:s.plantas.greda?.clave,goteo:s.riego,costo:antes-s.saldo,n:s.cuidados.stock.N}
}
`},bundle:true,write:false})
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 const page=await browser.newPage({viewport:{width:890,height:620},offline:true})
 const errores=[]
 page.on('pageerror',e=>errores.push(e.message))
 await page.addScriptTag({content:js.outputFiles[0].text})
 assert.deepEqual(errores,[])
 if(process.env.CAPTURA)await page.screenshot({path:process.env.CAPTURA})
 const estado=await page.evaluate(()=>window.probar())
 assert.deepEqual(estado,{aislado:true,rescate:'O001',goteo:true,costo:89990,n:11})
 console.log(estado)
} finally {await browser.close()}
