import {plano} from './plano.js'
import {icono,pesos,html} from './dibujo.js'
import {etapa} from '../barrio/jornada.js'
const hora=h=>[Math.floor(h),Math.floor(h*60)%60].map(n=>String(n).padStart(2,'0')).join(':')
const nombre={pc:'Notebook',almaciguero:'Bandeja de almácigos',saco:'Saco de sustrato',regadera:'Regadera',spray:'Pulverizador',pala:'Pala',balde:'Balde',martillo:'Martillo',agua:'Lavadero',caja:'Caja registradora',meson:'Mesón de cultivo',escritorio:'Escritorio',mostrador:'Mostrador'}
export function crearHUD({accion,opciones,ctrl,objects}){
 const {tecla,prefs}=opciones
 const panel=document.createElement('section');panel.id='tablero';panel.hidden=true
 panel.innerHTML='<div class="cinta estado"></div><div class="cinta saldo"></div><div class="mira"></div><aside class="tarea"></aside><div class="meta"></div><div class="medida" hidden><i></i></div><nav class="cinta atajos"></nav><aside class="guia" hidden></aside>'
 const aviso=document.createElement('div');aviso.id='aviso';aviso.setAttribute('role','status');aviso.hidden=true
 document.body.append(panel,aviso)
 let demora,fase=0
 const $=k=>panel.querySelector('.'+k)
 const pintar=(k,s)=>{
  const el=$(k)
  if(el.dataset.valor===s)return
  el.innerHTML=s;el.hidden=!s;el.dataset.valor=s
 }
 function avisar(s){
  clearTimeout(demora)
  aviso.textContent=s;aviso.hidden=!s
  if(s)demora=setTimeout(()=>aviso.hidden=true,Math.min(9500,2600+s.length*20))
 }
 const teclaEn=k=>'<kbd>'+tecla(k)+'</kbd>'
 const boton=(k,t,i)=>'<button data-tecla="'+k+'">'+icono(i)+teclaEn(k)+' '+t+'</button>'
 panel.onclick=e=>{
  const a=e.target.closest('button')
  if(a){a.blur();accion(a.dataset.tecla)}
 }
 panel.querySelector('.guia').innerHTML='<h3>La primera hoja</h3><b>En el invernadero</b><p>Gira la rueda para ver herramientas. Arrastra hacia arriba o abajo para cambiar de grupo. Pulsa la rueda para elegir. Mira el notebook y pulsa E. A pide mezcla o D pide discos. Enter confirma la compra. El mesón negro queda al costado del escritorio. Prueba el día 4 en Archivo del notebook.</p><p>Abre el saco y vierte la mezcla. Deja el saco y pasa la palma por la tierra. Siembra y riega. Trasplanta con la pala. Encarga equipos y mejoras en el notebook. Mira la pizarra del fondo y pulsa E para leer los pedidos. Arrástrala para moverla. Retira los paquetes en el salón. B abre el libro. N abre la guía.</p><b>En el salón</b><p>El taller está junto a la puerta interior. El basurero está dentro, al fondo del invernadero. Repara y lava cada ventana desde ambos lados. Los tarros cambian el color del rodillo.</p><p>Con T pon precio a la maceta y anuda el cordel. Llévala a una vitrina. Letrero de lado para abrir y cerrar, arriba para retiros, abajo para descansar. 1, 2 o 3 para responder. Tira de la boleta al cobrar.</p><small>WASD caminar · Shift correr · R girar · E fijar ángulo · Q devolver · Esc pausar</small>'
 const dibujarPlano=plano($('guia'),ctrl,objects)
 window.addEventListener('keydown',e=>{if(e.code==='KeyH'&&!panel.hidden)$('guia').hidden=false})
 window.addEventListener('keyup',e=>{if(e.code==='KeyH')$('guia').hidden=true})
 window.addEventListener('blur',()=>$('guia').hidden=true)
 function meta(e,guia,pista){
  const p=ctrl.player
  if(ctrl.turning)return ''
  if(pista.texto)return html(pista.texto)
  const id=ctrl.hover,art=objects.get(id)
  if(Object.hasOwn(ctrl.actuators,id)&&!ctrl.moving)return teclaEn('KeyE')+(ctrl.actuators[id].target?' Cerrar puerta':' Abrir puerta')
  if(pista.util)return '<kbd>Q</kbd> Devolver herramienta'
  if(ctrl.moving)return teclaEn('KeyE')+' Dejar '+teclaEn('KeyR')+' Girar <kbd>'+(e?'Q':'Esc')+'</kbd> Devolver'
  if(guia&&!e){
   if(fase===0&&p.x> -2.6)fase=1
   if(fase===1&&ctrl.actuators.calle.target)fase=2
   if(fase===2&&p.x>.55)fase=3
   if(fase===3&&p.x>4)fase=4
   if(fase===4&&ctrl.actuators.servicio?.target)fase=5
   if(fase===5&&p.x>8.65)fase=6
   if(fase===6&&ctrl.hover==='meson')fase=7
   return ['Camina hacia la puerta con W. Arrastra para mirar.','Apunta al centro de la puerta y pulsa E.',
    'Cruza la puerta de la florería.','Ve por la derecha del mostrador hasta el muro de vidrio.',
    'Abre con E la puerta del fondo, al lado derecho.','Entra en el invernadero.',
    'Busca las macetas del mesón negro a la izquierda.','Toma una maceta con E. Con F puedes practicar.'][fase]
  }
  if(!prefs.ayudas)return ''
  if(art?.kind==='small'&&!art.fixed)return teclaEn('KeyE')+' Tomar · '+(nombre[id]||(art.pot?'Maceta':art.type))
  if(art?.kind==='large'&&!art.fixed)return 'Mantén '+teclaEn('KeyE')+' para mover · '+(nombre[id]||art.type)
  return !e&&p.x<0?'Arrastra para mirar. Camina con WASD.':''
 }
 function paso(e,reloj,guia=false,pista={}){
  dibujarPlano()
  const h=reloj.hour
  const sub=e?html(e.nombre)+(e.sede==='placita'?' · La Placita':e.sede==='pasaje'?' · Pasaje Claro':'')+' · '+(!e.restaurada?'En obras':e.abierta?e.mercado?.soloRetiros?'Solo retiros':'Abierta':'Cerrada'):guia?'Tutorial':'Recorrido libre'
  panel.style.setProperty('--escala',prefs.hud/100)
  pintar('estado',icono(reloj.clima?.agua>.1?'lluvia':reloj.clima?.nubes>.5?'nube':h>6&&h<20?'sol':'luna')+'<div><span>'+(e?'Día '+e.dia+' &nbsp;·&nbsp; ':'')+hora(h)+(reloj.clima?' · '+(reloj.clima.tipo==='sol'&&(h<6||h>20)?'Despejado':reloj.clima.nombre):'')+'</span><small>'+sub+(reloj.preview!=null?' · Ensayo solar':'')+'</small></div>')
  const nivel=e?.mercado&&etapa(e.mercado)
  pintar('saldo',e?icono('caja')+'<div><span>'+pesos(e.saldo)+'</span>'+(nivel?'<small>Nivel '+nivel.nivel+' · '+e.mercado.xp+' XP</small>':'')+'</div>':'')
  pintar('tarea',prefs.ayudas&&pista.objetivo?icono('hoja')+'<span>'+html(pista.objetivo)+'</span>':'')
  pintar('meta',meta(e,guia,pista))
  const progreso=pista.progreso
  $('medida').hidden=!Number.isFinite(progreso)||progreso<=0
  if(!$('medida').hidden)$('medida i').style.width=Math.min(100,100*progreso)+'%'
  pintar('atajos',e?(prefs.ayudas?'<kbd>H</kbd> Guía y plano   ·   Rueda para herramientas':''):
    boton('KeyB','Banco botánico','hoja')+boton('KeyF','Mesón de práctica','mano')+boton('Escape','Pausa','pausa'))
  panel.classList.toggle('campana',!!e)
 }
 return {paso,avisar,visible(b){panel.hidden=!b;if(!b)$('guia').hidden=true},reiniciar(){fase=0}}
}
