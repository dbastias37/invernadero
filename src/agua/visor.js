import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {regadera} from './regadera.js'
import {agarre,anguloRoseta,salidaRegadera} from './cotas-regadera.js'
import {liquido} from './volumen.js'
import {chorro} from './chorros.js'
import {presion,depositos} from '../huerto/medio.js'
import {mano20} from '../qx/manos.js'
import {barGrip} from '../grip.js'

const el=id=>document.getElementById(id)
const canvas=document.querySelector('canvas')
const v=(...p)=>new T.Vector3(...p),suave=T.MathUtils.smoothstep,pi=Math.PI
const escena=new T.Scene(),camara=new T.PerspectiveCamera(27,1,.005,15)
const contexto=canvas.getContext('webgl2',{antialias:true,alpha:true})
if(!contexto)el('error').hidden=false
const motor=new T.WebGLRenderer({canvas,context:contexto,alpha:true,antialias:true})
motor.shadowMap.enabled=true
motor.shadowMap.type=T.PCFShadowMap
motor.toneMapping=T.ACESFilmicToneMapping
motor.toneMappingExposure=1.09
const control=new OrbitControls(camara,canvas)
control.enablePan=false;control.minDistance=.105;control.maxDistance=2.9
control.maxPolarAngle=pi*.495;control.minPolarAngle=.025
control.autoRotateSpeed=1.3;control.rotateSpeed=.6;control.zoomSpeed=.8
const luz=new T.DirectionalLight(0xffefd6,2.65)
luz.position.set(-.75,1.55,1.12);luz.castShadow=true
Object.assign(luz.shadow.camera,{left:-.74,right:.74,bottom:-.74,top:.74,near:.1,far:4})
luz.shadow.camera.updateProjectionMatrix()
luz.shadow.radius=3.5;luz.shadow.mapSize.set(1024,1024);luz.shadow.normalBias=.00065;luz.shadow.bias=-.0001
const borde=new T.DirectionalLight(0xe7fff9,2.55)
borde.position.set(1,1.4,-1.5)
escena.add(luz,borde,new T.HemisphereLight(0xfffffa,0xe1cfb5,1.45))
const piso=new T.Mesh(new T.PlaneGeometry(4,4),new T.ShadowMaterial({color:0x314334,opacity:.1}))
piso.rotation.x=-pi/2;piso.receiveShadow=true;escena.add(piso)
function sombra(radio,color){
 const c=document.createElement('canvas');c.width=c.height=256
 const ctx=c.getContext('2d'),degrade=ctx.createRadialGradient(128,128,0,128,128,128)
 for(const [p,a] of [[0,1],[.48,.8],[.76,.22],[1,0]])degrade.addColorStop(p,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=degrade;ctx.fillRect(0,0,256,256)
 const m=new T.Mesh(new T.PlaneGeometry(radio*2,radio*2),new T.MeshBasicMaterial({
  map:new T.CanvasTexture(c),color,transparent:true,depthWrite:false,toneMapped:false}))
 m.rotation.x=-pi/2;m.position.y=.00015;escena.add(m);return m
}
const contacto=sombra(.165,0x172e23),difusa=sombra(.28,0x35493a),charco=sombra(.105,0x46827e)
difusa.position.z=-.023
const pivote=new T.Group(),jarra=new T.Group()
escena.add(pivote);pivote.add(jarra)
jarra.position.fromArray(agarre).negate();pivote.position.fromArray(agarre)
regadera(jarra)
const punta=jarra.getObjectByName('Roseta')
const mano=mano20({primeraPersona:false})
mano.root.rotation.y=pi;mano.cuff.corto(true);mano.update(barGrip())
mano.root.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true})
pivote.add(mano.root);mano.root.visible=false
const capacidad=depositos.regadera,agua=liquido(jarra,'regadera',1),flujo=chorro(escena)
const frente=v(...salidaRegadera)
const vistas={
 general:[v(.043,.17,0),v(.47,.28,1),1.17,.51,'4 litros · Metal esmaltado'],
 roseta:[frente.clone().add(v(-.012,-.015,0)),v(.86,.52,.69),.36,.17,'39 orificios · Plato de acero'],
 asa:[v(-.02,.302,0),v(-.35,.38,1),.55,.27,'Agarre superior · Asa continua'],
 boca:[v(0,.205,0),v(.41,1,.29),.69,.34,'Abertura de llenado · 4 litros'],
 riego:[v(.055,.288,0),v(.32,.17,1),1.66,.70,'Riego en abanico · 4 litros']
}
let vista='general',separar=false,distancia=0,ml=capacidad,regando=false,inclinacion=0
let anterior=0,tiempo=0,transicion=null,vertical=false,humedad=0,actualizar=true
const botones=Array.from(document.querySelectorAll('[data-vista]'))
function orbitar(activo){
 control.autoRotate=activo
 el('orbita').setAttribute('aria-pressed',activo)
}
function encuadrar(id,instantaneo=false){
 vista=id
 const [p,d,l,ancho,texto]=vistas[id]
 const tam=Math.max(l*(vertical?1.96:1),ancho/(.48*camara.aspect*(vertical?.83:.55)))
 const centro=p.clone()
 if(id==='roseta'&&separar)centro.add(v(.022,.018,0))
 const ojo=(id==='roseta'&&separar?v(.24,.18,1):d.clone()).setLength(tam).add(centro)
 transicion={t:0,a:camara.position.clone(),b:control.target.clone(),ojo,centro}
 if(instantaneo){
  camara.position.copy(ojo);control.target.copy(centro);transicion=null
 }
 for(const b of botones)b.setAttribute('aria-pressed',b.dataset.vista===id||id==='riego'&&b.dataset.vista==='general')
 el('detalle').textContent=texto
 el('extra').hidden=!['roseta','asa'].includes(id)
 el('extra').textContent=id==='roseta'?(separar?'Encajar roseta':'Separar roseta'):(mano.root.visible?'Ocultar mano':'Mostrar mano')
}
function ajustar(){
 actualizar=true
 const w=innerWidth,h=innerHeight
 vertical=matchMedia('(max-width:780px),(max-aspect-ratio:1/1)').matches&&!(h<=520&&w>h)
 motor.setPixelRatio(Math.min(devicePixelRatio,2));motor.setSize(w,h,false)
 camara.setViewOffset(w,h,vertical?0:-.105*w,vertical?.055*h:.04*h,w,h)
 encuadrar(vista,true)
}
addEventListener('resize',ajustar);ajustar()
const inicio=v(),fin=v(),lado=v(),fondo=v()
let emision=Infinity,presionFinal=1
function mostrarNivel(){
 el('nivel').value=ml
 el('nivel').style.setProperty('--nivel',ml/capacidad*100+'%')
 const litros=ml>0&&ml<100?Math.ceil(ml)+' ml':(ml/1000).toFixed(1).replace('.',',')+' L'
 el('litros').textContent=litros;el('nivel').setAttribute('aria-valuetext',litros)
 el('regar').querySelector('span').textContent=regando?'Detener':ml>0?'Probar riego':'Rellenar'
 el('regar').setAttribute('aria-pressed',regando)
}
function parar(){
 if(regando){regando=false;emision=tiempo||Infinity;mostrarNivel()}
}
function ver(id){
 parar();orbitar(false)
 separar=false;mano.root.visible=id==='asa'
 encuadrar(id)
}
for(const b of botones)b.onclick=()=>ver(b.dataset.vista)
el('extra').onclick=()=>{
 if(vista==='roseta')separar=!separar
 if(vista==='asa')mano.root.visible=!mano.root.visible
 encuadrar(vista)
}
el('regar').onclick=()=>{
 if(regando){ver('general');return}
 if(ml<=0){ml=capacidad;actualizar=true;mostrarNivel();return}
 const mostrarMano=mano.root.visible
 ver('riego');mano.root.visible=mostrarMano;regando=true;tiempo=0;emision=Infinity;mostrarNivel()
}
el('nivel').oninput=()=>{
 actualizar=true;ml=+el('nivel').value
 if(!ml&&regando){ver('general')}
 mostrarNivel()
}
el('orbita').onclick=()=>orbitar(!control.autoRotate)
el('inicio').onclick=()=>ver('general')
el('pantalla').hidden=!document.fullscreenEnabled
el('pantalla').onclick=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen()
 else await document.documentElement.requestFullscreen()
}
function manual(){transicion=null;orbitar(false)}
control.addEventListener('start',manual)
function zoom(factor){
 manual()
 actualizar=true
 const delta=camara.position.sub(control.target)
 delta.setLength(T.MathUtils.clamp(delta.length()*factor,control.minDistance,control.maxDistance)).add(control.target)
}
el('mas').onclick=()=>zoom(.81)
el('menos').onclick=()=>zoom(1/.81)
addEventListener('keydown',e=>{
 if(e.target instanceof HTMLInputElement)return
 if(e.key==='+'||e.key==='=')zoom(.85)
 if(e.key==='-')zoom(1/.85)
 if(e.key==='Escape')ver('general')
})
control.addEventListener('change',()=>{actualizar=true})
function animar(ms){
 const dt=Math.min(.08,(ms-anterior)*.001);anterior=ms
 if(!actualizar&&!transicion&&!control.autoRotate&&!regando&&!inclinacion&&!humedad&&
    emision===Infinity&&distancia===(separar?1:0))return
 actualizar=false
 if(transicion){
  transicion.t+=dt
  const {a,b,ojo,centro,t}=transicion,k=suave(t,0,.56)
  camara.position.lerpVectors(a,ojo,k);control.target.lerpVectors(b,centro,k)
  if(k===1)transicion=null
 }
 control.update(dt)
 distancia=T.MathUtils.clamp(distancia+(separar?1:-1)*dt*2.2,0,1)
 punta.position.y=.064*suave(distancia,0,1)
 inclinacion=T.MathUtils.clamp(inclinacion+(regando?1:-1)*dt*1.45,0,1)
 const k=suave(inclinacion,0,1)
 const angulo=-1.15*k
 pivote.rotation.z=angulo
 pivote.position.set(agarre[0]+.186*k,agarre[1]+.147*suave(inclinacion,0,.8),0)
 contacto.material.opacity=.56*(1-k)**5
 difusa.material.opacity=.20-.11*k;difusa.position.x=.02-.08*k
 const vertiendo=regando&&inclinacion>.89&&!distancia
 if(vertiendo){
  tiempo+=dt;presionFinal=presion('regadera',ml)
  ml=Math.max(0,ml-233*presionFinal*dt)
  jarra.localToWorld(inicio.copy(frente))
  fin.set(inicio.x+.164*presionFinal,.001,0)
  lado.set(Math.cos(anguloRoseta+angulo),Math.sin(anguloRoseta+angulo),0)
  fondo.set(0,0,1)
  mostrarNivel()
  if(!ml)ver('general')
 }
 if(vertiendo||emision<Infinity&&tiempo>0){
  if(!vertiendo)tiempo+=dt
  flujo.mostrar('regadera',inicio,fin,tiempo,{presion:presionFinal,emision,ancho:.062,lado,fondo,color:0x4585a6})
  if(tiempo>emision+.7)emision=Infinity
 }else flujo.parar()
 humedad=T.MathUtils.clamp(humedad+(vertiendo&&tiempo>.12?dt*4:-dt*1.6),0,1)
 charco.position.x=fin.x;charco.material.opacity=humedad*.28
 agua.actualizar(ml/capacidad,dt)
 motor.render(escena,camara)
}
motor.setAnimationLoop(animar)
