import {catalogo,coincide,porId} from '../campana/catalogo.js'
import {ilustrador} from './lamina.js'
import {estilo} from './estilo.js'
import {icono,filete,exlibris} from './iconos.js'

const secciones=[
 ['catalogo','Herbario','#37614a'],
 ['clientes','Clientes','#8d4835'],
 ['pedidos','Pedidos','#775632'],
 ['cultivos','Cultivos','#34605e']
]
const filtros=[['grupo','Grupo'],['luz','Luz'],['riego','Riego']]
const opciones=filtros.map(([key,nombre])=>'<select aria-label="'+nombre+'" data-filtro="'+key+'"><option value="">'+nombre+'</option>'+
 [...new Set(catalogo.map(f=>f[key]))].sort((a,b)=>a.localeCompare(b,'es')).map(s=>'<option>'+s+'</option>').join('')+'</select>').join('')
const moneda=n=>'$'+n.toLocaleString('es-CL')
const plazo=n=>n===1?'1 día':n+' días'
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const alias={x029:'patitas de oso',o101:'flor de la pasión pasionaria pasiflora passiflora'}
const nombres=new Map(catalogo.map(f=>[f.id,normal([f.nombre,f.latin,f.clave,alias[f.id]].join(' '))]))
const textos=new Map(catalogo.map(f=>[f.id,normal([nombres.get(f.id),f.grupo,f.luz,f.riego,f.rasgo,f.suelo,f.riesgo,f.inicio].join(' '))]))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pista=c=>c?.especie&&!c.pedido&&!normal(c.texto).includes(normal(porId.get(c.especie).nombre))
const inicial=()=>({grupo:'',luz:'',riego:'',texto:'',stock:false,afin:true})
const boton=(accion,etiqueta,desactivado=false,clase='lb-boton')=>'<button data-accion="'+accion+'" class="'+clase+'" '+(desactivado?'disabled':'')+'>'+etiqueta+'</button>'
const enlace=(accion,texto)=>boton(accion,texto,false,'lb-texto')
const signo=t=>'<div class="lb-signatura">'+t+'</div>'
const capitulo=t=>'<div class="lb-capitulo">'+filete()+'<h2>'+t+'</h2></div>'
const sinDatos=(titulo,texto,accion='',img='hoja')=>'<div class="lb-vacio">'+icono(img)+'<h3>'+titulo+'</h3><p>'+texto+'</p>'+accion+'</div>'
const estadoPedido=p=>p.fase==='listo'?p.cliente?'Retiro':'Para exhibir':p.fase==='cultivo'?p.regada?'Regada':'Regar':p.fase==='recibido'?'Plantar':'Recibir'
const control=(accion,t,activo)=>'<button data-accion="'+accion+'" aria-pressed="'+activo+'">'+(activo?icono('visto'):'')+t+'</button>'

