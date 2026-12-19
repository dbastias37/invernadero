import * as T from 'three'
import fotos from '../../assets/estudio/fotos.json' with {type:'json'}
import {miniatura} from '../vivero/escena.js'
import {porClave} from '../vivero/catalogo.js'
import {clasificacion,pesos,leerPrecio,especies} from './mercado.js'
import {estilo} from './estilo.js'
import {preparar,enSalon,nombreMaceta,ubicacion} from './exhibicion.js'
import {atencion} from './clientes.js'

const rama='<svg viewBox="0 0 48 48" fill="none" stroke="#e3e9ad" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 43Q22 33 31 13M23 28Q4 26 6 8Q23 12 23 28M25 25Q24 8 42 4Q43 22 25 25M15 36Q30 24 42 32Q29 45 15 36Z"/><path d="M10 14L22 26M35 12L25 25M16 36L34 34"/></svg>'
const maqueta=`
<style>${estilo}</style>
<button id="preciosAbrir">${rama}<strong>P · Precios</strong><span></span></button>
<div id="pistaPrecio" class="flota" hidden></div>
<div id="avisoPrecio" class="flota" role="status" hidden></div>
<div id="idea" class="flota" aria-live="polite" hidden><b></b><span></span></div>
<dialog id="libroPrecio" aria-labelledby="tituloPrecio">
 <header>${rama}<div><small>SEGUNDA HOJA &nbsp; / &nbsp; SALÓN</small><h1 id="tituloPrecio">Precios de la florería</h1></div>
  <button id="pCerrar">Volver · Esc</button></header>
 <div class="hojas">
  <form id="pEditor">
   <div id="pInicio">
    <div id="pIlustra"></div><h2>Tu primera etiqueta</h2>
    <p>Elige el precio de cada planta. Quien se acerque al macetero leerá la etiqueta antes de decidir si compra.</p>
    <p id="pInvitacion">Cata te dejó una lavanda, un girasol y un tagete. Puedes recibirlos una vez en los maceteros libres de la isla.</p>
   </div>
   <div id="pFicha">
   <label>Macetero<select id="pMaceta"></select></label>

   <div class="marbete"><div class="papel">
    <div id="especiePrecio"></div>
    <div class="importe">
     <button type="button" id="pBajar" aria-label="Bajar 100 pesos">−</button>
     <span>$</span><input id="pValor" inputmode="numeric" autocomplete="off" maxlength="10" aria-label="Precio en pesos chilenos" required>
     <button type="button" id="pSubir" aria-label="Subir 100 pesos">+</button>
    </div>
    <div id="delta" aria-live="polite"></div>
   </div></div>
   <div class="linea"><span>Mercado &nbsp;<b id="precioBase"></b></span><button type="button" id="pIgual">Igualar precio</button></div>
   <button id="precioEnviar" type="submit">Atar etiqueta</button>
   <div class="alternas"><button id="pSolo" type="button">Solo etiquetar</button><button id="pQuitar" type="button">Quitar etiqueta</button></div>
   <p id="pConsejo"></p></div>
   <button type="button" id="pMuestras">Recibir plantas de Cata</button>
   <button type="button" id="pCultivar">Abrir cuaderno de cultivo</button>
   <p id="pDetalle" role="status"></p>
  </form>
  <section>
   <nav><button aria-pressed="true" id="pLista">Más vendidas</button><button aria-pressed="false" id="pBuscar">Buscar</button><button aria-pressed="false" id="pNotas">Pensamientos</button></nav>
   <div id="ranking">
    <input id="pFiltro" type="search" placeholder="Buscar entre 303 plantas" aria-label="Buscar planta o código" hidden>
    <table><thead><tr><th>Planta</th><th>Mercado</th><th>Vendidas</th></tr></thead><tbody></tbody></table>
    <p>Valores base en pesos chilenos del juego. Cada etiqueta usa el precio de su variedad. Las ventas del local definen el orden y la demanda desempata.</p>
    <div class="paginas" hidden id="pPaginas"><button id="pAtras">Anterior</button><span></span><button id="pMas">Siguiente</button></div>
   </div>
   <div id="historial" hidden></div>
  </section>
 </div>
 <footer><div><b id="pTotal"></b> <span id="pVentas"></span></div>
  <button id="pTienda"></button></footer>
</dialog>`

