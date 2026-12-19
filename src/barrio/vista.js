import {catalogo,porId,rasgos} from './catalogo.js'
import {retrato,vecino} from './retratos.js'
import {imagen} from './laminas.js'
import {clp,etapa,etapas,disponibles,listos,precio,compatible,piso,balance,tarea,costoRecuperar,requisitos,siguienteDia} from './jornada.js'

const trazos={
  Mostrador:'M3 11v10h18V11 M2 10l2-7h16l2 7q-2 4-5 0-2 4-5 0-3 4-5 0-3 4-5 0 M9 21v-6h6v6',
  Demanda:'M3 4v16h18 M6 14l5-5 4 3 6-7 M15 5h6v6',
  Proveedor:'M3 6h12v11H8 M4 17H2V6 M15 9h4l3 4v4h-2 M15 17h1 M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M20 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  Cultivo:'M12 21v-7C11 5 4 7 2 6q1 9 10 8C12 4 17 4 22 3q0 9-10 9 M6 21h12',
  Diario:'M4 5q4-3 8 0 4-3 8 0v15q-4-3-8 0-4-3-8 0z M12 5v15',
  etiqueta:'M3 3h9l10 10-9 9L3 12Z M8.6 8a.8.8 0 1 1-1.6 0 .8.8 0 0 1 1.6 0',
  precio:'M3 6q0-2 3-2h12v4 M3 6v12q0 2 2 2h16V8H5q-2 0-2-2 M21 12h-6v4h6',
  sol:'M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0 M12 1v2 M12 21v2 M1 12h2 M21 12h2 M4 4l1.5 1.5 M18.5 18.5L20 20 M4 20l1.5-1.5 M18.5 5.5L20 4',
  salir:'M11 3H4v18h7 M9 12h13 M17 7l5 5-5 5',
  lapiz:'M4 16l13-13 4 4-13 13-5 1z M14 6l4 4',
  reloj:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 3',
  candado:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  maceta:'M4 10h16v3H4z M6 13l2 8h8l2-8 M12 10Q12 2 21 3Q19 9 12 8Q11 2 4 3Q6 9 12 8'
}
function icono(k){
  return '<svg aria-hidden="true" class="icono" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="'+trazos[k]+'"/></svg>'
}
const marca='<svg width="38" height="40" viewBox="0 0 40 42" aria-hidden="true"><path d="M20 22Q22 30 19 41M19 38Q6 39 4 26Q15 26 19 38M20 34Q22 22 37 22Q34 34 20 34" fill="#afd09c" stroke="#afd09c" stroke-width="1.7"/>'+Array.from({length:8},(_,i)=>'<ellipse cx="18" cy="6.4" rx="3.1" ry="6.4" fill="#ffe2a2" transform="rotate('+i*45+' 18 14)"/>').join('')+'<circle cx="18" cy="14" r="4.9" fill="#d97444"/></svg>'
export const boton=(accion,t,clase='',extra='')=>'<button class="'+clase+'" data-accion="'+accion+'" '+extra+'>'+t+'</button>'
export const escapar=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const nombres=keys=>keys.map(r=>rasgos[r].nombre).join(' · ')
const foto=p=>'<img class="foto" alt="" src="'+imagen(p.id)+'">'
const cabeza=(titulo,sub='',bot='')=>'<div class="entrada"><div><h1>'+titulo+'</h1>'+(sub?'<p class="sutil">'+sub+'</p>':'')+'</div>'+bot+'</div>'
const fichas=p=>'<div class="detalle">'+foto(p)+'<div><span class="rotulo">'+p.grupo+' · Nivel '+p.nivel+'</span><h2>'+p.nombre+'</h2><p>'+nombres(p.rasgos)+'</p></div></div>'
export const emocion=s=>s.fin?.tipo==='venta'?'feliz':s.respuesta&&!s.fin?'duda':'neutral'
const cantidad=n=>n===1?'1 maceta':n+' macetas'
const desactivar=si=>si?'disabled':''
export function navegar(s,v){
  const e=etapa(s),prox=etapas[e.nivel]
  return '<div class="barra"><div class="contenedor"><div class="marca">'+marca+'Segunda Hoja</div><nav aria-label="Florería">'+
    ['Mostrador','Demanda','Proveedor','Cultivo','Diario'].map(n=>boton('ir:'+n,icono(n)+n+(n==='Cultivo'&&s.cultivos.length?' ('+s.cultivos.length+')':''),'',v.tab===n?'aria-current="page"':'')).join('')+
    '</nav>'+boton('salir','Al local <span>· Esc</span> '+icono('salir'),'salir')+'</div></div>'+
    '<div class="estado contenedor"><span>'+icono('sol')+'<b>Día '+s.dia+'</b> &nbsp; Visita '+s.numero+' de '+s.cupo+'</span>'+
    '<span class="xp"><b>Nivel '+e.nivel+'</b> <span class="extra">'+e.nombre+'</span>'+
    (prox?'<span class="medidor"><i style="width:'+100*(s.xp-e.xp)/(prox.xp-e.xp)+'%"></i></span>':'')+
    s.xp+(prox?' / '+prox.xp:'')+' XP</span><span class="dinero">'+icono('precio')+clp(s.saldo)+'</span></div>'
}
function conversacion(s){
  const q=s.actual,f=s.fin,r=s.respuesta,persona=vecino(q.npc)
  const tipo=f?({venta:'Venta cobrada',encargo:'Retiro agendado',salida:'Hasta pronto'})[f.tipo]:
    q.retiro?'Retiro de encargo':q.recuerdo?'De vuelta':q.id?'Pedido por nombre':'Busca una recomendación'
  const frase=f?f.mensaje+(f.pideEtiqueta?' '+f.pideEtiqueta:''):r?.mensaje||q.inicio
  let datos='',opciones=''
  if(f){
    if(f.tipo==='venta'){
      const p=porId[f.id]
      datos='<span>'+p.nombre+' × '+q.n+'</span><span>+ '+clp(f.total)+'</span><span>+ '+f.xp+' XP</span>'
      if(f.pideEtiqueta)opciones+=boton('etiqueta',icono('etiqueta')+'Anotar cuidados')
      if(f.etiqueta)datos+='<small>'+p.consejo+'</small>'
    }else datos=f.tipo==='encargo'?'Día '+(s.dia+1)+' · '+cantidad(q.n)+' · '+requisitos(q):'Sin cobro'
    opciones+=boton('continuar',(siguienteDia(s)?'Abrir el día '+(s.dia+1):'Siguiente visita')+' &nbsp; →','principal')
  }else{
    datos='<span>'+icono('maceta')+cantidad(q.n)+'</span><span>'+icono('precio')+'Hasta '+clp(q.tope)+'</span><span>'+icono('etiqueta')+requisitos(q)+'</span>'
    opciones=boton(r?'repetir':'detalle',r?'Recordar pedido':'Pedir detalles')+
      (r?.pregunta&&q.rasgos.length>1?boton('detalle','Otra pregunta'):'')+
      boton('anotar',icono('reloj')+(q.retiro?'Reagendar':'Encargar para mañana'),'',desactivar(s.encargos.length>=3))+
      boton('despedir','Despedirse','texto')
  }
  return '<section class="dialogo"><div class="persona">'+retrato(q.npc,emocion(s))+'</div><div class="habla">'+
    '<div class="flex quien"><b class="nombre">'+persona.nombre+'</b><span class="rotulo">'+tipo+'</span></div>'+
    (!f&&r?.pregunta?'<div><b>Tú</b> &nbsp; '+r.pregunta+'</div>':'')+
    (!f&&!r&&q.recuerdo?'<p class="sutil">'+q.recuerdo+'</p>':'')+'<blockquote>«'+frase.replaceAll('«','“').replaceAll('»','”')+'»</blockquote>'+
    (r&&!f?'<div class="sutil">'+r.explicacion+'</div>':'')+'<div class="flex datos">'+datos+'</div><div class="flex opciones">'+opciones+
    (!f&&s.encargos.length>=3?'<small>Ya hay tres retiros para mañana.</small>':'')+'</div></div></section>'
}
function tarjeta(s,p,tienda){
  const bloqueada=p.nivel>etapa(s).nivel,n=listos(s,p.id),val=precio(s,p)
  const surte=tienda&&!bloqueada
  const estado=bloqueada?'Nivel '+p.nivel:tienda?p.inicio:n+' en vitrina'
  const vista=tienda?'Cuidado '+p.dificultad+'/5 · Venta '+clp(val):
    nombres(p.rasgos.filter(k=>k!==p.luz&&k!==p.riego).sort((a,b)=>Number(s.actual.rasgos.includes(b))-Number(s.actual.rasgos.includes(a))).slice(0,3))
  const pie=tienda?'<b>'+clp(p.costo)+'</b>'+boton('ficha:'+p.id,bloqueada?icono('candado')+' Ver':'Comprar',surte?'principal':''):
    boton('precio:'+p.id,clp(val)+' '+icono('lapiz'),'valor','aria-label="Precio de '+p.nombre+', '+clp(val)+' por maceta"')+
    boton('ofrecer:'+p.id,'Ofrecer','principal',desactivar(!!s.fin))
  return '<article class="tarjeta '+(bloqueada?'bloqueado':'')+'"><div class="botanica"><img alt="" class="'+(p.id.length===4?'atlas':'')+'" src="'+imagen(p.id)+'"><span class="existencias">'+estado+'</span></div><div class="info">'+
    '<strong>'+p.nombre+'</strong><small>'+nombres([p.luz,p.riego])+'</small><small>'+vista+'</small>'+
    (!tienda&&listos(s,p.id,piso(s.actual,p))<n?'<small style="color:#984321">Revisar salud en Cultivo</small>':'')+
    '<div class="pie">'+pie+'</div></div></article>'
}
function aviso(txt){return '<div class="aviso">'+txt+'</div>'}
function pagina(s,v,arr,tienda){
  const n=12,pags=Math.ceil(arr.length/n)
  const i=Math.min(v.pagina,Math.max(0,pags-1))
  if(!arr.length)return aviso(tienda?'No hay coincidencias. Cambia el filtro o el texto de búsqueda.':'La vitrina está vacía. Compra en Proveedor y cuida tus plantas antes de ofrecerlas.')
  return '<div class="grid">'+arr.slice(n*i,n*i+n).map(p=>tarjeta(s,p,tienda)).join('')+'</div>'+
    (pags>1?'<div class="paginador">'+boton('pag:'+(i-1),'← Anterior','',desactivar(i===0))+'<span>'+(i+1)+' de '+pags+'</span>'+boton('pag:'+(i+1),'Siguiente →','',desactivar(i+1===pags))+'</div>':'')
}
function mostrador(s,v){
  const f=s.fin,nivel=etapa(s).nivel,arr=catalogo.filter(p=>listos(s,p.id))
  const encabezado='<div class="entrada"><div><h2>En vitrina</h2><p class="sutil">Ofrece el pedido completo. Si acepta, se cobra al instante. El precio es por maceta.</p></div>'+
    boton('sugerencias',icono('Proveedor')+' Buscar en proveedor')+'</div>'
  const primera=f?.tipo==='venta'&&s.ventas===1
  return conversacion(s)+(f?.nuevo?aviso('<b>¡Nivel '+nivel+'!</b> Ya puedes comprar '+catalogo.filter(p=>p.nivel===nivel).length+' especies nuevas. '+boton('nuevas','Ver novedades','texto')):'')+
    (primera?aviso('<b>Cata</b> &nbsp; «¡Mándame una foto de la primera planta!» &nbsp; · &nbsp; <b>Tú</b> &nbsp; «Ya se la llevaron». &nbsp; · &nbsp; <b>Cata</b> &nbsp; «Ah. Entonces manda una del espacio que dejó».'):'')+
    (f?resumen(s):encabezado+pagina(s,v,arr,false))
}
function resumen(s){
  return cabeza('Antes de la próxima visita','Puedes preparar nuevas macetas antes de seguir.',boton('ir:Demanda','Ver demanda de hoy'))+
    '<div class="dos">'+pedidos(s)+'<section class="hoja apilado"><h3>Vitrina y cultivos</h3><p>'+cantidad(s.stock.reduce((u,l)=>u+l.n,0))+' en vitrina · '+s.cultivos.length+(s.cultivos.length===1?' lote en cultivo':' lotes en cultivo')+'</p><div class="flex">'+boton('ir:Proveedor','Reponer')+boton('ir:Cultivo','Revisar cultivos')+'</div></section></div>'
}
function pedidos(s){
  const items=[...s.retiros.map(q=>[q,s.dia]),...s.encargos.map(q=>[q,s.dia+1])]
  return '<section class="hoja"><h3>Encargos pendientes</h3>'+(!items.length?'<p class="sutil" style="margin-top:9px">Sin retiros pendientes. Puedes agendar hasta tres por apertura.</p>':
    items.map(([q,d])=>'<div class="lista"><div class="foto">'+retrato(q.npc)+'</div><div class="crece"><b>'+vecino(q.npc).nombre+' · Día '+d+'</b><small>'+q.n+' × '+requisitos(q)+' · '+clp(q.tope)+'</small></div>'+boton('pedido:'+q.npc,'Preparar')+'</div>').join(''))+'</section>'
}
function demanda(s){
  const info=balance(s)
  function lista(titulo,a,esRasgo=false){
    return '<section class="hoja"><h3>'+titulo+'</h3><div class="historico">'+(a.length?a.slice(0,5).map(([k,n])=>'<p><span>'+(esRasgo?rasgos[k].nombre:porId[k].nombre)+'</span><b>'+n+'</b></p>').join(''):'<small>Aún sin registros.</small>')+'</div></section>'
  }
  return cabeza('Lo que busca el barrio','Los cinco favoritos de hoy tienen más posibilidades de aparecer en los pedidos.')+
   '<div class="dos"><div class="apilado"><section class="hoja"><span class="rotulo">Pronóstico · Día '+s.dia+'</span><h2>Favoritas de hoy</h2>'+
   s.foco.map((id,i)=>'<div class="lista"><span class="numero">'+(i+1)+'</span>'+foto(porId[id])+'<div class="crece"><b>'+porId[id].nombre+'</b><small>'+listos(s,id)+' en vitrina · '+clp(precio(s,porId[id]))+'</small></div>'+boton('ficha:'+id,'Reponer')+'</div>').join('')+
   '</section>'+pedidos(s)+'</div><div class="apilado"><div class="hoja oscura"><span class="rotulo">Últimos 7 días de tienda</span><h2>Pedidos reales</h2><p>Contamos las unidades pedidas, incluso sin venta. Los retiros cuentan una sola vez. Una consulta puede tener varios rasgos.</p></div>'+
   lista('Por nombre',info.especies)+lista('Por característica',info.rasgos,true)+lista('Más vendidas',info.ventas)+'</div></div>'
}
function opciones(lista,valor){return lista.map(([k,n])=>'<option value="'+k+'" '+(k===valor?'selected':'')+'>'+n+'</option>').join('')}
const normalizar=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
function proveedor(s,v){
  const grupo=[...new Set(catalogo.map(p=>p.grupo))].sort()
  const q=[...s.encargos,...s.retiros].find(q=>q.npc===v.encargo)||s.actual
  const nivel=etapa(s).nivel
  const arr=catalogo.filter(p=>{
    if(v.grupo&&p.grupo!==v.grupo)return false
    if(v.filtro==='pedido'&&(!compatible(p,q)||p.nivel>nivel))return false
    if(v.filtro==='libre'&&p.nivel>nivel)return false
    if(v.filtro==='cerrada'&&p.nivel<=nivel)return false
    if(v.filtro.startsWith('n')&&p.nivel!==Number(v.filtro.slice(1)))return false
    return normalizar([p.id,p.nombre,p.grupo,nombres(p.rasgos)].join(' ')).includes(normalizar(v.buscar.trim()))
  })
  const pedido=v.filtro==='pedido'
  return cabeza('Proveedor','Compra por unidad para cultivar por turnos. El costo incluye sustrato y maceta.','<b>'+disponibles(s).length+' de '+catalogo.length+' disponibles</b>')+
    (pedido?'<div class="cinta"><div class="foto">'+retrato(q.npc)+'</div><div class="crece"><b>'+vecino(q.npc).nombre+' · '+cantidad(q.n)+'</b><p>'+requisitos(q)+' · Hasta '+clp(q.tope)+' en total</p></div>'+boton('ir:Mostrador','Volver a la visita')+'</div>':'')+
    '<div class="formulario"><input type="search" id="buscar" aria-label="Buscar planta o rasgo" placeholder="Buscar especie o rasgo…" value="'+escapar(v.buscar)+'"><select id="grupo" aria-label="Familia">'+opciones([['','Todas las familias'],...grupo.map(g=>[g,g])],v.grupo)+'</select><select id="filtro" aria-label="Disponibilidad">'+
    opciones([['libre','Disponibles'],['pedido','Para el pedido'],['todas','Toda la colección'],['cerrada','Por desbloquear'],...etapas.map(e=>['n'+e.nivel,'Nivel '+e.nivel+' · '+e.nombre])],v.filtro)+'</select><small>'+arr.length+' resultados</small></div>'+
    pagina(s,v,arr,true)
}
export function cantidadInicial(s,v,id){
  const q=[...s.encargos,...s.retiros].find(q=>q.npc===v.encargo)||s.actual
  return v.filtro==='pedido'&&compatible(porId[id],q)?Math.max(1,q.n-listos(s,id,piso(q,porId[id]))):1
}
export function popup(s,id,tipo,n){
  const p=porId[id],e=etapas[p.nivel-1],bloq=p.nivel>etapa(s).nivel
  let accion
  if(tipo==='precio'){
    accion='<label>Precio por maceta en pesos<input type="number" id="monto" value="'+precio(s,p)+'" min="1" step="1" max="999999" required></label><small>Valor sugerido '+clp(p.precio)+' · Costo '+clp(p.costo)+'</small><div class="flex">'+boton('guardar:'+id,'Guardar precio','principal')+boton('restaurar:'+id,'Usar sugerido')+'</div>'
  }else if(bloq){
    accion=aviso('Se desbloquea al llegar a '+e.xp+' XP. Te faltan '+(e.xp-s.xp)+' XP.')
  }else{
    accion='<label class="flex">Cantidad <select id="cantidad" data-id="'+id+'">'+opciones([1,2,3,4,5,6].map(i=>[i,cantidad(i)]),n)+'</select> a '+clp(p.costo)+' c/u</label><p id="saldoCompra">'+(s.saldo<p.costo*n?'Saldo insuficiente para esta compra.':'Saldo después de la compra · '+clp(s.saldo-p.costo*n))+'</p>'+boton('comprar:'+id,'Comprar por '+clp(p.costo*n),'principal',desactivar(s.saldo<p.costo*n))
  }
  return '<div class="apilado">'+fichas(p)+'<p>'+p.consejo+'</p><p class="sutil">'+p.inicio+' · Cuidado '+p.dificultad+'/5 · Salud mínima '+piso(s.actual,p)+' % para esta visita</p>'+accion+boton('cerrar','Volver','texto')+'</div>'
}
function cultivo(s,v){
  const preparacion=s.cultivos.map(l=>{
    const p=porId[l.id],a=tarea(l),k=a.tipo
    const control=a.opciones?'<div class="flex">'+a.opciones.map(x=>boton('cuidar:'+l.uid+':'+x,rasgos[x].nombre)).join('')+'</div>':
      '<label for="h'+l.uid+'">Ajusta la humedad entre '+(a.objetivo-a.margen)+' y '+(a.objetivo+a.margen)+' %</label><div class="flex"><input type="range" id="h'+l.uid+'" min="0" max="100" value="15"><b>15 %</b>'+boton('medir:'+l.uid,'Confirmar','principal')+'</div>'
    return '<section class="hoja apilado">'+fichas(p)+'<div><span class="rotulo">Paso '+(l.paso+1)+' de '+p.dificultad+' · '+cantidad(l.n)+' · Salud '+l.salud+' %</span><h3>'+({riego:'¿Qué riego necesita?',luz:'¿Dónde la ubicas?',humedad:'Control de humedad'})[k]+'</h3></div>'+
      '<p>'+p.consejo+'</p>'+control+'<small>Un error resta '+p.dificultad*10+' puntos de salud al lote.</small></section>'
  }).join('')
  const stock=s.stock.slice().sort((a,b)=>a.salud-b.salud).map(l=>'<div class="lista">'+foto(porId[l.id])+'<div class="crece"><b>'+l.n+' × '+porId[l.id].nombre+'</b><small>Salud '+l.salud+' % · Cuidado '+porId[l.id].dificultad+'/5</small></div>'+
    (l.salud<100?boton('recuperar:'+l.uid,'Recuperar · '+clp(costoRecuperar(l)),'',desactivar(costoRecuperar(l)>s.saldo)):boton('precio:'+l.id,clp(precio(s,porId[l.id]))+icono('lapiz')) )+'</div>').join('')
  return cabeza('Cultivo','Cuida por turnos o envía macetas desde el vivero 3D. Ambos métodos abastecen la vitrina.','<div class="flex">'+boton('vivero','Vivero 3D · N')+boton('ir:Proveedor','Comprar plantas')+'</div>')+
    '<div class="dos"><div class="apilado">'+(preparacion||'<section class="hoja apilado"><h3>Mesón libre</h3><p>Los lotes comprados al proveedor aparecerán aquí. Las plantas delicadas necesitan más pasos y admiten menos variación de humedad.</p>'+boton('ir:Mostrador','Volver al mostrador','principal')+'</section>')+'</div><section class="hoja"><h3>Salud de la vitrina</h3>'+(stock||'<p>Sin existencias.</p>')+'</section></div>'
}
function album(s){
  if(!s.album?.length)return ''
  return '<section class="hoja"><span class="rotulo">Últimas ventas en el mostrador</span><h3>Historias del barrio</h3>'+
    s.album.map(a=>'<div class="lista"><div class="foto">'+retrato(a.npc,'feliz')+'</div><div class="crece"><b>'+vecino(a.npc).nombre+' · Día '+a.dia+'</b><small>'+escapar(a.recuerdo||a.peticion)+'</small><p>'+a.n+' × '+porId[a.id].nombre+'</p></div></div>').join('')+'</section>'
}
function diario(s){
  const e=etapa(s)
  return cabeza('Diario de la florería','Cada venta da experiencia. Los lotes, las recomendaciones y los retiros suman más.')+
    '<div class="dos"><div class="apilado"><section class="hoja"><h2>Tu oficio</h2>'+
    etapas.map(t=>'<div class="lista"><span class="numero">'+t.nivel+'</span><div class="crece"><b>'+t.nombre+(t.nivel===e.nivel?' · Hoy':'')+'</b><small>'+t.xp+' XP · '+t.visitas+' visitas al día · Hasta '+cantidad(t.cantidad)+'</small></div>'+boton('nivel:'+t.nivel,(t.nivel>e.nivel?icono('candado'):'')+'+'+catalogo.filter(p=>p.nivel===t.nivel).length+' especies')+'</div>').join('')+'</section>'+
    '<section class="hoja oscura apilado"><h3>Cómo crece el barrio</h3><p>El proveedor abre nuevas líneas apenas subes de nivel. Las visitas adicionales llegan en la siguiente apertura.</p><p>Las especies más caras tienen menos compradores, exigen hasta cinco cuidados y se venden con al menos 95 % de salud.</p></section></div>'+
    '<div class="apilado"><section class="hoja apilado"><span class="rotulo">Desde el primer día</span><h2>'+s.ventas+(s.ventas===1?' venta · ':' ventas · ')+cantidad(s.unidades)+'</h2><p>Ingresos del mostrador &nbsp; <b>'+clp(s.ingresos)+'</b></p><p>'+Object.keys(s.memoria).length+(Object.keys(s.memoria).length===1?' vecino ha comprado en tu tienda.':' vecinos han comprado en tu tienda.')+'</p></section>'+pedidos(s)+album(s)+
    '<section class="hoja apilado"><h3>Nota de Cata</h3><p>«Te dejé una de cada una de las seis primeras plantas en la repisa. Y mira el cuaderno antes de pedirle al proveedor. La gente del pasaje pregunta más de lo que compra».</p><small>El mostrador y el vivero comparten saldo y experiencia. En el vivero, elige «Enviar a vitrina» cuando una maceta esté lista para ofrecerla aquí.</small></section></div></div>'
}
export function contenido(s,v){
  return (s.saldo<10000?'<div class="cinta">Faltan fondos para reponer. Un vecino trae sus materiales. '+boton('ayuda','Hacer un trasplante · +$10.000')+'</div>':'')+
    (v.aviso?'<div role="status" class="aviso '+(v.error?'aviso-malo':'')+'" style="margin:0 0 14px">'+v.aviso+'</div>':'')+
    ({Mostrador:mostrador,Demanda:demanda,Proveedor:proveedor,Cultivo:cultivo,Diario:diario})[v.tab](s,v)+
    '<div class="pieNota">'+(v.sinGuardar?'El navegador impidió guardar. La partida durará esta sesión.':'Guardado local automático')+' &nbsp; · &nbsp; M abre el mostrador desde el local. Esc vuelve al recorrido.</div>'
}
