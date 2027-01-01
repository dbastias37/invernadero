import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {cultivos} from '../../src/estudio/cultivos.js'
import {tejer} from '../../src/estudio/plantas100.js'
import {planta} from '../../src/estudio/botanica.js'
import {fichas} from '../../src/estudio/fichas.js'
import {azar} from '../../src/estudio/malla.js'
import {ajusteBrisa,brisaVivero,perfiles,prepararBrisa} from '../../src/vivero/brisa.js'
import {pasto} from './pasto.js'
import {doors} from '../../src/level.js'

const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),stage=$('stage')
const {sin,cos,min,max,PI}=Math
let perfil=ajusteBrisa.perfil,comparar=false,pausa=false,aumento=ajusteBrisa.aumento,modo=1,tiempo=0,zoom=1,giro=0,alto=.21
const descripciones=['Arcos amplios y regreso pausado.','El impulso llega por oleadas.','Más juego en los extremos de las hojas.','Cada rama cede y vuelve a su ritmo.']
const ctrl={actuators:{calle:{t:1},servicio:{t:1}},player:{x:0,z:0,yaw:0,phase:0,gait:0}}
const motores=perfiles.map(p=>brisaVivero(p)),objetivos={calle:1,servicio:1}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(29,1,.01,12)
let renderer
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})}
catch(e){$('error').hidden=false;$('error').textContent='Para ver las plantas, abre este archivo en un navegador con WebGL 2.';throw e}
renderer.setPixelRatio(min(1.8,devicePixelRatio))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.autoClear=false
const sol=new T.DirectionalLight(0xfff3d7,2.25)
sol.castShadow=true;sol.shadow.mapSize.set(1024,1024)
Object.assign(sol.shadow.camera,{left:-.9,right:.9,bottom:-.85,top:.85,near:.1,far:6})
sol.shadow.normalBias=.001;sol.shadow.bias=-.00025;sol.shadow.radius=3
scene.add(sol,sol.target,new T.HemisphereLight(0xfffef4,0xf0e0be,1.91))
const rebote=new T.DirectionalLight(0xdff6ff,1.03);rebote.position.set(1,.55,-1);scene.add(rebote)
const mesa=new T.Group(),carga=new T.Group(),origen=new T.Group()
scene.add(origen);origen.add(mesa,carga)
const tabla={node:carga},modelos=[],macetas=[]
function textura(w,h,pintar){
 const c=document.createElement('canvas');c.width=w;c.height=h
 pintar(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 return tex
}
const fondo=textura(1024,768,(g,w,h)=>{
 const grad=g.createLinearGradient(0,0,w,h)
 grad.addColorStop(0,'#f8f5d7');grad.addColorStop(.46,'#e3efdf');grad.addColorStop(1,'#a3bea3')
 g.fillStyle=grad;g.fillRect(0,0,w,h)
 g.filter='blur(14px)'
 for(let i=0;i<115;i++){
  g.fillStyle=i%3?'#74945a30':'#fcffe756'
  g.beginPath();g.arc(azar(4,i)*w,390+azar(2,i)*415,20+azar(6,i)*74,0,2*PI);g.fill()
 }
 g.filter='blur(6px)'
 for(const x of [100,462,866]){
  g.fillStyle='#6d887c44';g.fillRect(x,-40,16,850)
  g.fillStyle='#fffde677';g.fillRect(x+16,-40,6,850)
 }
 g.fillStyle='#8c9c8655';g.fillRect(-30,299,1130,12)
 g.fillStyle='#fffef299';g.fillRect(-30,310,1130,5)
 g.filter='blur(12px)'
 g.fillStyle='#fffee73d';g.beginPath();g.moveTo(0,0);g.lineTo(780,0);g.lineTo(0,590);g.fill()
})
scene.background=fondo
const veta=textura(1024,256,(g,w,h)=>{
 g.fillStyle='#d9b682';g.fillRect(0,0,w,h)
 for(let i=0;i<640;i++){
  const y=azar(5,i)*h
  g.strokeStyle=i%2?'#75472618':'#fff3d329';g.lineWidth=azar(2,i)*1.7
  g.beginPath();g.moveTo(0,y);g.bezierCurveTo(360,y+5*sin(i),565,y+11*cos(i),w,y);g.stroke()
 }
})
function pieza(padre,geo,color,x,y,z,extras={}){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.81,...extras}))
 m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;padre.add(m);return m
}
function caja(padre,x,y,z,w,h,d,color,radio=.005,map=null){
 return pieza(padre,new RoundedBoxGeometry(w,h,d,2,radio),color,x,y,z,{map})
}
for(let j=-2;j<=7;j++)caja(mesa,0,-.028,j*.207,3.5,.055,.205,0xfff9ee,.004,veta)
const bandeja=new T.Group();carga.add(bandeja)
caja(bandeja,0,-.018,0,1.18,.032,.39,0x34594a,.012)
for(const s of [-1,1]){
 caja(bandeja,0,.015,s*.183,1.18,.068,.023,0x446953,.008)
 caja(bandeja,s*.578,.02,0,.025,.08,.37,0x446953,.008)
 caja(bandeja,s*.58,.068,0,.032,.022,.22,0xb4844e,.009)
}
const oclusion=textura(128,128,g=>{
 const grad=g.createRadialGradient(64,64,12,64,64,64)
 grad.addColorStop(0,'#362215bc');grad.addColorStop(.49,'#36221553');grad.addColorStop(1,'#36221500');g.fillStyle=grad;g.fillRect(0,0,128,128)
})
function maceta(indice,clave,diametro,altura,color){
 const node=new T.Group();carga.add(node)
 const o={node,parent:tabla}
 const base=new T.Group();node.add(base);base.scale.setScalar(diametro/.24)
 const perfil=[[0,0],[.082,0],[.088,.005],[.111,.152],[.118,.154],[.12,.16],[.12,.187],[.117,.191],[.108,.191],[.107,.161],[0,.161]]
 pieza(base,new T.LatheGeometry(perfil.map(a=>new T.Vector2(...a)),64),color,0,0,0)
 const aro=(r,y,grosor,c)=>{pieza(base,new T.TorusGeometry(r,grosor,8,64),c,0,y,0).rotation.x=PI*.5}
 aro(.117,.156,.0022,color);aro(.088,.008,.002,color)
 if(indice===0||indice===3)for(let i=0;i<13;i++)aro(.089+.00166*i,.015+.0104*i,.0011,color)
 pieza(base,new T.CylinderGeometry(.106,.104,.014,48),0x513420,0,.168,0)
 const motas=new T.InstancedMesh(new T.DodecahedronGeometry(.004),new T.MeshStandardMaterial(),120)
 const q=new T.Object3D()
 for(let i=0;i<120;i++){
  const a=i*2.4,d=.10*Math.sqrt(azar(86,i))
  q.position.set(d*cos(a),.175,d*sin(a));q.scale.setScalar(.33+azar(97,i));q.rotation.x=a;q.updateMatrix()
  motas.setMatrixAt(i,q.matrix);motas.setColorAt(i,new T.Color(i%8?0x6a472e:0xcdb382))
 }
 base.add(motas)
 const sombra=new T.Mesh(new T.PlaneGeometry(.36,.36),new T.MeshBasicMaterial({map:oclusion,transparent:true,depthWrite:false}))
 sombra.position.y=.0003;sombra.rotation.x=-PI/2;base.add(sombra)
 const raiz=new T.Group(),semilla=821+indice
 if(clave==='pasto')pasto(raiz,semilla)
 else if(clave==='X001')planta(raiz,fichas[4],{pose:6.9,lod:1,semillaVisual:semilla,recorrido:true,macetaReal:true,corte:false})
 else{
  const ficha=cultivos.find(e=>e.clave===clave)
  const {m,parte}=tejer(ficha,6.85,0,1,semilla,0,false,true)
  m.montar(raiz);parte.montar(raiz)
 }
 const tam=new T.Box3().setFromObject(raiz).getSize(new T.Vector3())
 raiz.scale.setScalar(min(altura/tam.y,(indice===3?.68:.53)/max(tam.x,tam.z)))
 raiz.position.y=.173*diametro/.24;node.add(raiz)
 const caja=new T.Box3().setFromObject(raiz)
 node.userData.altura=caja.max.y
 node.userData.ancho=Math.max(.36,2*Math.max(Math.abs(caja.min.x),Math.abs(caja.max.x),Math.abs(caja.min.z),Math.abs(caja.max.z)))
 const b=prepararBrisa(raiz,semilla,clave==='X001')
 modelos.push({o,b,estados:motores.map(()=>({...b,aire:b.aire.clone(),forma:b.forma.clone(),piezas:b.piezas.map(p=>({...p})),giros:b.giros.slice()}))})
 macetas.push(node)
}
maceta(0,'O087',.224,.32,0xebb36f)
maceta(1,'O047',.25,.55,0xb75c3c)
maceta(2,'O003',.204,.30,0x659886)
maceta(3,'O076',.275,.46,0xf4d7a6)
maceta(4,'X001',.21,.21,0xc87e50)
maceta(5,'pasto',.272,.51,0xb55c36)
maceta(6,'O096',.25,.37,0x6b887a)
maceta(7,'O077',.24,.52,0xb47950)
let distancia,ancla,ancho,altura,escala,recorrido=0
const seleccionados=[0,5,2]
function ubicar(){
 const solo=$('planta').selectedIndex-1
 const grupo=(solo===-1&&modo!==2)||modo===3
 const seleccion=solo===-1?5:solo
 seleccionados[1]=seleccion
 seleccionados[0]=seleccion===0?1:0
 seleccionados[2]=seleccion===2?3:2
 mesa.visible=modo<2;bandeja.visible=modo===3
 macetas.forEach((maceta,i)=>{
  const sitio=seleccionados.indexOf(i)
  maceta.visible=grupo?sitio>=0:i===seleccion
  maceta.position.set(grupo?(sitio-1)*.398:0,0,grupo&&sitio===1?-.034:0)
 })
 distancia=+$('distancia').value
 $('metros').textContent=distancia.toFixed(1).replace('.',',')+' m'
 const d=doors.find(e=>e.id===($('zona').selectedIndex?'calle':'servicio'))
 ancla=new T.Vector3(d.x+distancia,.84,(d.zInicio+d.zFin)/2)
 origen.position.copy(ancla)
 sol.position.copy(ancla).add(new T.Vector3(-1.45,2.44,1.1));sol.target.position.copy(ancla)
 ctrl.inHand=modo>=2;ctrl.moving=modo===3?tabla:modo===2?modelos[seleccion].o:null
 const dimensiones=macetas[seleccion].userData
 escala=grupo?.355:dimensiones.altura*.5
 altura=grupo?.96:2.47*escala+.085
 ancho=grupo?1.47:dimensiones.ancho*1.13
 $('state').textContent=['Brisa ambiental','Paso junto al mesón','Traslado de una maceta','Traslado de tres macetas'][modo]
}
function simular(dt){
 tiempo+=dt
 for(const k in objetivos){
  const a=ctrl.actuators[k]
  a.t+=Math.sign(objetivos[k]-a.t)*min(dt*2.1,Math.abs(objetivos[k]-a.t))
 }
 const p=ctrl.player,t=tiempo%5.8,marcha=T.MathUtils.smoothstep(t,.2,.6)*(1-T.MathUtils.smoothstep(t,3.7,4.05))
 p.x=ancla.x;p.z=ancla.z+(modo===1?.36:modo===0?1.8:0)
 if(modo===1)p.x+=1.56*sin(tiempo*1.44)
 p.gait=modo>=2?marcha:0
 p.phase+=dt*p.gait*12.3
 if(modo>=2){
  // Recorrido de ida. Al volver al origen el motor ignora el salto.
  if(t<dt)recorrido=0
  recorrido+=1.84*marcha*dt
  p.z+=3.2-recorrido
  p.x+=.12*sin(1.6*t)*marcha
  p.yaw=.11*sin(1.6*t)*marcha
  const estado=!marcha?'Al detenerse':modo===3?'Caminando con la bandeja':'Caminando con la maceta'
  if($('state').textContent!==estado)$('state').textContent=estado
 }else p.yaw=0
 carga.position.set(.005*cos(p.phase)*p.gait,.007*sin(p.phase)*p.gait,0)
 carga.rotation.z=.006*cos(p.phase)*p.gait
 motores.forEach((motor,i)=>{
  motor.paso(dt,ctrl)
  for(const {o,estados} of modelos)if(o.node.visible)motor.aplicar(estados[i],o,aumento,+$('peso').value,+$('libertad').value)
 })
}
function pintar(){
 const w=stage.clientWidth,h=stage.clientHeight,l=comparar?2:1
 if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false)
 const W=w/l,H=h/l
 cam.aspect=W/H
 const d=max(altura,ancho/cam.aspect)/(.517*zoom)
 const foco=escala*(1+min(.47,(zoom-1)*.49))
 cam.position.copy(ancla).add(new T.Vector3(sin(giro)*d*cos(alto),foco+d*sin(alto),cos(giro)*d*cos(alto)))
 cam.lookAt(ancla.x,ancla.y+foco,ancla.z);cam.updateProjectionMatrix()
 renderer.setScissorTest(true)
 for(let j=0;j<l*l;j++){
  const i=comparar?j:perfil
  for(const {b,estados} of modelos){
   b.aire.copy(estados[i].aire);b.forma.copy(estados[i].forma);b.giros.set(estados[i].giros)
  }
  const x=j%l*W,y=(l-1-Math.floor(j/l))*H
  renderer.setViewport(x,y,W,H);renderer.setScissor(x,y,W,H)
  renderer.clear();renderer.render(scene,cam)
 }
}
function vista(){
 $('vistas').hidden=!comparar;$('single').hidden=comparar
 $('compare').setAttribute('aria-pressed',comparar)
 $('compare').querySelector('span').textContent=comparar?'Vista individual':'Comparar las 4'
 document.querySelector('.badge').textContent=String.fromCharCode(65+perfil)+' · '+perfiles[perfil].nombre
 Array.from($('profiles').children).forEach((b,i)=>b.classList.toggle('on',perfil===i&&!comparar))
 Array.from($('modes').children).forEach((b,i)=>b.classList.toggle('on',modo===i))
 $('pause').textContent=pausa?'▶ Seguir':'Ⅱ　Pausa'
 $('zoom').textContent=zoom>1?'− Alejar':'＋ Acercar'
 $('ampliar').textContent='Movimiento ×'+aumento
 $('ampliar').classList.toggle('on',aumento>1)
 for(const k in objetivos){
  $(k).setAttribute('aria-checked',!!objetivos[k])
  $(k).firstElementChild.innerHTML=(objetivos[k]?'Abierta':'Cerrada')+'<i></i>'
 }
 pintar()
}
perfiles.forEach((p,i)=>{
 const b=document.createElement('button'),letra=String.fromCharCode(65+i)
 b.innerHTML='<b>'+letra+'</b><div><strong>'+p.nombre+'</strong><em>'+descripciones[i]+'</em></div>'
 b.onclick=()=>{perfil=i;comparar=false;vista()}
 $('profiles').append(b)
 $('vistas').insertAdjacentHTML('beforeend','<div><span>'+letra+' · '+p.nombre+'</span></div>')
})
Array.from($('modes').children).forEach((b,i)=>b.onclick=()=>{modo=i;tiempo=0;recorrido=0;pausa=false;ubicar();vista()})
for(const k in objetivos)$(k).onclick=()=>{objetivos[k]=1-objetivos[k];pausa=false;vista()}
$('compare').onclick=()=>{comparar=!comparar;vista()}
$('pause').onclick=()=>{pausa=!pausa;vista()}
$('ampliar').onclick=()=>{aumento=4-aumento;pausa=false;vista()}
$('zoom').onclick=()=>{zoom=zoom>1?1:1.57;vista()}
for(const id of ['zona','planta','distancia'])$(id).oninput=()=>{

 ubicar();vista()
}
for(const id of ['peso','libertad']){
 const control=$(id)
 control.value=ajusteBrisa[id]
 const actualizar=()=>{$(id+'Valor').textContent=Math.round(+control.value*100)+' %'}
 control.oninput=()=>{actualizar();pausa=false;vista()}
 actualizar()
}
$('restablecer').onclick=()=>{
 for(const id of ['peso','libertad']){
  $(id).value=ajusteBrisa[id]
  $(id+'Valor').textContent=Math.round(ajusteBrisa[id]*100)+' %'
 }
 aumento=ajusteBrisa.aumento;zoom=1;giro=0;alto=.21;pausa=false;perfil=ajusteBrisa.perfil;comparar=false
 vista()
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
 if(!canvas.hasPointerCapture(e.pointerId))return
 giro-=e.movementX*.009;alto=T.MathUtils.clamp(alto+e.movementY*.006,.03,1.12);pintar()
}
canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.85,2.4);vista()}
window.addEventListener('resize',pintar)
ubicar();simular(.05);vista()
let anterior=performance.now()
function frame(t){
 const dt=min(.1,max(0,(t-anterior)/1000))
 if(!pausa&&dt>=(comparar?1/32:1/65)){simular(dt);pintar();anterior=t}
 if(pausa)anterior=t
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
