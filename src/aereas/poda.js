import * as T from 'three'
import {v,limpiar} from '../estudio/malla.js'
import {porClave} from '../vivero/catalogo.js'
import {afectado} from './ramas.js'
import {borde,radioTierra} from './interior.js'
import {follaje} from './follaje.js'
import {vaso,soporte} from './modelos.js'
import {cil} from '../estudio/taller.js'
import css from './poda.css'

export function crearPoda(ctx){
 const el=document.createElement('section')
 el.id='poda';el.hidden=true;el.tabIndex=-1;el.setAttribute('role','dialog');el.setAttribute('aria-label','Poda por tramos')
 el.innerHTML='<style>'+css+'</style><header><b>PODA POR TRAMOS</b><h2></h2><em></em></header><button class="fin">Salir　×</button>'+
 '<i></i><aside><strong></strong><div class="guia">Apunta a una hoja o tallo y haz clic para fijar el corte.</div>'+
 '<div class="mandos"><button data-paso="-1">‹</button><span></span><button data-paso="1">›</button></div>'+
 '<input type="range" aria-label="Nudo de corte" step="1"><output aria-live="polite"></output>'+
 '<div class="acciones"><button class="soltar">Soltar</button><button class="corte">✂　Cortar　E</button></div></aside>'+
 '<footer>Arrastra para girar　 ·　 Rueda para acercar　 ·　 Mayús + arrastre para desplazar　 ·　 Clic derecho para salir</footer>'
 document.body.append(el)
 const q=k=>el.querySelector(k),rango=q('input'),ray=new T.Raycaster(),centro=v()
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.005,20)
 scene.background=new T.Color(0x214f46)
 const sol=new T.DirectionalLight(0xfff0d8,2.15)
 sol.position.set(-2,4,3);scene.add(sol,new T.HemisphereLight(0xfffae7,0x93897e,1.94))
 const marca=new T.Mesh(new T.SphereGeometry(.010,16,10),new T.MeshBasicMaterial({color:0xffedba,depthTest:false}))
 marca.renderOrder=9;scene.add(marca)
 let datos,grupo,hojas,original,angulo,inclinacion,distancia,drag,fijo,sel,retomar,sucio
 const abrir=(p,modelo,config,altura)=>{
  if(datos||ctx.enModal)return
  retomar=!!document.pointerLockElement
  ctx.modal(true);datos={p,modelo,config,altura};el.hidden=false;el.focus()
  q('h2').textContent=porClave.get(p.clave).nombre
  q('em').textContent=modelo.nombre+' · '+(modelo.pared?'Pared':'Techo')
  angulo=.31;inclinacion=.135
  montar(true)
 }
 function montar(inicio){
  if(grupo){grupo.removeFromParent();limpiar(grupo)}
  const {p,modelo:m,config,altura}=datos
  grupo=new T.Group();scene.add(grupo)
  vaso(grupo,m);soporte(grupo,config,m,m.pared?.56:.76)
  cil(grupo,0x593c28,0,borde(m.h)-.005,0,radioTierra(m.r),.01,radioTierra(m.r)-.005)
  hojas=follaje(p,m.r,altura,m.pared,true)
  hojas.g.position.y=borde(m.h);grupo.add(hojas.g)
  original=hojas.mesh.geometry.attributes.color.array.slice()
  if(inicio){
   const box=new T.Box3().setFromObject(hojas.g)
   box.expandByPoint(v(0,m.h+.14,0));box.getCenter(centro)
   distancia=Math.max(.73,box.getSize(v()).length())*2.16
  }
  fijo=sel=drag=null;marcar(null)
 }
 function marcar(r,k){
  sucio=true
  const color=hojas.mesh.geometry.attributes.color
  color.array.set(original);color.needsUpdate=true
  marca.visible=!!r;q('i').hidden=!r
  el.classList.toggle('elegida',!!r);el.classList.toggle('fijada',!!fijo)
  if(!r){
   sel=null;q('strong').textContent='Elige una rama'
   q('.guia').textContent='Apunta a una hoja o tallo. Haz clic para fijar el corte.'
   return
  }
  const min=r.padre==null?3:1,max=r.puntos.length-2
  if(max<min)return marcar(null)
  k=T.MathUtils.clamp(k,min,max)
  sel={r,k}
  marca.position.copy(r.puntos[k]);marca.position.y+=hojas.g.position.y
  const salmon=new T.Color(0xffad84),c=new T.Color()
  let n=0,l=0
  for(const t of hojas.tramos)if(afectado(t.rama,t.n,r.id,k)){
   n++;l+=v().copy(t.rama.puntos[t.n]).distanceTo(t.rama.puntos[t.n-1])
   for(let i=t.ini;i<t.fin;i++){
    c.fromBufferAttribute(color,i).lerp(salmon,.73)
    color.setXYZ(i,c.r,c.g,c.b)
   }
  }
  rango.min=min;rango.max=max;rango.value=k
  q('strong').textContent='Rama '+(r.id+1)+(r.padre!=null?' · Lateral':'')
  q('.guia').textContent=fijo?'Se retirará solo la parte en color durazno.':'Clic para fijar este punto.'
  q('span').textContent='Nudo '+k+' de '+max
  q('output').textContent=n+' tramo'+(n===1?'':'s')+' · '+Math.round(l*100)+' cm en total'
 }
 function apuntar(e){
  ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)
  const hit=ray.intersectObject(grupo,true)[0]
  let t=hit?.object===hojas.mesh&&hojas.tramos.find(t=>hit.faceIndex>=t.cara&&hit.faceIndex<t.hasta)
  if(!t&&!hit){
   let d=15
   for(const a of hojas.tramos){
    const pt=v().copy(a.rama.puntos[a.n]);pt.y+=hojas.g.position.y;pt.project(cam)
    const z=Math.hypot((1+pt.x)*innerWidth/2-e.clientX,(1-pt.y)*innerHeight/2-e.clientY)
    if(z<d){d=z;t=a}
   }
  }
  if(t&&sel?.r===t.rama&&sel.k===t.n-1)return
  if(t||sel)marcar(t?.rama,t?.n-1)
 }
 function mover(paso){
  if(!sel)return
  fijo=true;marcar(sel.r,sel.k+paso)
 }
 function cortar(){
  if(!fijo||!sel)return
  const {p}=datos
  const r=ctx.viveroAccion({tipo:'podar',id:p.id,lugar:p.lugar,rama:sel.r.id,nudo:sel.k})
  if(!r.ok){q('.guia').textContent=r.mensaje;return}
  ctx.sonido('hoja');datos.p=ctx.juego.leer().vivero.plantas[p.lugar]
  montar(false);ctx.guardar()
  q('strong').textContent='Corte listo'
  q('.guia').textContent='El resto va al compost. Puedes elegir otra rama.'
 }
 function cerrar(){
  if(!datos)return
  grupo.removeFromParent();limpiar(grupo);grupo=hojas=original=datos=drag=sel=null
  el.hidden=true;ctx.modal(false)
  if(retomar)try{ctx.canvas.requestPointerLock?.()?.catch?.(()=>{})}catch{}
 }
 const soltar=()=>{fijo=false;marcar(null)}
 q('.fin').onclick=cerrar;q('.soltar').onclick=soltar;q('.corte').onclick=cortar
 rango.oninput=()=>mover(+rango.value-sel.k)
 el.querySelectorAll('[data-paso]').forEach(x=>x.onclick=()=>mover(+x.dataset.paso))
 el.oncontextmenu=e=>{e.preventDefault();cerrar()}
 el.onpointerdown=e=>{
  if(e.button||e.target!==el)return
  el.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,dist:0}
 }
 el.onpointermove=e=>{
  if(drag){
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   drag.x=e.clientX;drag.y=e.clientY;drag.dist+=Math.hypot(dx,dy)
   if(e.shiftKey)centro.y+=dy*distancia/innerHeight*.57
   else{angulo-=dx*.009;inclinacion=T.MathUtils.clamp(inclinacion+dy*.007,-1.47,1.47)}
   sucio=true
  }else if(!fijo&&e.target===el)apuntar(e)
 }
 el.onpointerup=e=>{
  if(drag&&drag.dist<5){fijo=false;sel=null;apuntar(e);if(sel)mover(0);else soltar()}
  drag=null
 }
 el.onpointercancel=()=>{drag=null}
 el.onwheel=e=>{
  e.preventDefault()
  const siguiente=T.MathUtils.clamp(distancia*Math.exp(e.deltaY*.001),.26,8)
  if(sel)centro.y+=(marca.position.y-centro.y)*Math.max(0,1-siguiente/distancia)
  distancia=siguiente;sucio=true
 }
 window.addEventListener('keydown',e=>{
  if(!datos)return
  e.stopImmediatePropagation()
  if(e.code==='Tab')return
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){
   e.preventDefault();mover(['ArrowLeft','ArrowDown'].includes(e.code)?-1:1)
  }
  if(e.repeat)return
  if(e.code==='Escape')cerrar()
  if(e.code==='KeyE'||e.code==='Enter'&&e.target===el){e.preventDefault();cortar()}
  if(e.code==='KeyQ')soltar()
 },true)
 function dibujar(){
  if(!datos)return false
  if(!sucio&&cam.aspect===innerWidth/innerHeight)return true
  sucio=false;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
  cam.position.setFromSphericalCoords(distancia/Math.min(1,cam.aspect),medioPi-inclinacion,angulo).add(centro)
  cam.lookAt(centro);cam.updateMatrixWorld()
  marca.scale.setScalar(Math.max(.3,distancia*.39))
  const pos=marca.position.clone().project(cam)
  q('i').style.left=(1+pos.x)*50+'%';q('i').style.top=(1-pos.y)*50+'%'
  ctx.renderer.render(scene,cam);return true
 }
 const medioPi=Math.PI/2
 return {abrir,cerrar,dibujar,get abierta(){return !!datos}}
}
