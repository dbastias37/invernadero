import css from './agenda.css'
import {html,icono,pesos} from '../menu/dibujo.js'
import {eventoEn,fecha,diaValido,llamadosDelMes,maxLlamados,mayuscula,mesDe,meses,nombreEvento,rotuloFecha,semana} from './fechas.js'
import {citas,especiesAgenda} from './comercio.js'
import {estadoLlamado,tieneCarro,faltaCarro} from './vecinos.js'
import {cuadro,pintarMes,tinta} from './pizarra.js'

const trazos={
 anterior:'M15 5l-7 7 7 7',siguiente:'M9 5l7 7-7 7',cerrar:'M5 5l14 14M5 19L19 5',
 pedido:'M8 5H5a1 1 0 0 0-1 1v15h16V6a1 1 0 0 0-1-1h-3M8 3h8v4H8ZM8 12h8M8 16h5',
 rebajas:'M3 3h9l9.5 9.5-9 9L3 12V3ZM7 7a1 1 0 1 0 .1 0M10.6 15.4l4.8-4.8M11 11h.12M15 15h.12'
}
function dibujo(k){
 if(!trazos[k])return icono({vecinal:'hoja',nocturna:'luna',retiro:'pedidos'}[k])
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+trazos[k]+'"/></svg>'
}
const opciones={
 pedido:['Preparar una compra','Un vecino vendrá a comprar estas plantas cuando abras al público. Si te falta alguna, podrás aceptar el encargo en el mesón.'],
 retiro:['Entregar plantas reservadas','Prepara las macetas para entregar en el mesón. Puedes abrir solo para retiros deslizando hacia arriba el letrero de la entrada.'],
 vecinal:['Tres plantas para recuperar','Abre al público el día de la cita. Tres vecinos llegarán por turno con sus plantas. Recibe cada maceta en el mesón y llévala a Rescate u Observación en el carro.'],
 nocturna:['Desde las 19:00 · 3 visitas extra','Abre al público a partir de las 19:00 o deja la tienda abierta. Recibirás tres visitas más. La venta termina al atender al último cliente o al terminar el día.'],
 rebajas:['−20 % en macetas · 2 visitas extra','Al abrir al público, las etiquetas de las macetas mostrarán un 20 % de descuento. Llegarán dos visitas más. Los precios originales vuelven tras el último cliente o al terminar el día.']
}
const ayudaCarro='Usa E para recibir y dejar la maceta. Elige una bandeja libre y sigue las indicaciones del carro. Tras el alta, vuelve al mesón con la planta y pulsa E para devolverla.'
const boton=(orden,t,clase='simple')=>'<button class="'+clase+'" data-orden="'+orden+'">'+t+'</button>'
const volver=boton('volver','‹ Volver','simple volver')
const guardar=t=>boton('guardar',t,'principal')
const bloque=(tipo,t,sub,mas='')=>'<div class="inscrito" style="--tinta:'+tinta[tipo]+'"><b>'+html(t)+'</b><small>'+html(sub)+'</small>'+mas+'</div>'

