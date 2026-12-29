import {traducir} from '../idioma/texto.js'
import {grabado} from './grabados.js'
import {raton} from './raton.js'
import {gestosRueda} from './ruedaTactil.js'
import css from './rueda.css'
import {iconosAmiga,insigniaAmiga} from '../amiga/menu.js'
const trazos={
 ...iconosAmiga,
 bonsai:'M5 29H35L31 36H9ZM17 29C30 21 11 21 21 11M20 19L30 14M18 20L10 16M12 17C0 18 2 7 13 8C17 0 29 2 30 8C41 8 38 18 29 16M11 38V36M29 38V36',
 jardinera:'M4 23H36L34 36H6ZM7 22V4H33V22M7 4L25 22M17 4L33 20M27 4L33 10M33 4L15 22M23 4L7 20M13 4L7 10',
 colgante:'M17 6 A3 3 0 1 0 23 6 A3 3 0 1 0 17 6 M20 9L6 23H34L20 9M7 23Q20 48 33 23M20 9V37',
 estante:'M5 4v32M35 4v32M4 10h32M4 21h32M4 32h32M11 15h7v6h-7zM22 26h7v6h-7z',
 escalera:'M5 35 16 5h10l9 30M14 35 25 5M14 11h9m-11 6h9m-11 6h9m-11 6h9M26 11h2m-5 6h6m-8 6h10m-12 6h14',
 silicona:'M10 10h20v10H10zM30 12l8 3-8 3M10 15H3v8M13 20l-3 13h6l3-13m1 0 3 8M15 10v10',
 'plano-azul':'M4 7h32v26H4ZM8 12h16v13H8ZM8 18.5h16M16 12v13M29 12h3m-3 4h3m-3 5h2M9 29h19m3 0h1',
 'planos-enrollados':'M7 33 3 29 19 5M7 33l17-22M19 5c4-4 11 2 6 6-4 3-10-3-6-6Zm-4 30-4-5 16-19m-12 24 20-17M27 11c4-5 13 3 8 7s-12-2-8-7ZM10 19l6 5m2-3 5 6',
 llave:'M12 5q-10 1-6 11 2 4 8 4l14 15q7 2 7-5L20 15q2-8-4-11l-1 8-5-1ZM29 29l1 1',
 plumilla:'M4 9h32v6H4ZM14 15l4 6v14h4V21l4-6',
 rodillo:'M4 5h24v10H4ZM28 10h6v9l-15 3v4M16 26h6v10h-6Z',
 lamina:'M6 5h28v30H6ZM10 9h20v22H10ZM20 26q-1-12 7-12 0 7-7 8-7 0-6-5 6 0 6 6',
 sobre:'M8 4h24v32H8ZM8 10h24M8 31h24M19 26q-1-10 8-11-1 9-8 9-6-1-6-6 7 0 6 7',
 turba:'M5 12a15 6 0 1 0 30 0 15 6 0 1 0-30 0M5 12v15a15 6 0 1 0 30 0V12M5 20a15 6 0 1 0 30 0',
 camara:'M4 12h8l3-5h10l3 5h8v20H4ZM13 22a7 7 0 1 0 14 0 7 7 0 1 0-14 0M30 16h2',
 libro:'M20 10Q11 4 3 8v23q8-4 17 2 9-6 17-2V8q-8-4-17 2v23M8 14l7 2m-7 4 7 2m10-6 7-2m-7 8 7-2',
 frasco:'M14 4h12v6H14ZM16 10v5l-6 5v15h20V20l-6-5v-5M10 22h20M10 31h20M17 26h6',
 horquilla:'M11 5v10q0 5 9 5t9-5V5M20 5v20m-3 0h6v11h-6z',
 sonda:'M11 4h18v19H11ZM15 8h10v7H15ZM19 19h2m-4 4v13m6-13v13',
 aro:'M3 20a17 10 0 1 0 34 0 17 10 0 1 0-34 0M8 20a12 6 0 1 0 24 0 12 6 0 1 0-24 0M20 10V4',
 foco:'M15 25C0 8 23-3 30 12q2 8-5 13ZM15 30h10m-8 5h6M20 24v-9m-4 0 4 3 4-3',
}
const mod=(n,m)=>(n%m+m)%m
const deslizar='<svg aria-hidden="true" viewBox="0 0 18 18"><path d="M9 2v14M5 6l4-4 4 4M5 12l4 4 4-4"/></svg>'
export function crearRueda({canvas,amiga,prefs,sonido,avisar,permitido,opciones,actual,liberar}){
 const estilo=document.createElement('style'),panel=document.createElement('section')
 estilo.textContent=css;panel.id='implementos';panel.hidden=true;panel.setAttribute('aria-live','polite')
 panel.innerHTML=`<div class="bandaRueda">
  <div class="arco"></div><div class="flechas"><span>‹</span><span>›</span></div>
  <div class="marca"></div><div class="piezas"></div><div class="nombre"></div>
  <button type="button" class="atajoAmiga" hidden>${insigniaAmiga}<span></span><kbd>K</kbd></button>
  <div class="detalleAmiga"></div><div class="raciones"></div><div class="pista"></div>
  <button type="button" class="soloTactil seccionRueda" aria-label="Sección siguiente"></button>
  <button type="button" class="soloTactil cerrarRueda" aria-label="Cerrar rueda"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M6 18 18 6"/></svg></button>
  <button type="button" class="soloTactil anteriorRueda" aria-label="Objeto anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
  <button type="button" class="soloTactil siguienteRueda" aria-label="Objeto siguiente"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
  <div class="soloTactil avisoCerrar">Baja el dedo para cerrar</div>
 </div>`
 document.body.append(estilo,panel)
 const el=k=>panel.querySelector('.'+k)
 let arrastreHecho=false,giroHecho=false
 let grupos=[],categoria=0,indice=0,pulsado=-1,distancia=0,arrastro=false,espera
 const memoria=new Map(),atajo=el('atajoAmiga')
 let presentando=false,grupoAmiga=-1,grupoAnterior=0,refresco,recienAbierta=false
 const enAmiga=()=>categoria===grupoAmiga
 const esTactil=()=>panel.classList.contains('tactil')
 const limpiarGesto=gestosRueda(panel,{girar,cambiar,cerrar})
 function estadoAmiga(){
  if(panel.hidden||!enAmiga())return
  if(!amiga.grupo.visible){cerrar();return}
  const {comida,agua}=amiga.estado
  const nombre='Amiga · '+amiga.animo+' · '+(indice+1)+' / '+items().length
  const plato='Comida '+comida+'/2 · Agua '+agua+'/3'
  const pista=presentando&&items()[indice][0]==='amiga-acariciar'
   ?'Bigotes · Comida y juguetes en Mascotas del notebook'
   :items()[indice][5]()
  if(el('detalleAmiga').textContent!==traducir(pista))el('detalleAmiga').textContent=pista
  if(el('marca').textContent!==traducir(nombre))el('marca').textContent=nombre
  if(el('raciones').textContent!==traducir(plato))el('raciones').textContent=plato
 }
 function alternar(){
  if(grupoAmiga<0||panel.hidden)return
  cambiar((enAmiga()?grupoAnterior:grupoAmiga)-categoria)
  sonido('hoja')
 }
 atajo.addEventListener('mousedown',e=>{if(e.button===0)e.preventDefault()})
 atajo.addEventListener('click',alternar)
 const items=()=>grupos[categoria][1]
 const capturar=e=>{e.preventDefault();e.stopImmediatePropagation()}
 function cerrar(){
  clearTimeout(espera);clearInterval(refresco);presentando=false;panel.hidden=true;pulsado=-1;recienAbierta=false
  if(esTactil()){limpiarGesto();panel.classList.remove('tactil')}
  document.body.classList.remove('con-rueda')
 }
 function renovar(){
  clearTimeout(espera)
  if(!esTactil()&&pulsado<0)espera=setTimeout(cerrar,enAmiga()?11200:5300)
 }
 function posicion(n){
  if(esTactil())return 'translate(calc('+n+' * var(--paso)), '+(n*n*2.5)+'px)'
  const a=n*.32
  return 'translate('+Math.sin(a)*17.5+'em,'+(1-Math.cos(a))*8+'em) rotate('+n*9+'deg) scale('+(n===0?1.17:1-Math.abs(n)*.098)+')'
 }
 function pintar(giro=0,salto=0){
  const lista=items(),n=lista.length,nombre=grupos[categoria][0],obj=lista[indice],tactil=esTactil()
  memoria.set(nombre,obj[0])
  el('marca').textContent=nombre+'    ·    '+(indice+1)+' / '+n
  panel.classList.toggle('con-amiga',enAmiga())
  atajo.hidden=grupoAmiga<0
  clearInterval(refresco)
  if(!atajo.hidden){
   atajo.querySelector('span').textContent=enAmiga()?'Volver':'Amiga'
   atajo.setAttribute('aria-label',enAmiga()?'Volver al grupo anterior':'Acciones de Amiga')
   if(enAmiga()){
    estadoAmiga()
    if(!panel.hidden)refresco=setInterval(estadoAmiga,500)
   }
  }
  el('nombre').textContent=obj[1]
  const ayuda=prefs.ayudas&&!enAmiga()
  const gesto=ayuda&&!arrastreHecho?'Mantén clic y desliza para cambiar de grupo':ayuda&&!giroHecho?'Gira la rueda para recorrer los útiles':'Arrastra para cambiar de grupo'
  if(tactil){
   giro=Math.sign(giro)
   panel.classList.toggle('unObjeto',n===1)
   el('seccionRueda').hidden=grupos.length===1
   el('pista').innerHTML=(grupos.length>1?'<span>'+deslizar+' Secciones</span>':'')+
    (n>1?'<span class="horizontal">'+deslizar+' Objetos</span>':'')+'<span>Mantén y baja para cerrar</span>'
  }else el('pista').innerHTML=enAmiga()
   ?'<span><b>Clic izquierdo</b> Elegir</span><span><b>K</b> Volver</span>'
   :raton(prefs.quieto,ayuda&&arrastreHecho&&!giroHecho?'rueda':'vertical')+'<span>'+gesto+'</span><span><b>Clic izquierdo</b> Equipar</span>'
  if(obj[4])el('pista').textContent=obj[4]
  const fila=el('piezas');fila.replaceChildren()
  for(let j=-Math.min(2,Math.floor((n-1)/2));j<=Math.min(2,Math.floor(n/2));j++){
   const i=mod(indice+j,n),a=lista[i],pieza=document.createElement(enAmiga()||tactil?'button':'div')
   if(enAmiga()||tactil){
    pieza.type='button';pieza.title=a[1]
    if(enAmiga())pieza.dataset.orden=a[0].slice(6)
    if(a[4])pieza.setAttribute('aria-disabled','true')
    pieza.setAttribute('aria-label',a[1])
    pieza.onmousedown=e=>{if(e.button===0)e.preventDefault()}
    pieza.onclick=()=>{indice=i;elegir()}
   }
   pieza.className='pieza'+(j?'':' elegida')+(a[2].startsWith('plano')?' planos':'')
   pieza.innerHTML=grabado(a[2],trazos[a[2]]||trazos.sobre)
   if(a[2]==='sobre'&&a[5]){
    const img=new Image()
    img.alt=a[1]
    img.onload=()=>pieza.replaceChildren(img)
    a[5]().then(src=>{img.src=src}).catch(()=>{})
   }
   pieza.style.transform=posicion(j);fila.append(pieza)
   if(!prefs.quieto&&(giro||salto))pieza.animate([
    {transform:posicion(j+giro)+' translateY('+salto*2+'em)',opacity:salto||Math.abs(j+giro)>2?.12:.9},
    {transform:posicion(j),opacity:1}],{duration:tactil?150:235,easing:'cubic-bezier(.19,.76,.21,1)'})
  }
  renovar()
 }
 function abrir(tactil=false){
  if(!permitido())return false
  grupos=opciones().filter(g=>g[1].length)
  if(!grupos.length)return false
  const id=actual()
  categoria=Math.max(0,grupos.findIndex(g=>g[1].some(a=>a[0]===id)))
  indice=Math.max(0,items().findIndex(a=>a[0]===id))
  grupoAmiga=grupos.findIndex(([nombre])=>nombre==='Amiga')
  grupoAnterior=categoria
  panel.classList.toggle('tactil',tactil)
  panel.hidden=false;document.body.classList.add('con-rueda')
  pintar();return true
 }
 function abrirTactil(){
  if(esTactil())return true
  if(!abrir(true))return false
  sonido('hoja')
  return true
 }
 function girar(n){
  if(panel.hidden&&!abrir())return false
  giroHecho=true
  indice=mod(indice+n,items().length)
  pintar(n);return true
 }
 function cambiar(n){
  if(!enAmiga())grupoAnterior=categoria
  categoria=mod(categoria+n,grupos.length)
  indice=Math.max(0,items().findIndex(a=>a[0]===memoria.get(grupos[categoria][0])))
  pintar(0,Math.sign(n))
 }
 function elegir(){
  const id=items()[indice][0]
  memoria.set(grupos[categoria][0],id)
  cerrar()
  if(!permitido())return
  // La entrega, la cosecha o una recarga pueden haber cambiado mientras se elegía.
  const item=opciones().flatMap(g=>g[1]).find(a=>a[0]===id)
  if(!item||item[4])return avisar(item?.[4]||'Este implemento ya no está disponible.')
  // Llamar, jugar y servir no devuelven las herramientas que lleva el jugador.
  if(item[2]!=='libro'&&(!enAmiga()||id==='amiga-acariciar'))liberar()
  item[3]()
  sonido('hoja')
 }
 function tecla(k,repetida=false){
  if(panel.hidden)return false
  if(k==='KeyK'&&grupoAmiga>=0){if(!repetida)alternar()}
  else if(k==='ArrowUp'||k==='ArrowDown')cambiar(k==='ArrowUp'?-1:1)
  else if(k==='ArrowRight'||k==='ArrowLeft')girar(k==='ArrowRight'?1:-1)
  else if(k==='Enter'||k==='KeyE')elegir()
  else if(['KeyQ','Escape'].includes(k))cerrar()
  else{cerrar();return false}
  return true
 }
 window.addEventListener('mousedown',e=>{
  if(e.button>1||e.target!==canvas&&!(e.button===1&&panel.contains(e.target)))return
  recienAbierta=panel.hidden
  if(recienAbierta){
   if(e.button!==1||!abrir())return
   sonido('hoja')
  }
  capturar(e);pulsado=e.button;distancia=0;arrastro=false;renovar()
 },true)
 window.addEventListener('mousemove',e=>{
  if(panel.hidden)return
  capturar(e)
  if(pulsado<0)return
  distancia+=e.movementY
  if(Math.abs(distancia)<39)return
  const sentido=Math.sign(distancia)
  distancia=0;arrastro=true;arrastreHecho=true;cambiar(sentido)
 },true)
 window.addEventListener('mouseup',e=>{
  if(e.button!==pulsado)return
  capturar(e);pulsado=-1;renovar()
  if(!recienAbierta&&!arrastro&&e.button===0)elegir()
 },true)
 for(const target of [canvas,panel])target.addEventListener('auxclick',e=>{if(e.button===1)e.preventDefault()})
 panel.addEventListener('wheel',e=>{
  if(!e.deltaY||e.ctrlKey||e.metaKey||e.shiftKey||(e.buttons&2))return
  if(!panel.hidden&&permitido()){capturar(e);girar(-Math.sign(e.deltaY))}
 },{passive:false})
 window.addEventListener('blur',cerrar)
 document.addEventListener('visibilitychange',cerrar)
 function presentarAmiga(tactil){
  if(!abrir(tactil))return
  if(grupoAmiga<0){cerrar();return}
  presentando=true;categoria=grupoAmiga
  indice=items().findIndex(a=>a[0]==='amiga-acariciar')
  pintar()
  clearTimeout(espera)
 }
 return {presentarAmiga,cerrar,girar,tecla,abrirTactil,get tactil(){return esTactil()},get abierta(){return !panel.hidden}}
}
