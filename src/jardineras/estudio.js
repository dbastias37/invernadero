import * as T from 'three'
import {modelo} from './modelos.js'
import {macetas} from './catalogo.js'
import {crearLecho} from './lecho.js'
import {segundosVertido,volumenJardin} from './sustrato.js'
import {caida} from '../huerto/gestos.js'
import {curva,clamp,limpiar,limitesVisibles,v} from '../estudio/malla.js'
import {sacoFlexible} from '../sacos.js'
import {tejido} from '../vivero/tejido.js'
import {porClave} from '../vivero/catalogo.js'
import {reflejos} from '../materiales/mapas.js'

const $=id=>document.getElementById(id),canvas=document.querySelector('canvas')
const lados=[...document.querySelectorAll('[data-j]')]
const texto=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s}
const marcar=(b,on)=>b.setAttribute('aria-pressed',String(on))
const juego=new T.Scene(),camara=new T.OrthographicCamera(-1,1,1,-1,.01,20)
let r
try{r=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}
catch(error){$('aviso').hidden=false;throw error}
r.setPixelRatio(Math.min(2,devicePixelRatio))
r.shadowMap.enabled=true
r.shadowMap.type=T.PCFSoftShadowMap
r.shadowMap.autoUpdate=false
juego.environment=reflejos()
juego.environmentIntensity=.46
const luz=new T.DirectionalLight(0xfff5df,2.1)
luz.position.set(-1.7,5,2.1)
luz.castShadow=true
luz.shadow.mapSize.set(1024,1024)
Object.assign(luz.shadow.camera,{left:-1.32,right:1.32,bottom:-1.3,top:1.6,near:1,far:12})
luz.shadow.camera.updateProjectionMatrix()
luz.shadow.bias=-.00023;luz.shadow.normalBias=.0015
const relleno=new T.DirectionalLight(0xfff3e3,.75)
relleno.position.set(2,3,-1)
juego.add(new T.HemisphereLight(0xfffcf4,0xf0dfbf,1.05),luz,relleno)
function plano(w,d,y,material){
 const o=new T.Mesh(new T.PlaneGeometry(w,d),material)
 o.rotation.x=-Math.PI/2;o.position.y=y;juego.add(o)
 return o
}
const proyectada=plano(12,12,-.002,new T.ShadowMaterial({color:0x405035,opacity:.16}))
proyectada.receiveShadow=true
const sombra=document.createElement('canvas')
sombra.width=512;sombra.height=256
const c=sombra.getContext('2d')
for(const [radio,alpha] of [[27,.27],[8,.27],[3,.17]]){
 c.filter='blur('+radio+'px)';c.fillStyle='rgba(58,39,23,'+alpha+')';c.fillRect(70,62,372,132)
}
const contacto=plano(1.26,.63,0,new T.MeshBasicMaterial({map:new T.CanvasTexture(sombra),transparent:true,depthWrite:false}))

const bolsa=new T.Group(),papel=new T.Group()
sacoFlexible(papel,{ancho:.171,alto:.219,fondo:.092,abertura:1,nivel:1,cantidad:'10 litros',detalle:'Tierra de hojas'})
bolsa.add(papel);juego.add(bolsa)
bolsa.traverse(o=>{o.castShadow=false})
const chorro=new T.Group(),verter=caida(chorro)
const granos=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:1}),150)
const pose=new T.Object3D()
granos.frustumCulled=false
for(let i=0;i<granos.count;i++)granos.setColorAt(i,new T.Color([0x593722,0x855331,0x492819,0x90633c,0x58341f][i%5]))
chorro.add(granos);juego.add(chorro)
const flor=tejido(porClave.get('O001'),{semillaVisual:71,pose:6.85,variante:0,lod:1,estres:0,recorrido:true},true)
const caja=limitesVisibles(flor).getSize(v())
flor.scale.setScalar(Math.min(.3/caja.x,.34/caja.y,.29/caja.z))
juego.add(flor)

for(const m of macetas)$('modelo').add(new Option(m.nombre+' · '+m.material,m.i))
$('modelo').value='19'
let m,g,tierra,panel=false,conFlor=false,comparar=false,origen=0
let yaw=.19,elev=.94,zoom=1,ancho,alto,vertical
const inicio=.24,fin=inicio+segundosVertido,alisar=fin+.32,duracion=alisar+.65
let tiempo=inicio+.12,activo=!matchMedia('(prefers-reduced-motion: reduce)').matches,previo=0,pendiente=false
const nombre=['la izquierda','el centro','la derecha']
const formato=new Intl.NumberFormat('es-CL',{minimumFractionDigits:1,maximumFractionDigits:1})

