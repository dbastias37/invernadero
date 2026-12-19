import * as T from 'three'
import css from './notebook.css'
import {iniciar,etapa as oficio,etapas} from '../barrio/jornada.js'
import {catalogo,porClave,codigo,peso,coste,venta,etapa,comercial} from './catalogo.js'
import {adelantar,celda,nueva,operar,estado,volumen} from './motor.js'
import {huerto,ubicaciones,vitrina,miniatura} from './escena.js'
const claveLocal='invernadero.segunda-hoja.vivero.v1'
const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const litros=n=>(n/1000).toLocaleString('es-CL')+' L'
const etiqueta=(id,nombre,clase='',bloqueo=false)=>'<button data-accion="'+id+'" class="'+clase+'" '+(bloqueo?'disabled':'')+'>'+nombre+'</button>'
const opcion=(id,texto,sel)=>'<option value="'+id+'" '+(sel?'selected':'')+'>'+texto+'</option>'
const nombres=['Tienda','Existencias','Mis cultivos','Caja']
export function instalarVivero({ctrl,objects,meson,banco,canvas,clock,scene,renderer}){
 const lugares=ubicaciones(objects),mundo=huerto(lugares),listas=[...catalogo].sort((a,b)=>comercial(a).nivel-comercial(b).nivel||a.nombre.localeCompare(b.nombre,'es'))
 const dlg=document.createElement('dialog'),btn=document.createElement('button')
 const acceso=document.getElementById('abrirMeson')
 btn.id='abrirVivero';btn.style.cssText='position:absolute;right:18px;top:123px;background:#f7dc96;color:#173f35'
 acceso.parentElement.append(btn)
 dlg.id='vivero';dlg.setAttribute('aria-label','Notebook de Segunda Hoja')
 dlg.innerHTML=`<style>${css}</style>
 <header><svg class="emblema" viewBox="0 0 40 40" fill="none" stroke="#ffedb0" stroke-width="1.9" aria-hidden="true"><path d="M19 36Q19 19 30 11M19 29Q19 23 10 19M19 26C12 13 23 4 36 5Q37 24 19 26ZM18 30Q4 31 4 15Q16 14 18 30Z"/></svg>
 <span class="marca">Segunda Hoja</span><span class="division">Cuaderno de cultivo</span>
 <div class="saldo"><small>Saldo del local</small><strong id="vSaldo"></strong></div>
 <button id="vSalir" class="dorado">Volver · Esc</button></header>
 <nav aria-label="Secciones del vivero">${nombres.map((a,i)=>'<button data-tab="'+i+'">'+a+'</button>').join('')}<button data-accion="sustrato" id="vTierra"></button></nav>
 <main><aside class="izq"><input type="search" placeholder="Buscar planta o código" id="vBuscar" aria-label="Buscar planta o código"><select id="vGrupo" aria-label="Filtrar colección"><option value="">Todas las colecciones</option></select><small id="vTotal"></small><div id="vLista"></div></aside>
 <section class="ficha"><div class="titulo"><div class="etiqueta" id="vCodigo"></div><h1 id="vNombre"></h1><i id="vLatin"></i></div>
 <div class="modelo"><canvas id="vModelo" aria-label="Modelo tridimensional de cultivo"></canvas></div>
 <div class="centro" id="vControles"></div></section>
 <aside class="der" id="vDetalle"></aside></main>
 <footer><span id="vMensaje" role="status"></span><small id="vEstado"></small></footer>
 <div id="vMirador"><span id="vPie"></span><button data-accion="girarIzq" aria-label="Girar a la izquierda">↶</button><button data-accion="girarDer" aria-label="Girar a la derecha">↷</button><button data-accion="volver" class="dorado">Volver al cuaderno · Esc</button></div>`
 document.body.append(dlg)
 const $=id=>dlg.querySelector('#v'+id)
 const lista=$('Lista'),detalle=$('Detalle'),controles=$('Controles'),buscar=$('Buscar'),grupo=$('Grupo')
 for(const g of [...new Set(catalogo.map(e=>e.grupo))])grupo.add(new Option(g,g))
 let s=nueva(),persistir=true,visual,tab=0,seleccion='F001',variante=0,vista='ciclo',lugar='',destino='',reloj=0,pendiente=0,grupoActual=''
 function leer(){
  try{
   const x=JSON.parse(localStorage.getItem(claveLocal))
   if(x?.version===1&&x.plantas&&x.lotes&&Array.isArray(x.ventas)&&Array.isArray(x.cosecha)&&Number.isFinite(x.saldo)&&Object.values(x.plantas).every(p=>lugares.espacios.has(p.lugar)&&porClave.has(p.clave)&&Number.isFinite(p.edad))){
    // Actualizar partidas de la primera versión conservando recipientes, ventas y caja.
    x.barrio??=iniciar()
    x.barrio.saldo=x.saldo
    return x
   }
  }catch{persistir=false}
 }
 function guardar(){
  if(!persistir)return
  try{localStorage.setItem(claveLocal,JSON.stringify(s))}catch{persistir=false}
 }
 s=leer()||s;mundo.sincronizar(s)
 // El cuaderno y el mostrador usan la misma revisión y una única escritura.
 function leerMostrador(){
  const base=leer()
  if(base&&base.revision>s.revision){s=base;mundo.sincronizar(s)}
  return {barrio:structuredClone(s.barrio),revision:s.revision}
 }
 function guardarMostrador(barrio,revision){
  const base=leer()
  if(base&&base.revision>s.revision){s=base;mundo.sincronizar(s)}
  if(s.revision!==revision)return {conflicto:true}
  if(barrio.ventas>s.barrio.ventas){
   const e=catalogo.find(e=>comercial(e).id===barrio.fin.id)
   s.ventas.unshift({id:'M'+barrio.ventas,clave:e.clave,nombre:'Mostrador × '+barrio.actual.n,monto:barrio.fin.total,seg:s.segundos})
   s.ventas.length=Math.min(s.ventas.length,40)
  }
  s.barrio=structuredClone(barrio)
  s.saldo=barrio.saldo
  s.revision++
  guardar()
  return {revision:s.revision,persistir}
 }
 const mensaje=t=>$('Mensaje').textContent=t
 const imagenes=new Map()
 const lazy=new IntersectionObserver(entries=>{
  for(const item of entries)if(item.isIntersecting){
   const img=item.target;lazy.unobserve(img)
   const [clave,v]=img.dataset.papel.split('-')
   const key=img.dataset.papel
   if(!imagenes.has(key))imagenes.set(key,miniatura(porClave.get(clave),+v))
   imagenes.get(key).then(src=>{if(img.isConnected)img.src=src}).catch(()=>imagenes.delete(key))
  }
 },{root:lista,rootMargin:'110px'})
 const ir=(p,i=0)=>{seleccion=p.clave;variante=Number.isInteger(p.variante)?p.variante:i;lugar=p.lugar||lugar;vista='ciclo'}
 function filas(){
  const q=normal(buscar.value.trim())
  const fuente=tab===0?listas:tab===1?Object.keys(s.lotes).map(k=>({clave:k.split('-')[0],variante:+k.split('-')[1]})):tab===2?Object.values(s.plantas):s.cosecha
  return fuente.filter(p=>{
   const e=porClave.get(p.clave)
   return (!grupo.value||grupo.value===e.grupo)&&normal([e.nombre,e.clave,e.latin,...e.formas,e.clave==='O101'?'pasionaria flor de la pasión':''].join(' ')).includes(q)
  })
 }
 let recibo=null
 function pintarLista(){
  const datos=filas(),arriba=lista.scrollTop,izq=lista.scrollLeft
  lazy.disconnect()
  $('Total').textContent=datos.length+(tab===0?' de '+catalogo.length+' plantas':tab===1?' variedades en stock':tab===2?' en cultivo':' por cobrar')
  const items=datos.map(p=>{
   const e=porClave.get(p.clave),v=tab?p.variante:0,k=codigo(e.clave,v)
   const b=document.createElement('button')
   b.dataset.clave=e.clave
   b.classList.toggle('elegido',tab===2?lugar===p.lugar:tab===3?recibo===p.id:e.clave===seleccion&&(!tab||v===variante))
   const ayuda=[e.clave+' · '+(comercial(e).nivel>oficio(s.barrio).nivel?'Nivel '+comercial(e).nivel:e.sobre?'Sobre':e.inicio),s.lotes[k]+' × '+e.formas[v],tab===2?lugares.nombre(p.lugar)+' · '+estado(p):'',p.nombre+' · '+peso(p.monto??0)][tab]
   b.innerHTML='<img alt="" data-papel="'+k+'"><span>'+e.nombre+'<small>'+ayuda+'</small></span>'
   b.onclick=()=>{ir(p);recibo=p.id;mostrar();detalle.scrollTop=0}
   return b
  })
  if(!datos.length){
   lista.innerHTML='<div class="vacio">'+(buscar.value.trim()||grupo.value?'No hay coincidencias con estos filtros.':['','Aquí aparecerán las semillas y los ejemplares que recibas.','Al plantar, verás aquí el avance de cada ejemplar.','Las cosechas aparecen aquí hasta que las vendas.'][tab])+'</div>'
  }else lista.replaceChildren(...items)
  for(const item of items)lazy.observe(item.firstChild)
  lista.scrollTop=arriba;lista.scrollLeft=izq
 }
 const elegida=()=>tab===2?s.plantas[lugar]:tab===3?s.cosecha.find(i=>i.id===recibo):null
 function muestra(){
  const e=porClave.get(seleccion),p=elegida()
  let modos=tab===3&&p&&!e.inicial?[['producto','Cosecha'],['ciclo','Planta']]:[['ciclo',tab===2&&p?'Mi planta':'Planta adulta'],['sobre',e.sobre?'Sobre 3D':'Etiqueta 3D']]
  if(tab<2)modos.splice(1,0,['inicio',e.inicio])
  if(!modos.some(([m])=>m===vista))vista=modos[0][0]
  controles.innerHTML=modos.map(([m,t])=>'<button data-vista="'+m+'" class="'+(vista===m?'elegido':'')+'">'+t+'</button>').join('')+'<button data-vista="frente">Centrar</button>'
  if(tab===2&&p&&!ctrl.moving)controles.insertAdjacentHTML('beforeend',etiqueta('mirar','Ver en el local','principal'))
  $('Codigo').textContent=e.clave+'   /   '+(tab===2&&p?etapa(e,p)+' · N.º '+p.id:e.grupo)
  $('Nombre').textContent=e.nombre;$('Latin').textContent=e.latin
  const modelo=vista==='inicio'?{edad:0,agua:65}:p&&tab===3?{...p,edad:7,agua:e.humedad[1]}:p
  visual.mostrar(e,variante,vista==='inicio'?'ciclo':vista,modelo).catch(err=>{console.error(err);mensaje('No se pudo mostrar esta vista.')})
 }
 const opciones=(arr,valor)=>arr.map(k=>opcion(k,lugares.nombre(k),k===valor)).join('')
 function sembrar(e){
  const cant=s.lotes[codigo(e.clave,variante)]||0
  if(!cant)return ''
  const libres=lugares.libres().filter(k=>!s.plantas[k]&&(e.sobre||!celda(k)))
  if(!libres.includes(lugar))lugar=libres[0]||''
  const ml=lugar?volumen(e,lugar):0
  return '<div class="separar"><div class="etiqueta">'+cant+(e.sobre?' semillas':' unidades')+' disponibles</div>'+
  (lugar?'<label for="vLugar">Elegir recipiente</label><select id="vLugar">'+opciones(libres,lugar)+'</select>'+
   '<p>'+(e.aerea?'Soporte seco, sin sustrato.':litros(ml)+' de sustrato · '+(celda(lugar)?'Trasplantar al formar cepellón.':'Cultivo directo.'))+'</p>'+etiqueta('plantar',e.sobre?'Sembrar':e.aerea?'Fijar al soporte':'Plantar','principal',ml>s.sustrato)+(ml>s.sustrato?'<small>Compra sustrato en la barra superior.</small>':''):'<p>Todos los recipientes están ocupados.</p>')+'</div>'
 }
 function mostrar(){
  const p=elegida(),e=porClave.get(seleccion)
  const ficha=comercial(e),bloqueo=ficha.nivel>oficio(s.barrio).nivel
  $('Saldo').textContent=peso(s.saldo)
  $('Tierra').textContent='Sustrato '+litros(s.sustrato)+'  ·  +10 L por $3.490'
  $('Estado').textContent=(persistir?'Guardado local':'Solo esta sesión')+' · '+Math.floor(s.segundos/60)+' min de cultivo'
  for(const b of dlg.querySelectorAll('[data-tab]')){
   const index=+b.dataset.tab;b.classList.toggle('elegido',index===tab)
   const n=[0,Object.keys(s.lotes).length,Object.keys(s.plantas).length,s.cosecha.length][index]
   b.textContent=nombres[index]+(n?'  ('+n+')':'')
  }
  pintarLista()
  let h=''
  if(tab===0||tab===1){
   const precio=coste(e,variante)
   if(tab===0)h='<div class="etiqueta">Rama y Clavo</div><h2>'+(e.sobre?'Sobre de semillas':e.inicio+' de vivero')+'</h2>'+
    '<label for="vVar">Variedad</label><select id="vVar">'+e.formas.map((a,i)=>opcion(i,a,i===variante)).join('')+'</select>'+
    '<div class="precio"><strong>'+peso(precio)+'</strong><small>'+e.unidades+(e.sobre?' semillas':' unidad')+'</small></div>'+
    (bloqueo?'<p class="dato alerta">Nivel '+ficha.nivel+' · '+etapas[ficha.nivel-1].xp+' XP. Atiende en el mostrador con M o vende cultivos para desbloquear.</p>':'')+
    etiqueta('comprar',bloqueo?'Disponible en nivel '+ficha.nivel:'Comprar y recibir','principal',bloqueo||precio>s.saldo)
   else h='<div class="etiqueta">Existencias</div><h2>'+e.formas[variante]+'</h2>'
   h+=sembrar(e)
   if(!s.regalo)h+=etiqueta('regalo','Abrir regalo de Cata · 6 sobres','dorado')
   if(tab===1)h+=etiqueta('tienda','Ir a la tienda')
   h+='<div class="separar"><div class="etiqueta">Cuidados · '+ficha.dificultad+'/5</div><p>'+e.suelo+'</p><p><b>Vigilar</b> · '+e.riesgo+'</p><p><small>Venta viva desde '+Math.floor(e.segundos/60)+' min de desarrollo. Mayorista '+peso(venta(e,variante))+' · Vitrina sugerida '+peso(ficha.precio)+'.</small></p></div>'
  }else if(tab===2&&p){
   const estadoP=estado(p),[min,max]=e.humedad,listaVenta=!p.plaga&&p.agua>=min&&p.agua<=max
   const libres=lugares.libres().filter(k=>!celda(k)&&!s.plantas[k])
   if(!libres.includes(destino))destino=libres[0]||''
   h='<div class="etiqueta">'+lugares.nombre(p.lugar)+'</div><h2>'+e.formas[variante]+'</h2>'+
    '<small>Desarrollo · '+Math.floor(p.edad/7*100)+' %</small><progress max="7" value="'+p.edad+'"></progress>'+
    '<small>Humedad · '+Math.round(p.agua)+' %  /  ideal '+min+'–'+max+' %</small><progress class="agua" max="100" value="'+p.agua+'"></progress>'+
    '<div class="dato '+(p.plaga||p.agua<min||estadoP==='Trasplantar'?'alerta':'')+'">'+estadoP+(p.plaga?' · Follaje afectado. Crece más lento.':'')+'</div>'+
    '<div class="linea">'+etiqueta('regar',e.aerea?'Pulverizar':'Regar','principal',p.agua>=(min+max)/2)+etiqueta('avanzar','+1 min','dorado')+'</div>'+
    '<p><small>El avance manual afecta a todas las plantas. También crecen mientras recorres el local.</small></p>'
   if(p.plaga)h+=etiqueta('revisar','Revisar y sanear hojas','principal')
   if(celda(lugar)||p.edad>=2){
    h+='<div class="separar"><label for="vDestino">Pasar a otra maceta</label>'
    h+=destino?'<select id="vDestino">'+opciones(libres,destino)+'</select>'+etiqueta('trasplantar',celda(lugar)?'Trasplantar · 0,9 L':'Trasplantar','',p.edad<2)+(p.edad<2?'<small>Disponible al brotar.</small>':''):'<p>Necesitas una maceta libre.</p>'
    h+='</div>'
   }
   if(!celda(lugar))h+='<div class="separar"><div class="etiqueta">Elegir destino</div>'+etiqueta('exhibir','Enviar a vitrina · M','principal',bloqueo||!listaVenta||p.edad<5)+etiqueta('vender','Vender a mayorista · '+peso(venta(e,variante)),'principal',!listaVenta||p.edad<5)+etiqueta('cosechar','Cosechar y cerrar el ciclo','',!listaVenta||p.edad<7)+'<p><small>Desde 72 % puedes exhibir para ofrecer a un vecino o vender directamente. La cosecha exige 100 %. Cada opción libera la maceta.</small></p></div>'
   h+='<p>'+e.suelo+'</p><p>Vigilar · '+e.riesgo+'</p>'
  }else if(tab===3){
   h='<div class="etiqueta">Caja de Segunda Hoja</div><h2>'+(p?p.nombre:'Sin cobros pendientes')+'</h2>'
   if(p)h+='<p>'+e.formas[variante]+' · Ejemplar '+p.id+'</p>'+etiqueta('cobrar','Vender cosecha · '+peso(p.monto),'principal')
   h+='<div class="separar"><div class="etiqueta">Últimas ventas</div>'+s.ventas.map(r=>'<div class="apunte"><b>'+peso(r.monto)+'</b>'+porClave.get(r.clave).nombre+'<br><small>N.º '+r.id+' · '+r.nombre+'</small></div>').join('')+(s.ventas.length?'':'<p>Las ventas de plantas y cosechas se registran aquí.</p>')+'</div>'
  }else h='<h2>Empieza tu cultivo</h2><p>Elige un sobre o una planta de vivero, selecciona una maceta o un alvéolo y riega al plantar.</p>'+etiqueta('tienda','Ir a la tienda','principal')
  detalle.innerHTML=h;muestra()
 }
 function cambiar(i,conservar=false){
  tab=i;buscar.value='';grupo.value='';lista.scrollTop=detalle.scrollTop=0;lista.scrollLeft=0;vista='ciclo'
  const primero=filas()[0]
  if(!conservar&&primero){ir(primero);recibo=primero.id}
  mostrar()
 }
 function transaccion(tipo){
  const base=leer()
  if(base&&base.revision>s.revision){s=base;mundo.sincronizar(s);cambiar(2);mensaje('Se actualizó el vivero desde otra pestaña. Confirma tu acción de nuevo.');return}
  const p=elegida()
  const x=operar(s,{tipo,clave:seleccion,variante,lugar,destino,id:p?.id},lugares.libres())
  mensaje(x.mensaje)
  if(!x.ok)return
  s=x.s;guardar()
  if(tipo==='avanzar')clock.step(60)
  mundo.sincronizar(s)
  if(tipo==='plantar'&&!ctrl.moving)ctrl.guardarDistribucion()
  if(tipo==='regalo')cambiar(1)
  else if(tipo==='plantar'){cambiar(2,true)}
  else if(tipo==='trasplantar'){lugar=destino;cambiar(2,true)}
  else if(tipo==='exhibir')cambiar(2)
  else if(tipo==='vender'||tipo==='cobrar')cambiar(3)
  else if(tipo==='cosechar'){recibo=p.id;cambiar(3,true)}
  else {mostrar();if(tipo==='comprar')$('Lugar')?.scrollIntoView({block:'nearest'})}
 }
 // Enfoque directo de la maceta en la escena. No modifica la posición
 // del personaje ni mueve objetos cuando se vuelve al cuaderno.
 let angulo=0
 function enfocar(){
  if(!dlg.classList.contains('acercamiento'))return
  const x=lugares.espacios.get(lugar),u=mundo.vistos.get(lugar)
  if(!u)return
  const h=Math.max(.045,u.altura-x.y)
  const objetivo=u.g.localToWorld(new T.Vector3(0,celda(lugar)?h*.3:(h-x.y)*.47,0))
  const aspecto=innerWidth/innerHeight
  const cam=new T.PerspectiveCamera(43,aspecto,.005,104)
  const dist=Math.max((celda(lugar)?.13:x.y)+h,2.8*x.r)*1.83/Math.min(1,aspecto)
  const elevacion=celda(lugar)?.82:h<.12?.63:.255
  const a=angulo+(x.o.parent?.id?.startsWith('repisa')?.03:x.o.parent?.id?.startsWith('vitrina')?1.58:-1.48)
  cam.position.copy(objetivo).addScaledVector(new T.Vector3(Math.sin(a)*Math.cos(elevacion),Math.sin(elevacion),Math.cos(a)*Math.cos(elevacion)),dist)
  cam.lookAt(objetivo)
  const marcos=scene.children.filter(x=>x.type==='Box3Helper'&&x.visible)
  for(const x of marcos)x.visible=false
  renderer.render(scene,cam)
  for(const x of marcos)x.visible=true
 }
 function volver(){
  dlg.classList.remove('acercamiento');dlg.scrollTop=0
  requestAnimationFrame(()=>visual.frente())
 }
 window.addEventListener('resize',enfocar)
 dlg.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const {tab:t,accion,vista:v}=b.dataset
  if(t!=null){cambiar(+t);mensaje('El cultivo se pausa mientras usas el cuaderno.');return}
  if(v){if(v==='frente')visual.frente();else{vista=v;muestra()}return}
  if(accion==='mirar'){
   $('Pie').textContent=porClave.get(seleccion).nombre+' · '+lugares.nombre(lugar)
   dlg.classList.add('acercamiento');angulo=0;enfocar();return
  }
  if(accion==='volver'){volver();return}
  if(accion==='girarIzq'||accion==='girarDer'){angulo+=accion==='girarDer'?.62:-.62;enfocar();return}
  if(accion==='tienda')cambiar(0,true)
  else if(accion)transaccion(accion)
 }
 dlg.onchange=e=>{
  const t=e.target
  if(t===$('Var')){variante=+t.value;mostrar()}
  else if(t===$('Lugar')){lugar=t.value;mostrar()}
  else if(t===$('Destino'))destino=t.value
  else if(t===grupo)filtrar()
 }
 function filtrar(){
  lista.scrollTop=lista.scrollLeft=0
  const a=filas()[0]
  if(a){ir(a);recibo=a.id;mostrar()}else pintarLista()
 }
 buscar.oninput=filtrar
 buscar.onkeydown=e=>{if(e.key==='Enter'){filtrar();buscar.blur()}}
 function salir(){
  if(!dlg.open)return
  if(dlg.classList.contains("acercamiento")){volver();return}
  if(pendiente>0&&(!leer()||leer().revision<=s.revision)){guardar();pendiente=0}
  dlg.close();visual.quitar();ctrl.suspender(false);canvas.focus()
 }
 $('Salir').onclick=salir
 dlg.oncancel=e=>{e.preventDefault();salir()}
 function abrir(clave,v=0){
  if(dlg.open||banco.abierto||meson.abierto||ctrl.turning||ctrl.moving?.kind==='large')return
  ctrl.suspender(true)
  if(document.pointerLockElement)document.exitPointerLock()
  dlg.showModal()
  visual??=vitrina($('Modelo'))
  const objeto=ctrl.moving?.id||ctrl.hover
  const activo=Object.values(s.plantas).find(p=>lugares.espacios.get(p.lugar)?.o.id===objeto)
  if(clave&&porClave.has(clave)){seleccion=clave;variante=v;cambiar(0,true)}
  else if(objeto==='caja')cambiar(3)
  else if(activo){ir(activo);cambiar(2,true)}
  else if(objeto==='almaciguero'||lugares.espacios.has(objeto)){
   lugar=objeto==='almaciguero'?lugares.libres().find(k=>celda(k)&&!s.plantas[k]):objeto
   cambiar(Object.keys(s.lotes).length?1:0)
  }else if(objeto==='pc')cambiar(0,true)
  else if(Object.keys(s.plantas).length)cambiar(2)
  else if(s.cosecha.length)cambiar(3)
  else cambiar(0,true)
  mensaje('Arrastra el modelo para girarlo. El cultivo se pausa al abrir el cuaderno.')
 }
 window.addEventListener('keydown',e=>{
  if(dlg.open){
   e.stopImmediatePropagation()
   if(!e.repeat&&(e.code==='Escape'||e.code==='KeyN'&&!e.target.matches('input,select'))){e.preventDefault();salir()}
  }else if(e.code==='KeyN'&&!e.repeat&&!meson.abierto&&!banco.abierto){e.stopImmediatePropagation();abrir()}
 },true)
 window.addEventListener('storage',ev=>{
  if(ev.key!==claveLocal)return
  const otro=leer()
  if(otro&&otro.revision>s.revision){if(dlg.classList.contains('acercamiento'))volver();s=otro;mundo.sincronizar(s);if(dlg.open)cambiar(2)}
 })
 window.addEventListener('pagehide',()=>{if(pendiente&&(!leer()||leer().revision<=s.revision))guardar()})
 btn.onclick=()=>abrir()
 document.addEventListener('vivero:variedad',ev=>abrir(ev.detail.clave,ev.detail.variante))
 new MutationObserver(()=>btn.hidden=meson.abierto).observe(acceso,{attributeFilter:['hidden']})
 function indicar(){
  const id=ctrl.moving?.id||ctrl.hover
  const t=id==='caja'?'Caja':id==='pc'?'Comprar':id==='almaciguero'||lugares.espacios.has(id)?'Ver cultivo':'Vivero'
  if(grupoActual===t)return
  grupoActual=t;btn.textContent='N · '+t
 }
 indicar()
 return {lugares,mundo,abrir,salir,indicar,leerMostrador,guardarMostrador,get abierto(){return dlg.open},get estado(){return s},
  paso(dt){
   if(!Object.keys(s.plantas).length||document.hidden)return
   reloj+=Math.min(dt,1)
   if(reloj<1)return
   const seg=Math.floor(reloj);reloj-=seg
   adelantar(s,seg);pendiente+=seg
   mundo.sincronizar(s)
   if(pendiente>=5){pendiente=0;const otro=leer();if(!otro||otro.revision<=s.revision){s.revision++;guardar()}}
  }}
}
