// Escena de campaña real con una papa y un tomate adultos. Los rayos,
// gestos, débito de equipo, balanza y boleta pasan por sus módulos del juego.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const fuente=`
import * as T from 'three'
import {crearHuerto} from './src/huerto/index.js'
import {crearCosechas} from './src/cosechas/index.js'
import {crearVentas} from './src/ventas/index.js'
import {crearCampana} from './src/campana/index.js'
import {objects as armar} from './src/objects.js'
import {huerto,ubicaciones} from './src/vivero/escena.js'
import {controls} from './src/interact.js'
import {makeBuilding} from './src/building.js'
import {clocks} from './src/time.js'
import {nuevoMedio,pasosMarco} from './src/huerto/medio.js'

const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,16/9,.025,100)
const objects=armar(scene),building=makeBuilding(scene),canvas=document.querySelector('canvas')
const ctrl=controls(canvas,scene,camera,building,objects,clocks())
let dato
const almacen={getItem:()=>dato||null,setItem:(_,s)=>dato=s}
let juego=crearCampana({almacen})
const hacer=(tipo,d)=>{
 const r=juego.accion(tipo,d)
 if(!r.ok)throw Error(tipo+' '+r.mensaje)
}
hacer('nueva',{nombre:'Parrón',fuente:'jardin',fisica:true})
hacer('restaurar',{fisica:true})
const local=(tipo,d)=>hacer('local',{tipo,cliente:juego.leer().cliente?.id,...d})
local('preparar')
const partida=JSON.parse(dato),s=partida.vivero
partida.campana.mundo={compras:{meson:1,bandeja:1,tierra:1,kit:1}}
s.medio={...nuevoMedio(),apertura:true,mezcla:40000,kit:pasosMarco.length}
for(const [lugar,clave]of [['vivero-4','F001'],['sector-0','F019'],['sector-1','F030']]){
 s.plantas[lugar]={id:++s.serie,lugar,clave,edad:7,variante:0,agua:55,semillaVisual:431,manual:true}
}
dato=JSON.stringify(partida)
juego=crearCampana({almacen})
local('etiquetar',{id:1,lugar:'vivero-4',precio:2190,angulo:0})
local('exponer',{expuestas:[1]})
hacer('abrir')
local('acordar',{lote:[1],total:2190})
local('cobrar',{mostrador:[1]})
const lineas=[{id:'lavable',precio:69990},{id:'balanza',precio:29990}]
hacer('encargarInsumos',{revision:juego.leer().revision,lineas})
const {numero}=juego.leer().envios[0]
hacer('vivero',{orden:{tipo:'tiempo',segundos:180},lugares:['sector-0','sector-1']})
hacer('reparto',{accion:'salir'})
hacer('reparto',{accion:'dejar',numero,punto:{x:-2,z:7,a:0}})
hacer('reparto',{accion:'cerrar'})
for(let paso=0;paso<4;paso++)hacer('recibirEnvio',{numero,paso})
hacer('cerrar')
const lugares=ubicaciones(objects),mundo=huerto(lugares),vivero={lugares,mundo}
const ray=new T.Raycaster(),v=(...p)=>new T.Vector3(...p)
ray.far=3.48
const ctx={scene,building,camera,ctrl,objects,vivero,juego,ray,hit:ctrl.pick,
 datos:{compras:{kit:1},huerto:{}},avisar:console.log,sonido:()=>{},util:null,
 equipar(u,m){ctx.util=u;ctx.modelo=m},barrio:{mirarVitrina(){}},
 viveroAccion:orden=>juego.accion('vivero',{orden,lugares:[...lugares.espacios.keys()]})}
