import {raton} from '../menu/raton.js'
import * as T from 'three'
import {v,limpiar,zonasPoda} from '../estudio/malla.js'
import {porClave} from '../vivero/catalogo.js'
import {acabadoFoliar} from '../inspeccion/modelo.js'
import {acelerarSeleccion} from '../vivero/seleccion.js'
import {afectado} from './ramas.js'
import {borde,radioTierra} from './interior.js'
import {follaje} from './follaje.js'
import {vaso,soporte} from './modelos.js'
import {cil} from '../estudio/taller.js'
import {zonasVisibles} from '../poda/follaje.js'
import {ubicar,estados} from '../poda/estado.js'
import {prepararMesa,anclaje,centroHoja,resaltar,desprender,gesto} from '../poda/visor.js'
import css from './poda.css'

export function crearPoda(ctx,tijera){
 const el=document.createElement('section')
 el.id='poda';el.hidden=true;el.tabIndex=-1;el.setAttribute('role','dialog')
 el.setAttribute('aria-label','Poda de plantas');el.setAttribute('aria-modal','true')
 el.innerHTML='<style>'+css+'</style><header><b>TIJERAS DE PODA</b><h2></h2><em></em></header>'+
 '<button class="fin">Salir　×</button><nav><button data-modo="hojas">Hojas</button><button data-modo="tramos">Tramos</button></nav>'+
 '<i></i><aside><div class="resumen"><b></b><small></small></div><div class="salud"><div></div></div>'+
 '<div class="danos"></div><button class="buscar"></button><strong></strong><div class="guia"></div>'+
 '<div class="mandos"><button data-paso="-1" aria-label="Anterior">‹</button><span></span><button data-paso="1" aria-label="Siguiente">›</button></div>'+
 '<input type="range" aria-label="Nudo de corte" step="1"><output aria-live="polite"></output>'+
 '<div class="acciones"><button class="soltar">Soltar</button><button class="corte">Cortar　E</button></div></aside>'+
 '<footer>Arrastra para girar　 ·　 Rueda para acercar　 ·　 Mayús + arrastre para desplazar　 ·　 Clic derecho para salir</footer>'
 document.body.append(el)
 const q=k=>el.querySelector(k),rango=q('input'),ray=new T.Raycaster(),centro=v(),marca=v()
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.001,30)
 scene.background=new T.Color(0x24554b)
 const sol=new T.DirectionalLight(0xfff0d8,2.15),contra=new T.DirectionalLight(0xc8f5d3,1.22)
 contra.position.set(2,1,-3);sol.position.set(-2,4,3)
 scene.add(sol,contra,new T.HemisphereLight(0xfffae7,0x93897e,1.94))
 const mano=gesto(tijera,ctx.renderer)
 let datos,grupo,guias,zonas,lista,danadas,angulo,inclinacion,distancia,drag,fijo,sel,retomar,sucio
 let tramos,restaurar,animacion,ancho,alto,turno=0
 const abrir=(p,modelo,config,altura)=>{
  if(datos||ctx.enModal)return
  retomar=!!document.pointerLockElement
  ctx.modal(true);datos={p,modelo,config,altura};el.hidden=false;el.focus()
  if(ctx.prefs?.ayudas&&!ctx.tactil){
   const mouse=k=>raton(ctx.prefs.quieto,k)
   q('footer').innerHTML=mouse('clic')+'Fijar corte　'+mouse('libre')+'Arrastrar para girar　'+mouse('rueda')+'Acercar　·　Mayús + arrastre para desplazar　'+mouse('derecho')+'Salir'
  }else q('footer').textContent='Arrastra para girar　 ·　 Rueda para acercar　 ·　 Mayús + arrastre para desplazar　 ·　 Clic derecho para salir'
  q('h2').textContent=porClave.get(p.clave).nombre
  q('em').textContent=modelo?modelo.nombre+' · '+(modelo.pared?'Pared':'Techo'):
   p.lugar==='vecinal'?'Rescate vecinal · '+p.nombre:p.lugar==='rescate'?'Carro de cuidados':
   ctx.vivero.lugares.nombre(p.lugar)
  angulo=.31;inclinacion=modelo?.135:.38;turno=0
  mano.tomar();montar(true)
 }
 function montar(inicio){
  restaurar?.();restaurar=null
  if(grupo){grupo.removeFromParent();limpiar(grupo)}
  const {p,modelo:m,config,altura}=datos
  grupo=new T.Group();scene.add(grupo)
  let planta
  if(m){
   vaso(grupo,m);soporte(grupo,config,m,m.pared?.56:.76)
   cil(grupo,0x593c28,0,borde(m.h)-.005,0,radioTierra(m.r),.01,radioTierra(m.r)-.005)
   guias=follaje(p,m.r,altura,m.pared,true,p.agua<porClave.get(p.clave).humedad[0])
   planta=guias.g;planta.position.y=borde(m.h);grupo.add(planta)
  }else planta=prepararMesa(grupo,p)
  grupo.updateMatrixWorld(true)
  const anchoLocal=new T.Box3().setFromObject(planta,true).getSize(v()).length()/planta.scale.x
  acabadoFoliar(planta,{faltas:[],estres:0,c:p.cuidados||{},agua:p.agua},Math.max(.001,anchoLocal))
  acelerarSeleccion(planta)
  zonas=zonasVisibles(planta,p)
  lista=[...zonas.values()]
  danadas=lista.filter(z=>z.grado).sort((a,b)=>b.grado-a.grado)
  const ramas=guias?.ramas.some(r=>r.puntos.length>=(r.padre==null?5:3))
  q('nav').hidden=!m
  q('[data-modo=tramos]').disabled=!ramas
  if(inicio){
   const box=new T.Box3().setFromObject(planta,true)
   if(m)box.expandByPoint(v(0,m.h+.13,0))
   else{box.min.y=Math.max(-.135,box.min.y);box.expandByPoint(v(0,-.115,0))}
   box.getCenter(centro)
   const tam=box.getSize(v())
   distancia=Math.max(.28,Math.max(tam.x,tam.z,tam.y)*2.52)
  }
  const salud=Math.round(p.salud??100)
  q('.resumen b').textContent='Salud '+salud+' %'
  q('.salud div').style.width=salud+'%'
  const cortes=p.hojasCortadas?.length||0
  q('.resumen small').textContent=cortes?cortes+(cortes===1?' corte':' cortes'):''
  q('.danos').innerHTML=[3,2,1].map(d=>{
   const n=danadas.filter(z=>z.grado===d).length
   return '<div class="d'+d+'">'+n+' '+(n===1?estados[d].toLowerCase():['','amarillas','marrones','secas'][d])+'</div>'
  }).join('')
  q('.buscar').textContent='Localizar daño　›'
  drag=null
  modo(inicio?!!ramas:tramos&&!!ramas)
 }
 function modo(porRamas){
  tramos=porRamas
  for(const b of el.querySelectorAll('[data-modo]'))b.setAttribute('aria-pressed',String((b.dataset.modo==='tramos')===tramos))
  el.classList.toggle('tramos',tramos)
  q('.danos').hidden=tramos||!danadas.length
  q('.buscar').hidden=tramos||!danadas.length
  soltar()
 }
 function marcar(s,fijar=false){
  restaurar?.();restaurar=null
  sel=s;fijo=!!s&&fijar;sucio=true
  q('i').hidden=!s
  el.classList.toggle('elegida',!!s)
  el.classList.toggle('fijada',fijo)
  q('.corte').disabled=false
  if(!s){
   q('strong').textContent=tramos?'Elige una rama':danadas.length?'Poda sanitaria':'Poda de forma'
   q('.guia').textContent=tramos?'Elige un tramo y ajusta el nudo antes de cortar.':
    lista.length<2?'Deja que crezcan más hojas antes de podar.':danadas.length?
     'Selecciona una hoja dañada. La poda ayuda a recuperar salud.':'Selecciona una pieza para dar forma a la planta.'
   return
  }
  if(s.r){
   const {r,k}=s,min=r.padre==null?3:1,max=r.puntos.length-2
   marca.copy(r.puntos[k]);marca.y+=guias.g.position.y
   let l=0
   const partes=[]
   for(const t of guias.tramos)if(afectado(t.rama,t.n,r.id,k)){
    l+=v().copy(t.rama.puntos[t.n]).distanceTo(t.rama.puntos[t.n-1])
    partes.push({obj:guias.mesh,ini:t.ini,fin:t.fin})
   }
   restaurar=resaltar(partes,.73)
   rango.min=min;rango.max=max;rango.value=k
   q('strong').textContent='Rama '+(r.id+1)+(r.padre!=null?' · Lateral':'')
   q('.guia').textContent=fijo?'Se retirará la parte en color durazno.':'Haz clic para fijar el corte.'
   q('span').textContent='Nudo '+k+' de '+max
   q('output').textContent=partes.length+' tramo'+(partes.length===1?'':'s')+' · '+Math.round(l*100)+' cm en total'
  }else{
   marca.copy(anclaje(s))
   restaurar=resaltar(s.partes,fijar?.58:.37)
   const estado=estados[s.grado].toLowerCase()
   q('strong').textContent=s.tipo==='Espinas'?'Grupo de espinas':s.tipo+' '+(s.tipo==='Brote'?estado.replace(/a$/,'o'):estado)
   q('.guia').textContent=!fijo?'Haz clic para fijar esta pieza.':s.grado?
    'Quita el tejido dañado y revisa la causa con la sonda.':'Este corte modifica la silueta. No aumenta la salud.'
   q('span').textContent='Pieza '+(lista.indexOf(s)+1)+' de '+lista.length
   q('output').textContent=s.grado?'Saneamiento':'Poda de forma'
   if(lista.length<2){
    q('.guia').textContent='Conserva la última pieza para que la planta pueda crecer.'
    q('.corte').disabled=true
   }
  }
 }
 function rama(r,k,fijar){
  const min=r.padre==null?3:1,max=r.puntos.length-2
  if(max<min)return soltar()
  k=T.MathUtils.clamp(k,min,max)
  if(sel?.r===r&&sel.k===k&&fijo===fijar)return
  marcar({r,k},fijar)
 }
 function apuntar(e,fijar=false){
  ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)
  const hit=ray.intersectObject(grupo,true)[0]
  if(!tramos){
   const z=hit&&zonasPoda.get(hit.object.geometry)?.find(t=>hit.face.a>=t.ini&&hit.face.a<t.fin)
   const elegido=z&&zonas.get(z.id)
   if(elegido!==sel||fijo!==fijar)marcar(elegido,fijar)
   return
  }
  let t=hit?.object===guias.mesh&&guias.tramos.find(t=>hit.faceIndex>=t.cara&&hit.faceIndex<t.hasta)
  if(!t&&!hit){
   let d=15
   for(const a of guias.tramos){
    const pt=v().copy(a.rama.puntos[a.n]);pt.y+=guias.g.position.y;pt.project(cam)
    const z=Math.hypot((1+pt.x)*innerWidth/2-e.clientX,(1-pt.y)*innerHeight/2-e.clientY)
    if(z<d){d=z;t=a}
   }
  }
  if(t)rama(t.rama,t.n-1,fijar)
  else if(sel)soltar()
 }
 function localizar(z){
  if(!z)return
  const pt=centroHoja(z)
  angulo=Math.atan2(pt.x,pt.z)
  inclinacion=guias?.16:.47
  centro.lerp(pt,.48)
  marcar(z,true)
 }
 function mover(paso){
  if(tramos){if(sel)rama(sel.r,sel.k+paso,true);return}
  const i=sel?lista.indexOf(sel):paso>0?-1:0
  localizar(lista[(i+paso+lista.length)%lista.length])
 }
 function cortar(){
  if(!fijo||!sel||q('.corte').disabled)return
  const {p}=datos
  const orden=tramos?{tipo:'podar',rama:sel.r.id,nudo:sel.k}:{tipo:'podarHoja',hoja:sel.id}
  const r=ctx.viveroAccion({...orden,id:p.id,lugar:p.lugar})
  if(!r.ok){q('.guia').textContent=r.mensaje;return}
  ctx.sonido('hoja');restaurar?.();restaurar=null
  animacion?.caer?.(1)
  animacion=ctx.prefs.quieto?null:{punto:marca.clone(),caer:tramos?null:desprender(scene,sel,marca.clone())}
  datos.p=ubicar(ctx.juego.leer().vivero,p.lugar,p.id)
  const saneamiento=sel.grado
  montar(false);ctx.guardar()
  q('strong').textContent='Corte listo'
  q('.guia').textContent=orden.tipo==='podar'?'El resto va al compost. Puedes elegir otra rama.':r.mensaje
  if(saneamiento)turno=0
  el.focus()
 }
 function cerrar(){
  if(!datos)return
  animacion?.caer?.(1);animacion=null
  dedos.clear();mano.devolver()
  grupo.removeFromParent();limpiar(grupo)
  grupo=guias=zonas=lista=danadas=datos=drag=sel=restaurar=null
  el.hidden=true;ctx.modal(false)
  if(retomar)try{ctx.canvas.requestPointerLock?.()?.catch?.(()=>{})}catch{}
 }
 function soltar(){marcar(null)}
 q('.fin').onclick=cerrar;q('.soltar').onclick=soltar;q('.corte').onclick=cortar
 q('.buscar').onclick=()=>localizar(danadas[turno++%danadas.length])
 rango.oninput=()=>{if(sel?.r)mover(+rango.value-sel.k)}
 el.querySelectorAll('[data-paso]').forEach(x=>x.onclick=()=>mover(+x.dataset.paso))
 el.querySelectorAll('[data-modo]').forEach(x=>x.onclick=()=>modo(x.dataset.modo==='tramos'))
 el.oncontextmenu=e=>{e.preventDefault();cerrar()}
 const dedos=new Map()
 function separacion(){
  const [a,b]=dedos.values()
  return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
 }
 el.onpointerdown=e=>{
  if(e.button||e.target!==el)return
  el.setPointerCapture(e.pointerId)
  dedos.set(e.pointerId,e)
  drag=dedos.size===1?{x:e.clientX,y:e.clientY,dist:0}:null
 }
 el.onpointermove=e=>{
  if(dedos.has(e.pointerId)){
   const d=dedos.size===2&&separacion()
   dedos.set(e.pointerId,e)
   if(d){acercar(d/separacion());return}
  }
  if(drag){
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   drag.x=e.clientX;drag.y=e.clientY;drag.dist+=Math.hypot(dx,dy)
   if(e.shiftKey)centro.y+=dy*distancia/innerHeight*.57
   else{angulo-=dx*.009;inclinacion=T.MathUtils.clamp(inclinacion+dy*.007,-1.47,1.47)}
   sucio=true
  }else if(!fijo&&e.target===el)apuntar(e)
 }
 el.onpointerup=e=>{
  dedos.delete(e.pointerId)
  if(drag&&drag.dist<5)apuntar(e,true)
  drag=null
 }
 el.onpointercancel=e=>{dedos.delete(e.pointerId);drag=null}
 el.onwheel=e=>{e.preventDefault();acercar(Math.exp(e.deltaY*.001))}
 function acercar(factor){
  const siguiente=T.MathUtils.clamp(distancia*factor,.095,8)
  if(sel)centro.lerp(marca,Math.max(0,1-siguiente/distancia))
  distancia=siguiente;sucio=true
 }
 window.addEventListener('resize',()=>{sucio=true})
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
  if(!sucio&&!animacion&&ancho===innerWidth&&alto===innerHeight)return true
  ancho=innerWidth;alto=innerHeight
  sucio=false;cam.aspect=ancho/alto
  if(cam.aspect<.89)cam.setViewOffset(ancho,alto,0,alto*.12,ancho,alto)
  else cam.clearViewOffset()
  cam.position.setFromSphericalCoords(distancia/Math.min(1,cam.aspect),Math.PI/2-inclinacion,angulo).add(centro)
  cam.lookAt(centro);cam.updateMatrixWorld()
  const pos=marca.clone().project(cam)
  q('i').style.left=(1+pos.x)*50+'%';q('i').style.top=(1-pos.y)*50+'%'
  let t,punto=fijo?pos:null
  if(animacion){
   animacion.inicio??=performance.now()
   t=Math.min(1,(performance.now()-animacion.inicio)/490)
   animacion.caer?.(t)
   if(t<1){
    punto=animacion.punto.clone().project(cam)
    punto.lerp(v(.48,-.52,0),T.MathUtils.smoothstep(t,.35,.96))
   }else animacion=null
  }
  ctx.renderer.render(scene,cam)
  mano.dibujar(punto,t)
  return true
 }
 return {abrir,cerrar,dibujar,get abierta(){return !!datos}}
}
