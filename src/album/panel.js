import estilo from './estilo.css'
import {filtrar} from '../idioma/busqueda.js'
import {traducir} from '../idioma/texto.js'
import {html} from '../menu/dibujo.js'
import {rasgos} from '../barrio/catalogo.js'
import {porClave,etapa,peso} from '../vivero/catalogo.js'
import {esDemo} from '../demo/edicion.js'
import {porId} from '../bonsai/catalogo.js'
import {nivelFinal,ciclosBonsai} from './progreso.js'
import {coleccion,desplegar,numero,pendientes,parentesco,nombrePlanta} from './catalogo.js'
import {icono,tallo,estampa} from './arte.js'
import {arrastrar} from './arrastre.js'

const t=s=>html(traducir(s))
const numeroNivel=n=>t('Nivel '+n)
const etiquetas={pegada:'Pegada',pendiente:'Por pegar',abierta:'Disponible',cerrada:'Bloqueada',completa:'Juego completo'}
const simbolos={pegada:'si',pendiente:'suelta',abierta:'brote',cerrada:'candado',completa:'estrella'}
const rotulo=n=>t(n.nombre)+' · '+numeroNivel(n.nivel)+' · '+t(etiquetas[n.estado])
const boton=(accion,contenido,extra='')=>'<button type="button" data-accion="'+accion+'" '+extra+'>'+contenido+'</button>'
const paginaTam=12
function tarjeta(n,grande=false){
 const k=n.clave,espera=n.estado==='pendiente'
 return `<button type="button" class="especie ${n.estado}${grande?' lamina':''}" data-planta="${k}" ${espera?'data-hueco="'+k+'"':''} aria-label="${rotulo(n)}">
   <span class="mini">${estampa(k)}<b>${icono(simbolos[n.estado])}</b></span>
   ${grande?'<span class="cifra">№ '+numero(n)+'</span><span class="leyenda">'+t(n.nombre)+'</span>':''}</button>`
}

