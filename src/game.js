import {instalarBarrio} from './barrio/index.js'
import {instalarVivero} from './vivero/notebook.js'
import atlas from './estudio/estampas.json' with {type:'json'}
import {instalarBanco} from './banco.js'
import {instalarMeson} from './meson.js'
import {T} from './art.js'
import {makeBuilding} from './building.js'
import {street} from './street.js'
import {objects as assemble} from './objects.js'
import {lighting} from './light.js'
import {clocks} from './time.js'
import {controls} from './interact.js'
import {dt} from './physics.js'
import {createFrameLimiter} from './qx/reloj.js'

const canvas=document.querySelector('canvas')
function start(){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.025,115)
 const resize=()=>{renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
 resize();window.addEventListener('resize',resize)
 const building=makeBuilding(scene),objects=assemble(scene)
 street(scene,building.lamps)
 const light=lighting(scene,renderer,building.lamps),clock=clocks()
 scene.updateMatrixWorld(true)
 const ctrl=controls(canvas,scene,camera,building,objects,clock)
 let banco,meson,vivero
 const barrio=instalarBarrio({canvas,scene,objects,ctrl,get vivero(){return vivero},ocupado:()=>meson?.abierto||banco?.abierto||vivero?.abierto})
 meson=instalarMeson(renderer,ctrl,objects)
 banco=instalarBanco(ctrl,meson,canvas)
 globalThis.segundaHojaGrabados=atlas
 vivero=instalarVivero({ctrl,objects,meson,banco,canvas,clock,scene,renderer})
 barrio.montar()
 const due=createFrameLimiter()
 let last=0,acc=0
 function draw(){
  ctrl.update();vivero.indicar();light(clock.hour,camera);renderer.render(scene,camera)
  if(ctrl.inHand){
   renderer.autoClear=false;renderer.clearDepth()
   renderer.render(ctrl.arms.scene,ctrl.arms.eye);renderer.autoClear=true
  }
 }
 if(__TEST__)window.lab={vivero,meson,T,building,scene,objects,ctrl,camera,clock,renderer,draw,paused:false}
 function frame(now){
  requestAnimationFrame(frame)
  if(__TEST__&&window.lab.paused){last=now;return}
  if(banco.abierto||vivero.abierto||barrio.abierto){last=now;acc=0;return}
  if(!due(now,60))return
  const delta=last?(now-last)/1000:0;last=now
  if(meson.dibujar(now)){acc=0;return}
  if(!ctrl.turning){clock.step(delta);vivero.paso(delta)}
  acc+=Math.min(.5,delta)
  while(acc>=dt){ctrl.step();acc-=dt}
  barrio.animar(delta)
  draw()
 }
 requestAnimationFrame(frame)
}
try{start()}catch(e){document.body.textContent='No se pudo iniciar el recorrido 3D. Prueba con Chrome o Edge y la aceleración gráfica activa. '+e.message;throw e}
