import {PerspectiveCamera,Vector3} from 'three'
import {atributos,niveles} from '../cultivo/luz.js'
import {programa,lectura,etapas,pad,hhmm,duracion} from './programas.js'
import {puntos,prevision,consumo,clp} from './motor.js'
import {nombres} from './equipo.js'

const opciones=(lista,actual)=>lista.map(([v,t])=>`<option value="${v}" ${String(v)===String(actual)?'selected':''}>${t}</option>`).join('')
const lista=(clave,nombre,arr,val)=>`<label>${nombre}<select data-campo="${clave}">${opciones(arr,val)}</select></label>`
const hora=h=>pad(h)+':00'
const rango=(n,min=0,sufijo='')=>Array.from({length:n},(_,i)=>[i+min,pad(i+min)+sufijo])
const estilos=`
#luzCuadro{font:15px/1.35 DMInvernadero,Arial,sans-serif;color:#254239;background:var(--iv-papel);position:fixed;right:2vw;top:50%;transform:translateY(-50%);padding:18px;border-radius:6px;outline:3px double var(--iv-laton);outline-offset:-7px;box-shadow:0 12px 65px #061e2680;z-index:9000;width:min(388px,45vw);max-height:91dvh;overflow:auto;box-sizing:border-box;cursor:default;touch-action:pan-y;user-select:none}
#luzCuadro h2{font:29px/1.04 var(--iv-titulo);margin:0 0 10px}
#luzCuadro :is(label,header,footer,section){display:flex;align-items:center;justify-content:space-between;gap:5px;margin:6px 0}
#luzCuadro :is(select,button){padding:8px;border-radius:8px;color:inherit;border:1px solid #c1cbbf;background:#fffdf5;cursor:pointer;font:inherit}
#luzCuadro button:hover{background:#f2d891}
#luzCuadro article{border-top:1px solid #d5d6c1;padding:7px 0}
#luzCuadro small{display:block;line-height:1.4}
#luzCuadro section{background:#11241c;color:#b7e999;font:14px monospace;padding:10px 13px;border-radius:8px}
#luzCuadro strong{font:25px monospace}
#luzCuadro .alerta{color:#9b451c;font-weight:bold}
#luzCuadro .ok{background:#205641;color:white}
#luzCuadro input{accent-color:#205641;max-width:42%}
@media(max-width:720px) and (orientation:portrait){#luzCuadro{width:96vw;max-height:53dvh;top:auto;bottom:1vh;transform:none;font-size:14px;padding:14px}}
`
export function crearAjuste(ctx,guardar,quitar){
 const cam=new PerspectiveCamera(47,1,.025,100)
 let el,id,l,m,detalle=false,firma='',lado=1
 const plantas=()=>ctx.juego.leer().vivero.plantas
 function encuadrar(){
  if(!el)return
  const w=innerWidth,h=innerHeight,movil=w<=720&&h>w
  const reserva=movil?0:el.offsetWidth+.04*w
  const alto=movil?h*.45:h
  const r=(w-reserva)/alto
  cam.clearViewOffset()
  cam.setViewOffset(w-reserva,alto,0,0,w,h)
  const sitio=m.g.position,dist=detalle?(l.equipo==='hps'?.34:l.equipo==='pinza'?.37:.56)*Math.max(1,1/r):Math.max(l.altura+.83,1.45,1.5/r)
  const y=-l.altura*.46
  const dir=new Vector3(detalle?.08:.49,detalle?.04:.64,detalle?1:.84).normalize()
  if(!detalle)dir.z*=lado
  dir.applyQuaternion(m.g.quaternion)
  if(detalle)m.reloj.getWorldPosition(cam.position)
  else{cam.position.copy(sitio);cam.position.y+=y}
  const objetivo=cam.position.clone()
  cam.position.addScaledVector(dir,dist);cam.lookAt(objetivo);cam.updateMatrixWorld()
 }
 function cerrar(){
  if(!el)return
  el.remove();el=null;id=l=m=null
  window.removeEventListener('keydown',tecla,true);window.removeEventListener('resize',encuadrar)
  ctx.modal(false);ctx.ctrl.look()
 }
 function tecla(e){
  if(e.code==='Escape'||e.code==='KeyE'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)cerrar()}
 }
 function cambiar(c){
  Object.assign(l,c);guardar();ctx.sonido('elegir');dibujar()
 }
 function fijar(inicio,horas,c={}){
  const f=programa(l,plantas()).guia?.fase??2
  if(l.equipo==='panel')c.plan={...l.plan,[f]:{inicio,horas}}
  cambiar({...c,inicio,fin:(inicio+horas)%24})
 }
 function dibujar(){
  const v=ctx.juego.leer().vivero,q=programa(l,v.plantas),t=lectura(q,ctx.clock.hour)
  const {equipo:e,guia}=q,auto=e==='panel',clip=e==='pinza',a=duracion(q)
  const pts=puntos(v,ctx.datos),resumen=q.celdas.map((k,i)=>{
   const cultivo=q.cultivos[i],pt=pts.find(p=>p.k===k)
   if(!cultivo||!pt)return '<article>Espacio '+(i+1)+' · Sin plantar</article>'
   const r=prevision(pt,v.plantas[k],ctx.datos,pts,ctx.clock.hour,ctx.clock.clima?.sol,v.plantas)
   return `<article><b>${cultivo.nombre}</b> · ${etapas[cultivo.fase]}<small>Guía de ciclo · ${cultivo.ideal} h de luz · ${24-cultivo.ideal} h de noche</small>
   <small>Sol + foco · DLI ${r.total.toFixed(1)} / meta ${Math.round(r.b)}–${Math.round(r.c)} · ${r.accion}</small><small>${cultivo.consejo}</small></article>`
  }).join('')
  firma=q.cultivos.map(p=>p?.nombre+p?.fase).join('/')
  el.innerHTML=`<style>${estilos}</style><header><h2>${nombres[e]}</h2><button data-accion="cerrar" aria-label="Cerrar">✕</button></header>
   <section><span data-estado></span><strong data-tiempo></strong></section>
   <header><button data-accion="toggle">${q.nivel==='apagada'?'Activar':'Apagar'}</button>
   <button data-accion="vista">${detalle?'Ver cubículo':'Ver reloj'}</button>
   <button data-accion="sonar">Oír aviso</button></header>
   ${e==='hps'?`<label>${t.sodio?'Sodio · HPS':'Haluro · MH'}<button data-accion="cambiar">Cambiar ampolleta</button></label>`:e==='regleta'?
    lista('fase','Proceso',etapas.map((x,i)=>[i,x]),q.etapa)+lista('espectro','Luz',[['frio','Blanco frío'],['calido','Cálido'],['mixto','Equilibrado']],q.espectro):
    auto?'<small>Adaptativo · La primera planta guía el color. Programa las etapas en Lúmina desde el notebook.</small>':'<small>Luz puntual para una maceta</small>'}
   <header>${lista('inicio','Inicio',rango(24,0,':00'),q.inicio)}${lista('horas','Luz',rango(24,1,' h'),a)}</header>
   <small>Fin ${hora(q.fin)} · ${24-a} h sin foco · Repetir cada día</small>
   ${lista('nivel','Potencia',Object.keys(niveles).map(n=>[n,n+' · '+Math.round(niveles[n]*atributos(q)[0])+' W']),q.nivel)}
   <label>Altura <input type="range" min="${clip?24:55}" max="${clip?78:160}" step="1" value="${Math.round(q.altura*100)}"><output>${Math.round(q.altura*100)} cm</output></label>
   <small>${consumo(q).toFixed(2)} kWh por día · $${clp(q)} estimados</small>
   ${q.mezcla?'<p class="alerta">Ciclos distintos. Agrupa plantas de la misma especie y etapa o usa focos separados.</p>':q.distintas?'<p>Especies distintas. Sus ciclos coinciden por ahora. Revísalos al cambiar de etapa.</p>':''}
   ${resumen}
   <footer><button data-accion="quitar">Desmontar</button>${guia&&!q.mezcla?'<button data-accion="ideal">Usar guía</button>':''}<button class="ok" data-accion="cerrar">Listo</button></footer>`
  el.onclick=ev=>{
   switch(ev.target.dataset.accion){
    case 'cerrar':cerrar();break
    case 'vista':detalle=!detalle;dibujar();break
    case 'sonar':ctx.sonido('finLuz');break
    case 'quitar':{const clave=id;cerrar();quitar(clave);break}
    case 'toggle':cambiar(q.nivel==='apagada'?{nivel:l.ultimoNivel||'normal'}:{ultimoNivel:q.nivel,nivel:'apagada'});break
    case 'cambiar':cambiar({ampolleta:t.sodio?'mh':'hps'});break
    case 'ideal':fijar(Math.floor(13-guia.ideal/2),guia.ideal,e==='regleta'?{fase:guia.fase,espectro:guia.espectro}:{});break
   }
  }
  el.oninput=ev=>{if(ev.target.type==='range')el.querySelector('output').textContent=ev.target.value+' cm'}
  el.onchange=ev=>{
   const key=ev.target.dataset.campo,value=ev.target.value
   if(ev.target.type==='range')cambiar({altura:Number(value)/100})
   else if(key==='horas'||key==='inicio')fijar(key==='inicio'?+value:q.inicio,key==='horas'?+value:a)
   else if(key)cambiar({[key]:key==='fase'?+value:value})
  }
  actualizar();encuadrar()
 }
 function actualizar(){
  if(!el)return
  const q=programa(l,plantas()),r=lectura(q,ctx.clock.hour)
  if(q.cultivos.map(p=>p?.nombre+p?.fase).join('/')!==firma)return dibujar()
  el.querySelector('[data-estado]').textContent=r.etapa+' · '+r.estado
  el.querySelector('[data-tiempo]').textContent=q.nivel==='apagada'?'OFF':hhmm(r.restante)
 }
 function abrir(clave,luz,modelo){
  if(el||!modelo)return
  ctx.modal(true);id=clave;l=luz;m=modelo;detalle=false
  lado=m.g.worldToLocal(ctx.camera.position.clone()).z<0?-1:1
  el=document.createElement('div');el.id='luzCuadro';el.setAttribute('role','dialog')
  document.body.append(el);dibujar()
  window.addEventListener('keydown',tecla,true);window.addEventListener('resize',encuadrar)
 }
 return {abrir,actualizar,cerrar,get vista(){return el?cam:null},get detalle(){return el&&detalle?m:null}}
}