export function crearAlbum(juego,jugador,sonido){
 const css=document.createElement('style');css.textContent=estilo;document.head.append(css)
 const panel=document.createElement('dialog')
 panel.id='albumBotanico';panel.setAttribute('translate','no')
 panel.setAttribute('aria-labelledby','tituloAlbum')
 const aviso=document.createElement('aside')
 aviso.id='avisoPegatina';aviso.setAttribute('translate','no');aviso.setAttribute('role','status')
 aviso.hidden=true
 document.body.append(panel,aviso)
 const $=s=>panel.querySelector(s)
 let ultimas=[]
 let e,libro,actual,origen,modo,pagina,filtro,nivel,consulta,arbol,entrada,marco,ocultar,previo
 const gesto=arrastrar(panel,pegar)
 const contar=()=>pendientes(juego.leer()).length
 function ocultarAviso(){clearTimeout(ocultar);ultimas=[];aviso.hidden=true;aviso.replaceChildren()}
 juego.suscribir(nueva=>{
  const antes=previo;previo=nueva
  if(!juego.espacio||!nueva?.fisica||antes?.id!==nueva.id){ocultarAviso();return}
  if(antes.pegatinas===nueva.pegatinas)return
  const ganadas=Object.keys(nueva.pegatinas||{}).filter(k=>!antes.pegatinas?.[k]&&nombrePlanta(k))
  if(!ganadas.length)return
  ultimas.push(...ganadas)
  const k=ultimas[0],cuantas=pendientes(nueva).length
  clearTimeout(ocultar)
  aviso.innerHTML=estampa(k)+'<div><strong>'+t(ultimas.length===1?'¡Pegatina desbloqueada!':'¡Pegatinas desbloqueadas!')+
   ' · '+t(nombrePlanta(k))+(ultimas.length>1?' +'+(ultimas.length-1):'')+'</strong><span>'+
   t('Abre Pausa → Mis plantas y arrastra cada pegatina a su espacio.')+'</span></div><b>'+cuantas+'</b>'
  aviso.hidden=false
  ocultar=setTimeout(ocultarAviso,9500)
 })
 function abrir(){
  if(panel.open||!juego.espacio)return
  ocultarAviso()
  e=juego.leer();libro=coleccion(e)
  actual=libro.porCodigo.get(libro.pendientes[0])||libro.propias.find(n=>n.estado==='abierta')||libro.propias[0]
  modo='ramas';consulta='';filtro='';nivel=0;pagina=0;origen=null
  entrada=document.activeElement
  panel.innerHTML=`<header class="cab">
   <div class="titular">${tallo}<div><small>${t('Álbum botánico')}</small><h2 id="tituloAlbum">${t('Mis plantas')}</h2></div></div>
   <nav>${boton('ramas',icono('ramas')+t('Árbol'))}${boton('libro',icono('libro')+t('Colección'))}</nav>
   <div class="marcador"></div>
   ${boton('pendiente',icono('suelta')+'<span>'+t('Por pegar')+'</span><b></b>')}
   ${boton('cerrar',icono('cerrar'),'aria-label="'+t('Cerrar')+'"')}
   </header>
   <div class="pliego">
    <section class="mapa">
     <div class="herramientas"></div>
     <div class="cuadro"></div>
     <footer></footer>
    </section>
    <section class="paginaFicha"></section>
   </div>
   <div class="ab-tip" hidden></div><div class="ab-error" role="alert" hidden></div>`
  panel.showModal()
  pintar()
  $('[data-accion=ramas]').focus({preventScroll:true})
 }
 function cerrar(){
  gesto.terminar();cancelAnimationFrame(marco)
  panel.close();panel.replaceChildren()
  sonido('volver')
  entrada?.focus?.({preventScroll:true})
  entrada=libro=actual=e=arbol=origen=null
  const cantidad=contar()
  for(const contador of document.querySelectorAll('.pendientesAlbum'))contador.textContent=cantidad||''
 }
 function cabecera(){
  const n=libro.pendientes.length,p=$('[data-accion=pendiente]')
  p.querySelector('b').textContent=n;p.disabled=!n
  p.setAttribute('aria-label',t('Por pegar')+' · '+n)
  $('.marcador').innerHTML='<strong>'+libro.pegadas+' / '+libro.propias.length+'</strong> '+t(esDemo()?'Demo':'Pegadas')+
   '<progress max="'+libro.propias.length+'" value="'+libro.pegadas+'" aria-label="'+t('Pegadas')+'"></progress>'
  for(const op of $('nav').children)op.setAttribute('aria-pressed',op.dataset.accion===modo)
 }
 function pintar(){
  gesto.terminar();ocultarTip()
  $('.ab-error').hidden=true
  panel.dataset.modo=modo
  cabecera()
  if(modo==='ramas')dibujarArbol()
  else coleccionar()
  ficha()
 }
 function dibujarArbol(){
  arbol=desplegar(libro,actual,origen)
  const {visibles,ruta}=arbol
  origen=ruta[nivelFinal-2]
  const niveles=libro.columnas.map((fila,i)=>{
   const propias=fila.filter(n=>n.incluida||n.dia)
   return boton('nivel',numeroNivel(i+1)+'<small>'+(i===nivelFinal-1?t('Bonsáis'):propias.filter(n=>n.pegada).length+' / '+propias.length)+'</small>',
    'data-n="'+(i+1)+'" aria-pressed="'+(actual.nivel===i+1)+'"')
  }).join('')
  $('.herramientas').innerHTML='<div class="guia">'+icono('brote')+'<span>'+t('Cada planta que madura abre nuevas ramas.')+'</span></div>'
  $('.cuadro').innerHTML=`<div class="arbol"><div class="niveles">${niveles}</div>
   <div class="senderos"><svg class="conexiones" aria-hidden="true"></svg>
   ${visibles.map(fila=>'<div class="columna">'+fila.map(n=>tarjeta(n)).join('')+'</div>').join('')}</div></div>`
  for(const n of ruta)if(n)$('[data-planta="'+n.clave+'"]').classList.add('enRuta')
  marcar()
  $('footer').innerHTML=['pegada','pendiente','abierta','cerrada',...(esDemo()?['completa']:[])].map(k=>
   '<span class="'+k+'"><b>'+icono(simbolos[k])+'</b>'+t(etiquetas[k])+'</span>').join('')
  trazar()
  const objetivo=$('[data-planta="'+actual.clave+'"]')
  const zona=$('.cuadro'),r=objetivo.getBoundingClientRect(),b=zona.getBoundingClientRect()
  if(r.left<b.left||r.right>b.right)zona.scrollLeft+=r.left-b.left-(b.width-r.width)/2
  if(r.bottom>b.bottom)zona.scrollTop+=r.bottom-b.bottom+6
 }
 function trazar(){
  const svg=$('.conexiones')
  if(!svg)return
  const caja=svg.getBoundingClientRect(),centros=new Map()
  for(const el of panel.querySelectorAll('[data-planta]')){
   const r=el.getBoundingClientRect()
   centros.set(el.dataset.planta,{x:r.x-caja.x+r.width/2,y:r.y-caja.y+r.height/2})
  }
  const trazos=[]
  for(const fila of arbol.visibles.slice(1))for(const n of fila){
   const padre=n.bonsai==null?libro.porCodigo.get(n.anterior):origen
   const a=centros.get(padre.clave),b=centros.get(n.clave)
   const mitad=(a.x+b.x)/2
   const color=n.bonsai!=null?'final':padre.dia?'vivo':arbol.ruta.includes(n)?'ruta':''
   trazos.push(`<path class="${color}" d="M${a.x} ${a.y} C${mitad+9} ${a.y} ${mitad-9} ${b.y} ${b.x} ${b.y}"/>`)
  }
  svg.innerHTML=trazos.join('')
 }
 const medir=new ResizeObserver(()=>{if(panel.open&&modo==='ramas')trazar()})
 medir.observe(panel)
 function resultados(){
  const lista=libro.todas.filter(n=>(!nivel||nivel===n.nivel)&&(!filtro||n.estado===filtro)&&n.buscar.includes(consulta))
  // En la demo se puede ver todo el álbum. Primero van las fichas jugables.
  if(esDemo())lista.sort((a,b)=>Number(a.estado==='completa')-Number(b.estado==='completa'))
  return lista
 }
 function coleccionar(){
  const opciones=(lista,valor)=>lista.map(([k,v])=>'<option value="'+k+'" '+(k===valor?'selected':'')+'>'+v+'</option>').join('')
  $('.herramientas').innerHTML=`<label>${icono('buscar')}<input type="search" placeholder="${t('Nombre, familia o número')}" aria-label="${t('Buscar una planta')}" value="${html(consulta)}" maxlength="60" autocomplete="off"></label>
   <select data-filtro="nivel" aria-label="${t('Nivel')}">${opciones([[0,t('Todos los niveles')],...libro.columnas.map((_,i)=>[i+1,i===nivelFinal-1?t('Bonsáis'):numeroNivel(i+1)])],nivel)}</select>
   <select data-filtro="estado" aria-label="${t('Estado')}">${opciones([['',t('Todas')],...Object.entries(etiquetas).filter(([k])=>k!=='completa'||esDemo()).map(([k,v])=>[k,t(v)])],filtro)}</select>`
  grilla()
 }
 function grilla(){
  const lista=resultados(),total=Math.ceil(lista.length/paginaTam)
  pagina=Math.max(0,Math.min(total-1,pagina))
  const parte=lista.slice(pagina*paginaTam,(pagina+1)*paginaTam)
  if(parte.length&&!parte.includes(actual))actual=parte[0]
  $('.cuadro').innerHTML=parte.length?'<div class="grilla">'+parte.map(n=>tarjeta(n,true)).join('')+'</div>':
   '<div class="vacia">'+tallo+t('Sin resultados')+boton('limpiar',t('Mostrar todas'))+'</div>'
  $('.cuadro').scrollTop=0
  $('footer').innerHTML=boton('anterior',icono('atras'),'aria-label="'+t('Anterior')+'" '+(!pagina?'disabled':''))+
   '<strong>'+t('Página')+' '+(total?pagina+1:0)+' / '+total+'</strong>'+boton('siguiente',icono('sigue'),'aria-label="'+t('Siguiente')+'" '+(pagina+1>=total?'disabled':''))+
   '<span>'+lista.length+' '+t('especies')+'</span>'
  marcar()
 }
 function marcar(){
  for(const b of panel.querySelectorAll('[data-planta]'))b.setAttribute('aria-pressed',b.dataset.planta===actual.clave)
 }
 function acceso(n){
  return boton('ir',estampa(n.clave)+'<span>'+t(n.nombre)+'</span>'+icono('sigue'),'data-ir="'+n.clave+'"')
 }
 function ficha(){
  const n=actual,k=n.clave,p=libro.porCodigo.get(n.anterior),bonsai=n.bonsai!=null
  const suelta=n.estado==='pendiente'
  const visual=`<div class="casilla ${n.estado}" ${suelta?'data-hueco="'+k+'"':''}>
    <span class="num">№ ${numero(n)}</span>${estampa(k)}
    <b>${icono(simbolos[n.estado])}</b></div>`
  const titulo=`<small>${numeroNivel(n.nivel)} · ${t(n.grupo)}</small>
   <h3>${t(n.nombre)}</h3><i>${html(n.latin)}</i>`
  let info=''
  if(suelta){
   info=`<strong class="instruccion">${icono('subir')}${t('Arrastra la pegatina al recuadro')}</strong>
    <button type="button" data-suelta="${k}" class="suelta" aria-label="${t('Tomar y pegar con dos pulsaciones de Enter')}">
     ${estampa(k)}<span>№ ${numero(n)}</span></button>`
  }else{
   const precio=bonsai?porId.get('bonsai.planton-'+n.bonsai).precio:porClave.get(k).precio
   const estado=n.pegada?t('Pegada')+' · '+t('Día '+n.dia):n.estado==='abierta'?'Casa&amp;Jardín · '+peso(precio):t(etiquetas[n.estado])
   info='<div class="estado '+n.estado+'">'+icono(simbolos[n.estado])+estado+'</div>'
   if(!n.dia&&n.incluida&&!n.abierta){
    info+=bonsai?'<p>'+t('Madura una planta de nivel 6.')+'</p>'+boton('nivel',t('Ver nivel 6'),'data-n="6"'):
     '<p>'+t('Haz madurar primero')+'</p>'+acceso(p)
   }else if(!n.dia&&n.abierta&&n.incluida){
    if(bonsai){
     const dias=Math.max(0,...(e.vivero?.bonsai?.arboles||[]).filter(q=>q.S.sp===n.bonsai).map(q=>q.ciclosSanos||0))
     info+='<p>'+t('Completa 3 ciclos con vigor ≥ 60 % y humedad ≥ 20 %.')+' · '+dias+' / '+ciclosBonsai+'</p>'
    }else{
     const r=e.herbario?.[k]
     const ayuda=k==='F019'?'Aporca la papa o usa una maceta Patio.':k==='F030'?'Cultiva el tomate en un cajón o una maceta Patio.':'Llévala a madurez para ganar su pegatina.'
     info+='<p>'+t(ayuda)+'</p>'
     if(r?.edad!=null&&r.edad<7)info+='<div class="avance">'+t('Mejor etapa')+' · '+t(etapa(porClave.get(k),r))+'</div>'
    }
   }
   if(p)info+='<p class="afinidad">'+t('En común')+' · '+html(parentesco(n,p))+'</p>'
   if(!bonsai){
    info+='<div class="cuidados"><span>'+icono('sol')+t(rasgos[n.luz].nombre)+'</span><span>'+icono('agua')+t(rasgos[n.riego].nombre)+'</span></div>'
   }else info+='<p>'+t(n.luz)+'</p>'
   if(n.hijas.length||n.nivel===nivelFinal-1){
    info+='<h4>'+t('Abre paso a')+'</h4>'
    if(n.nivel===nivelFinal-1)info+=boton('nivel',t('Bonsáis')+' '+icono('sigue'),'data-n="'+nivelFinal+'"')
    else info+=n.hijas.map(q=>acceso(libro.porCodigo.get(q))).join('')
   }
  }
  const identidad=html(jugador().nombre)+' · '+html(e.nombre)
  $('.paginaFicha').innerHTML=`<div class="hojaFicha${suelta?' paraPegar':''}">
   <div class="firma" title="${identidad}">${identidad}</div>${visual}${titulo}${info}
   ${modo==='libro'?boton('ramas',icono('ramas')+t('Ver en el árbol')):''}
   </div>`
  $('.paginaFicha').scrollTop=0
 }
 function elegir(n){
  if(!n)return
  actual=n
  if(modo==='ramas')pintar()
  else{marcar();ficha()}
 }
 function pegar(k){
  if(k!==actual.clave||e.id!==juego.leer()?.id)return
  const r=juego.accion('pegar',{clave:k})
  if(!r.ok){
   const err=$('.ab-error');err.hidden=false;err.textContent=traducir(r.mensaje)
   return
  }
  sonido('elegir')
  e=juego.leer();libro=coleccion(e);actual=libro.porCodigo.get(k)
  if(origen)origen=libro.porCodigo.get(origen.clave)
  if(filtro==='pendiente'){filtro='';pagina=Math.floor(resultados().indexOf(actual)/paginaTam)}
  pintar()
  $('.casilla').classList.add('recien')
  const siguiente=$('[data-accion=pendiente]')
  if(!siguiente.disabled)siguiente.focus({preventScroll:true})
  else $('[data-accion=cerrar]').focus({preventScroll:true})
 }
 function buscar(){
  consulta=filtrar($('input').value.trim());pagina=0
  filtro=$('[data-filtro=estado]').value;nivel=Number($('[data-filtro=nivel]').value)
  grilla();ficha()
 }
 panel.oninput=ev=>{if(ev.target.matches('input'))buscar()}
 panel.onchange=ev=>{if(ev.target.matches('select'))buscar()}
 function accion(b){
  const a=b.dataset.accion
  if(a==='cerrar')return cerrar()
  if(b.dataset.suelta)return
  sonido('elegir')
  if(b.dataset.planta){elegir(libro.porCodigo.get(b.dataset.planta));return}
  if(a==='pendiente'||a==='ir'||a==='ramas'){
   const cola=libro.pendientes,k=a==='pendiente'?cola[(cola.indexOf(actual.clave)+1)%cola.length]:b.dataset.ir
   modo='ramas';elegir(libro.porCodigo.get(k)||actual)
   return
  }
  if(['nivel','libro','limpiar'].includes(a)){
   nivel=Number(b.dataset.n)||0;filtro='';consulta='';modo='libro'
   pagina=Math.max(0,Math.floor(resultados().indexOf(actual)/paginaTam))
  }else if(a==='anterior')pagina--
  else if(a==='siguiente')pagina++
  pintar()
 }
 panel.onclick=ev=>{
  const b=ev.target.closest('button:enabled')
  if(b&&!gesto.activo)accion(b)
 }
 function ocultarTip(){const el=$('.ab-tip');if(el)el.hidden=true}
 panel.onpointerover=ev=>{
  const b=ev.target.closest('[data-planta]')
  if(!b||ev.pointerType==='touch'||modo!=='ramas')return
  const tip=$('.ab-tip'),n=libro.porCodigo.get(b.dataset.planta)
  tip.innerHTML=t(n.nombre)+' · № '+numero(n);tip.hidden=false
  const r=b.getBoundingClientRect()
  tip.style.left=Math.max(4,Math.min(innerWidth-tip.offsetWidth-4,r.left+(r.width-tip.offsetWidth)/2))+'px'
  tip.style.top=(r.top-tip.offsetHeight-6)+'px'
 }
 panel.onpointerout=ocultarTip
 panel.addEventListener('scroll',ocultarTip,true)
 panel.oncancel=ev=>{ev.preventDefault();cerrar()}
 function teclado(ev){
  if(!panel.open)return
  if(gesto.teclado(ev)){ev.preventDefault();return}
  if(ev.code==='Escape'){
   ev.preventDefault()
   if(!ev.repeat)cerrar()
   return
  }
  if(ev.target.matches?.('input,select'))return
  if(modo==='ramas'&&ev.code.startsWith('Arrow')){
   ev.preventDefault()
   const i=actual.nivel-1,fila=arbol.visibles[i],j=fila.indexOf(actual)
   const n=({ArrowRight:arbol.ruta[i+1],ArrowLeft:arbol.ruta[i-1],ArrowUp:fila[j-1],ArrowDown:fila[j+1]})[ev.code]
   if(n){elegir(n);$('[data-planta="'+actual.clave+'"]').focus()}
  }
 }
 return {abrir,teclado,contar,ocultarAviso,get abierto(){return panel.open}}
}