export function crearLibro({juego,renderer,cerrar:alCerrar=()=>{},sonido=()=>{},avisar=()=>{},atender=()=>true,avanzar,abrirTienda}){
 const raiz=document.createElement('section')
 raiz.id='libroBotanico'
 raiz.tabIndex=-1
 raiz.setAttribute('role','dialog')
 raiz.setAttribute('aria-label','Libro de la florería')
 raiz.setAttribute('aria-modal','true')
 raiz.innerHTML='<style>'+estilo+'</style><div class="lb-volumen"><nav class="lb-tablas" aria-label="Secciones del libro">'+
  secciones.map(([id,titulo,color])=>'<button data-seccion="'+id+'" style="--tela:'+color+'">'+icono(id)+titulo+'</button>').join('')+
  '<span class="lb-saldo"></span></nav><article class="lb-hoja lb-izquierda"></article><article class="lb-hoja lb-derecha"></article>'+
  '<span class="lb-lomo"></span><button class="lb-salir" aria-label="Cerrar libro" title="Cerrar libro · Esc" data-accion="cerrar">'+icono('cerrar')+'</button>'+
  '<div class="lb-indicacion" role="status"></div></div>'
 const $=selector=>raiz.querySelector(selector)
 const izquierda=$('.lb-izquierda'),derecha=$('.lb-derecha'),indicacion=$('.lb-indicacion')
 const arte=ilustrador(renderer)
 const grano=document.createElement('canvas')
 grano.width=grano.height=96
 const papel=grano.getContext('2d'),fibra=papel.createImageData(96,96)
 for(let i=3,n=313;i<fibra.data.length;i+=4){
  n=(n*16807)%2147483647
  fibra.data[i]=n%11
 }
 papel.putImageData(fibra,0,0)
 raiz.style.setProperty('--fibra','url('+grano.toDataURL()+')')
 let seccion,criterio,pagina,elegida,lista=[],resumen,demora,confirmando='',vuelta=0
 const esCliente=()=>seccion==='clientes'
 const esPedido=()=>seccion==='cultivos'||seccion==='pedidos'
 const tamanio=()=>esPedido()?6:esCliente()?5:7
 const disponible=id=>resumen.stock.some(s=>s.especie===id)
 const enVitrina=s=>s.origen!=='vivero'
 const origen=id=>resumen.stock.some(s=>s.especie===id&&enVitrina(s))?'En vitrina':'Vivero'
 const seleccion=()=>lista.find(x=>x.id===elegida)
 function aviso(mensaje=''){
  clearTimeout(demora)
  indicacion.textContent=mensaje
  demora=setTimeout(()=>{indicacion.textContent=''},4200)
 }
 function abrir(destino='catalogo',especieId=null){
  if(!juego.leer())return
  if(!raiz.isConnected)document.body.append(raiz)
  const especie=porId.get(especieId)??catalogo.find(f=>f.clave===especieId)
  cambiar(destino,especie?.id)
  raiz.focus({preventScroll:true})
 }
 function cerrar(){
  if(!raiz.isConnected)return
  arte.cancelar()
  clearTimeout(demora)
  indicacion.textContent=''
  raiz.remove()
  alCerrar()
 }
 function cambiar(destino,id=null){
  seccion=secciones.some(([s])=>s===destino)?destino:'catalogo'
  criterio=inicial()
  if(esCliente()&&pista(juego.leer().cliente))criterio.afin=false
  pagina=0
  elegida=id
  vuelta=0
  confirmando=''
  raiz.classList.toggle('lb-detalle',!!id)
  actualizar()
 }
 function actualizar(){
  resumen=juego.leer()
  if(!resumen){cerrar();return}
  $('.lb-saldo').textContent='Día '+resumen.dia+'  ·  '+moneda(resumen.saldo)
  for(const b of raiz.querySelectorAll('[data-seccion]'))b.setAttribute('aria-pressed',b.dataset.seccion===seccion)
  izquierda.scrollTop=0
  const c=resumen.cliente
  const cap=capitulo(esCliente()?'El mostrador':esPedido()?seccion==='pedidos'?'Pedidos':'Mis cultivos':'Herbario')
  if(esCliente()&&!c){
   lista=[]
   izquierda.innerHTML=cap+sinDatos(resumen.abierta?'Sin visitas':'Tienda cerrada',resumen.abierta?'Cuando llegue alguien, podrás consultar su pedido aquí.':
    resumen.restaurada?'Abre la tienda para recibir a los vecinos.':'Restaura la florería para recibir a los vecinos.',
    resumen.restaurada&&!resumen.abierta&&abrirTienda?boton('abrir','Abrir la tienda'):boton('cerrar','Volver al local'),'clientes')
   introduccion()
   return
  }
  const carta=esCliente()?'<div class="lb-cita"><div class="lb-linea"><strong>'+esc(c.nombre)+'</strong>'+
   (atender()?enlace('pasar',c.pedido?'Posponer retiro':'Despedir'):'')+'</div><p>«'+esc(c.texto)+'»</p></div>':''
  const retiro=esCliente()&&c.pedido
  const buscador='<label class="lb-buscar">'+icono('buscar')+'<input type="search" aria-label="Buscar en el herbario" placeholder="Busca un nombre, color o rasgo…" maxlength="90" autocomplete="off" spellcheck="false"></label>'+
   '<div class="lb-filtros">'+opciones+'</div>'
  const guia=esPedido()?'<p class="lb-ayuda">'+(seccion==='pedidos'?'Aquí llegan los pedidos de clientes y los de tu vitrina.':'Cada planta regada crece al pasar la noche.')+'</p>':''
  izquierda.innerHTML=cap+carta+guia+(!esPedido()&&!retiro?buscador:'')+'<div class="lb-linea lb-recuento"></div><div class="lb-lista"></div><div class="lb-paginas"></div>'
  const busqueda=$('input')
  if(busqueda){
   busqueda.value=criterio.texto
   if(esCliente()&&pista(c))busqueda.placeholder='Escribe una pista o activa Solo afines…'
   for(const select of raiz.querySelectorAll('select'))select.value=criterio[select.dataset.filtro]
  }
  filtrar()
 }
 function introduccion(){
  arte.cancelar()
  derecha.innerHTML=sinDatos('Del libro a la vitrina','Busca una planta por sus rasgos, la luz que recibe o el riego que necesita. Si falta en la vitrina, puedes pedirla y cultivarla.',boton('catalogo','Consultar '+catalogo.length+' fichas'),'catalogo')
 }
 function filtrar(){
  const c=resumen.cliente
  if(esPedido()){
   lista=resumen.pedidos.filter(p=>seccion==='pedidos'||p.fase==='cultivo'||p.fase==='listo')
  } else {
   const palabras=normal(criterio.texto).split(/[^a-z0-9]+/).filter(t=>t&&!['de','del','las','los','el','la','un','una','en','y','con'].includes(t))
   lista=catalogo.filter(f=>
    (!esCliente()||!criterio.afin||coincide(f,c))&&(!criterio.stock||disponible(f.id))&&
    filtros.every(([k])=>!criterio[k]||f[k]===criterio[k])&&palabras.every(t=>textos.get(f.id).includes(t)))
   // Si una especie da nombre también a un grupo, mostrarla antes que el resto.
   if(palabras.length){
    const porNombre=f=>palabras.every(p=>nombres.get(f.id).includes(p))
    lista.sort((a,b)=>Number(porNombre(b))-Number(porNombre(a)))
   }
   // Al recomendar, ofrecer primero las plantas disponibles que sí coinciden.
   if(esCliente()&&!palabras.length)lista.sort((a,b)=>Number(disponible(b.id))-Number(disponible(a.id)))
  }
  if(elegida&&seleccion())pagina=Math.floor(lista.findIndex(x=>x.id===elegida)/tamanio())
  else {pagina=0;elegida=lista[0]?.id}
  contenido()
 }
 function contenido(){
  const c=resumen.cliente,n=lista.length,k=tamanio(),paginas=Math.ceil(n/k),items=lista.slice(pagina*k,(pagina+1)*k)
  const retiro=esCliente()&&c.pedido
  const linea=$('.lb-recuento')
  if(esPedido()){
   linea.innerHTML='<span>'+n+' de 6 espacios</span>'+enlace(seccion==='cultivos'?'pedidos':'catalogo',seccion==='cultivos'?'Todos los pedidos':'Pedir para vitrina')
  } else if(retiro){
   linea.innerHTML=signo('Retiro reservado')
  } else {
   linea.innerHTML='<span>'+n+(esCliente()?n===1?' opción':' opciones':' de '+catalogo.length)+'</span>'+
   (esCliente()?control('afin','Solo afines',criterio.afin):'')+
   control('stock',resumen.stock.every(enVitrina)?'En vitrina':'Disponibles',criterio.stock)+enlace('reset','Limpiar')
  }
  $('.lb-lista').innerHTML=items.map((x,i)=>{
   const f=esPedido()?porId.get(x.especie):x
   const aqui=disponible(f.id)
   const estado=esPedido()?estadoPedido(x):retiro?'Reservada':aqui?origen(f.id):plazo(f.dias)
   const sub=esPedido()?'<i>'+esc(x.cliente||'Para mi vitrina')+'</i>':''
   return '<button class="lb-fila" data-fila="'+(pagina*k+i)+'" aria-pressed="'+(x.id===elegida)+'">'+icono(esPedido()?'cultivos':'catalogo')+
    '<span>'+esc(f.nombre)+sub+'</span><span class="lb-estado '+((esPedido()?x.fase==='listo':aqui||retiro)?'lb-disponible':'')+'">'+estado+'</span></button>'
  }).join('')
  if(items.length&&items.length<=(esPedido()?3:2)&&paginas===1)$('.lb-lista').insertAdjacentHTML('beforeend',exlibris(esc(resumen.nombre)))
  const pie=$('.lb-paginas')
  pie.innerHTML=paginas>1?boton('atras',icono('atras')+'Anterior',pagina===0,'')+'<span>'+(pagina+1)+' / '+paginas+'</span>'+boton('sigue','Siguiente'+icono('sigue'),pagina===paginas-1,''):''
  pie.hidden=paginas<=1
  if(!lista.length){
   const cultivos=seccion==='cultivos'
   $('.lb-lista').innerHTML=esPedido()?sinDatos(cultivos?'Sin cultivos':'Sin pedidos',
    cultivos?'Recibe un pedido y planta su contenido para verlo aquí.':'Atiende a un cliente o pide una planta para tu vitrina.',
    cultivos?boton('pedidos','Revisar pedidos'):boton('clientes','Ver mostrador'),'pedidos'):
    sinDatos('Sin coincidencias','Prueba con menos palabras o cambia el grupo, la luz o el riego.',boton('reset','Limpiar filtros'),'buscar')
   introduccion()
   return
  }
  detalle()
 }
 function fichaActual(){
  const x=seleccion()
  return esPedido()?porId.get(x.especie):x
 }
 function detalle(){
  const x=seleccion(),f=fichaActual()
  const p=esPedido()?x:esCliente()&&resumen.cliente.pedido?resumen.pedidos.find(p=>p.id===resumen.cliente.pedido):null
  const header=boton('volver',icono('atras')+'Volver',false,'lb-volver')+signo(esc(f.grupo)+' · '+f.clave)+
   '<h3 aria-live="polite">'+esc(f.nombre)+'</h3><p class="lb-latin">'+esc(f.latin)+'</p>'
  const imagen='<figure class="lb-ilustracion"><canvas aria-label="Ejemplar adulto de '+esc(f.nombre)+'"></canvas>'+
   '<button class="lb-girar" title="Girar la planta" aria-label="Girar la planta" data-accion="girar">'+icono('girar')+'</button></figure>'
  const cuidados='<div class="lb-cuidados"><span>'+icono('luz')+f.luz+'</span><span>'+icono('riego')+'Riego '+f.riego.toLowerCase()+'</span></div>'
  const notas='<div class="lb-notas"><p>'+esc(f.rasgo)+'</p><p>'+esc(f.suelo)+'</p><p><strong>Vigila</strong> · '+esc(f.riesgo)+'</p></div>'
  derecha.innerHTML=header+imagen+cuidados+(p?trayecto(p):notas)+'<div class="lb-pie">'+(p?pedido(p,f):oferta(f))+'</div>'
  derecha.scrollTop=0
  arte.pintar($('canvas'),f,vuelta)
 }
 function oferta(f){
  const hay=disponible(f.id),c=resumen.cliente
  const precio='<div class="lb-linea"><span>'+f.inicio+' · '+plazo(f.dias)+'</span><strong>Venta · '+moneda(f.precio)+'</strong></div>'
  if(!resumen.restaurada)return precio+'<p>Restaura la tienda para empezar a cultivar.</p>'
  if(!esCliente()&&c&&!c.pedido&&atender()&&coincide(f,c))
   return precio+boton('ofrecer','Ofrecer a '+esc(c.nombre))
  if(esCliente()&&!atender())return precio+boton('cerrar','Acércate al cliente')
  if(esCliente()&&!coincide(f,c))return precio+'<p>Esta planta no cumple lo que pide '+esc(c.nombre)+'.</p>'+boton('recomendar','Ver recomendaciones')
  if(esCliente()&&hay)return precio+boton('vender','Sí, la tengo · Vender por '+moneda(f.precio))
  if(resumen.pedidos.length>=6)return precio+'<p>Los seis espacios de cultivo están ocupados.</p>'+boton('pedidos','Ver pedidos')
  if(!esCliente()&&resumen.stock.filter(enVitrina).length+resumen.pedidos.filter(p=>!p.cliente).length>=6)
   return precio+'<p>Vitrina completa. Vende una planta para liberar espacio.</p>'+boton('clientes','Ver mostrador')
  if(resumen.saldo<f.costo)return precio+'<p class="lb-aviso">Saldo insuficiente. Necesitas '+moneda(f.costo)+'.</p>'
  const titulo=esCliente()?'Lo cultivo para ti':'Pedir '+f.inicio.toLowerCase()
  if(!confirmando)return precio+boton('confirmar',titulo+' · '+moneda(f.costo))
  const promesa=esCliente()?'Reserva para '+esc(c.nombre)+'. Cobras al entregar.':'La planta ocupará un lugar en tu vitrina.'
  return '<div class="lb-linea"><span>'+promesa+'</span>'+enlace('cancelar','Volver')+'</div>'+
   boton(esCliente()?'encargar':'comprar','Pagar '+moneda(f.costo)+' · '+f.inicio)
 }
 function trayecto(p){
  const fase=['en camino','recibido','cultivo','listo'].indexOf(p.fase)
  const pasos=[['pedidos','Pedido'],['catalogo','Recibido'],['cultivos','Cultivo'],['visto','Listo']]
  return '<div class="lb-fases">'+pasos.map(([i,t],idx)=>
   '<span class="'+(idx<=fase?'lb-hecha':'')+'">'+icono(i)+t+'</span>').join('<i></i>')+'</div>'
 }
 function pedido(p,f){
  let texto='',accion=''
  const semilla=f.inicio.toLowerCase(),persona=p.cliente?esc(p.cliente):'Mi vitrina'
  const info='<div class="lb-linea"><strong>'+persona+'</strong><span>Venta · '+moneda(p.precio)+'</span></div>'
  if(p.fase==='en camino'){
   texto='El proveedor ya dejó tu paquete. Pagaste '+moneda(p.costo)+'.'
   accion=boton('recibir','Recibir '+semilla)
  }else if(p.fase==='recibido'){
   texto='Prepara el almácigo. Tiempo de cultivo · '+plazo(p.dias)+'.'
   accion=boton('sembrar',(f.inicio==='Semilla'?'Sembrar':'Plantar')+' · '+f.nombre)
  }else if(p.fase==='cultivo'){
   texto=(p.dias===1?'Falta 1 día.':'Faltan '+plazo(p.dias)+'.')+' '+(p.regada?'Ya regaste. Crecerá al pasar la noche.':'Riega hoy para que crezca durante la noche.')
   if(!p.regada)accion=boton('regar',icono('riego')+'Regar')
   else if(resumen.pedidos.some(x=>x.fase==='cultivo'&&!x.regada))accion=boton('siguienteRiego','Ver siguiente planta sin regar')
   else accion=avanzar?boton('avanzar',icono('luna')+'Pasar la noche'):boton('cerrar','Volver y pulsar N para dormir')
  }else if(!p.cliente){
   texto='Tu planta está lista para la venta.'
   accion=boton('exhibir','Llevar a la vitrina')
  }else if(!resumen.abierta){
   texto='Abre la tienda para que '+persona+' venga a retirar su pedido.'
   accion=abrirTienda?boton('abrir','Abrir la tienda'):boton('cerrar','Volver y pulsar O para abrir')
  }else if(resumen.cliente?.pedido!==p.id){
   texto='Espera el turno de '+persona+'. Los retiros pospuestos vuelven en la próxima apertura.'
   accion=boton('clientes','Ver mostrador')
  }else if(!atender()){
   texto=persona+' viene a retirar su pedido.'
   accion=boton('cerrar','Acércate al cliente')
  }else{
   texto='El pedido está listo para '+persona+'.'
   accion=boton('entregar','Entregar y cobrar '+moneda(p.precio))
  }
  return info+'<p>'+texto+'</p>'+accion
 }
 function actuar(tipo){
  const x=seleccion()
  const cliente=resumen.cliente
  let payload
  if(['encargar','vender','pasar','entregar'].includes(tipo)&&!atender()){aviso('Acércate al cliente para atenderlo.');return}
  if(tipo==='pasar')payload={cliente:cliente.id}
  else if(['comprar','encargar','vender'].includes(tipo))payload={especie:x.id,cliente:cliente?.id}
  else payload={id:esCliente()?cliente.pedido:x.id}
  const previos=resumen.pedidos.map(p=>p.id)
  const r=juego.accion(tipo,payload)
  confirmando=''
  if(!r.ok){aviso(r.mensaje);return}
  if(['pasar','vender','entregar'].includes(tipo)){
   cerrar()
   avisar(r.mensaje)
   return
  }
  if(tipo==='encargar'||tipo==='comprar'){
   const nuevo=juego.leer().pedidos.find(p=>!previos.includes(p.id))
   cambiar('pedidos',nuevo?.id)
  }else{
   if(tipo==='exhibir')raiz.classList.remove('lb-detalle')
   actualizar()
  }
  aviso(r.mensaje)
 }
 function pulsar(b){
  sonido()
  const {seccion:tab,accion:a,fila}=b.dataset
  if(tab){cambiar(tab);return}
  if(fila!==undefined){
   vuelta=0
   elegida=lista[+fila].id
   confirmando=''
   raiz.classList.add('lb-detalle')
   for(const boton of raiz.querySelectorAll('[data-fila]'))boton.setAttribute('aria-pressed',boton===b)
   detalle()
   return
  }
  switch(a){
   case 'volver':raiz.classList.remove('lb-detalle');return
   case 'cerrar':cerrar();return
   case 'clientes':case 'catalogo':case 'pedidos':cambiar(a);return
   case 'ofrecer':cambiar('clientes',elegida);return
   case 'reset':cambiar(seccion);return
   case 'recomendar':criterio=inicial();confirmando='';elegida=null;raiz.classList.remove('lb-detalle');actualizar();return
   case 'stock':case 'afin':
    criterio[a]=!criterio[a]
    elegida=null;confirmando='';vuelta=0;filtrar();return
   case 'atras':case 'sigue':
    pagina+=a==='atras'?-1:1
    elegida=lista[pagina*tamanio()].id;vuelta=0;confirmando=''
    contenido()
    return
   case 'girar':
    vuelta=(vuelta+1)%4
    arte.pintar($('canvas'),fichaActual(),vuelta)
    return
   case 'confirmar':case 'cancelar':
    confirmando=a==='confirmar'?elegida:''
    $('.lb-pie').innerHTML=oferta(fichaActual())
    return
   case 'avanzar':avanzar();return
   case 'abrir':abrirTienda();if(raiz.isConnected)actualizar();return
   case 'siguienteRiego':cambiar('cultivos',resumen.pedidos.find(x=>x.fase==='cultivo'&&!x.regada)?.id);return
   default:actuar(a)
  }
 }
 raiz.addEventListener('click',e=>{
  const boton=e.target.closest('button')
  if(boton&&!boton.disabled&&e.detail<2)pulsar(boton)
 })
 raiz.addEventListener('input',e=>{
  if(e.target.matches('input'))criterio.texto=e.target.value
  else if(e.target.matches('select'))criterio[e.target.dataset.filtro]=e.target.value
  else return
  elegida=null;confirmando='';vuelta=0
  filtrar()
 })
 raiz.addEventListener('keydown',e=>{
  if(e.code==='Escape')return
  e.stopPropagation()
  if(!e.target.matches('input,select')&&lista.length){
   const paso={ArrowUp:-1,ArrowDown:1,PageUp:-tamanio(),PageDown:tamanio()}[e.code]
   if(paso){
    e.preventDefault()
    const i=Math.max(0,Math.min(lista.length-1,lista.indexOf(seleccion())+paso))
    elegida=lista[i].id
    pagina=Math.floor(i/tamanio())
    confirmando='';vuelta=0
    contenido()
    $('[data-fila="'+i+'"]')?.focus()
    sonido()
    return
   }
  }
  if(e.code==='Tab'){
   const elementos=[...raiz.querySelectorAll('button:not(:disabled),input,select')].filter(b=>b.offsetWidth)
   const i=elementos.indexOf(document.activeElement),n=elementos.length
   if(i<0||e.shiftKey&&i===0||!e.shiftKey&&i===n-1){
    e.preventDefault()
    elementos[e.shiftKey?n-1:0]?.focus()
   }
  }
 })
 return {abrir,cerrar,get abierto(){return raiz.isConnected},actualizar(){if(raiz.isConnected)actualizar()},destruir(){cerrar();arte.destruir()}}
}
