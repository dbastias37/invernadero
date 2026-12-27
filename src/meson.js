import * as T from 'three'
import {cuerpo,taller,V} from './estudio/manos/escena.js'
import {montaje} from './estudio/manos/acciones.js'
import {clips,Secuencia} from './estudio/manos/motor.js'
import {crearTransparenciaBrazos} from './qx/transparencia.js'

// El mesón comparte el renderer, los modelos y las manos del recorrido.
// Esta jornada es de práctica. Los ensayos no emiten órdenes de inventario.
const recorrido=['cinta','caja','alcanzar','hilo','saco','sacar','vaciar','alisar','sobre','verter',
 'pellizcar','tomarAgua','regar','pulverizar','palanca','abrazar','enmacetar','maceta','hoja','tijera','entregar']
const sugerida={pala:'sacar',saco:'hilo',aspersor:'pulverizar',regadera:'regar',notebook:'abrir',
 plato:'plato',bandeja:'pellizcar',meson:'cinta',registro:'cinta'}
export function instalarMeson(renderer,ctrl,objects,prefs){
 const brazos=crearTransparenciaBrazos()
 const panel=document.createElement('section')
 panel.id='practica'
 panel.innerHTML=`<style>
 #practica{position:fixed;inset:0;pointer-events:none;color:#fff8df;font:14px DMInvernadero,Arial,sans-serif}
 #practica button,#practica select{cursor:pointer;pointer-events:auto;font:600 14px DMInvernadero,Arial,sans-serif;background:#184839;color:#fff9e8;border:1px solid #fffffc52;border-radius:10px;padding:11px 15px}
 #practica button:hover,#practica [aria-pressed=true],#practica .primario{background:#e1ecab;color:#133d32}
 #practica [hidden]{display:none!important}
 #practica .fila{display:flex;align-items:center;justify-content:center;gap:7px;flex-wrap:wrap}
 #practica .caja{border-radius:16px;padding:10px;pointer-events:auto;background:#123b30ed;box-shadow:0 4px 22px #102e2226}
 #abrirMeson{position:absolute;right:18px;top:17px}
 #practica .arriba{position:absolute;top:16px;left:50%;width:max-content;max-width:95%;transform:translateX(-50%)}
 #practica .abajo{position:absolute;bottom:17px;left:50%;transform:translateX(-50%);width:min(96%,650px);box-sizing:border-box}
 #practica .marca{font:22px JardinHoja,Georgia,serif;margin:0 9px}
 #practica .linea{height:4px;background:#f2f8db36;border-radius:3px;margin:9px 7px 12px}
 #practica .linea div{height:100%;background:#e1ecab;border-radius:3px;width:0}
 #practica .mensaje{display:flex;align-items:center;justify-content:space-between;margin:2px 7px;gap:12px;line-height:1.32}
 #practica small{white-space:nowrap;color:#dce9ad}
 @media(max-width:800px),(max-height:510px){#practica .marca{display:none}#practica button,#practica select{font-size:12px;padding:7px}#practica .arriba{top:5px}#practica .abajo{bottom:5px}#practica .mensaje{font-size:12px}#practica .caja{padding:6px}}
 </style>
 <button id="abrirMeson">F · Mesón de práctica</button>
 <div id="herramientas" hidden>
 <div class="fila caja arriba"><span class="marca">Invernadero</span>
 <select id="accion" aria-label="Acción"></select>
 <button id="ojos">1ª persona</button><button id="exterior">3ª persona</button>
 <button id="cerrarMeson">Volver · Esc</button></div>
 <div class="caja abajo">
 <div class="mensaje"><span id="guia"></span><small id="contador"></small></div>
 <div class="linea"><div id="avance"></div></div>
 <div class="fila"><button id="usar" class="primario">Realizar · E</button>
 <button id="siguiente">Siguiente</button><button id="reiniciar">Desde la caja</button>
 <select id="ritmo" aria-label="Velocidad"><option value="1">1×</option><option value=".5">0,5×</option><option value=".25">0,25×</option></select></div></div>
 </div>`
 document.body.append(panel)
 const $=id=>panel.querySelector('#'+id)
 for(const c of clips)$('accion').append(new Option(c.nombre,c.id))
 const cam=new T.PerspectiveCamera(53,1,.004,13)
 let practica,actor,modelo,entrada,clip,vista=1,abierto=false,activo=false,serial=0,operacion=0
 let previo=0,pendiente=false,soltar=null
 const operaciones=new Set()
 function encuadre(v){
  vista=v
  if(!actor)return
  actor.body.visible=v===2
  brazos.ajustar(v===1?prefs.transparenciaBrazos:0)
  $('ojos').setAttribute('aria-pressed',v===1)
  $('exterior').setAttribute('aria-pressed',v===2)
  cam.aspect=innerWidth/innerHeight
  cam.fov=v===1?57:47
  cam.zoom=Math.min(1,cam.aspect/1.22)
  cam.position.copy(v===1?V(0,.666,.427):V(.92,.66,-1.24))
  cam.lookAt(v===1?modelo?.focus||V(0,.18,0):V(0,.32,.15));cam.updateProjectionMatrix()
  pendiente=true
 }
 function limpiar(){
  soltar?.();soltar=null
  modelo?.destruir();modelo=entrada=null;activo=false
 }
 function usarHerramienta(){
  const o=ctrl.moving
  if(!o)return
  // La pala, regadera o botella que el jugador lleva pasa al anclaje del útil.
  // Se restaura antes de liberar la geometría temporal, incluso al cancelar.
  const pieza=({pala:modelo.datos.pala,regadera:modelo.datos.jarra,aspersor:modelo.datos.jarra})[o.type]
  const sku={pala:'herramienta.pala',regadera:'regadera.4000ml',aspersor:'aspersor.agua.1000ml'}[o.type]
  if(!pieza||pieza.userData.sku!==sku)return
  const {node}=o,padre=node.parent,pos=node.position.clone(),rot=node.quaternion.clone()
  const nivel=pieza.getObjectByName('Líquido · '+o.id)
  const original=(nivel?.parent||pieza).children.find(n=>n.isGroup&&n!==nivel)
  if(!original)return
  // La silueta viene de la mano. El mesón mantiene su propio nivel
  // para ensayar sin consumir el agua ni modificar la campaña.
  const liquido=node.getObjectByName('Líquido · '+o.id)
  const visible=liquido?.visible
  if(liquido)liquido.visible=false
  if(o.trigger)modelo.datos.gatillo=o.trigger
  original.visible=false;pieza.add(node);node.position.set(0,0,0);node.quaternion.identity()
  soltar=()=>{if(liquido)liquido.visible=visible;if(o.trigger)o.trigger.rotation.z=.31;padre.add(node);node.position.copy(pos);node.quaternion.copy(rot);original.visible=true}
 }
 async function elegir(id,auto=false){
  const ticket=++serial
  limpiar()
  clip=clips.find(c=>c.id===id);$('accion').value=id
  $('guia').textContent=clip.guia;$('contador').textContent='Preparando…'
  $('avance').style.width='0%';$('usar').disabled=true
  const m=await montaje(clip)
  if(!abierto||ticket!==serial){m.destruir();return}
  modelo=m;practica.add(m.g);usarHerramienta()
  encuadre(vista);$('usar').disabled=false
  preparar()
  if(auto)accion()
 }
 function preparar(){
  entrada=new Secuencia(clip,'practica-'+(++operacion))
  $('usar').textContent='Realizar · E';pendiente=true
 }
 function accion(){
  if(!entrada)return
  if(entrada.fin)preparar()
  activo=!activo;previo=performance.now();pendiente=true
  $('usar').textContent=activo?'Pausar · E':'Continuar · E'
 }
 function siguiente(){
  if(!entrada)return
  const i=recorrido.indexOf(clip.id)
  const id=i<0?clips[(clips.indexOf(clip)+1)%clips.length].id:recorrido[(i+1)%recorrido.length]
  elegir(id,true)
 }
 function abrir(){
  if(abierto||ctrl.turning||ctrl.moving?.kind==='large')return
  ctrl.suspender(true);abierto=true
  $('abrirMeson').hidden=true;$('herramientas').hidden=false
  if(document.pointerLockElement)document.exitPointerLock()
  if(!practica){
   practica=new T.Scene();taller(practica);actor=cuerpo(practica)
   for(const {mesh,upper,lower,shoulder,elbow,rib} of actor.limbs){
    for(const pieza of [mesh,upper,lower,shoulder,elbow,rib])brazos.vincular(pieza)
   }
  }
  const objeto=ctrl.moving||objects.get(ctrl.hover)
  const id=sugerida[objeto?.type]||(objeto?.pot?'maceta':null)
  elegir(id||recorrido.find(k=>!operaciones.has(k))||'cinta',true)
 }
 function salir(){
  if(!abierto)return
  ++serial;abierto=false;limpiar();ctrl.suspender(false)
  $('herramientas').hidden=true;$('abrirMeson').hidden=false
  renderer.domElement.focus()
 }
 function dibujar(now){
  if(!abierto)return false
  if(!modelo||!activo&&!pendiente)return true
  if(activo){
   entrada.avanzar(Math.max(0,now-previo)*Number($('ritmo').value),()=>({ok:true}))
   previo=now
   if(entrada.fin){
    activo=false;operaciones.add(clip.id)
    $('usar').textContent='Repetir · E'
   }
  }
  const manos=modelo.pose(entrada.t)
  if(ctrl.moving?.trigger&&modelo.datos.gatillo&&soltar)ctrl.moving.trigger.rotation.z=modelo.datos.gatillo.rotation.z
  actor.update(manos,1,false)
  renderer.render(practica,cam);pendiente=false
  $('avance').style.width=100*entrada.t/clip.ms+'%'
  $('contador').textContent=recorrido.filter(k=>operaciones.has(k)).length+' / '+recorrido.length+' pasos'
  return true
 }
 $('abrirMeson').onclick=abrir;$('cerrarMeson').onclick=salir
 $('usar').onclick=accion;$('siguiente').onclick=siguiente
 $('reiniciar').onclick=()=>{operaciones.clear();elegir('cinta',true)}
 $('accion').onchange=e=>elegir(e.target.value,true)
 $('ojos').onclick=()=>encuadre(1);$('exterior').onclick=()=>encuadre(2)
 window.addEventListener('resize',()=>{if(abierto)encuadre(vista)})
 window.addEventListener('keydown',e=>{
  if(ctrl.ajustes.campana&&!abierto)return
  if(document.getElementById('vivero')?.open||document.getElementById('bancoJuego'))return
  if(e.code!=='KeyF'&&!abierto)return
  e.stopImmediatePropagation()
  if(e.repeat)return
  if(e.code==='KeyF'){abierto?salir():abrir();return}
  if(e.code==='Escape'){salir();return}
  if(e.target.tagName==='SELECT'&&['Space','Enter','ArrowRight','ArrowLeft'].includes(e.code))return
  if(e.code==='Digit1'||e.code==='Digit2')encuadre(+e.code.at(-1))
  if(['Space','KeyE'].includes(e.code)){e.preventDefault();accion()}
  if(e.code==='ArrowRight')siguiente()
 },true)
 return {dibujar,abrir,salir,get abierto(){return abierto},get actual(){return clip?.id},get tiempo(){return entrada?.t}}
}