juego.suscribir(e=>mundo.sincronizar(e.vivero))
const hu=ctx.huerto=crearHuerto(ctx),co=crearCosechas(ctx),ve=crearVentas(ctx)
const modulos=[hu,co,ve]
for(const m of modulos)m.iniciar()
function frame(){
 scene.updateMatrixWorld(true);ctrl.update()
 ray.setFromCamera(new T.Vector2(),camera)
 for(const m of modulos)m.paso(1/30)
 return modulos.map(m=>m.foco()).filter(Boolean).sort((a,b)=>b.prioridad-a.prioridad)[0]
}
function apuntar([x,z],q){
 const p=ctrl.player
 p.x=x;p.z=z;p.yaw=Math.atan2(x-q.x,z-q.z);p.pitch=Math.atan2(q.y-1.62,Math.hypot(q.x-x,q.z-z))
 frame();return frame()
}
const centro=(k,y=0)=>{
 const x=lugares.espacios.get(k)
 return x.o.node.localToWorld(v(x.x,x.y+y,x.z))
}
function accion(prefijo,dx,dy){
 const f=frame()
 if(!f?.id?.startsWith(prefijo))throw Error(prefijo+' · '+JSON.stringify([f?.id,f?.texto,ctrl.pick().o?.id,dx,dy]))
 if(dx===undefined)f.usar()
 else{
  f.gesto({inicio:true,dx,dy,dt:1/30})
  f.soltar?.()
 }
 frame()
}
function tomar(id){ctrl.cancel();if(id)ctrl.begin(objects.get(id));frame()}
window.escena={ctx,ve,frame,centro,apuntar,accion,tomar,v,estado:()=>juego.leer()}
`
const {outputFiles}=await build({stdin:{contents:fuente,resolveDir:process.cwd()},bundle:true,write:false,target:'es2021',loader:{'.webp':'dataurl','.css':'text'}})
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER||undefined,args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(e))
 await page.setContent('<canvas></canvas>')
 await page.addScriptTag({content:outputFiles[0].text})
 const resultado=await page.evaluate(()=>{
  const {ctx,ve,frame,centro,apuntar,accion,tomar,estado,v}=window.escena
  const caja=ctx.objects.get('caja'),mesa=ctx.objects.get('mostrador').node.getObjectByName('Preparación de cosecha')
  const saldo=estado().saldo
  const k='sector-0',desde=[11.43,2.52]
  const apuntarPapa=()=>apuntar(desde,centro(k,.105))
  const recolectar=(dx,dy)=>accion('recolectar',dx,dy)
  apuntarPapa()
  recolectar(0,0)
  if(estado().vivero.plantas[k].collar)throw Error('Se instaló el collar sin arrastrar')
  recolectar(0,90)
  tomar('saco');apuntarPapa();recolectar(0,100)
  tomar('pala');apuntarPapa();recolectar(66,0);recolectar(0,66)
  tomar()
  const piezas=estado().vivero.plantas[k].recogida.unidades
  const modelos=[]
  for(const u of piezas){
   const modelo=ctx.scene.getObjectByName(u.id)
   if(!modelo)throw Error('Falta '+u.id)
   modelos.push(modelo.getObjectByName('Cosecha 2.0 · F019').geometry)
   apuntar(desde,modelo.getWorldPosition(v()))
   recolectar(0,-61)
  }
  const l=estado().vivero.cosecha[0]
  if(!l)throw Error('Falta lote')
  const cesta=ctx.scene.getObjectByName('Canasto de cosecha')
  const papas=cesta.getObjectByName('unidades-cosecha')
  if(!papas?.visible||papas.children.length!==modelos.length||
   papas.children.some(p=>!modelos.includes(p.children[0].geometry)))throw Error('Cambió el modelo al pasar al canasto')
  apuntar([10.5,5.8],cesta.localToWorld(v(0,.135,0)))
  accion('cesta')
  if(ctx.util!=='canasto-cosecha')throw Error('Canasto no equipado')
  const puesto=[7.52,3.15]
  for(const [dx,dy,z]of [[0,98,.04],[103,0,.04],[95,0,-.14],[0,96,.17],[100,0,.17]]){
   apuntar(puesto,mesa.localToWorld(v(0,z>.1 ? .105 : .04,z)))
   accion('preparacion',dx,dy)
  }
  if(!estado().vivero.cosecha[0].cerrado)throw Error('Falta el cierre')
  apuntar([7.52,4.53],caja.node.localToWorld(v(0,.22,0)))
  const voz=()=>document.querySelector('#vozVecinal').textContent
  if(!voz().includes('Rosa'))throw Error('No se abrió la llamada de la feria')
  ve.tecla('Digit2');frame()
  if(!voz().includes('subir a'))throw Error('No llegó la contraoferta · '+voz())
  ve.tecla('Digit1');frame()
  if(!voz().includes('Trato hecho'))throw Error('No se cerró el trato')
  accion('cobro',0,-86)
  const n='sector-1'
  const frutos=()=>ctx.vivero.mundo.vistos.get(n).g.children[1].userData.organos
  if(!frutos().fruto0)throw Error('Faltan tomates')
  apuntar([11.8,2.52],centro(n,.17))
  recolectar(60,0);recolectar(0,62)
  const restantes=[0,1,2].filter(i=>frutos()['fruto'+i]).length
  return {ventas:estado().ventas,monto:estado().saldo-saldo,gramos:l.gramos,restantes}
 })
 assert.equal(resultado.ventas,2)
 assert.equal(resultado.monto,4890)
 assert.ok(resultado.gramos>=300)
 assert.equal(resultado.restantes,2)
 console.log('Cosecha en primera persona, balanza, cobro y tomate',resultado)
}finally{await browser.close()}
