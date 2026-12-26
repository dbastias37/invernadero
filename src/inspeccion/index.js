import {factorRaiz} from '../jardineras/catalogo.js'
import {raton} from '../menu/raton.js'
import * as T from 'three'
import {v} from '../estudio/malla.js'
import {catalogo} from '../vivero/catalogo.js'
import {crearOptica} from './optica.js'
import {lectura} from './estado.js'
import {modelo} from './modelo.js'
import estilo from './estilo.css'

const acotar=T.MathUtils.clamp
const boton=(id,nombre)=>'<button type="button" data-ir="'+id+'">'+nombre+'</button>'
function interfaz(){
 const el=document.createElement('section')
 el.id='lupaBotanica';el.tabIndex=-1;el.hidden=true
 el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','nombreLupa')
 el.innerHTML='<style>'+estilo+'</style><header><div class="linea">Inspección botánica</div><h2 id="nombreLupa"></h2><div class="latino"></div></header>'+
  '<button type="button" class="vidrio salir" aria-label="Salir de la inspección">Salir <span aria-hidden="true">✕</span></button>'+
  '<i class="diana"></i><aside aria-live="polite"><strong></strong><div class="aviso"></div><div class="dato"></div></aside>'+
  '<nav class="vidrio" aria-label="Enfocar zona">'+boton('planta','Planta')+boton('hoja','Haz')+boton('enves','Envés')+boton('suelo','Tierra')+boton('foco','Indicios')+'</nav>'+
  '<div class="aumento vidrio"><button type="button" data-z="1.32" aria-label="Alejar">−</button><output></output><button type="button" data-z=".76" aria-label="Acercar">+</button></div><footer></footer>'
 document.body.append(el)
 return el
}

