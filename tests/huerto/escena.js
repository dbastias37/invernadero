// Prueba de integración de la mira, herramientas y mallas sin recorrer el
// prólogo. El reloj avanza únicamente en los dos controles de crecimiento.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const fuente=`
import * as T from 'three'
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
const ctx={scene,camera,ctrl,objects,vivero,juego,ray,hit:ctrl.pick,
 datos:{compras:{kit:1}},avisar:console.log,sonido:()=>{},util:null,
 equipar(u,m){ctx.util=u;ctx.modelo=m},
 viveroAccion:orden=>juego.accion('vivero',{orden,lugares:[...lugares.espacios.keys()]})}
juego.accion('nueva',{nombre:'Huerto',fuente:'jardin',fisica:true})
juego.suscribir(e=>mundo.sincronizar(e.vivero))
ctx.viveroAccion({tipo:'regalo'})
const sistema=crearHuerto(ctx)
sistema.iniciar()
function frame(){
 scene.updateMatrixWorld(true);ctrl.update()
 ray.setFromCamera(new T.Vector2(),camera)
 sistema.paso(1/20)
 return sistema.foco()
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
window.t={ctrl,ctx,sistema,apuntar,hacer,tomar,sobre,frame,
 esperar:segundos=>ctx.viveroAccion({tipo:'tiempo',segundos}),leer:()=>juego.leer().vivero}
`
const {outputFiles}=await build({stdin:{contents:fuente,resolveDir:process.cwd()},bundle:true,write:false,minify:true,target:'es2021'})
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER||undefined,args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(e))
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
  apuntar(repisa,'repisa-fondo',[-.5775,.862,.153]);sobre()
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
  apuntar(cama,'sector-0');hacer('revisar')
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
}finally{await browser.close()}