export function instalarPrecios({scene,ctrl,objects,building,camera,canvas,meson,banco,vivero}){
 const tienda=preparar(objects,vivero)
 const {macetas,estado}=tienda
 const p=o=>estado.puestos[o.id]
 const panel=document.createElement('div')
 panel.id='mercadoSH';panel.innerHTML=maqueta
 document.body.append(panel)
 const $=id=>panel.querySelector('#'+id)
 const boton=$('preciosAbrir'),libro=$('libroPrecio'),pista=$('pistaPrecio'),idea=$('idea')
 const selector=$('pMaceta'),valor=$('pValor'),detalle=$('pDetalle')
 const tabla=libro.querySelector('tbody'),filtro=$('pFiltro')
 const aviso=$('avisoPrecio')
 let duracion=0,seleccion,indice,ultimo='',opciones=[]
 const avisar=texto=>{aviso.textContent=texto;aviso.hidden=false;duracion=4.7}
 const clientes=atencion({scene,ctrl,objects,tienda,avisar})
 const venta=o=>o&&!o.reservado&&nombreMaceta(o)&&p(o)
 function foco(){
  const o=objects.get(ctrl.hover)
  if(venta(o))return o
  return o&&macetas.find(m=>m.parent===o&&o.kind==='small'&&venta(m)&&!m.retirado)
 }
 const suma=()=>estado.unidades.reduce((a,b)=>a+b,0)
 function cerrar(){
  libro.close()
  ctrl.suspender(false);canvas.focus()
 }
 const normal=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 const miniaturas=new Map()
 function ilustrar(e,img){
  const original=fotos['planta.'+e.id]||globalThis.segundaHojaGrabados?.[e.clave]?.[0]
  if(original){img.src=original;return}
  if(!miniaturas.has(e.i))miniaturas.set(e.i,miniatura(porClave.get(e.clave)).catch(()=>null))
  miniaturas.get(e.i).then(src=>{if(src)img.src=src;else img.hidden=true})
 }
 let pagina=0
 function listar(){
  const q=filtro.hidden?'':normal(filtro.value.trim())
  const todas=clasificacion(estado).filter(e=>!q||normal(e.nombre+' '+e.clave+' '+porClave.get(e.clave).latin+' '+porClave.get(e.clave).formas.join(' ')).includes(q))
  const filas=filtro.hidden?todas.slice(0,7):todas.slice(pagina*6,pagina*6+6)
  $('pPaginas').hidden=filtro.hidden||todas.length<=6
  $('pAtras').disabled=!pagina
  $('pMas').disabled=(pagina+1)*6>=todas.length
  $('pPaginas').querySelector('span').textContent=(pagina+1)+' / '+Math.ceil(todas.length/6)
  tabla.replaceChildren()
  for(const e of filas){
   const tr=tabla.insertRow()
   tr.dataset.i=e.i;tr.classList.toggle('actual',e.i===indice)
   const btn=document.createElement('button'),img=new Image()
   img.alt='';ilustrar(e,img)
   btn.append(img,e.nombre)
   tr.insertCell().append(btn)
   tr.insertCell().textContent=pesos(e.mercado)
   tr.insertCell().textContent=String(e.vendidas)
   tr.onclick=()=>{
    const o=opciones.find(x=>p(x).i===e.i)
    if(o){elegir(o);if(innerWidth<=760)libro.scrollTop=0}
    else detalle.textContent=e.nombre+' · '+pesos(e.mercado)+'. Aún no tienes esta planta en un macetero disponible.'
   }
  }
  if(!filas.length){
   const td=tabla.insertRow().insertCell()
   td.colSpan=3;td.textContent='No encontramos esa planta. Prueba con el código del vivero.'
  }
 }
 function pestana(id){
  $('historial').hidden=id!=='pNotas';$('ranking').hidden=id==='pNotas'
  for(const btn of libro.querySelectorAll('nav button'))btn.setAttribute('aria-pressed',btn.id===id)
  pagina=0;filtro.hidden=id!=='pBuscar'
  if(!filtro.hidden){filtro.value='';filtro.focus()}
  if(id!=='pNotas')listar()
 }
 filtro.oninput=()=>{pagina=0;listar()}
 $('pAtras').onclick=()=>{pagina--;listar()}
 $('pMas').onclick=()=>{pagina++;listar()}
 for(const i of [5,6,1]){
  const img=new Image();img.alt=especies[i].nombre;ilustrar(especies[i],img);$('pIlustra').append(img)
 }
 function precios(){
  if(!seleccion)return
  const n=leerPrecio(valor.value),base=p(seleccion).referencia
  const diferencia=n-base
  const porcentaje=Math.abs(diferencia/base*100)
  const ajuste=porcentaje<1?'menos de 1':Math.round(porcentaje)
  $('delta').textContent=!n?'Usa un valor entre $1 y $999.999':!diferencia?'Al precio de mercado':
   pesos(Math.abs(diferencia))+(diferencia>0?' más':' menos')+' · '+ajuste+' % '+(diferencia>0?'sobre':'bajo')+' el mercado'
  $('delta').classList.toggle('alto',!n||diferencia>0)
  const bloqueada=!p(seleccion).apta
  $('precioEnviar').disabled=$('pSolo').disabled=!n||bloqueada
  detalle.textContent=bloqueada?'Necesita cuidados o más desarrollo. Revísala en Mis cultivos con N.':!tienda.persistente?'El navegador solo conserva los cambios durante esta sesión.':clientes.alerta
 }
 function asignar(n){valor.value=n.toLocaleString('es-CL');precios()}
 function elegir(o){
  seleccion=o
  const registro=p(o)
  indice=registro.i;selector.value=o.id
  const e=especies[indice]
  $('especiePrecio').textContent=e.nombre
  $('precioBase').textContent=pesos(registro.referencia)
  const directa=!clientes.abierto&&enSalon(o)
  const verbo=registro.precio?'Actualizar':'Etiquetar'
  $('precioEnviar').textContent=directa?verbo+' y abrir tienda':registro.precio?'Actualizar precio':'Atar etiqueta'
  $('pSolo').hidden=!directa
  $('pSolo').textContent=registro.precio?'Actualizar sin abrir':'Solo etiquetar'
  $('pQuitar').hidden=!registro.precio
  const v=clientes.visita
  $('pConsejo').textContent=v?.o===o&&v.texto?v.persona.nombre+' piensa «'+v.texto+'»':
   !enSalon(o)?'Lleva el macetero a la isla, la vitrina o una repisa del salón para venderlo.':
   registro.variedad+' · Si un cliente duda, puedes ajustar el precio mientras mira la planta.'
  for(const tr of tabla.rows)tr.classList.toggle('actual',+tr.dataset.i===indice)
  asignar(registro.precio||registro.referencia)
 }
 function prepararLista(candidato){
  detalle.textContent=''
  opciones=macetas.filter(venta).sort((a,b)=>Number(p(b).apta)-Number(p(a).apta)||Number(enSalon(b))-Number(enSalon(a)))
  selector.replaceChildren()
  for(const o of opciones){
   const r=p(o)
   const nombre=especies[r.i].nombre+' · '+nombreMaceta(o)+' · '+ubicacion(o)+' #'+r.id+(r.precio?' · '+pesos(r.precio):'')
   selector.add(new Option(nombre,o.id))
  }
  seleccion=null;indice=-1
  $('pInicio').hidden=!!opciones.length
  $('pInvitacion').hidden=$('pMuestras').hidden=!!vivero.estado.muestras
  $('pFicha').hidden=!opciones.length
  $('pCultivar').hidden=!!opciones.length
  $('pInicio').querySelector('h2').textContent=vivero.estado.muestras?'Prepara otra planta':'Tu primera etiqueta'
  $('pInicio').querySelector('p').textContent=vivero.estado.muestras?'Siembra o trasplanta en un macetero libre. Podrás ponerle precio cuando esté listo para la venta.':'Elige el precio de cada planta. Cuando un cliente lea la etiqueta, verás qué le parece.'
  if(opciones.length)elegir(opciones.includes(candidato)?candidato:opciones.find(o=>o.id==='negra'&&p(o).apta)||opciones[0])
  $('pTienda').disabled=!clientes.abierto&&!macetas.some(clientes.disponible)
  pestana('pLista')
 }
 function abrir(id){
  if(meson.abierto||banco.abierto||vivero.abierto||libro.open)return
  if(ctrl.moving||ctrl.turning){avisar('Deja lo que llevas antes de etiquetar.');return}
  tienda.sincronizar()
  ctrl.suspender(true)
  if(document.pointerLockElement)document.exitPointerLock()
  $('historial').replaceChildren()
  if(!estado.notas.length)$('historial').textContent='Cuando alguien lea la primera etiqueta, podrás volver a ver aquí lo que pensó.'
  for(const n of estado.notas){
   const item=document.createElement('article'),b=document.createElement('b'),texto=document.createElement('p')
   b.textContent=n.nombre+' · '+especies[n.i].nombre+' · '+pesos(n.precio)+(n.tipo==='pagada'?' · Pagada':n.tipo==='rechazo'?' · No compró':'')
   texto.textContent='«'+n.texto+'»';item.append(b,texto);$('historial').append(item)
  }
  $('pTotal').textContent=pesos(estado.ingresos)+' en ventas'
  $('pVentas').textContent=' · '+suma()+(suma()===1?' planta vendida':' plantas vendidas')
  $('pTienda').textContent=clientes.abierto?'Cerrar tienda':'Abrir tienda'
  prepararLista(objects.get(id)||foco()||clientes.visita?.o)
  libro.showModal();libro.scrollTop=0
  if(seleccion){valor.focus({preventScroll:true});valor.select()}
 }
 function confirmar(retirar,admitir){
  const n=retirar?null:leerPrecio(valor.value)
  if(!retirar&&!n)return
  if(!seleccion)return
  const r=tienda.etiquetar(seleccion,n)
  if(!r.ok){prepararLista(seleccion);detalle.textContent=r.mensaje;return}
  if(n)clientes.interes(seleccion)
  if(admitir&&!clientes.abierto&&enSalon(seleccion))clientes.abrir(true)
  cerrar()
  avisar(especies[indice].nombre+' · '+(n?pesos(n):'Etiqueta retirada')+(!tienda.persistente?' · Solo esta sesión':''))
 }
 boton.onclick=()=>abrir()
 document.addEventListener('vivero:precio',e=>abrir(e.detail.lugar))
 $('pMuestras').onclick=()=>{
  const r=tienda.aplicar({tipo:'muestras'})
  if(r.ok)prepararLista(objects.get('negra'))
  detalle.textContent=r.mensaje
 }
 $('pCultivar').onclick=()=>{cerrar();vivero.abrir()}
 $('pCerrar').onclick=cerrar
 $('pEditor').onsubmit=e=>{e.preventDefault();confirmar(false,true)}
 $('pSolo').onclick=()=>confirmar(false,false)
 $('pQuitar').onclick=()=>confirmar(true,false)
 $('pTienda').onclick=()=>{
  clientes.abrir(!clientes.abierto);cerrar()
  avisar(clientes.abierto?'Tienda abierta':'Tienda cerrada a nuevas visitas')
 }
 selector.onchange=()=>elegir(objects.get(selector.value))
 valor.oninput=precios
 valor.onfocus=()=>valor.select()
 $('pBajar').onclick=()=>asignar(Math.max(1,(leerPrecio(valor.value)||p(seleccion).referencia)-100))
 $('pSubir').onclick=()=>asignar(Math.min(999999,(leerPrecio(valor.value)||p(seleccion).referencia)+100))
 $('pIgual').onclick=()=>asignar(p(seleccion).referencia)
 for(const btn of libro.querySelectorAll('nav button'))btn.onclick=()=>pestana(btn.id)
 libro.oncancel=e=>{e.preventDefault();cerrar()}
 window.addEventListener('keydown',e=>{
  if(libro.open){
   e.stopImmediatePropagation()
   if(e.code==='Escape'||(e.code==='KeyP'&&e.target!==filtro&&!e.repeat)){e.preventDefault();cerrar()}
  }else if(e.code==='KeyP'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!meson.abierto&&!banco.abierto){
   e.preventDefault();e.stopImmediatePropagation();abrir()
  }
 },true)
 // El pensamiento acompaña la cabeza y desaparece tras los muros.
 const ray=new T.Raycaster(),punto=new T.Vector3(),direccion=new T.Vector3()
 function burbuja(){
  const v=clientes.visita
  if(!v?.texto)return false
  punto.copy(v.pos);punto.y=1.77
  direccion.subVectors(punto,camera.position)
  ray.far=direccion.length()-.12
  if(ray.far>8.5||ray.far<.1)return
  punto.project(camera)
  if(punto.z>1||punto.z< -1||Math.abs(punto.x)>1.05||punto.y< -1||punto.y>1.4)return
  ray.set(camera.position,direccion.normalize())
  if(ray.intersectObject(building.g,true).some(h=>!h.object.material.transparent))return
  const nombre=v.persona.nombre+' · '+especies[v.decision.i].nombre
  if(idea.firstElementChild.textContent!==nombre)idea.firstElementChild.textContent=nombre
  if(idea.lastElementChild.textContent!==v.texto)idea.lastElementChild.textContent=v.texto
  if(idea.dataset.gesto!==v.emocion)idea.dataset.gesto=v.emocion
  idea.hidden=false
  const borde=idea.offsetWidth/2+7
  idea.style.left=Math.min(innerWidth-borde,Math.max(borde,(1+punto.x)*innerWidth*.5))+'px'
  idea.style.top=Math.max(idea.offsetHeight+14,(1-punto.y)*innerHeight*.5-22)+'px'
  return true
 }
 function mostrar(dt){
  if(duracion>0&&(duracion-=dt)<=0)aviso.hidden=true
  const estadoTienda=(clientes.abierto?'Abierta':'Cerrada')+' · Ventas '+pesos(estado.ingresos)
  if(boton.lastElementChild.textContent!==estadoTienda)boton.lastElementChild.textContent=estadoTienda
  const o=!ctrl.moving&&foco(),r=o&&p(o)
  const texto=o?especies[r.i].nombre+' · '+(r.precio?pesos(r.precio):'Sin precio')+'   ·   '+(!r.apta?'N   Revisar cultivo':r.precio?'P   Cambiar precio':'P   Etiquetar'):
   !ctrl.moving&&ctrl.hover==='caja'?'P   Ver precios y ventas':''
  if(ultimo!==texto){ultimo=texto;pista.hidden=!texto;pista.textContent=texto}
  if(!burbuja())idea.hidden=true
 }
 const ocultar=()=>{panel.hidden=meson.abierto||banco.abierto}
 new MutationObserver(ocultar).observe(document.getElementById('abrirMeson'),{attributeFilter:['hidden']})
 new MutationObserver(ocultar).observe(document.body,{childList:true})
 function paso(dt){tienda.sincronizar();clientes.paso(dt)}
 return {tienda,clientes,abrir,mostrar,paso,get abierto(){return libro.open}}
}
