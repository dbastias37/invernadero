import {crearVisor} from '../mirada/ficha.js'
import {pantallaTactil} from '../tactil/panel.js'
import {guiaMovil,pistaMovil} from '../tactil/pistas.js'
import {crearAyudas} from './ayudas.js'
import {resumen} from '../misiones/panel.js'
import {grupo,paso as hito} from '../misiones/lista.js'
import {fecha,meses} from '../agenda/fechas.js'
import {climaHUD,moneda} from './insignias.js'
import {raton} from './raton.js'
import {plano} from './plano.js'
import {icono,pesos,html} from './dibujo.js'
import {etapa} from '../barrio/jornada.js'
const hora=h=>[Math.floor(h),Math.floor(h*60)%60].map(n=>String(n).padStart(2,'0')).join(':')
// Durante un cambio de frente el agua y las nubes aún se están interpolando.
// El medallón debe coincidir con el nombre que ya muestra el reloj.
const simbolos={parcial:'nube',garua:'lluvia',lluvia:'lluvia',tormenta:'lluvia'}
const nombre={pc:'Notebook',almaciguero:'Bandeja de almácigos',saco:'Saco de sustrato',regadera:'Regadera',spray:'Pulverizador',pala:'Pala',balde:'Balde',martillo:'Martillo',agua:'Lavadero',caja:'Caja registradora',meson:'Mesón de cultivo',escritorio:'Escritorio',mostrador:'Mostrador'}
export function crearHUD({accion,opciones,ctrl,objects,vivero}){
 const {tecla,prefs}=opciones,tactil=pantallaTactil()
 const panel=document.createElement('section');panel.id='tablero';panel.hidden=true
 panel.innerHTML='<div class="columnaDia"><div class="cinta estado"></div><aside class="tarea" aria-label="Misiones" hidden></aside></div><div class="cinta saldo"></div><div class="mira"></div><aside class="fichaPlano" hidden></aside><div class="medida" hidden><i></i></div><div class="franja"><div class="meta"></div><nav class="atajos"></nav></div><div class="planoBreve" hidden><kbd>H</kbd> Guía y plano</div><aside class="guia" hidden></aside>'
 const aviso=document.createElement('div');aviso.id='aviso';aviso.setAttribute('role','status');aviso.hidden=true
 document.body.append(panel,aviso)
 const mostrarFicha=crearVisor(panel)
 let demora,fase=0,ultimaLista,guiaAnterior,ultimoReloj,ultimoSaldo
 const elementos=new Map(),valores=new Map()
 const $=k=>{
  if(!elementos.has(k))elementos.set(k,panel.querySelector('.'+k))
  return elementos.get(k)
 }
 const pintar=(k,s)=>{
  const el=$(k)
  if(valores.get(k)===s)return
  el.innerHTML=s;el.hidden=!s;valores.set(k,s)
 }
 function avisar(s){
  clearTimeout(demora)
  aviso.textContent=tactil&&s?pistaMovil(s):s;aviso.hidden=!s
  if(s)demora=setTimeout(()=>aviso.hidden=true,Math.min(9500,2600+s.length*20))
 }
 const teclaEn=k=>'<kbd>'+tecla(k)+'</kbd>'
 const boton=(k,t,i)=>'<button data-tecla="'+k+'">'+icono(i)+teclaEn(k)+' '+t+'</button>'
 panel.onclick=e=>{
  const a=e.target.closest('button')
  if(a?.dataset.tecla==='cerrarGuia'||e.target===panel&&tactil){$('guia').hidden=true;return}
  if(a){a.blur();accion(a.dataset.tecla)}
 }
 panel.querySelector('.guia').innerHTML=tactil?guiaMovil:`<div class="textoGuia"><h3>La primera hoja</h3>
 <b>En el invernadero</b>
 <p>Pulsa la rueda para abrir los útiles. Gírala para recorrerlos. Mantén el clic izquierdo y desliza arriba o abajo para cambiar de grupo. Haz clic izquierdo para equipar y pulsa Q para guardar. También puedes entrar con E por la puerta Solo personal. Abre el notebook con E. Pide mezcla con A o discos con D y confirma con Enter. Abre el pedido en la vereda. Vuelve al invernadero y apunta el plano del mesón al piso. R gira y E instala cuando esté azul. En Archivo puedes probar el día 4.</p>
 <p><b>Planos de cultivo</b> · Elige el plano azul o los rollos en Herramientas. Con E marca dos esquinas o usa T para el cajón. Mira el plano y pulsa E para moverlo, R para girar y E para guardar. Pide el kit y abre la caja de Q-Express en la vereda. Arrastra de lado sobre el plano para instalar.</p>
 <p>Mantén el clic para llenar y regar. Guarda el saco con Q y empareja la tierra de lado a lado. Para recargar el pulverizador o la regadera, mantén el clic en el lavadero. Haz palanca arrastrando la pala hacia arriba y mantén el clic en la tierra nivelada para trasplantar. Haz clic para inspeccionar. Pulsa <b class="teclaPostura"></b> para agacharte o levantarte, incluso en modo foto. B abre el libro y N la guía.</p>
 <p><b>Modo foto</b> · Después del regalo de Cata, pulsa F con las manos libres. Encuadra con la rueda. T cambia el enfoque, ← y → la apertura y ↑ y ↓ la exposición. Haz clic o pulsa Enter para disparar. B abre el álbum. Elige Ampliar para descargar el JPG.</p>
 <p><b>Goteras</b> · Centra el balde con E. Usa el agua para regar o vacíalo con X en el lavadero. Retira el balde, elige la escalera en Herramientas y apunta al piso. E despliega y sube. G equipa la silicona (T en táctil). Arrastra la boquilla por la línea oscura hasta cubrirla. Puedes soltar y retomar el trazo. Baja con E.</p>
 <b>En el salón</b>
 <p>Guarda la escoba con Q. Mantén E en la base de la isla, muévela con WASD y pulsa E. Barre todo el salón y la vereda del frontis. Arrastra a la izquierda y suelta para recoger. Basta con el 98 % en cada lugar. Recoge la greda con las manos libres.</p>
 <p>Busca el taller junto a la puerta interior. Repara las vitrinas, rocía y limpia ambas caras de los vidrios y puertas. Pinta las paredes y los cuatro pilares de la vereda.</p>
 <p>Con las manos libres, apunta al toldo o a un faro desde afuera y pulsa E. Usa las flechas para elegir. En la rueda de Decoración hay cuadros y repisas. Lee la pizarra con E o arrástrala para moverla.</p>
 <p><b>Agenda</b> · Pulsa E en la pizarra blanca del ventanal que da al invernadero. Elige una casilla para anotar pedidos, retiros o una venta especial. Hasta cuatro días al mes puedes convocar al barrio para recuperar plantas en el carro de cuidados.</p>
 <p>Con T pon precio y anuda el cordel. Lleva la maceta a la vitrina. Mueve el letrero de lado para abrir o cerrar y hacia arriba para retiros. Para terminar el día, cierra la tienda y termina de atender. En el notebook elige Inicio → Cerrar sesión. Haz clic en Apagar y terminar el día y confirma para volver a las 08:00. Responde con 1, 2 o 3 y tira de la boleta hacia arriba para cobrar.</p>
 <p><b>Feria</b> · Cosecha en Casa&Jardín. E apila hasta cinco bandejas o levanta desde la que miras hacia arriba. R toma toda la pila. Usa una bandeja suelta para macetas. En el puesto, E embolsa y R retira la bandeja o devuelve una unidad. T toma una pieza. Pesa adentro y cobra en caja. Lleva los descartes a la compostera.</p>
 <p><b>Compost</b> · En Equipos elige madera, plástico o electrónica. Arrastra hacia abajo para cargar restos y de lado para airear. La electrónica arranca sola. Cuando se llene la barra verde, tira hacia abajo para recoger el compost. Se mezcla con la tierra al verterla.</p>
 <small>WASD caminar · Shift correr · Q devolver · Esc pausar</small></div>
 <small class="pasarGuia">Rueda del mouse para leer · Suelta H para volver</small>`
 const ayudas=tactil?null:crearAyudas(panel,opciones,ctrl,objects,vivero)
 const dibujarPlano=plano($('guia'),ctrl,objects)
 function abrirGuia(){
  if(!tactil)$('teclaPostura').textContent=tecla('KeyC')
  $('guia').hidden=false;$('guia').scrollTop=0
  if(!tactil)$('textoGuia').scrollTop=$('plano').scrollTop=0
 }
 // Con el puntero capturado la rueda sigue llegando al lienzo del juego.
 if(!tactil)window.addEventListener('wheel',e=>{
  const guia=$('guia')
  if(panel.hidden||guia.hidden||e.ctrlKey||e.metaKey||!e.deltaY)return
  const pagina=guia.scrollHeight>guia.clientHeight?guia:e.target.closest?.('.plano')||$('textoGuia')
  pagina.scrollTop+=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?pagina.clientHeight:1)
  e.preventDefault();e.stopPropagation()
 },{capture:true,passive:false})
 window.addEventListener('keydown',e=>{if(e.code==='KeyH'&&!panel.hidden&&!e.repeat)abrirGuia()})
 window.addEventListener('keyup',e=>{if(e.code==='KeyH')$('guia').hidden=true})
 window.addEventListener('blur',()=>$('guia').hidden=true)
 function meta(e,guia,pista){
  if(tactil){
   if(ctrl.turning)return ctrl.blocked?'Sin espacio en esa dirección':'Arrastra para girar y toca Fijar'
   if(pista.texto)return html(pistaMovil(pista.texto))
   const art=objects.get(ctrl.hover)
   if(!ctrl.moving&&Object.hasOwn(ctrl.actuators,ctrl.hover))return ctrl.actuators[ctrl.hover].target?'Cerrar puerta':'Abrir puerta'
   if(ctrl.moving)return 'Apunta para dejar · Más → Girar'
   if(!pista.util&&prefs.ayudas&&art&&!art.fixed)return (art.kind==='large'?'Mantén Tomar para mover':'Tomar')+' · '+html(nombre[ctrl.hover]||(art.pot?'Maceta':art.type))
   return ''
  }
  if(ctrl.turning)return ''
  if(pista.texto)return html(pista.texto)
  const id=ctrl.hover,art=objects.get(id)
  if(Object.hasOwn(ctrl.actuators,id)&&!ctrl.moving)return teclaEn('KeyE')+(ctrl.actuators[id].target?' Cerrar puerta':' Abrir puerta')
  if(pista.util)return '<kbd>Q</kbd> Devolver herramienta'
  if(e&&prefs.ayudas&&ctrl.moving?.id==='saco')return 'Apunta a una celda, un bancal o una maceta para llenarlos'
  if(e&&prefs.ayudas&&ctrl.moving?.id==='pala')return 'Apunta a la base de un brote listo para trasplantar'
  if(ctrl.moving)return teclaEn('KeyE')+' Dejar '+teclaEn('KeyR')+' Girar <kbd>'+(e?'Q':'Esc')+'</kbd> Devolver'
  if(id==='camaAmiga'||id==='platoAmiga')return teclaEn('KeyE')+' Tomar '+(id==='camaAmiga'?'cama':'plato')+' de Amiga'
  if(!prefs.ayudas)return ''
  if(art?.kind==='small'&&!art.fixed)return teclaEn('KeyE')+' Tomar · '+(nombre[id]||(art.pot?'Maceta':art.type))
  if(art?.kind==='large'&&!art.fixed)return 'Mantén '+teclaEn('KeyE')+' para mover · '+(nombre[id]||art.type)
  return ''
 }
 function recorrido(){
  const p=ctrl.player,usar=tecla('KeyE')
  const pasos=[
   ['Camina hacia la entrada',p.x> -2.6,'Avanza con '+tecla('KeyW')+' y arrastra para mirar.','salon'],
   ['Abre la puerta',ctrl.actuators.calle.target||p.x>.55,'Apunta al centro y pulsa '+usar+'.','salon'],
   ['Entra en la florería',p.x>.55,'','salon'],
   ['Pasa junto al mostrador',p.x>4,'Ve por la derecha hasta el muro de vidrio.','invernadero'],
   ['Abre la puerta del fondo',ctrl.actuators.servicio?.target||p.x>8.65,'Mira a la derecha y pulsa '+usar+'.','invernadero'],
   ['Entra en el invernadero',p.x>8.65,'','invernadero'],
   ['Busca el mesón negro',ctrl.hover==='meson'||ctrl.moving?.pot,'Mira a la izquierda.','meson'],
   ['Toma una maceta',ctrl.moving?.pot,'Pulsa '+usar+'. Con F puedes practicar.','vivero-0']
  ]
  while(pasos[fase]?.[1])fase++
  if(!guiaAnterior||guiaAnterior[0].hechos!==fase)guiaAnterior=[grupo('tutorial','Conoce la florería',pasos.map(([t,,a,destino],i)=>({...hito(t,i<fase,a),destino})))]
  return guiaAnterior
 }
 function paso(e,reloj,guia=false,pista={}){
  mostrarFicha(e?.vivero,pista.mirada)
  dibujarPlano(e)
  const h=reloj.hour
  if(panel.style.getPropertyValue('--escala')!==String(prefs.hud/100))panel.style.setProperty('--escala',prefs.hud/100)
  const estado=e?!e.restaurada&&!e.mundo?.prologo?.amiga?'En obras':e.abierta?e.mercado?.soloRetiros?'Solo retiros':'Tienda abierta':'Tienda cerrada':guia?'Tutorial':'Recorrido libre'
  const c=reloj.clima,tiempo=simbolos[c?.tipo]||(h>6&&h<20?'sol':'luna')
  const nombreClima=c?.tipo==='sol'&&tiempo==='luna'?'Despejado':c?.nombre
  // Evitar recalcular el calendario y componer los grabados en cada fotograma.
  const claveReloj=[Math.floor(h*60),e?.dia,estado,tiempo,nombreClima,c?.techo,reloj.preview!=null].join('|')
  if(ultimoReloj!==claveReloj){
   ultimoReloj=claveReloj
   const dia=e&&!tactil&&fecha(e.dia)
   const calendario=dia?'<span class="fecha">'+dia.numero+' de '+meses[dia.mes]+'</span>':''
   const detalle=[e&&'Día '+e.dia,!tactil&&nombreClima,estado,reloj.preview!=null&&'Ensayo solar'].filter(Boolean).join(' · ')
   const techo=c?.techo?'<small class="techo">'+html(c.techo)+'</small>':''
   pintar('estado',climaHUD[tiempo]+'<div><span class="hora">'+hora(h)+'</span>'+calendario+'<small>'+html(detalle)+'</small>'+techo+'</div>')
  }
  const claveSaldo=e?e.saldo+'|'+e.mercado?.xp:''
  if(ultimoSaldo!==claveSaldo){
   ultimoSaldo=claveSaldo
   const nivel=e?.mercado&&etapa(e.mercado)
   pintar('saldo',e?'<div><span>'+pesos(e.saldo)+'</span>'+(nivel?'<small>Nivel '+nivel.nivel+' · '+e.mercado.xp+' XP</small>':'')+'</div>'+moneda:'')
  }
  const f=pista.plano
  pintar('fichaPlano',f?'<strong>'+html(f.nombre)+'</strong><span>'+html(f.medidas)+'</span><small>'+html(f.capacidad)+'</small><b>'+html(f.detalle)+'</b>':'')
  $('fichaPlano').classList.toggle('invalido',!!f?.error)
  const lista=!f&&prefs.ayudas&&(e?pista.misiones?.():guia&&recorrido())
  if(ultimaLista!==lista){
   ultimaLista=lista
   pintar('tarea',lista?resumen(lista,!e,tactil):'')
  }
  const texto=meta(e,guia,pista)
  if(tactil)pintar('meta',texto)
  const consejo=ayudas?.actualizar(e,lista?.[0],pista,texto,guia)
  const boquilla=pista.boquilla,mira=$('mira')
  if(boquilla){
   mira.classList.add('boquilla')
   mira.classList.toggle('contacto',boquilla.cerca)
   mira.style.left=boquilla.x+'px';mira.style.top=boquilla.y+'px'
   mira.style.width=mira.style.height=2*boquilla.radio+'px'
  }else if(mira.classList.contains('boquilla')){
   mira.className='mira';mira.removeAttribute('style')
  }
  const compost=Number.isFinite(pista.maduracion)
  const progreso=compost?pista.maduracion:pista.progreso
  const avanzando=compost||Number.isFinite(progreso)&&progreso>0
  $('medida').classList.toggle('compost',compost)
  if($('medida').hidden===avanzando)$('medida').hidden=!avanzando
  if(avanzando)$('medida i').style.width=Math.min(100,100*progreso)+'%'
  // Con la mira sobre un ejemplar, la guía ocupa la esquina y la acción
  // de agacharse acompaña a la cámara. Las teclas siguen la configuración.
  const observando=!!(e&&pista.mirada&&!pista.boquilla&&!tactil)
  panel.classList.toggle('observando',observando)
  const mostrarPlano=observando&&prefs.ayudas
  if($('planoBreve').hidden===mostrarPlano)$('planoBreve').hidden=!mostrarPlano
  const mapa=observando?'':'<kbd>H</kbd> Guía y plano'
  const barra=boquilla?'Puedes soltar y retomar el trazo':consejo?consejo+(e?'　'+mapa:''):
   e?(!prefs.ayudas||observando?'':pista.ubicando||ctrl.turning||ctrl.examinando||pista.cepellon||pista.movimiento?mapa:
    mapa+'　'+raton(prefs.quieto,'central')+' Clic central · Herramientas'):
    boton('KeyB','Banco botánico','hoja')+boton('KeyF','Mesón de práctica','mano')+boton('Escape','Pausa','pausa')
  const postura=prefs.ayudas&&!ctrl.ajustes.escalando&&(ctrl.player.agachado||pista.planta)?
   (barra?'　':'')+teclaEn('KeyC')+(ctrl.player.agachado?' Levantarse':' Agacharse'):''
  pintar('atajos',tactil?'':barra+postura)
  panel.classList.toggle('campana',!!e)
 }
 return {paso,avisar,abrirGuia,get guiaAbierta(){return !panel.hidden&&!$('guia').hidden},visible(b){panel.hidden=!b;if(!b)$('guia').hidden=true},reiniciar(){ayudas?.reiniciar();fase=0;guiaAnterior=ultimaLista=null;pintar('tarea','')}}
}
