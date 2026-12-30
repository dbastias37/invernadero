import {traducir,cambiarIdioma} from '../idioma/texto.js'
import {esDemo} from '../demo/edicion.js'
import {atajos} from './ayudas.js'
import {raton} from './raton.js'
import {pantallaTactil} from '../tactil/panel.js'
import mirada from '../mirada/ficha.css'
import gestos from './gestos.css'
import tablero from './tablero.css'
import tabla from './tabla.webp'
import estilo from './estilo.css'
import {fuentes,patronNombre} from '../fachada/index.js'
import {LICENCIA} from '../campana/index.js'
import {icono,filo,rama,pesos,html} from './dibujo.js'
import {enlaces} from './opciones.js'
import {cine,filtros,resolucionVecina} from './pantalla.js'
import {limitesFPS} from '../qx/reloj.js'
import {canciones} from '../audio/canciones.js'
import {primerNocturno,seleccion as bandaElegida} from '../audio/disco.js'

const boton=(id,texto,bloqueado=false)=>`<button data-id="${id}" ${bloqueado?'disabled':''}>${rama}${texto}${rama}</button>`
const opcion=(id,texto)=>`<button data-id="${id}">${texto}</button>`
const doble=(a,b)=>`<div class="acciones">${a}${b}</div>`
const nav=(...lista)=>'<nav>'+lista.join('')+'</nav>'
const titulo=(t,sub)=>`<p class="titulo">${sub}</p><h2>${t}</h2>${filo}`
const volver=boton('volver','Volver')
const idiomas={idiomaEs:'es',idiomaEn:'en',idiomaZh:'zh-CN',idiomaJa:'ja',idiomaFr:'fr'}
export function crearMenu({juego,amigos,sonido,musica,opciones,actualizar,pantalla,verFachada,ir,avisar}){
 const {prefs,tecla}=opciones
 const css=document.createElement('style');css.textContent=estilo+gestos+tablero+mirada;document.head.append(css)
 const panel=document.createElement('main')
 panel.id='portada'
 panel.innerHTML=`<div id="particulas" aria-hidden="true"></div>
 <section id="tabla"><img src="${tabla}" alt="" draggable="false"><div id="letras"></div></section>

 <aside class="esquina"><button data-id="musica"></button><button aria-label="Pantalla completa" title="Pantalla completa" data-id="pantalla">${icono('pantalla')}</button></aside>`
 document.body.append(panel)
 const $=id=>panel.querySelector('#'+id),zona=$('letras')
 for(let i=0;i<34;i++){
  const d=document.createElement('i'),r=Math.random
  d.style.cssText=`left:${r()*98}%;top:${r()*97}%;--s:${6+r()*9}s;--d:${.08+r()*.23}vw;--t:${-r()*12}s`
  $('particulas').append(d)
 }
 let pagina='',base='inicio',captura=null,borrador=null,seleccion=null,actual=false,audio=false,pendiente
 const opcionesVisibles=()=>[...zona.querySelectorAll('button:enabled,input')]
 function marcar(el,sonar=true){
  if(!el||el.disabled)return
  if(el===seleccion){el.classList.add('elegida');return}
  seleccion?.classList.remove('elegida')
  if(sonar)sonido('hover')
  seleccion=el;el.classList.add('elegida')
 }
 function contenido(markup){
  zona.innerHTML=markup;seleccion=null
  if(document.pointerLockElement)seleccion=opcionesVisibles()[0]
  else marcar(opcionesVisibles()[0],false)
 }
 function rotulo(id){
  if(id==='fps')return prefs.fps?prefs.fps+' FPS':'Sin límite'
  return Math.round(prefs[id])+' %'
 }
 function barras(items){
  return '<div class="ajustes">'+items.map(([id,label,min=0,max=100,paso=5])=>{
   const valor=id==='fps'?limitesFPS.indexOf(prefs.fps):prefs[id]
   return `<label>${label}<span>${rotulo(id)}</span><input type="range" data-clave="${id}" aria-label="${label}" aria-valuetext="${rotulo(id)}" min="${min}" max="${max}" value="${valor}" step="${paso}"></label>`
  }).join('')+'</div>'
 }
 function interruptor(id,nombre){
  return `<button class="interruptor" data-id="${id}" aria-pressed="${prefs[id]}">${nombre}<span>${prefs[id]?'Sí':'No'}</span></button>`
 }
 function resolucion(){
  if(pagina!=='video')return
  $('pixeles').textContent=pantalla.resolucion()
  zona.querySelector('[data-id=menosPixeles]').disabled=prefs.calidad<=50
  zona.querySelector('[data-id=masPixeles]').disabled=prefs.calidad>=100
 }
 window.addEventListener('resize',resolucion)
 function actualizarMusica(){
  const boton=panel.querySelector('[data-id=musica]')
  boton.innerHTML=icono(prefs.silencio?'mudo':'musica')+(prefs.silencio?'Activar música':audio?'Silenciar música':'Escuchar música')
 }
 function activar(){if(!audio){audio=true;actualizarMusica()}}
 function rotuloDisco(){
  const banda=bandaElegida(prefs.banda),clasica=banda==='clasica'
  const i=musica.indice,c=canciones[i]
  $('nombreTema').textContent=musica.pista
  $('datosTema').textContent=clasica?'Banda sonora anterior':
   String(i+1).padStart(2,'0')+' / '+canciones.length+'  ·  '+c.estilo+'  ·  '+c.bpm+' bpm'
  $('modoTema').textContent=prefs.silencio||!prefs.musica?'Música silenciada':
   clasica?'La música cambia con la escena.':banda==='auto'?'El siguiente tema depende de la escena.':'Se repite este tema.'
  pendiente=setTimeout(rotuloDisco,1250)
 }
 let lista=[],porBorrar=null
 function tarjeta({n,partida:e,ocupado,temporal}){
  const nombre=e?e.nombre:ocupado?'Partida ilegible':'Nueva campaña'
  const detalle=e?'Día '+e.dia+' · '+pesos(e.saldo)+(temporal?' · Temporal':''):
   ocupado?'No se puede abrir':temporal?'Solo durante esta sesión':'Espacio libre'
  const borrar=ocupado?`<button class="borrar" data-id="borrar${n}" translate="no" aria-label="${traducir('Borrar partida del espacio')} ${n} · ${html(nombre)}">${icono('papelera')}${traducir('Borrar')}</button>`:''
  return `<div class="filaCampana"><button class="espacio" data-id="espacio${n}" ${ocupado&&!e?'disabled':''}>
   <span class="numero">0${n}</span><span class="datos"><strong ${e?'translate="no"':''}>${html(nombre)}</strong><small>${detalle}</small></span>
   <span aria-hidden="true">${e?'›':ocupado?'!':'+'}</span></button>${borrar}</div>`
 }
 function volverAlEspacio(n,borrada=false){
  mostrar('campanas')
  const fila=zona.querySelector('[data-id="espacio'+n+'"]').parentElement
  if(borrada&&!fila.querySelector('.borrar'))fila.querySelector('small').textContent='Partida borrada · Espacio libre'
  fila.querySelector('button:enabled').focus()
 }
 function mostrar(p){
  clearTimeout(pendiente)
  if(p!=='borrado')porBorrar=null
  lista=[]
  captura=null;pagina=p;panel.hidden=false;zona.dataset.pagina=p;zona.scrollTop=0
  const ajustando=p==='video'||p==='filtros'
  panel.classList.toggle('ajustando',ajustando)
  if(ajustando)pantalla.previsualizar()
  const e=juego.leer()
  if(p==='inicio'){
   contenido(`<h1>Invernadero</h1>${filo}`+
    nav(boton('campanas',esDemo()?'Jugar la demo':'Campañas'),boton('tutorial','Tutorial'),boton('libre','Recorrido libre'),boton('ajustes','Configuración'),boton('creditos','Créditos')))
  }else if(p==='campanas'){
   lista=juego.listar()
   contenido(titulo('Campañas',esDemo()?'Demo · Primera florería':'Invernadero')+nav(...lista.map(tarjeta))+volver)
   // Conserva el nombre completo aun con cuatro rótulos de dos líneas.
   const filas=zona.querySelector('nav')
   if(filas.offsetHeight>zona.clientHeight*.68)filas.classList.add('compacta')
   if(filas.offsetHeight>zona.clientHeight*.68)filas.classList.add('larga')
  }else if(p==='borrado'){
   const {n,partida}=porBorrar
   const detalle=partida?' · Día '+partida.dia:''
   const perdida=partida?'Perderás el progreso, las fotos y las portadas de esta tienda.':'Se eliminará el guardado ilegible de este espacio.'
   avisar('')
   contenido(titulo('¿Borrar partida?','Espacio '+n+detalle)+
    '<p class="tienda" translate="no" id="tiendaBorrado">'+html(partida?.nombre??'Partida ilegible')+'</p>'+
    '<p class="texto" id="avisoBorrado">'+perdida+'</p><p class="fina" id="riesgoBorrado">Esta acción no se puede deshacer.</p>'+
    doble(opcion('volver','Cancelar'),opcion('confirmarBorrado','Sí, borrar')))
   zona.querySelector('.titulo').id='espacioBorrado'
   for(const b of opcionesVisibles())b.setAttribute('aria-describedby','espacioBorrado tiendaBorrado avisoBorrado riesgoBorrado')
   seleccion.focus()
  }else if(p==='pausa'){
   const enCampana=actual&&!juego.ensayo
   contenido(titulo('Pausa',enCampana?'Espacio '+juego.espacio+' · Día '+e.dia:juego.ensayo?e.nombre:'Recorrido libre')+
    (enCampana?'<p class="tienda" translate="no">'+html(e.nombre)+'</p>':'')+
    nav(boton('seguir','Volver al juego'),enCampana?boton('guardar','Guardar partida')+
     boton('misPlantas','Mis plantas<b class="pendientesAlbum">'+(amigos.album.contar()||'')+'</b>')+boton('amigos','Amigos')+boton('licencia','Licencia de tienda'):'',
    boton('tutorial','Tutorial'),boton('ajustes','Configuración'),boton('inicio',juego.ensayo?'Salir de la práctica':actual?'Salir de la campaña':'Menú principal')))
  }else if(p==='creditos'){
   contenido(titulo('Invernadero','Créditos')+`<p class="texto">Una florería de barrio creada por</p><p class="manuscrita">María Paz &amp; Diego</p>
   <p class="texto">Banda sonora original<br>«Entre dos hojas» · ${canciones.length} temas</p>
   <p class="fina">Hecho con Three.js<br>y el trabajo previo de Q-Express.</p>${filo}`+volver)
  }else if(p==='tutorial'){
   contenido(titulo('Tutorial','Primeros pasos')+nav(
    boton('guiar',actual&&base==='pausa'?'Mostrar la guía':'Practicar en la tienda'),boton('guia0','Cómo jugar'),boton('practicar','Manos y herramientas'),base==='inicio'?boton('feria','Practicar la feria')+boton('aereas','Macetas y poda')+boton('compost','Practicar compost'):boton('guia9','Cómo hacer compost'),volver))
  }else if(p.startsWith('guia')){
   const n=Number(p.slice(4))
   const guia=[
    ['El lunes','tienda','Cierra el correo con Enter. Apunta al notebook y pulsa E. Haz clic en Casa&Jardín y pide el mesón, la bandeja y el sustrato o la turba. Responde a Cata. En la vereda abre el pedido y lleva su caja de Concepción al mesón negro.'],
    ['El recorrido','mano','Camina con WASD y corre con Shift. Arrastra para mirar. Pulsa C para agacharte y otra vez para levantarte. Usa E para tomar, dejar o abrir y Q para devolver. Mantén E para mover muebles. Pulsa R y arrastra para girar. Con E fija el ángulo y vuelve a pulsar E para apoyar.'],
    ['El primer brote','hoja','Abre el saco y mantén el clic sobre una celda para llenarla. Pulsa Q y alisa la tierra de lado a lado. Pulsa la rueda y elige un sobre para sembrar. Con el pulverizador, mantén el clic para regar o recargar en el lavadero.'],
    ['De la raíz a la maceta','mano','Compra el kit de cajón en el notebook. Arma el marco con el martillo, llena y nivela cada espacio. Apunta la pala a la base del brote. Arrastra hacia arriba para levantar el cepellón y mantén el clic en la tierra preparada para plantarlo.'],
    ['De vuelta al salón','tienda','Los útiles están junto a la puerta de servicio. Recoge la basura, barre, arregla muebles y vidrios, limpia las cuatro caras y pinta los muros. Al mirar el letrero verás lo que falta.'],
    ['La primera venta','caja','Mira la maceta sana y pulsa T para ajustar la etiqueta. Colócala en exhibición y gira el letrero junto a la puerta. Responde en la conversación, lleva la compra al mostrador y arrastra la boleta hacia arriba para cobrar.'],
    ['La vereda','tienda','En Casa&Jardín, abre Cosecha. Pide bandejas y un puesto. Abre las cajas de Q-Express en la vereda. Busca las maderas junto a los arbustos. E elige el sitio, R gira y E confirma. Arma con el martillo.'],
    ['Bandejas','mano','Con E coloca y saca macetas. R levanta la bandeja completa. Cosecha con la bandeja en la mano o pasa productos desde el canasto con E. Usa T para tomar una pieza. El mesón recibe bandejas y los baldes solo alimentos sueltos.'],
    ['Venta por kilo','caja','Monta el módulo lavable y la balanza. Abre la tienda. E agrega a la bolsa y R devuelve una pieza al puesto. Pesa con E, retira la bolsa y tira de la boleta hacia arriba. La fruta se pudre rápido adentro. E separa los descartes para la compostera.'],
    ['Tu primer compost','hoja','Pide la compostera en Casa&Jardín → Equipos. Al fondo, junto al basurero, arrastra hacia abajo para cargar hojas o restos de cosecha. Arrastra de lado para airear. La electrónica arranca sola. Con la barra verde llena, tira hacia abajo y recoge 3 L para el saco.']
   ]
   const tactil=pantallaTactil()
   if(tactil){
    guia[0][2]='Firma la licencia, elige tu personaje y cierra el correo. Apunta al notebook y toca Abrir. En Casa&Jardín pide mesón, bandeja y tierra o discos. Responde a Cata. Abre el pedido en la vereda y lleva su caja al mesón negro.'
    guia[1][2]='Camina con la palanca y arrastra la imagen para mirar. Mantén el botón dorado para mover muebles. En Más elige Girar. Arrastra y toca Fijar. Luego toca Dejar.'
    guia[2][2]='Toca Útiles. Desliza arriba o abajo hasta Siembra y de lado para recorrer los sobres. Elige la turba y toca una celda por disco. Humedécela antes de sembrar. Si usas tierra, toca cada celda llena para aplanarla.'
    guia[3][2]='Arma el cajón y prepara la tierra. Apunta la pala al brote y desliza hacia arriba desde Usar. Apunta al lugar preparado y mantén Usar para plantar el cepellón.'
    guia[5][2]='Apunta a una maceta sana y elige Más → Precio. Ajusta con − y +. Desliza desde Usar para atar la etiqueta. Toca la respuesta al cliente y tira de la boleta hacia arriba desde Usar.'
    guia[6][2]='En Casa&Jardín, abre Cosecha. Pide bandejas y un puesto. Abre las cajas en la vereda. Elige el sitio con el botón dorado, gira desde Más y confirma. Arma con el martillo.'
    guia[7][2]='El botón dorado coloca y saca macetas. Para levantar la pila o tomar una sola pieza, abre Más. Pasa productos del canasto a la bandeja y de la bandeja a los baldes.'
    guia[9][2]='Pide la compostera en Casa&Jardín → Equipos. Lleva hojas o usa restos de cosecha. Apunta a la compostera junto al basurero. Desde Usar desliza hacia abajo para cargar y de lado para airear. La electrónica arranca sola. Con la barra verde llena, desliza hacia abajo para recoger 3 L.'
    guia[8][2]='Monta la balanza y abre la tienda. Usa el botón dorado para agregar, pesar y retirar la bolsa. En Más puedes devolver una pieza. Desliza hacia arriba desde Usar para cobrar.'
   }
   const [t,k,m]=guia[n]
   const gesto=['clic','lateral','mantener','arriba','lateral','arriba',null,null,'arriba','abajo'][n]
   const dibujo=gesto&&!tactil?raton(prefs.quieto,gesto):icono(k)
   contenido(titulo(t,'Guía '+(n+1)+' / '+guia.length)+`<div class="hojita">${dibujo}</div><p class="texto" translate="no">${tactil?traducir(m):atajos(m,tecla)}</p>`+
    doble(opcion(n?'guia'+(n-1):'tutorial','Anterior'),opcion(n===guia.length-1?'tutorial':'guia'+(n+1),n===guia.length-1?'Terminar':'Siguiente')))
  }else if(p==='ajustes'){
   const activo=prefs.idioma
   const tituloIdioma={es:'Idioma',en:'Language','zh-CN':'语言',ja:'言語',fr:'Langue'}
   const nombres={es:activo==='en'?'Spanish':'Español',en:activo==='es'?'Inglés':'English','zh-CN':'简体中文',ja:'日本語',fr:'Français'}
   const botones=Object.entries(idiomas).map(([id,codigo])=>{
    const lang=codigo==='es'&&activo==='en'||codigo==='en'&&activo==='es'?activo:codigo
    return `<button data-id="${id}" lang="${lang}" aria-pressed="${activo===codigo}">${nombres[codigo]}</button>`
   })
   const idioma=`<div class="idioma" role="group" aria-labelledby="tituloIdioma" translate="no">
    <span id="tituloIdioma">${tituloIdioma[activo]}</span><div>${botones.join('')}</div></div>`
   contenido(titulo('Configuración','Preferencias')+nav(boton('audio','Sonido'),boton('video','Pantalla'),boton('imagen','Imagen e interfaz'),boton('controles','Controles'),idioma,volver))
  }else if(p==='video'){
   contenido(titulo('Pantalla','Configuración')+
    barras([['calidad','Resolución 3D',50,100,1]])+
    '<div class="resoluciones"><button data-id="menosPixeles" aria-label="Resolución inferior"></button>'+
    '<span id="pixeles" aria-live="polite"></span><button data-id="masPixeles" aria-label="Resolución superior"></button></div>'+
    barras([['fps','Límite de FPS',0,limitesFPS.length-1,1]])+
    '<div class="cambios">'+interruptor('mostrarFPS','Mostrar FPS')+interruptor('protegerFPS','Proteger FPS')+'</div>'+
    '<p class="fina">La protección pausa los filtros si baja la fluidez.</p>'+
    '<div class="corta">'+nav(boton('filtros','Filtros de imagen'),volver)+'</div>')
   resolucion()
  }else if(p==='filtros'){
   contenido(titulo('Filtros','Pantalla')+barras(filtros.map(([id,nombre])=>[id,nombre,0,100,1]))+
    '<div class="accionesFiltro">'+doble(opcion('cine','Cine suave'),opcion('sinFiltros','Sin filtros'))+'<div class="corta">'+volver+'</div></div>')
  }else if(p==='disco'){
   const banda=bandaElegida(prefs.banda)
   contenido(titulo('Entre dos hojas','Banda sonora')+
    '<p id="datosTema" class="fina"></p><p id="nombreTema" aria-live="polite"></p>'+
    doble(opcion('temaPrevio','‹ Anterior'),opcion('temaProximo','Siguiente ›'))+
    '<p id="modoTema" class="fina"></p><div class="corta">'+
    nav(boton(banda==='auto'?'temaRepetir':'temaAuto',banda==='auto'?'Repetir tema':'Modo automático'),
        boton('temaNocturnos','Ir a los nocturnos'),banda==='clasica'?'':boton('temaClasico','Música anterior'),volver)+'</div>')
   rotuloDisco()
  }else if(p==='audio'||p==='imagen'){
   const items=p==='audio'?[['musica','Música',0,100],['ambiente','Ambiente',0,100],['efectos','Efectos',0,100]]:
    [['hud','Tamaño del HUD',80,140],['sensibilidad','Sensibilidad',30,200],
     ['transparenciaBrazos','Transparencia de brazos',0,100,1]]
   contenido(titulo(p==='audio'?'Sonido':'Imagen e interfaz','Configuración')+
    barras(items)+
    '<div class="corta">'+nav(p==='audio'?boton('disco','Banda sonora')+boton('silenciar',prefs.silencio?'Activar música':'Silenciar música'):boton('ayudas',prefs.ayudas?'Ocultar ayudas':'Mostrar ayudas')+boton('quieto',prefs.quieto?'Activar movimiento':'Reducir movimiento'),volver)+'</div>')
  }else if(p==='controles'){
   contenido(titulo('Controles','Configuración')+`<div class="mandos">${Object.entries(enlaces).map(([k,v])=>opcion('tecla'+k,v+'<kbd>'+tecla(k)+'</kbd>')).join('')}</div>
   <p class="fina">Elige una acción y pulsa otra tecla.<br>Shift corre · T precio · H guía · Esc pausa</p>`+
   doble(opcion('reiniciar','Restablecer'),opcion('volver','Volver')))
  }else if(p==='registro'){
   const {nombre,fuente,licencia}=borrador
   contenido(titulo('Tu florería',licencia?'Nueva licencia':'Espacio '+borrador.espacio)+
    `<p class="texto">Tu tienda dará nombre a la campaña.</p><input class="nombre" id="nombreLocal" placeholder="Nombre de tu tienda" aria-label="Nombre de la florería" autocomplete="off" maxlength="26" spellcheck="false" value="${html(nombre)}">
    <div class="fuentes">${fuentes.map(f=>`<button style="font-family:${f.css},serif" data-id="tipo${f.id}" aria-pressed="${f.id===fuente}">${f.nombre}</button>`).join('')}</div>
    <p class="fina alerta" id="notaRegistro"></p>`+doble(opcion('volver','Volver'),opcion('firma','Revisar')))
   const campo=$('nombreLocal')
   const dibujar=()=>{
    const nombre=campo.value.trim().normalize('NFC').replace(/ +/g,' ')
    const ok=patronNombre.test(nombre)&&/[\p{L}\d]/u.test(nombre)
    borrador.nombre=nombre
    campo.style.fontFamily=fuentes.find(f=>f.id===borrador.fuente).css+',serif'
    campo.style.fontSize=Math.min(1.13,15/(nombre.length+1))+'em'
    const repetido=licencia&&e.nombre===nombre&&e.fuente===borrador.fuente
    $('notaRegistro').textContent=!ok?'Usa letras, números o espacios. Máximo 26 caracteres.':repetido?'Ese es tu letrero actual.':licencia?'Saldo '+pesos(e.saldo)+' · Precio '+pesos(LICENCIA):'Inscripción gratuita. Cambiar el nombre o la letra después cuesta '+pesos(LICENCIA)+'.'
    zona.querySelector('[data-id=firma]').disabled=!ok||repetido
    clearTimeout(pendiente)
    pendiente=setTimeout(()=>verFachada({...borrador,nombre:ok?nombre:'Florería',restaurada:true,abierta:false}),90)
   }
   campo.oninput=dibujar;dibujar();campo.focus();campo.select()
  }else if(p==='firma'){
   const {nombre,fuente,licencia}=borrador,precio=pesos(LICENCIA)
   verFachada({...borrador,restaurada:true,abierta:false})
   contenido(titulo('¿Confirmas?','Registro de tienda')+
    `<p class="manuscrita" translate="no" style="overflow-wrap:anywhere;font-family:${fuentes.find(f=>f.id===fuente).css};font-size:${Math.min(1.12,16/nombre.length)}em">${html(nombre)}</p>
    <p class="texto">${licencia?'Se descontarán '+precio+' de la caja.':'Tu primera licencia es gratis.'} Para volver a cambiar el letrero deberás pagar ${precio}.</p>`+
    (licencia?'':'<p class="fina">Nueva campaña · Espacio '+borrador.espacio+'</p>')+
    doble(opcion('registro','Editar'),opcion('confirmar',licencia?'Pagar':'Firmar')))
  }
 }
 function abrir(p='inicio',partida=false){
  actual=partida;base=p==='pausa'?'pausa':'inicio'
  panel.classList.toggle('pausa',p==='pausa')
  actualizarMusica();mostrar(p)
 }
 function atras(){
  if(captura){mostrar('controles');return}
  if(pagina==='inicio')return
  if(pagina==='borrado'){volverAlEspacio(porBorrar.n);return}
  if(pagina==='pausa'){ir('seguir');return}
  if(pagina==='registro'||pagina==='firma'){
   if(pagina==='firma'){mostrar('registro');return}
   verFachada(juego.leer());panel.classList.toggle('pausa',base==='pausa')
   if(!borrador.licencia){mostrar('campanas');return}
  }
  if(pagina==='disco'){mostrar('audio');return}
  if(pagina==='filtros'){mostrar('video');return}
  mostrar(['audio','imagen','video','controles'].includes(pagina)?'ajustes':pagina.startsWith('guia')?'tutorial':base)
 }
 function accion(id){
  sonido(id==='volver'?'volver':'elegir')
  if(id==='misPlantas'){amigos.album.abrir();return}
  if(id==='amigos'){amigos.abrir();return}
  if(id==='volver'){atras();return}
  if(Object.hasOwn(idiomas,id)){
   const codigo=idiomas[id]
   if(prefs.idioma!==codigo){
    prefs.idioma=codigo
    opciones.guardar()
    cambiarIdioma(codigo)
    mostrar('ajustes')
   }
   zona.querySelector('[data-id="'+id+'"]').focus()
   return
  }
  if(id==='pantalla'){
   try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>avisar('Usa F11 para ampliar la pantalla.'))}catch{avisar('Usa F11 para ampliar la pantalla.')}
  }else if(id==='menosPixeles'||id==='masPixeles'){
   prefs.calidad=resolucionVecina(prefs.calidad,id==='menosPixeles'?-1:1,innerWidth,innerHeight,devicePixelRatio)
   const el=zona.querySelector('[data-clave=calidad]')
   el.value=Math.round(prefs.calidad);rotular(el)
   pantalla.ajustar('calidad');resolucion()
  }else if(id==='mostrarFPS'||id==='protegerFPS'){
   prefs[id]=!prefs[id]
   const b=zona.querySelector('[data-id="'+id+'"]')
   b.setAttribute('aria-pressed',prefs[id])
   b.querySelector('span').textContent=prefs[id]?'Sí':'No'
   pantalla.ajustar(id)
  }else if(id==='cine'||id==='sinFiltros'){
   for(const [k] of filtros)prefs[k]=id==='cine'?cine[k]:0
   pantalla.ajustar(id)
   for(const el of zona.querySelectorAll('[data-clave]')){
    el.value=prefs[el.dataset.clave]
    rotular(el)
   }
  }else if(id==='musica'||id==='silenciar'){
   if(!audio&&id==='musica'){activar();prefs.silencio=false}
   else prefs.silencio=!prefs.silencio
   if(!prefs.silencio&&!prefs.musica)prefs.musica=55
   actualizar();actualizarMusica()
   if(pagina==='audio')mostrar('audio')
  }else if(id.startsWith('tema')){
   const n=canciones.length,i=musica.indice
   prefs.banda=({temaPrevio:(i+n-1)%n,temaProximo:(i+1)%n,temaNocturnos:primerNocturno,temaRepetir:i,temaAuto:'auto',temaClasico:'clasica'})[id]
   actualizar();mostrar('disco')
   zona.querySelector('[data-id="'+id+'"]')?.focus()
  }else if(id.startsWith('borrar')){
   porBorrar=lista.find(x=>x.ocupado&&'borrar'+x.n===id)
   if(porBorrar)mostrar('borrado')
  }else if(id==='confirmarBorrado'&&porBorrar){
   const r=juego.borrar(porBorrar)
   volverAlEspacio(porBorrar.n,r.ok)
   if(r.mensaje)avisar(r.mensaje)
   r.originales?.then(ok=>{if(!ok)avisar('La partida se borró, pero quedaron fotos en el dispositivo.')})
  }else if(id.startsWith('espacio')||id==='licencia'){
   const e=juego.leer(),licencia=id==='licencia'
   const elegido=lista.find(x=>'espacio'+x.n===id)
   if(!licencia&&!elegido)return
   if(!licencia&&elegido.ocupado){
    ir('abrir',elegido)
    return
   }
   if(licencia&&e.saldo<LICENCIA){sonido('error');avisar('Nueva licencia · '+pesos(LICENCIA)+'  ·  Te faltan '+pesos(LICENCIA-e.saldo));return}
   borrador={licencia,espacio:licencia?juego.espacio:elegido.n,fisica:true,nombre:licencia?e.nombre:'',fuente:licencia?e.fuente:'jardin'}
   panel.classList.remove('pausa');mostrar('registro')
  }else if(id.startsWith('tipo')){
   borrador.fuente=id.slice(4)
   for(const el of zona.querySelectorAll('.fuentes button'))el.setAttribute('aria-pressed',el.dataset.id===id)
   $('nombreLocal').oninput()
  }else if(id==='confirmar'){
   const r=juego.accion(borrador.licencia?'licencia':'nueva',borrador)
   if(r.ok)ir(borrador.licencia?'renovada':'nueva',r.mensaje)
   else {if(!borrador.licencia){verFachada(null);mostrar('campanas')}avisar(r.mensaje)}
  }else if(id.startsWith('tecla')){
   if(captura)mostrar('controles')
   captura=id.slice(5)
   zona.querySelector('[data-id="'+id+'"] kbd').textContent='…'
  }else if(id==='reiniciar'){prefs.teclas={};actualizar();mostrar('controles')}
  else if(['ayudas','quieto'].includes(id)){prefs[id]=!prefs[id];actualizar();mostrar('imagen')}
  else if(['seguir','guardar','libre','inicio','practicar','guiar','feria','aereas','compost'].includes(id))ir(id)
  else mostrar(id)
 }
 function teclado(e){
  if(e.isComposing||e.keyCode===229)return
  if(e.code==='Escape'){e.preventDefault();if(!e.repeat)atras();return}
  if(captura){
   e.preventDefault()
   if(opciones.reasignar(captura,e.code)){actualizar();mostrar('controles')}
   else avisar('Elige otra tecla. Esta se usa para el banco, la pausa o el ensayo solar.')
   return
  }
  if((pagina==='campanas'||pagina==='borrado')&&['ArrowLeft','ArrowRight'].includes(e.code)){
   const fila=seleccion?.closest('.filaCampana,.acciones')
   if(fila){
    e.preventDefault()
    const botones=fila.querySelectorAll('button:enabled')
    botones[e.code==='ArrowLeft'?0:botones.length-1].focus()
   }
   return
  }
  if((e.target.closest?.('.idioma')||seleccion?.closest('.idioma'))&&['ArrowLeft','ArrowRight'].includes(e.code)){
   e.preventDefault()
   if(e.repeat)return
   // Al redibujar, el puntero puede quedar sobre otra opción sin que se haya elegido.
   const ids=Object.keys(idiomas),i=ids.findIndex(id=>idiomas[id]===prefs.idioma)
   accion(ids[(i+(e.code==='ArrowLeft'?-1:1)+ids.length)%ids.length])
   return
  }
  if(seleccion?.type==='range'&&['ArrowLeft','ArrowRight'].includes(e.code)){
   e.preventDefault()
   seleccion.focus()
   if(e.code==='ArrowLeft')seleccion.stepDown()
   else seleccion.stepUp()
   seleccion.dispatchEvent(new Event('input',{bubbles:true}))
   return
  }
  if(pagina==='disco'&&['ArrowLeft','ArrowRight'].includes(e.code)){
   e.preventDefault()
   if(!e.repeat)accion(e.code==='ArrowLeft'?'temaPrevio':'temaProximo')
   return
  }
  if(e.target.id==='nombreLocal'&&e.code==='Enter'){
   e.preventDefault();zona.querySelector('[data-id=firma]').click();return
  }
  if(e.code==='ArrowDown'||e.code==='ArrowUp'){
   e.preventDefault()
   // Arriba y abajo recorren los espacios. Derecha y Tab permiten borrar.
   const items=opcionesVisibles().filter(b=>!b.matches('.borrar')||b===seleccion||b.previousElementSibling.disabled)
   const i=items.indexOf(seleccion)
   const el=items[(i+items.length+(e.code==='ArrowDown'?1:-1))%items.length]
   marcar(el);el?.focus()
  }else if(['Enter','Space'].includes(e.code)&&!e.target.matches?.('input')&&!e.target.closest?.('.esquina')){
   e.preventDefault()
   const foco=zona.contains(e.target)&&e.target.closest?.('button:enabled')
   if(!e.repeat)(foco||seleccion)?.click()
  }
 }
 function rotular(el){
  const texto=rotulo(el.dataset.clave)
  el.previousElementSibling.textContent=texto
  el.setAttribute('aria-valuetext',texto)
 }
 panel.oninput=e=>{
  const el=e.target,id=el.dataset.clave
  if(!id)return
  prefs[id]=id==='fps'?limitesFPS[Number(el.value)]:Number(el.value)
  rotular(el)
  if(pagina==='video'||pagina==='filtros'){
   pantalla.ajustar(id)
   if(id==='calidad')resolucion()
   return
  }
  if(id==='musica'){prefs.silencio=false;actualizarMusica()}
  actualizar()
 }
 panel.onpointerover=e=>{if(zona.contains(e.target))marcar(e.target.closest('button,input'))}
 panel.onpointerout=e=>{
  if(!e.isTrusted&&seleccion?.contains(e.target))seleccion.classList.remove('elegida')
 }
 panel.addEventListener('focusin',e=>{if(zona.contains(e.target))marcar(e.target)})
 panel.onclick=e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  accion(b.dataset.id)
  // Evitar que el segundo toque caiga sobre la confirmación recién abierta.
  if(e.detail&&b.dataset.id.startsWith('borrar')&&pagina==='borrado'){
   const confirmar=zona.querySelector('[data-id=confirmarBorrado]')
   confirmar.disabled=true
   pendiente=setTimeout(()=>confirmar.disabled=false,400)
  }
 }
 return {abrir,teclado,activar,ocultar(){clearTimeout(pendiente);panel.hidden=true;lista=[];porBorrar=null},
  get abierto(){return !panel.hidden},get pagina(){return pagina},get previa(){return !panel.hidden&&['registro','firma'].includes(pagina)}}
}