export function crearInspeccion(ctx){
 const {renderer,canvas,ctrl,prefs}=ctx
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.001,10)
 const luz=new T.DirectionalLight(0xfff0ce,2.1)
 luz.position.set(-1,2,1);scene.add(luz,new T.HemisphereLight(0xfffaef,0xab967d,1.97))
 const el=interfaz(),q=k=>el.querySelector(k)
 const botones=Array.from(el.querySelectorAll('[data-ir]'))
 const cursor=new T.Vector2(),ray=new T.Raycaster(),centro=v(),destino=v()
 let optica,muestra,estado,zona,actualizar=false,ultimo=0,anterior=0,distancia,tiempo=0
 let alto=0,objetivo=0,angulo=0,elevacion=0,azimut=0,inclinar=0,profundidad=0
 let anchoLienzo,altoLienzo,retomar=false,moverFoco
 const gestos=new Map()
 const limite=()=>Math.min(1,innerWidth/innerHeight)
 const radianes=a=>acotar(a,-1.53,1.53)
 const zoom=()=>muestra.vistas.planta.ancho/alto
 function rotular(id){
  zona=id
  const [titulo,aviso]=estado.textos[id]
  q('aside strong').textContent=titulo
  q('.aviso').textContent=aviso
  const {c,agua,estres,e,intensidad}=estado
  const aguaTxt=agua==null?'':'Agua '+Math.round(agua)+' %'
  q('.dato').textContent=estado.exposicion?'Exhibición · '+estado.exposicion:
   id==='suelo'&&!e.aerea?[aguaTxt,c.aire!=null?'Aire '+Math.round(c.aire)+' %':'',c.ph!=null?'pH '+c.ph.toFixed(1):''].filter(Boolean).join('  ·  '):
   id==='foco'?'Intensidad '+Math.round(intensidad)+' %  ·  Estrés '+Math.round(estres)+' %':
    [aguaTxt,'Estrés '+Math.round(estres)+' %','Salud '+Math.round(estado.p.salud??100)+' %'].filter(Boolean).join('  ·  ')
  for(const b of botones)b.setAttribute('aria-pressed',String(b.dataset.ir===id))
 }
 function ir(id,ya=false){
  const vista=muestra.vistas[id]
  if(!vista)return
  rotular(id)
  muestra.planta.visible=id!=='suelo'
  if(muestra.plaga)muestra.plaga.base.visible=id!=='suelo'
  destino.copy(vista.centro)
  objetivo=vista.ancho
  const {x,y,z}=vista.normal
  azimut=angulo+Math.atan2(Math.sin(Math.atan2(x,z)-angulo),Math.cos(Math.atan2(x,z)-angulo))
  inclinar=radianes(Math.asin(acotar(y,-1,1)))
  if(ya){centro.copy(destino);alto=objetivo;angulo=azimut;elevacion=inclinar}
  profundidad=0;moverFoco=null;actualizar=true
 }
 let programada=false
 function preparar(){
  if(optica||programada||!window.requestIdleCallback)return
  programada=true
  window.requestIdleCallback(()=>{
   programada=false
   if(optica||document.hidden||renderer.getContext().isContextLost())return
   optica=crearOptica(renderer)
   optica.preparar()
  })
 }
 function abrir({p,titular=p,r,exposicion}){
  if(muestra||ctx.enModal||!p)return
  retomar=document.pointerLockElement===canvas
  ctx.modal(true)
  try{
   estado=lectura(p,titular)
   const a=ctx.vivero.lugares.espacios.get(p.lugar)
   if(a?.ancla)estado.ancla=a.ancla
   const ritmo=a?.o.jardin?factorRaiz(ctx.juego.leer().vivero,p.lugar):1
   if(ritmo<1)estado.textos.suelo[1]='Raíces compartidas · Crece al '+Math.round(ritmo*100)+' %. '+estado.textos.suelo[1]
   if(a?.radio)Object.assign(estado,{radioReal:a.radio,altura:a.altura,pared:a.pared})
   if(exposicion){
    estado.exposicion=exposicion
    for(const [k,info]of Object.entries(estado.textos))info[1]=k==='suelo'?'Esta muestra no tiene mediciones de cultivo.':'Ejemplar de exhibición.'
   }
   optica??=crearOptica(renderer);scene.background=optica.fondo
   muestra=modelo(estado,r)
   scene.add(muestra.grupo)
   q('h2').textContent=estado.e.nombre
   q('.latino').textContent=estado.e.latin||estado.e.formas[p.variante||0]
   q('[data-ir=planta]').textContent=estado.nombre
   q('[data-ir=suelo]').textContent=estado.base
   const carnosa=estado.e.roca||estado.e.clave==='X001'
   q('[data-ir=hoja]').textContent=carnosa?'Frente':'Haz'
   q('[data-ir=enves]').textContent=carnosa?'Dorso':'Envés'
   if(carnosa){
    estado.textos.hoja[0]='Superficie'
    estado.textos.enves[0]='Dorso'
   }
   for(const b of botones)b.hidden=!muestra.vistas[b.dataset.ir]||p.edad<1.3&&['hoja','enves'].includes(b.dataset.ir)
   q('footer').textContent=matchMedia('(pointer:coarse)').matches?'Toca para enfocar  ·  Arrastra para girar  ·  Pellizca para ampliar':
    'Clic para enfocar  ·  Arrastra para girar  ·  Rueda para ampliar  ·  Clic derecho para salir'
   if(ctx.prefs?.ayudas&&!ctx.tactil){
    const mouse=k=>raton(ctx.prefs.quieto,k)
    q('footer').innerHTML=mouse('clic')+'Enfocar　'+mouse('libre')+'Arrastrar para girar　'+mouse('rueda')+'Ampliar　'+mouse('derecho')+'Salir'
   }
   el.hidden=false;el.focus({preventScroll:true})
   ir('planta',true)
   tiempo=ultimo=anterior=0
  }catch(error){
   console.error(error);cerrar(false);ctx.avisar('No se pudo ampliar este ejemplar.')
  }
 }
 function cerrar(volver=true){
  gestos.clear();el.hidden=true
  muestra?.destruir();muestra=estado=null
  optica?.soltar();moverFoco=null
  ctx.modal(false)
  if(volver&&retomar&&!document.pointerLockElement){
   try{canvas.requestPointerLock?.()?.catch?.(()=>{})}catch{}
  }
  retomar=false
 }
 // La mira de la campaña resuelve alvéolo, bancal y ejemplar del cuenco.
 function elegir(h=ctx.hit()){
  if(ctx.util||ctrl.moving||ctrl.turning||ctx.enModal)return
  const k=ctx.huerto.zona(h)
  const titular=k&&ctx.juego.leer().vivero.plantas[k]
  if(titular){
   if(ctx.datos.cuidados?.observacion?.id===titular.id)return
   return {p:ctx.huerto.ejemplar(h),titular,r:ctx.vivero.lugares.espacios.get(k)?.r}
  }
  if(h?.hit?.distance<=2.86&&h.o?.cultivo){
   for(let a=h.hit.object;a;a=a.parent)if(a.userData.especie&&a.userData.pose!=null){
    const u=a.userData,e=catalogo.find(e=>e.id===u.especie)
    if(e)return {p:{clave:e.clave,edad:u.pose,variante:u.variante||0,semillaVisual:u.semillaVisual},exposicion:u.fase==='vitrina'?'Vitrina':'Pedido'}
   }
  }
  if(h===ctx.hit()&&ctx.cuidados?.ejemplar){
   const p=ctx.cuidados.ejemplar()
   if(p)return {p,r:.087}
  }
 }
 function apuntar(x,y){
  cursor.set(x/innerWidth*2-1,1-y/innerHeight*2)
  ray.setFromCamera(cursor,cam)
  ray.near=cam.near;ray.far=cam.far
  return ray.intersectObject(muestra.grupo,true).find(h=>{
   for(let o=h.object;o;o=o.parent)if(!o.visible)return false
   return true
  })
 }
 function enfocar(x,y){
  const h=apuntar(x,y)
  if(!h)return
  destino.copy(h.point)
  let id=h.object.userData.zona
  if(!id){
   const a=h.object.geometry.attributes.color,j=h.face.a
   id=estado.p.edad<1.3?'tejido':h.uv?.y>0?(h.normal?.y<0?'enves':'hoja'):
    a&&a.getX(j)>a.getY(j)*1.45&&estado.p.edad>4?'flor':'tejido'
  }
  rotular(id)
  ampliar(.56)
  if(!prefs.quieto){
   const d=q('.diana');d.classList.remove('pulso');void d.offsetWidth;d.classList.add('pulso')
  }
 }
 function ampliar(k,x,y){
  if(x!=null&&k<1){
   const h=apuntar(x,y)
   if(h)destino.lerp(h.point,1-k)
  }
  objetivo=acotar(objetivo*k,Math.min(.00027,muestra.ancho*.14,(muestra.vistas.foco?.ancho??Infinity)*.25)||.0001,Math.max(muestra.r*2.8,muestra.ancho*2.9))
  profundidad=0;moverFoco=null;actualizar=true
 }
 function girar(x,y){
  azimut-=x*5.4/Math.min(innerWidth,innerHeight)
  inclinar=radianes(inclinar+y*4.1/Math.min(innerWidth,innerHeight))
  profundidad=0;moverFoco=null;actualizar=true
 }
 const separacion=()=>{const [a,b]=gestos.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 el.addEventListener('pointerdown',e=>{
  if(e.button===2){e.preventDefault();cerrar();return}
  if(e.button!==0||e.target.closest('button,nav,.aumento'))return
  e.preventDefault();el.setPointerCapture?.(e.pointerId)
  gestos.set(e.pointerId,{x:e.clientX,y:e.clientY,d:0})
  if(gestos.size>=2)for(const a of gestos.values())a.d=20
 })
 el.addEventListener('pointermove',e=>{
  const a=gestos.get(e.pointerId),x=e.clientX,y=e.clientY
  if(!a){
   if(!gestos.size&&e.pointerType==='mouse'&&e.target===el)moverFoco=[x,y]
   return
  }
  const dx=x-a.x,dy=y-a.y,previa=gestos.size===2?separacion():0
  a.d+=Math.hypot(dx,dy);a.x=x;a.y=y
  if(previa>0)ampliar(previa/Math.max(1,separacion()))
  else if(a.d>3)girar(dx,dy)
 })
 el.addEventListener('pointerup',e=>{
  const a=gestos.get(e.pointerId)
  gestos.delete(e.pointerId)
  if(a&&a.d<=3)enfocar(e.clientX,e.clientY)
 })
 for(const tipo of ['lostpointercapture','pointercancel'])el.addEventListener(tipo,e=>gestos.delete(e.pointerId))
 el.addEventListener('contextmenu',e=>{e.preventDefault();if(muestra)cerrar()})
 el.addEventListener('wheel',e=>{
  e.preventDefault();e.stopPropagation()
  ampliar(Math.exp(acotar(e.deltaY*(e.deltaMode?.036:.0018),-.5,.5)),e.clientX,e.clientY)
 },{passive:false})
 el.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||!muestra)return
  if(b.dataset.ir)ir(b.dataset.ir)
  else if(b.dataset.z)ampliar(+b.dataset.z)
  else cerrar()
 })
 window.addEventListener('keydown',e=>{
  if(!muestra)return
  e.stopImmediatePropagation()
  if(e.code==='Escape'){e.preventDefault();cerrar();return}
  if(e.code==='Tab'){
   const lista=[...el.querySelectorAll('button:not([hidden])')],i=lista.indexOf(document.activeElement)
   lista[(i+(e.shiftKey?-1:1)+lista.length)%lista.length].focus();e.preventDefault();return
  }
  if(e.key==='+'||e.key==='=')ampliar(.82)
  if(e.key==='-')ampliar(1.22)
  if(e.key==='0')ir('planta')
  if(e.key.startsWith('Arrow'))girar(e.key==='ArrowLeft'?-19:e.key==='ArrowRight'?19:0,e.key==='ArrowUp'?-14:e.key==='ArrowDown'?14:0)
 },true)
 function dibujar(now){
  if(!muestra)return false
  const dt=acotar((now-anterior)*.001,0,.08);anterior=now
  const {width,height}=canvas
  if(anchoLienzo!==width||altoLienzo!==height){anchoLienzo=width;altoLienzo=height;actualizar=true}
  if(!actualizar&&moverFoco&&now-ultimo>38){
   const h=apuntar(...moverFoco)
   moverFoco=null
   const pos=h?-cam.worldToLocal(h.point.clone()).z-distancia:0
   if(Math.abs(pos-profundidad)>alto*.012){profundidad=pos;actualizar=true}
  }
  const animada=muestra.plaga?.animar&&muestra.plaga.base.visible&&!prefs.quieto
  if(!actualizar&&(!animada||now-ultimo<1000/24))return true
  tiempo+=Math.min(.11,(now-ultimo)/1000);ultimo=now
  const k=prefs.quieto?1:1-Math.exp(-dt*16)
  angulo+=(azimut-angulo)*k;elevacion+=(inclinar-elevacion)*k
  centro.lerp(destino,k)
  alto*=Math.pow(objetivo/alto,k)
  actualizar=Math.abs(angulo-azimut)+Math.abs(elevacion-inclinar)+Math.abs(1-alto/objetivo)+centro.distanceTo(destino)/objetivo>.0006
  const span=alto/limite()
  distancia=span/(2*Math.tan(cam.fov*Math.PI/360))
  cam.aspect=innerWidth/innerHeight
  cam.near=Math.max(.000001,distancia-span*(zona==='foco'?.26:zona==='enves'||zona==='hoja'||zona==='suelo'?.58:1.53))
  cam.far=distancia+Math.max(3*span,muestra.r*3,muestra.ancho*2)
  cam.updateProjectionMatrix()
  cam.position.setFromSphericalCoords(distancia,Math.PI/2-elevacion,angulo).add(centro)
  cam.lookAt(centro);cam.updateMatrixWorld()
  if(animada)muestra.plaga.animar(tiempo)
  const texto=zoom().toFixed(zoom()<.1?2:1).replace(/\.0$/,'').replace('.',',')+'×'
  if(q('output').textContent!==texto)q('output').textContent=texto
  optica.dibujar(scene,cam,distancia+profundidad,span*(zoom()<1.4?1.5:.86))
  return true
 }
 return {elegir,abrir,dibujar,preparar,get abierta(){return !!muestra},salir(){if(muestra)cerrar(false)},
  get vista(){return {zona,alto,angulo,elevacion,profundidad,centro:centro.toArray()}}}
}