function modeloActual(){
 if(g){juego.remove(g);limpiar(g)}
 m=macetas[+$('modelo').value]
 const f={id:1,maceta:m.i,panel:panel?1:null}
 g=modelo(f).g
 tierra=crearLecho(g,f)
 juego.add(g)
 contacto.material.opacity=m.forma==='patas'?.36:1
 r.shadowMap.needsUpdate=true
 pedir()
}
function ajustar(){
 ancho=canvas.clientWidth;alto=canvas.clientHeight;vertical=matchMedia('(max-width:640px)').matches
 r.setSize(ancho,alto,false)
 pedir()
}
function camaraEn(w,h){
 const aspecto=w/h,amplitud=Math.max((comparar?1.39:1.31)/aspecto,panel?1.52:comparar?1.07:1.005)/zoom
 const d=amplitud*.5,b=d*aspecto
 Object.assign(camara,{left:-b,right:b,top:d,bottom:-d})
 const centro=v(0,panel?m.h+.48:m.h*.62+.054,panel?-.078:0)
 if(vertical&&comparar)centro.x=-.048
 camara.position.setFromSphericalCoords(3,Math.PI/2-elev,yaw).add(centro)
 camara.lookAt(centro);camara.updateProjectionMatrix();camara.updateMatrixWorld()
}
function enfocar(){
 zoom=1;yaw=.19;elev=panel?1.12:.94;marcar($('cenital'),false);pedir()
}
function mostrarFlujo(j){
 const signo=j===0?1:-1,x=(j-1)*.298,t=tiempo
 const u=curva(t,0,inicio)*(1-curva(t,fin,alisar))
 bolsa.visible=u>0
 chorro.visible=t>inicio-.015&&t<fin
 if(!bolsa.visible)return
 bolsa.position.set(x+.024*signo,m.h+.203+.62*(1-u),-.066)
 bolsa.rotation.set(-.72,.04,signo*(1.49+.61*u+.021*Math.sin(t*17)))
 papel.position.set(.056*signo,-.205,0)
 if(!chorro.visible)return
 const origen=bolsa.position,destino=v(x,tierra.altura(j),0)
 verter(true,origen,destino,t)
 for(let i=0;i<granos.count;i++){
  const k=(i*.618034+t*(2.1+(i%7)*.092))%1
  const a=i*2.4,tam=.0017+.00047*(i%7)
  if(i<120){
   pose.position.lerpVectors(origen,destino,k)
   pose.position.y+=k*(1-k)*(origen.y-destino.y)*.84
   const radio=.008+.0017*(i%9)
   pose.position.x+=Math.sin(a)*radio
   pose.position.z+=Math.cos(a)*radio
  }else{
   const d=(.017+.008*(i%5))*k
   pose.position.set(x+Math.sin(a)*d,destino.y+.083*k*(1-k),Math.cos(a)*d)
  }
  pose.rotation.set(i+k*3,a,2*k)
  pose.scale.set(tam,tam*1.5,tam*.8);pose.updateMatrix()
  granos.setMatrixAt(i,pose.matrix)
 }
 granos.instanceMatrix.needsUpdate=true
}
function dibujar(){
 const nivel=clamp((tiempo-inicio)/segundosVertido),ml=Math.round(nivel*volumenJardin)
 const llano=curva(tiempo,alisar,duracion),terminado=tiempo>=duracion
 const w=comparar&&!vertical?ancho/3:ancho,h=comparar&&vertical?alto/3:alto
 camaraEn(w,h)
 proyectada.visible=!comparar||!panel
 r.setScissorTest(true)
 for(const j of comparar?[0,1,2]:[origen]){
  const x=comparar&&!vertical?j*w:0,y=comparar&&vertical?(2-j)*h:0
  r.setScissor(x,y,w,h);r.setViewport(x,y,w,h)
  tierra.pintar(ml,j,llano)
  mostrarFlujo(j)
  const ver=conFlor&&terminado
  if(flor.visible!==ver||ver&&comparar)r.shadowMap.needsUpdate=true
  flor.visible=ver
  flor.position.set((j-1)*.298,m.h-.023,0)
  r.render(juego,camara)
 }
 r.setScissorTest(false)
 texto('litros',formato.format(ml/1000)+' / 9 L')
 texto('fase',terminado?conFlor?'Una planta':'Nivelada':tiempo>=fin?'Alisando':ml?'Vertiendo':'Preparando')
 const a=$('avance')
 a.value=Math.round(1000*tiempo/duracion)
 a.style.setProperty('--t',a.value/10+'%')
 a.setAttribute('aria-valuetext',$('fase').textContent+' · '+$('litros').textContent)
 texto('detalle',terminado?(conFlor?'Un Tagete francés ocupa un espacio. La tierra cubre la jardinera completa.':'Los tres espacios están al mismo nivel y listos para plantar.'):
  tiempo>=fin?'Una pasada de la mano nivela la tierra de extremo a extremo.':
  comparar?'El mismo volumen entra por tres puntos distintos. Compara el avance de la tierra.':
  'La tierra cae desde '+nombre[origen]+(origen===1?' y se reparte hacia ambos extremos.':' y avanza hasta el extremo opuesto.'))
}
function pedir(){
 if(!pendiente){pendiente=true;requestAnimationFrame(cuadro)}
}
function cuadro(ahora){
 pendiente=false
 if(activo){
  if(previo)tiempo=Math.min(duracion,tiempo+Math.min(.12,(ahora-previo)/1000)*Number($('ritmo').value))
  previo=ahora
  if(tiempo>=duracion)reproducir(false)
 }
 dibujar()
 if(activo)pedir()
}
function reproducir(on){
 activo=on;previo=0
 if(on&&tiempo>=duracion)tiempo=0
 $('play').setAttribute('aria-label',on?'Pausar':'Reproducir')
 $('play').querySelector('use').setAttribute('href',on?'#pausa':'#reproducir')
 pedir()
}
function elegir(j,tres=false){
 origen=j;comparar=tres
 for(const b of lados)marcar(b,!tres&&Number(b.dataset.j)===j)
 marcar($('tres'),tres)
 $('etiquetas').hidden=!tres
 document.body.classList.toggle('compara',tres)
 r.shadowMap.needsUpdate=true
 tiempo=0;reproducir(true)
}
for(const b of lados)b.onclick=()=>elegir(+b.dataset.j)
$('tres').onclick=()=>elegir(origen,!comparar)
$('panel').onclick=()=>{
 panel=!panel;marcar($('panel'),panel);modeloActual();enfocar()
}
$('plantar').onclick=()=>{
 conFlor=!conFlor;marcar($('plantar'),conFlor)
 $('plantar').querySelector('span').textContent=conFlor?'Ver solo tierra':'Ver con 1 planta'
 tiempo=duracion;reproducir(false)
}
$('modelo').onchange=modeloActual
$('play').onclick=()=>reproducir(!activo)
$('repetir').onclick=()=>{tiempo=0;reproducir(true)}
$('avance').oninput=e=>{tiempo=duracion*Number(e.target.value)/1000;reproducir(false)}
$('centrarVista').onclick=enfocar
$('cenital').onclick=()=>{
 if(elev>1.56)enfocar()
 else{yaw=0;elev=Math.PI/2-.0001;zoom=1;marcar($('cenital'),true);pedir()}
}
function acercar(factor){zoom=T.MathUtils.clamp(zoom*factor,.59,2.7);pedir()}
$('mas').onclick=()=>acercar(1.18)
$('menos').onclick=()=>acercar(1/1.18)
canvas.onwheel=e=>{e.preventDefault();acercar(Math.exp(-.001*e.deltaY))}
let dedo
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 dedo={x:e.clientX,y:e.clientY,yaw,elev,giro:false}
}
canvas.onpointermove=e=>{
 if(!dedo)return
 const dx=e.clientX-dedo.x,dy=e.clientY-dedo.y
 if(!dedo.giro&&Math.hypot(dx,dy)<4)return
 dedo.giro=true;yaw=dedo.yaw-dx*.008
 elev=T.MathUtils.clamp(dedo.elev+dy*.006,.24,1.565)
 marcar($('cenital'),false);pedir()
}
canvas.onpointercancel=()=>dedo=null
canvas.onpointerup=e=>{
 const click=dedo&&!dedo.giro;dedo=null
 if(!click)return
 const rect=canvas.getBoundingClientRect(),u=(e.clientX-rect.left)/ancho,t=(e.clientY-rect.top)/alto
 if(comparar)return elegir(Math.min(2,Math.floor(3*(vertical?t:u))))
 const rayo=new T.Raycaster()
 rayo.setFromCamera({x:2*u-1,y:1-2*t},camara)
 const q=rayo.ray.intersectPlane(new T.Plane(v(0,1,0),-m.h),v())
 if(q&&Math.abs(q.x)<.5&&Math.abs(q.z)<.21)elegir(q.x<-.149?0:q.x>.149?2:1)
}
window.onkeydown=e=>{
 if(e.target!==document.body)return
 if(e.code==='Space'){e.preventDefault();reproducir(!activo)}
 if(['1','2','3'].includes(e.key))elegir(+e.key-1)
}
new ResizeObserver(ajustar).observe(canvas)
modeloActual();ajustar()
for(const b of lados)marcar(b,+b.dataset.j===origen)
reproducir(activo)
