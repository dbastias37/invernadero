import {traducir} from '../idioma/texto.js'
import {html} from './dibujo.js'
import {raton,indicaciones} from './raton.js'
import {crearRumbo} from './rumbo.js'

const boton=k=>'<kbd>'+html(k)+'</kbd>'
// Los atajos en japonés pueden ir seguidos de una partícula sin espacio (Eで).
const mando=/(?<![\p{Script=Latin}\p{N}-])(WASD|Shift|Enter|Esc|Tab|Espacio|Space|Espace|スペース|[A-Z])(?![\p{Script=Latin}\p{N}-])/gu
const teclas='ERCTQXGMHFKBNZV'
// Algunos editores ya entregan la tecla física. No intercambiarla dos
// veces si alguien asignó, por ejemplo, la tecla E al giro y la R a usar.
export function atajos(texto,tecla,fisicas=false){
 return html(traducir(texto)).replace(mando,k=>{
  if(k==='WASD')return caminar(tecla)
  if(k.length>1)return boton(k)
  if(fisicas&&[tecla('KeyE'),tecla('KeyR')].includes(k))return boton(k)
  if(!teclas.includes(k))return k
  return boton(fisicas?k:tecla('Key'+k))
 })
}
const caminar=tecla=>[...'WASD'].map(k=>boton(tecla('Key'+k))).join('')
const arrastre={lateral:'de lado',arriba:'hacia arriba',abajo:'hacia abajo'}
export const instruccion=(texto,movimiento)=>movimiento==='soltar'?texto.replace(/^Suelta el clic · /,''):
 texto.replace(/^(?:Clic (?:\+ |y )?arrastre(?: lateral| hacia (?:arriba|abajo))?|Mantén clic|Arrastra (?:hacia abajo|hacia arriba|de lado|[↑↓])|Frota ↔)\s*·\s*/i,'')

// Separar el dibujo de las cifras que cambian durante un riego o cobro.
// De lo contrario cada nuevo mililitro reinicia la animación del botón.
export function crearAyudas(panel,opciones,ctrl,objects,vivero){
 const {prefs,tecla}=opciones
 const rumbo=crearRumbo(ctrl,objects,vivero)
 const meta=panel.querySelector('.meta')
 meta.innerHTML='<span class="demostracion"></span><div><strong></strong><span></span></div>'
 const dibujo=meta.firstChild,titulo=meta.querySelector('strong'),detalle=meta.lastElementChild.lastElementChild
 const guia=document.createElement('aside')
 guia.className='rumbo';guia.hidden=true
 guia.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#143b31" stroke="#ebc278"/><path d="M20 5 31 31 20 26 9 31Z" fill="#ffe2a1"/><path d="M20 5V26L31 31Z" fill="#df9d47"/></svg><div><strong></strong><span></span></div>'
 panel.append(guia)
 const flecha=guia.querySelector('svg'),lugar=guia.querySelector('strong'),orientar=guia.querySelector('span')
 let inicio,anterior,anteriorTexto
 function mostrar(texto,gesto){
  if(!prefs.ayudas)gesto=null
  meta.hidden=!texto
  const marca=gesto+'-'+prefs.quieto
  if(anterior!==marca){
   anterior=marca
   dibujo.hidden=titulo.hidden=!gesto
   dibujo.innerHTML=gesto?raton(prefs.quieto,gesto):''
   titulo.textContent=gesto?indicaciones[gesto]:''
   meta.classList.toggle('conGesto',!!gesto)
  }
  if(anteriorTexto!==texto){
   anteriorTexto=texto
   detalle.innerHTML=texto
  }
 }
 function actualizar(e,grupo,pista,contenido,practica){
  const p=ctrl.player
  if(!inicio)inicio={...p}
  const guiando=prefs.ayudas
  const girar=ctrl.turning,examinar=ctrl.examinando
  const mov=girar?'lateral':examinar?'examinar':pista.movimiento
  if(guiando&&girar){
   contenido=(ctrl.blocked?'Sin espacio en ese sentido · ':'')+'Girar · '+boton(tecla('KeyE'))+' Fijar ángulo'
  }else if(guiando&&examinar)contenido='Gira el objeto · Suelta para volver'
  else if(pista.texto&&!girar){
   const original=guiando&&mov?instruccion(pista.texto,mov):pista.texto
   if(guiando&&pista.mirada){
    // El dibujo ya indica la dirección de cosecha. Si hay que arrastrar,
    // mantener explícita la diferencia con el clic corto para inspeccionar.
    const breve=mov==='clic'?original.replace('Clic para inspeccionar','Inspeccionar'):
     arrastre[mov]?original.replace(' · Clic y arrastra '+arrastre[mov],''):original
    contenido=breve.split(' · ').map(t=>'<span class="accionFicha">'+atajos(t,tecla,pista.teclasFisicas)+'</span>').join('<i class="rombo" aria-hidden="true"></i>')
   }else contenido=guiando?atajos(original,tecla,pista.teclasFisicas):html(original)
  }
  if(guiando&&!e&&!contenido&&!practica&&p.x<0){
   const mirar=document.pointerLockElement?'mirar':'libre'
   mostrar('Para mirar　·　'+caminar(tecla)+' Caminar',mirar)
  }else mostrar(contenido,mov)
  const destino=prefs.ayudas&&rumbo(e,grupo,pista)
  guia.hidden=!destino
  if(destino){
   const texto=destino.nombre+' · '+destino.metros+' m'
   if(lugar.textContent!==traducir(texto))lugar.textContent=texto
   if(orientar.textContent!==traducir(destino.pista))orientar.textContent=destino.pista
   flecha.style.transform='rotate('+destino.grados+'deg)'
  }
  if(!guiando||girar||examinar||pista.boquilla)return ''
  const cerca=Math.hypot(p.x-inicio.x,p.z-inicio.z)<2
  const sinMirar=Math.abs(inicio.yaw-p.yaw)+Math.abs(inicio.pitch-p.pitch)<.45
  if(!cerca)inicio.camino=true
  if(!sinMirar)inicio.miro=true
  const basicos=practica||grupo?.id==='inicio'
  if(basicos&&!pista.movimiento&&!ctrl.moving&&!pista.util&&(!inicio.camino||!inicio.miro)){
   const libre=!!document.pointerLockElement
   return caminar(tecla)+' Caminar　'+raton(prefs.quieto,libre?'mirar':'libre')+(libre?'Mueve el mouse para mirar':'Arrastra para mirar')
  }
  if(!e||pista.ubicando||pista.movimiento)return ''
  const o=ctrl.moving
  if(o&&!pista.cepellon&&pista.texto){
   const ver=o.kind==='small'?raton(prefs.quieto,'derecho')+' Mantén para examinar':''
   return boton(tecla('KeyR'))+' Girar　'+boton('Q')+' Devolver　'+ver
  }
  if(!pista.util&&!o){
   if(grupo?.id==='obras'){
    const herramienta=['','Escoba','','','Llave inglesa','Plumilla','Rodillo'][grupo.actual]
    if(herramienta)return raton(prefs.quieto,'central')+' Taller · '+herramienta
   }
   if(grupo?.id==='riego')return raton(prefs.quieto,'central')+' Herramientas · Pulverizador'
   if(grupo?.id==='siembra'&&grupo.actual===grupo.pasos.length-2)return raton(prefs.quieto,'central')+' Siembra · Elige un sobre'
  }
  return ''
 }
 return {actualizar,reiniciar(){inicio=null;guia.hidden=true}}
}
