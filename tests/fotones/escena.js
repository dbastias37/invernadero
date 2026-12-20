import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const fuente=`
import * as T from 'three'
import {crearHuerto} from './src/huerto/index.js'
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
 datos:{compras:{kit:1,'foco.panel':1,'foco.fotometro':1,'foco.hps':1}},avisar:console.log,sonido:()=>{},util:null,guardar(){},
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
function taller(i){
 const x=16.3+(i%2?1:-1)*.376
 const f=apuntar(x,1.92,v(x,i>1?1.186:1.085,i>1?.598:.797))
 if(!f.usar)throw Error('Sin muestra · '+f.texto)
 f.usar()
}
function arrastrar(f,dx,dy){
 if(!f.gesto)throw Error('Sin gesto · '+f.texto)
 f.gesto({inicio:true,dx,dy,dt:0});f.soltar()
}
function bancal(){
 const a=lugares.espacios.get('sector-0')
 return apuntar(11.43,2.52,a.o.node.localToWorld(v(a.x,a.y,a.z)))
}
function mirar(pieza){
 const foco=scene.getObjectByName('Panel LED')
 const q=foco.localToWorld(v(...pieza))
 const p=foco.localToWorld(v(0,0,1))
 return apuntar(p.x,p.z,q)
}
function probar(){
 taller(0)
 if(ctx.util!=='luz-fotometro')throw Error('Sin fotómetro')
 const lectura=bancal().texto
 ctx.equipar(null)
 taller(3)
 if(ctx.util)throw Error('HPS disponible demasiado pronto')
 taller(2)
 arrastrar(bancal(),0,0)
 if(precios.length)throw Error('El clic solo instaló una lámpara')
 arrastrar(bancal(),0,96)
 const luces=ctx.datos.fotones.lamparas
 if(!luces.F1)throw Error('Sin instalación · '+JSON.stringify(ctx.datos.fotones))
 const base=mirar([0,0,.08])
 if(!base.id.endsWith('cuerpo'))throw Error('Sin rueda · '+base.texto)
 sis.rueda(-1)
 const reloj=mirar([.146,.083,.065])
 if(!reloj.id.endsWith('reloj'))throw Error('Sin reloj · '+reloj.texto)
 sis.rueda(-1)
 arrastrar(reloj,40,0)
 const polea=mirar([-.145,.088,.05])
 if(!polea.id.endsWith('polea'))throw Error('Sin polea · '+polea.texto)
 sis.rueda(1)
 const l=structuredClone(luces.F1)
 sis.salir();sis.iniciar()
 arrastrar(mirar([-.145,.088,.05]),0,-110)
 if(luces.F1)throw Error('No se pudo descolgar la lámpara')
 taller(2)
 arrastrar(bancal(),0,110)
 if(!luces.F2)throw Error('No se pudo reinstalar la lámpara')
 return {lectura,l,precios}
}
window.probar=probar
`
const {outputFiles}=await build({stdin:{contents:fuente,resolveDir:process.cwd()},bundle:true,write:false,minify:true,target:'es2021'})
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER||undefined,args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(e))
 await page.setContent('<canvas></canvas>')
 await page.addScriptTag({content:outputFiles[0].text})
 const r=await page.evaluate(()=>window.probar())
 assert.match(r.lectura,/DLI previsto/)
 assert.deepEqual(r.precios,[])
 assert.deepEqual(r.l,{equipo:'panel',celdas:['sector-0','sector-3'],nivel:'alta',inicio:9,fin:19,altura:.85})
 console.log('Taller, fotómetro, HPS bloqueado, anclaje por arrastre, altura, reloj, nivel, carga y reutilización verificados.')
}finally{await browser.close()}
