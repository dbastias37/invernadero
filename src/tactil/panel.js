import {estilo} from './estilo.js'

export const pantallaTactil=()=>matchMedia('(pointer: coarse)').matches||
 (!!navigator.maxTouchPoints&&!matchMedia('(pointer: fine)').matches)

const trazos={
 mano:'M7 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7c-3.5 0-5-2-6-4l-3-5c-1-2 1-3 2.5-1l1.5 2z',
 usar:'M5 7a7 7 0 0 1 14 0M9 18l-4-5q-1-2 1.5-2L10 14V7a1.7 1.7 0 0 1 3.4 0v4l5 1q2 .5 1.5 3L18 21h-7z',
 mas:'M5 12h.1M12 12h.1M19 12h.1',
 pausa:'M8 5v14m8-14v14',
 devolver:'M8 4 3 9l5 5M4 9h10a6 6 0 0 1 0 12h-3',
 girar:'M20 9a8.5 8.5 0 1 0 0 6m0-11v6h-6',
 guia:'M12 6q-4-3-10-1v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 precio:'M3 4h9l10 10-8 8L3 11zM7.5 8h.3',
 mensaje:'M3 5h18v13H10l-6 4v-4H3zM4 6l8 6 8-6',
 misiones:'M5 5h14v16H5zM9 3h6v4H9zM8 14l2.5 2.5L16 11',
 camara:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 arriba:'M6 15l6-6 6 6',cerrar:'M6 6l12 12M6 18 18 6',menos:'M5 12h14',masAjuste:'M5 12h14M12 5v14'
}
function svg(k){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='mas'?4:k==='pausa'?3:1.7)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+trazos[k]+'"/></svg>'
}
function boton(k,i,t,solo=false){
 return '<button type="button" data-accion="'+k+'" aria-label="'+t+'">'+svg(i)+(solo?'':'<span>'+t+'</span>')+'</button>'
}
export function panelMovil(){
 const g=document.createElement('div')
 g.id='mandosHoja';g.hidden=true
 // El lanzador 1.0 reconoce los antiguos mandos + y − y recompone su propio panel.
 // Los ajustes contextuales son independientes del tirador de Útiles.
 g.innerHTML='<style>'+estilo+'</style>'+
  '<div class="palanca" data-accion="andar" aria-label="Caminar. Empuja hasta el borde para correr"><i></i></div>'+
  boton('KeyP','pausa','Pausa',true)+
  '<nav class="utiles" aria-label="Herramientas">'+boton('menos','menos','Disminuir',true)+
  '<button type="button" data-accion="utiles" aria-label="Abrir útiles" aria-controls="implementos">'+svg('arriba')+'<span>Útiles</span></button>'+
  boton('mas','masAjuste','Aumentar',true)+'</nav>'+
  '<nav class="mano" aria-label="Acciones">'+boton('KeyQ','devolver','Guardar')+boton('opciones','mas','Más acciones',true)+
  boton('arrastre','usar','Usar')+boton('KeyE','mano','Tomar')+'</nav>'+
  '<div class="velo" data-accion="cerrar" hidden></div>'+
  '<nav class="acciones" id="accionesMoviles" aria-label="Más acciones" hidden>'+
  boton('KeyR','girar','Girar')+boton('KeyT','precio','Precio')+boton('KeyX','devolver','Vaciar')+
  boton('Tab','misiones','Misiones')+boton('KeyM','mensaje','Enviar foto')+boton('KeyF','camara','Foto')+
  boton('KeyB','guia','Banco')+boton('guia','guia','Guía y plano')+boton('cerrar','cerrar','Cerrar')+'</nav>'
 document.body.append(g)
 const controles=Object.fromEntries([...g.querySelectorAll('button')].map(b=>[b.dataset.accion,b]))
 const menu=g.querySelector('.acciones'),velo=g.querySelector('.velo')
 controles.opciones.setAttribute('aria-controls',menu.id)
 controles.opciones.setAttribute('aria-expanded','false')
 function desplegar(b){
  menu.hidden=velo.hidden=!b
  controles.opciones.setAttribute('aria-expanded',String(b))
 }
 const mostrar=(k,b)=>{if(controles[k].hidden===!!b)controles[k].hidden=!b}
 function nombre(k,t){
  const b=controles[k]
  if(b.getAttribute('aria-label')===t)return
  b.setAttribute('aria-label',t)
  b.querySelector('span').textContent=t
 }
 function actualizar({texto='',ubicando,boquilla,ajuste,accion,directo},ctx){
  const {ctrl,util,reparto}=ctx,lleva=!!(ctrl.moving||util),libre=!ctrl.ajustes.campana
  const cargando=util==='paquete-cata'
  const puerta=ctrl.actuators?.[ctrl.hover]
  const giro=ctrl.turning
  const verbo=texto.match(/\bE[ ·]+(Abrir|Cerrar|Bajar|Subir|Hablar|Tomar|Dejar|Instalar|Soltar|Podar|Recoger|Mover|Elegir|Apilar|Regar)\b/i)?.[1]
  const principal=giro?'Fijar':boquilla?'Bajar':(verbo?verbo[0].toUpperCase()+verbo.slice(1).toLowerCase():
   accion||(puerta&&!ctrl.moving?(puerta.target?'Cerrar':'Abrir'):ubicando?'Instalar':ctrl.moving?'Dejar':/\bE\b/.test(texto)?'Acción':'Tomar'))
  nombre('KeyE',principal)
  const siembra=util==='discos-turba'||util==='huerto-sobre'
  const soloUso=!!(siembra||directo&&!ctrl.moving)
  mostrar('KeyE',!soloUso)
  nombre('arrastre',giro?'Girar':util==='discos-turba'?'Colocar':util==='huerto-sobre'?'Sembrar':util==='abrir-turba'?'Abrir':directo?'Aplanar':'Usar')
  nombre('KeyQ',reparto?.dialogo?'Rechazar':ctrl.moving?'Devolver':'Guardar')
  mostrar('KeyQ',!cargando&&!boquilla&&(lleva||!!reparto?.dialogo))
  mostrar('arrastre',!cargando&&!boquilla&&!ubicando)
  mostrar('KeyX',/\bX\b/.test(texto))
  nombre('KeyX',/plegar/i.test(texto)?'Plegar':'Vaciar')
  mostrar('KeyR',!giro&&(!!ctrl.moving||!!ubicando||util==='escalera'||/\bR\b/.test(texto)))
  nombre('KeyR',/R[ ·]+Pila/i.test(texto)?'Pila':/R[ ·]+(?:Quitar|Devolver)/i.test(texto)?'Retirar':'Girar')
  mostrar('KeyT',!libre&&!giro&&!ubicando&&/\bT\b/.test(texto)||!!ctx.techo?.subida)
  nombre('KeyT',ctx.techo?.subida?'Silicona':/T[ ·]+Tomar/i.test(texto)?'Una unidad':/\bT\b/.test(texto)&&!/precio|etiqueta/i.test(texto)?'Alternar':'Precio')
  mostrar('Tab',!libre&&!giro)
  mostrar('KeyM',!libre&&!giro&&!ubicando&&ctx.datos?.prologo?.foto===3)
  mostrar('KeyB',libre)
  mostrar('KeyF',libre||(!lleva&&!ubicando&&!!ctx.juego?.leer()?.vivero?.regalo))
  nombre('KeyF',libre?'Práctica':'Foto')
  mostrar('menos',!!ajuste);mostrar('mas',!!ajuste)
  mostrar('utiles',!cargando&&!giro&&!boquilla&&!ubicando&&!reparto?.dialogo&&!ctx.techo?.subida)
 }
 return {g,desplegar,actualizar,get abierto(){return !menu.hidden}}
}
