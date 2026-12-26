import css from './visorFoto.css'
import {letra} from '../menu/opciones.js'

export function visorFoto(tecla,rueda,ctx){
 const visor=document.createElement('section')
 visor.id='visorFoto';visor.hidden=true;visor.setAttribute('aria-label','Visor de la cámara')
 visor.innerHTML='<style>'+css+'</style>'+
  '<div class="cuadro"><i></i><i></i><i></i><i></i></div>'+
  '<header><button data-tecla="KeyT" title="Cambiar el enfoque"><kbd>T</kbd> <b class="af"></b></button>'+
  '<div class="sujeto"></div><span class="opciones"><button class="postura largo"><kbd></kbd> <span></span></button><button data-tecla="KeyR"><kbd>R</kbd> Restablecer</button><button data-tecla="KeyF"><kbd>F</kbd> Salir</button></span></header>'+
  '<footer><span class="zoom"><kbd class="largo">Rueda　</kbd><button aria-label="Alejar" data-zoom="1">−</button><b class="aumento"></b><button aria-label="Acercar" data-zoom="-1">+</button></span>'+
  '<span class="ajuste"><button aria-label="Abrir diafragma" data-tecla="ArrowLeft"><kbd>←</kbd></button><b class="apertura"></b><button aria-label="Cerrar diafragma" data-tecla="ArrowRight"><kbd>→</kbd></button></span>'+
  '<span class="ajuste"><button aria-label="Bajar exposición" data-tecla="ArrowDown"><kbd>↓</kbd></button><b class="luz"></b><button aria-label="Subir exposición" data-tecla="ArrowUp"><kbd>↑</kbd></button></span>'+
  '<button class="boton" data-tecla="Enter">Disparar<span class="largo">· Clic o Enter</span></button></footer><progress hidden max="1"></progress>'
 const $=s=>visor.querySelector(s)
 visor.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  b.blur()
  if(b.classList.contains('postura'))ctx.ctrl.alternarPostura()
  else if(b.dataset.zoom)rueda(Number(b.dataset.zoom))
  else tecla(b.dataset.tecla)
 }
 document.body.append(visor)
 const parte={postura:$('.postura span'),af:$('.af'),sujeto:$('.sujeto'),aumento:$('.aumento'),apertura:$('.apertura'),luz:$('.luz')}
 const barra=$('progress'),cuadro=$('.cuadro')
 function pintar(datos,nombre,modo,nivel,recorrido){
  const {tipo,apertura,exposicion}=datos
  const valores={postura:ctx.ctrl.player?.agachado?'Levantarse':'Agacharse',af:({auto:'Enfoque auto',planta:'Una planta',conjunto:'Grupo',escena:'Centro'})[modo],
   sujeto:nombre,aumento:nivel+'×',apertura:'f/'+apertura,luz:(exposicion>0?'+':'')+exposicion+' EV'}
  for(const k in parte)if(parte[k].textContent!==valores[k])parte[k].textContent=valores[k]
  if(!cuadro.classList.contains(tipo))cuadro.className='cuadro '+tipo
  barra.hidden=recorrido<=0
  if(recorrido)barra.value=recorrido
 }
 return {pintar,visible(v){
  if(v)$('.postura kbd').textContent=letra(ctx.prefs?.teclas?.KeyC||'KeyC')
  visor.hidden=!v
  document.body.classList.toggle('en-foto',v)
 }}
}