export function crearEditor(ctx){
 const estilo=document.createElement('style'),panel=document.createElement('dialog')
 estilo.textContent=css
 panel.id='agendaLocal'
 panel.setAttribute('aria-label','Agenda de la florería')
 const tornillos=[1,98.1].flatMap(left=>[1.4,97.4].map(top=>'<i class="tornillo" style="top:'+top+'%;left:'+left+'%"></i>')).join('')
 panel.innerHTML=`<div class="mesa">
  <div class="placa">
   <canvas width="1680" height="1120" aria-hidden="true"></canvas>${tornillos}
   <nav class="mes" aria-label="Cambiar de mes">
    <button data-orden="anterior" aria-label="Mes anterior">${dibujo('anterior')}</button>
    ${boton('hoy','Hoy','')}
    <button data-orden="siguiente" aria-label="Mes siguiente">${dibujo('siguiente')}</button>
   </nav>
   <div class="casillas" role="group"></div>
  </div>
  <section class="nota">
   <header><small></small><h2></h2>
    <button data-orden="cerrar" class="cerrar" aria-label="Cerrar agenda">${dibujo('cerrar')}</button>
   </header>
   <div class="detalle"><div class="contenido"><div class="mensaje" role="status"></div><div class="opciones"></div></div></div>
   <footer></footer>
  </section>
 </div>`
 document.head.append(estilo)
 document.body.append(panel)
 const $=selector=>panel.querySelector(selector),casillas=$('.casillas'),contenido=$('.contenido')
 Object.assign(casillas.style,cuadro)
 let dia,modo=null,seleccion=null
 function elegir(nuevo,teclado=false){
  if(!diaValido(nuevo))return
  dia=nuevo
  if(modo!=='mover')modo=seleccion=null
  pintar()
  if(teclado)$('[data-dia="'+dia+'"]').focus({preventScroll:true})
 }
 function marcar(e,lista){
  const m=mesDe(dia),f=fecha(dia)
  pintarMes($('canvas'),e,lista,dia,dia,innerWidth<900)
  $('[data-orden=anterior]').disabled=m.primero===1
  $('[data-orden=siguiente]').disabled=!diaValido(m.ultimo+1)
  casillas.setAttribute('aria-label',mayuscula(meses[m.mes])+' '+m.ano)
  casillas.style.gridTemplateRows='repeat('+m.filas+',1fr)'
  casillas.replaceChildren()
  for(let d=m.primero;d<=m.ultimo;d++){
   const b=document.createElement('button'),marca=eventoEn(e,d)
   const etiquetas=[rotuloFecha(d),d===e.dia?'Tú estás aquí':'',nombreEvento[marca?.tipo],...lista.filter(q=>q.dia===d).map(q=>nombreEvento[q.tipo]+' de '+q.nombre)].filter(Boolean)
   b.dataset.dia=d
   b.setAttribute('aria-pressed',String(dia===d))
   if(d===e.dia)b.setAttribute('aria-current','date')
   b.setAttribute('aria-label',etiquetas.join(' · '))
   b.title=etiquetas.join(' · ')
   b.tabIndex=dia===d?0:-1
   if(d===m.primero)b.style.gridColumnStart=m.columna+1
   casillas.append(b)
  }
  $('header small').textContent=semana[f.columna]+(dia===e.dia?' · Hoy':'')+'  /  Día '+dia
  $('h2').textContent=f.numero+' de '+meses[m.mes]
  const usados=llamadosDelMes(e,dia)
  $('footer').innerHTML='<span>Rescates del mes · '+usados+' de '+maxLlamados+'</span><span class="cupo" aria-hidden="true">'+
   Array.from({length:maxLlamados},(_,i)=>'<i class="'+(i<usados?'marcado':'')+'"></i>').join('')+'</span>'
 }
 function evento(e,marca){
  const tipo=marca.tipo,caso=tipo==='vecinal'?estadoLlamado(e.vivero,dia):null
  const sub=caso?caso.completados+' de '+caso.total+' recuperadas'+(caso.nombre?' · '+caso.nombre:''):
   marca.terminado||dia<e.dia?'Jornada finalizada':(marca.iniciado?'En curso · ':'')+opciones[tipo][0]
  const cancelar=!marca.iniciado&&dia>=e.dia?boton('borrar','Quitar evento','simple eliminar'):''
  if(tipo==='vecinal'&&!tieneCarro(e)&&!marca.terminado)return bloque(tipo,nombreEvento[tipo],faltaCarro,cancelar)
  return bloque(tipo,nombreEvento[tipo],sub,cancelar)+(caso?'<p>'+html(caso.guia)+'</p>'+(!caso.terminado&&!caso.espera?'<p class="ayuda">'+ayudaCarro+'</p>':''):'')
 }
 function porDia(e,lista){
  const marca=eventoEn(e,dia),turnos=lista.filter(q=>q.dia===dia),pasado=dia<e.dia
  let texto=marca?evento(e,marca):''
  for(const [i,q] of turnos.entries()){
   const acciones=q.editable?boton('mover-'+i,'Cambiar fecha')+(q.cancelable?boton('quitar-'+i,'Cancelar','simple eliminar'):''):''
   texto+=bloque(q.tipo,nombreEvento[q.tipo]+' · '+q.nombre,q.detalle+(q.anticipo?' · Abono '+pesos(q.anticipo):'')+(q.editable?'':' · En atención'),acciones)
  }
  if(pasado)return texto+'<p>Esta fecha ya pasó. Elige hoy o un día futuro.</p>'
  const iniciada=dia===e.dia&&(e.abierta||e.mercado?.jornada===dia)
  const lleno=llamadosDelMes(e,dia)>=maxLlamados
  const tipos=[...(!iniciada&&turnos.length<3?['pedido','retiro']:[]),...(!marca?['vecinal','nocturna','rebajas']:[])]
  if(tipos.length)texto+='<span class="subtitulo">Agendar</span>'
  for(const tipo of tipos){
   const bloqueado=tipo==='vecinal'&&!tieneCarro(e),agotado=tipo==='vecinal'&&lleno
   texto+='<button class="fila" style="--tinta:'+tinta[tipo]+'" data-orden="'+tipo+'"'+(bloqueado||agotado?' disabled':'')+'>'+dibujo(tipo)+
    '<span><b>'+nombreEvento[tipo]+'</b><small>'+(bloqueado?faltaCarro:agotado?'Ya usaste las cuatro fechas':opciones[tipo][0])+'</small></span>'+dibujo('siguiente')+'</button>'
  }
  if(iniciada||turnos.length>=3)texto+='<p class="ayuda">'+(iniciada?'La atención de hoy ya comenzó.':'Ya hay tres citas este día.')+' Elige otro día para pedidos y retiros.</p>'
  return texto
 }
 function confirmar(e){
  if(modo==='borrar')return volver+'<h3>¿Quitar el evento?</h3><p>'+nombreEvento[seleccion.tipo]+' · '+rotuloFecha(dia)+'</p>'+guardar('Quitar evento')
  if(modo==='mover'||modo==='quitar'){
   const q=seleccion
   const visita=bloque(q.tipo,nombreEvento[q.tipo]+' · '+q.nombre,q.detalle)
   if(modo==='quitar')return volver+'<h3>¿Cancelar la cita?</h3><p>'+rotuloFecha(dia)+'</p>'+visita+guardar('Cancelar cita')
   return volver+visita+'<h3>Cambiar fecha</h3><p>Elige otra casilla del calendario.</p>'+
    (dia!==q.dia?guardar('Mover al '+rotuloFecha(dia,true)):'')
  }
  let extra=''
  if(modo==='vecinal')extra='<p class="ayuda">'+ayudaCarro+'</p>'
  if(modo==='retiro'||modo==='pedido'){
   const plantas=especiesAgenda(e).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'))
   extra='<label>Especie<select name="especie">'+plantas.map(p=>'<option value="'+html(p.id)+'">'+html(p.nombre)+'</option>').join('')+'</select></label>'+
    '<label>Cantidad<select name="cantidad">'+[1,2,3,4,5,6].map(n=>'<option>'+n+'</option>').join('')+'</select></label>'
  }
  const ya=dia===e.dia&&(modo==='vecinal'||e.abierta&&!e.mercado?.soloRetiros&&(modo==='rebajas'||modo==='nocturna'&&ctx.clock.natural>=19))
  return volver+'<h3>'+nombreEvento[modo]+'</h3><p>'+opciones[modo][1]+'</p>'+extra+
   (ya?'<p class="ayuda">Comienza ahora. Una vez iniciado, el evento queda en la agenda.</p>':'')+guardar(ya?'Comenzar ahora':'Agendar para el '+rotuloFecha(dia,true))
 }
 function aviso(texto,error=false){
  const el=$('.mensaje')
  el.textContent=texto
  el.classList.toggle('error',error)
  contenido.scrollTop=0
 }
 function pintar(mensaje=''){
  const e=ctx.juego.leer(),lista=citas(e)
  marcar(e,lista)
  $('.opciones').innerHTML=modo?confirmar(e):porDia(e,lista)
  aviso(mensaje)
 }
 function aplicar(){
  let datos
  if(modo==='mover')datos={accion:'cita',dia,id:seleccion.id}
  else if(modo==='quitar')datos={accion:'cancelarCita',id:seleccion.id}
  else if(modo==='borrar')datos={accion:'borrar',dia,tipo:seleccion.tipo}
  else if(modo==='retiro'||modo==='pedido')datos={accion:'cita',dia,tipo:modo,especie:$('[name=especie]').value,n:Number($('[name=cantidad]').value)}
  else datos={accion:'evento',dia,tipo:modo}
  const r=ctx.juego.accion('agenda',datos)
  if(!r.ok){aviso(r.mensaje,true);ctx.sonido('error');return}
  modo=seleccion=null
  ctx.sonido('hoja')
  pintar(r.mensaje)
 }
 panel.addEventListener('click',ev=>{
  const b=ev.target.closest('button')
  if(!b||b.disabled)return
  const k=b.dataset.orden
  if(b.dataset.dia)return elegir(+b.dataset.dia,ev.detail===0)
  if(k==='cerrar')return panel.close()
  if(k==='guardar')return aplicar()
  const e=ctx.juego.leer()
  if(k==='hoy')return elegir(e.dia)
  if(k==='anterior'||k==='siguiente'){
   const m=mesDe(dia,k==='anterior'?-1:1)
   ctx.sonido('hoja')
   return elegir(Math.min(m.ultimo,m.primero+fecha(dia).numero-1))
  }
  if(k==='volver'){
   if(modo==='mover')dia=seleccion.dia
   modo=seleccion=null
  }else if(k==='borrar'){
   modo=k;seleccion=eventoEn(e,dia)
  }else if(k.includes('-')){
   const [accion,i]=k.split('-')
   modo=accion;seleccion=citas(e).filter(q=>q.dia===dia)[+i]
  }else modo=k
  pintar()
  if(ev.detail===0)($('.opciones select')||$('.opciones button'))?.focus()
 })
 panel.addEventListener('keydown',ev=>{
  ev.stopPropagation()
  const salto={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[ev.key]
  if(ev.target.dataset.dia&&salto){ev.preventDefault();elegir(dia+salto,true)}
 })
 window.addEventListener('resize',()=>{
  if(panel.open)marcar(ctx.juego.leer(),citas(ctx.juego.leer()))
 })
 panel.addEventListener('close',()=>ctx.modal(false))
 function abrir(){
  if(panel.open||ctx.enModal||ctx.guardar()===false)return
  ctx.modal(true);ctx.sonido('hoja')
  modo=seleccion=null
  elegir(ctx.juego.leer().dia)
  panel.showModal()
  $('[data-dia="'+dia+'"]').focus({preventScroll:true})
 }
 return {abrir,get abierta(){return panel.open},cerrar(){if(panel.open)panel.close()}}
}
