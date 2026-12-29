import {traducir} from '../idioma/texto.js'
import css from './panel.css'
import {html,icono} from '../menu/dibujo.js'
import {rotuloFecha} from '../agenda/fechas.js'

// El contorno y las dos hojas encierran una gema de cuatro facetas.
const gema=`<svg aria-hidden="true" class="gema" viewBox="0 0 40 40" fill="none">
 <path d="M20 2 35 20 20 38 5 20Z" stroke="#ffd77e" stroke-width="1.6"/>
 <path d="M20 8 30 20 20 32 10 20Z" fill="#efad43"/>
 <path d="M20 8V20H10Z" fill="#fff4bc"/><path d="M20 8V20H30Z" fill="#ffdb77"/>
 <path d="M20 32V20H30Z" fill="#c07728"/><path d="M20 14 25 20 20 26 15 20Z" fill="#fff3af"/>
 <path d="M2 22Q1 31 12 33Q4 22 2 22M38 22Q39 31 28 33Q36 22 38 22" fill="#f6d58d"/>
</svg>`
const cuenta=g=>'<span class="cuenta" aria-label="'+g.hechos+' de '+g.pasos.length+' pasos completos">'+g.hechos+' / '+g.pasos.length+'</span>'
function fila(p,actual,detalle){
 const estado=p.hecho?'Completa':actual?'Paso actual':'Pendiente'
 const guia=!p.hecho&&(detalle||actual)&&p.ayuda?'<small>'+html(p.ayuda)+'</small>':''
 const partes=detalle&&p.partes?.length?'<ul>'+p.partes.map(q=>fila(q,false,false)).join('')+'</ul>':''
 return '<li class="'+(p.hecho?'hecha':actual?'siguiente':'')+'"'+(actual?' aria-current="step"':'')+'><i aria-hidden="true"></i><div><span class="lector">'+estado+'. </span>'+html(p.texto)+guia+partes+'</div></li>'
}
function nota(grupos){
 const g=grupos.slice(1).find(t=>t.actual>=0&&['citas','evento','vecinal','reparto','cierre','proximas'].includes(t.id))
 if(!g)return ''
 const textos={citas:g.pasos.length===1?'1 cita hoy':g.pasos.length+' citas hoy',evento:g.aviso,vecinal:'Rescate vecinal',reparto:'Q-Express',cierre:'Fin de jornada',proximas:'Próximas citas'}
 return '<span>'+html(textos[g.id])+'</span>'
}
export function resumen(grupos,tutorial=false,tactil=false){
 const g=grupos[0]
 if(!g)return ''
 const foco=g.actual<0?g.pasos.length-1:g.actual
 if(tactil){
  const accion=tutorial?'div':'button'
  const atributos=tutorial?'':' type="button" data-tecla="Tab" aria-label="Ver todas las misiones"'
  return '<'+accion+atributos+' class="pendiente">'+gema+'<span class="texto">'+html(g.pasos[foco]?.texto||g.titulo)+'</span>'+cuenta(g)+'</'+accion+'>'
 }
 // Mostrar solo el objetivo actual. Conservar el contexto de avance para
 // el lector y el último paso cuando se acaba de completar el grupo.
 const inicio=Math.max(0,Math.min(foco-1,g.pasos.length-4))
 const filas=g.pasos.slice(inicio,inicio+4).map((p,i)=>fila(p,i+inicio===g.actual,false)).join('')
 const n=grupos.reduce((s,t)=>s+t.pasos.length-t.hechos,0)
 const ver=n>1?'Ver las '+n+' tareas':'Ver tareas'
 const pie=tutorial?'':'<footer><button tabindex="-1" data-tecla="Tab" aria-label="Ver todas las misiones"><kbd>Tab</kbd> '+ver+'</button>'+nota(grupos)+'</footer>'
 const guiar=tutorial||['inicio','amiga','visita','compost','vecinal'].includes(g.id)
 return '<h3>'+gema+html(g.titulo)+'</h3><ul class="'+(guiar?'explicado':'breve')+'">'+filas+'</ul>'+pie
}

function seccion(g,principal){
 const guia=g.id==='demanda'?'Son sugerencias de vitrina. Puedes abrir sin reunirlas todas.':g.id==='obras'?'Los útiles están en el grupo Taller de la rueda y en Solo personal.':''
 const filas=g.pasos.map((p,i)=>fila(p,i===g.actual,true)).join('')
 return '<section data-grupo="'+g.id+'"><h3>'+(principal?gema:'')+html(g.titulo)+cuenta(g)+'</h3>'+(guia?'<p>'+guia+'</p>':'')+'<ul>'+filas+'</ul></section>'
}
export function crearDiario(ctx,leer){
 const estilo=document.createElement('style')
 estilo.textContent=css
 document.head.append(estilo)
 const d=document.createElement('dialog')
 d.id='misionesDia'
 d.setAttribute('aria-labelledby','tituloMisiones')
 d.innerHTML='<header><div><small></small><h2 id="tituloMisiones">Misiones diarias</h2></div><button type="button" aria-label="Cerrar misiones"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 5L19 19M19 5L5 19"/></svg></button></header><div class="lista" tabindex="0"></div><footer>'+icono('libro')+'<span>El tiempo está en pausa</span><span>Tab o Esc para volver</span></footer>'
 document.body.append(d)
 const lista=d.querySelector('.lista')
 function cerrar(){
  if(!d.open)return
  d.close()
  ctx.modal(false)
 }
 d.querySelector('button').onclick=cerrar
 d.addEventListener('cancel',e=>{e.preventDefault();cerrar()})
 d.addEventListener('keydown',e=>{
  e.stopPropagation()
  if(e.code==='Tab'||e.code==='Escape'){
   e.preventDefault()
   if(!e.repeat)cerrar()
  }
 })
 function abrir(){
  if(d.open||ctx.enModal)return
  const e=ctx.juego.leer(),grupos=leer(true)
  if(!grupos.length)return
  const sede={placita:'La Placita',pasaje:'Pasaje Claro'}[e.sede]
  const cabecera=d.querySelector('header small')
  cabecera.setAttribute('translate','no')
  cabecera.textContent=[e.nombre,sede,traducir('Día '+e.dia),traducir(rotuloFecha(e.dia))].filter(Boolean).join(' · ')
  lista.innerHTML=grupos.map((g,i)=>seccion(g,i===0)).join('')
  ctx.modal(true)
  ctx.sonido('hoja')
  d.showModal()
  lista.scrollTop=0
  lista.focus({preventScroll:true})
 }
 return {abrir,cerrar,get abierta(){return d.open}}
}
