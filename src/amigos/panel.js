import {crearAlbum} from '../album/panel.js'
import {abrirFloreria,dePrueba} from './floreria.js'
import estilo from './estilo.css'
import {html} from '../menu/dibujo.js'
import {nombre} from '../personas/apariencia.js'
import {icono,retrato,fecha,mostrarId,sello,historia,nombrePlanta} from './dibujo.js'
import {ejemplares,identificador,recipiente} from './pasaporte.js'
import {codigo,entregas} from './cliente.js'
import {impedimento} from './envios.js'
import {incluyeEspecie} from '../demo/catalogo.js'
import {etapa,porClave} from '../vivero/catalogo.js'

const boton=(accion,titulo,clase='',dato='')=>`<button type="button" class="${clase}" data-op="${accion}" data-valor="${html(dato)}">${titulo}</button>`
const atras=(destino,texto)=>boton(destino,icono('volver')+texto,'enlace')
const banda=(titulo,accion='')=>`<div class="banda"><h2>${titulo}</h2>${accion}</div>`
const aviso=t=>`<p class="nota">${t}</p>`
const vacio=(titulo,bajada,k='O028')=>`<section class="vacio">${sello(k)}<div><h3>${titulo}</h3><p>${bajada}</p></div></section>`
const tarjeta=p=>`<section class="credencial">${retrato(p.avatar)}<div><small>Perfil de jardinero</small>
 <h3 translate="no">${html(p.nombre)}</h3><p translate="no">${html(p.frase||'')}</p>${p.id?'<code>'+mostrarId(p.id)+'</code>':''}</div></section>`
const teclas={amigos:'Amigos',cartas:'Cartas',plantas:'Mis plantas',perfil:'Mi perfil'}
function campo(nombre,titulo,valor,n,extra=''){
 return `<label>${titulo}<input name="${nombre}" maxlength="${n}" value="${html(valor)}" ${extra}></label>`
}
const copiar=(texto,titulo)=>`<div class="copiar"><input readonly aria-label="${titulo}" value="${html(texto)}">${boton('copiar',icono('copiar')+'Copiar')}</div>`
export function crearPanel(juego,api,sonido,acciones={}){
 const sobre=entregas(juego,api)
 const css=document.createElement('style')
 css.textContent=estilo;document.head.append(css)
 const panel=document.createElement('dialog')
 panel.id='amistades';panel.setAttribute('aria-label','Amigos de Invernadero')
 document.body.append(panel)
 const $=s=>panel.querySelector(s)
 let estado,ocupado=false,visitante,carta,op,avatar,pagina=0,enviadas=false,desdeEnlace,seguro=false
 const jugador=()=>api.firma()||{nombre:juego.leer()?.mundo?.perfil?.nombre||'Jardinero',avatar:0,frase:''}
 const album=crearAlbum(juego,jugador,sonido)
 const accesoAlbum=()=>juego.espacio?'<section class="accesoAlbum"><div><strong>Álbum botánico</strong><small>Por pegar <b class="pendientesAlbum">'+(album.contar()||'')+'</b></small></div>'+boton('album',icono('plantas')+'Mis plantas','principal')+'</section>':''
 const plantas=()=>ejemplares(juego.leer()?.vivero)
 const conPartida=()=>juego.espacio&&juego.leer()?.fisica&&(!api.beta||dePrueba(juego.leer(),api.perfil))
 const duracion=()=>api.conexion?.cierre?'Beta hasta el '+new Date(api.conexion.cierre).toLocaleString('es-CL',{timeZone:'America/Santiago',dateStyle:'long',timeStyle:'short'})+' (Chile continental) · ':''
 const pendiente=()=>conPartida()&&(juego.leer().correspondencia?.salida||juego.leer().correspondencia?.entrada)
 function mostrar(seccion,contenido){
  const yo=jugador()
  panel.innerHTML=`<div class="libreta">
   <aside><header>${retrato(yo.avatar)}<div><small>Invernadero</small><strong translate="no">${html(yo.nombre)}</strong>
   <span>${api.perfil?(api.beta?'Beta · Google':'Cuenta local'):'Sin sesión'}</span></div></header>
   <nav>${Object.entries(teclas).map(([k,v])=>{
    const n=k==='cartas'?estado?.nuevas:k==='amigos'?estado?.recibidas?.length:0
    return boton(k,icono(k)+v+(n?'<b>'+n+'</b>':''),seccion===k?'actual':'')
   }).join('')}</nav>
   <footer>${sello('O003')}<span>Correo del barrio</span></footer></aside>
   <section class="papel">
   <div class="cabecera"><small>Florería · ${html(juego.leer()?.nombre||'Invernadero')}</small>
   ${boton('cerrar','<span aria-hidden="true">×</span><span class="lector">Cerrar</span>','cerrar')}</div>
   <div class="hoja" tabindex="-1">${contenido}</div><div role="status" aria-live="polite"></div>
   </section></div>`
  $('.hoja').focus({preventScroll:true})
 }
 function mensaje(t){
  const area=$('[role=status]')
  if(area)area.textContent=t
 }
 async function ejecutar(fn){
  if(ocupado)return
  ocupado=true;panel.setAttribute('aria-busy','true')
  try{await fn()}
  catch(err){
   if(!api.perfil&&estado){estado=null;sesion()}
   if(pendiente()&&api.perfil)amigos()
   mensaje(err.message||'No se pudo completar la acción.')
  }finally{ocupado=false;panel.removeAttribute('aria-busy')}
 }
 async function actualizar(){
  estado=api.perfil?await api.pedir('estado'):null
 }
 function fila(p,acciones=''){
  return `<div class="fila">${boton('ver',retrato(p.avatar)+'<span><strong translate="no">'+html(p.nombre)+'</strong><small>'+mostrarId(p.id)+'</small></span>','persona',p.id)}<div class="grupo">${acciones}</div></div>`
 }
 function amigos(){
  const barra=banda('Amigos',api.perfil?boton('actualizar',icono('actualizar')+'Actualizar','enlace'):'')
  if(api.perfil&&!estado){
   mostrar('amigos',barra+tarjeta(jugador())+boton('salir','Cerrar sesión'))
   return
  }
  if(!api.perfil){
   mostrar('amigos',barra+tarjeta(jugador())+
    '<div class="grupo">'+boton('sesion','Iniciar sesión','principal')+boton('registro','Crear cuenta')+'</div>'+
    aviso('Con una cuenta puedes invitar a otros jardineros, escribir cartas y regalar una planta por Q-Express.')+
    '<h4>En este dispositivo</h4>'+boton('perfil','Editar mi perfil')+' '+boton('plantas','Ver pasaportes')+
    aviso(api.beta?duracion()+'Entra con Google y abre una florería de prueba para regalar plantas. Las campañas se guardan en este navegador.':'Las cartas están en prueba local. Para usar dos cuentas, abre Iniciar.cmd del paquete de prueba o usa npm run amigos en el proyecto.'))
   return
  }
  const e=estado,m=pendiente()
  const solicitudes=e.recibidas.map(p=>fila(p,boton('aceptar','Aceptar','principal',p.id)+boton('rechazar','Rechazar','',p.id))).join('')
  const enviadas=e.enviadas.map(p=>fila(p,boton('cancelar','Cancelar','',p.id))).join('')
  mostrar('amigos',barra+
   (m?'<div class="pendiente">Hay una entrega sin confirmar. '+boton('reanudar','Continuar entrega','principal')+'</div>':'')+
   '<form data-envio="buscar" class="buscar">'+campo('codigo','Agregar amigo','',190,'placeholder="Código o enlace de jardinero" required autocomplete="off"')+
   '<button class="principal">'+icono('mas')+'Ver perfil</button></form>'+
   (solicitudes?'<h4>Invitaciones recibidas</h4>'+solicitudes:'')+
   '<h4>Mis amigos · '+e.amigos.length+'</h4>'+
   (e.amigos.map(p=>fila(p,boton('escribir',icono('cartas')+'Escribir','',p.id))).join('')||
    vacio('Tu primera amistad','Comparte tu tarjeta. Cuando acepten tu invitación, aparecerán aquí.'))+
   (enviadas?'<h4>Esperando respuesta</h4>'+enviadas:'')+
   '<h4>Compartir mi perfil</h4>'+copiar(api.base+'/#jardinero='+api.perfil.id,'Enlace de perfil')+
   aviso((api.beta?'Para quienes ya tienen una invitación · ':'Enlace para este PC · ')+'Código de amigo '+mostrarId(api.perfil.id))+
   (api.beta?'<h4>Florería de prueba</h4>'+
    (!juego.espacio?boton('prueba','Abrir florería de prueba','principal')+aviso('Incluye dos lechugas listas para regalar. La primera vez se usa un espacio libre.'):
    boton('copia','Guardar una copia')+aviso('Descarga la campaña en tu PC y guarda el archivo en tu Drive. Las cartas quedan en el servidor.'))+
    aviso(duracion()+'Solo se intercambian plantas de prueba.'):'')+
   (e.bloqueados.length?'<h4>Bloqueados</h4>'+e.bloqueados.map(p=>fila(p,boton('desbloquear','Desbloquear','',p.id))).join(''):''))
 }
 function sesion(){
  if(api.beta){
   mostrar('perfil',atras('amigos','Volver')+banda('Iniciar sesión')+
    aviso('Usa la misma cuenta de Google con la que abriste esta invitación.')+
    '<div id="googleAmigos"></div>'+boton('registro','Crear perfil de jardinero','enlace'))
   return
  }
  mostrar('perfil',atras('amigos','Volver')+banda('Iniciar sesión')+
   '<form data-envio="acceso">'+campo('clave','Clave privada de jardinero','',64,'type="password" autocomplete="current-password" required placeholder="IV-…"')+
   '<div class="grupo"><button class="principal">Entrar</button>'+boton('registro','Crear cuenta')+'</div></form>'+
   '<div id="googleAmigos"></div>'+aviso('Usa la clave que recibiste al crear tu cuenta. El código de amigo solo sirve para encontrar tu tarjeta.')+
   (api.conexion?'':aviso('Modo local · En la carpeta del juego ejecuta <code>npm run amigos</code> con Node.js 24 y vuelve a intentarlo.')))
 }
 function formulario(registro=false){
  const p=jugador()
  avatar=p.avatar
  mostrar('perfil',banda(registro?'Crear cuenta':'Mi perfil')+(registro?'':accesoAlbum())+
   '<form data-envio="'+(registro?'registro':'editar')+'"><div class="avatares">'+
   Array.from({length:12},(_,i)=>boton('avatar',retrato(i)+'<span class="lector">Retrato '+(i+1)+'</span>',i===avatar?'elegido':'',i)).join('')+'</div>'+
   campo('nombre','Nombre de jardinero',p.nombre,22,'required autocomplete="nickname"')+
   campo('frase','Presentación breve',p.frase||'',100,'placeholder="Cultivo lavandas en el barrio…"')+
   '<div class="grupo">'+(registro&&api.beta?'':'<button class="principal">'+(registro?'Crear cuenta con clave':api.perfil?'Guardar perfil':'Guardar en este dispositivo')+'</button>')+
   (registro?boton('sesion','Ya tengo cuenta'):api.perfil?boton('salir','Cerrar sesión'):boton('registro','Crear cuenta'))+'</div></form>'+
   (api.beta&&registro?aviso('Pulsa el botón de Google para vincular esta invitación a tu cuenta. Conserva tu enlace personal.'):'')+
   '<div id="googleAmigos"></div>'+aviso(registro||api.perfil?'Tu retrato, nombre y presentación aparecen en la tarjeta pública. Usa un apodo y evita incluir datos personales.':'Tu nombre firmará las próximas siembras. Puedes jugar y consultar los pasaportes sin iniciar sesión.'))
 }
 async function conectar(registro){
  if(!api.conexion)await api.conectar()
  if(!api.conexion.google||!$('#googleAmigos'))return
  const div=$('#googleAmigos')
  if(!window.google?.accounts)await new Promise((ok,fallo)=>{
   const script=document.createElement('script')
   script.src='https://accounts.google.com/gsi/client'
   script.onload=ok;script.onerror=()=>fallo(Error(api.beta?'No se pudo cargar Google. Revisa tu conexión y vuelve a abrir el formulario.':'No se pudo cargar Google. Puedes usar tu clave privada.'))
   document.head.append(script)
  })
  const {nonce}=await api.pedir('desafio')
  if(!div.isConnected)return
  google.accounts.id.initialize({client_id:api.conexion.google,nonce,callback:r=>{
   if(div.isConnected&&panel.open)ejecutar(async()=>{
    try{await entrar('google',{credencial:r.credential,nonce,...(registro?datosPerfil():jugador())})}
    catch(error){
     if(div.isConnected){div.replaceChildren();await conectar(registro)}
     throw error
    }
   })
  }})
  google.accounts.id.renderButton(div,{type:'standard',theme:'outline',size:'large',locale:'es'})
 }
 function datosPerfil(){
  const p={nombre:nombre($('[name=nombre]').value),frase:$('[name=frase]').value.trim(),avatar}
  if(!p.nombre)throw Error('Usa un nombre de hasta 22 letras y números.')
  return p
 }
 async function entrar(accion,d){
  if(!api.conexion)await api.conectar()
  const r=await api.pedir(accion,d)
  if(r.clave){
   seguro=true
   mostrar('perfil',banda('Guarda tu clave')+tarjeta(r.perfil)+
    '<h4>Clave privada · Solo se muestra una vez</h4>'+copiar(r.clave,'Clave privada')+
    aviso('Guárdala en un lugar seguro para entrar desde otra sesión. No la compartas. Para invitar amigos usa el enlace de tu perfil.')+
    boton('guardada','Ya guardé mi clave','principal'))
  }else await inicio()
 }
 async function ver(otro){
  const {perfil:p}=await api.pedir('perfil',{otro})
  visitante=p
  const amigo=estado?.amigos.some(q=>q.id===otro),esperando=estado?.enviadas.some(q=>q.id===otro)
  const invitado=estado?.recibidas.some(q=>q.id===otro)
  const opciones=!api.perfil?boton('sesion','Iniciar sesión','principal')+boton('registro','Crear cuenta'):
   otro===api.perfil.id?boton('perfil','Editar mi perfil'):
   (amigo?boton('escribir','Escribir carta','principal',otro)+boton('quitar','Eliminar amigo','',otro):
    invitado?boton('aceptar','Aceptar invitación','principal',otro)+boton('rechazar','Rechazar','',otro):
    esperando?boton('cancelar','Cancelar invitación','',otro):boton('invitar','Enviar invitación','principal',otro))+
    boton('vetar','Bloquear','enlace',otro)
  mostrar('amigos',atras('amigos','Amigos')+banda('Tarjeta de jardinero')+tarjeta(p)+'<div class="grupo">'+opciones+'</div>'+
   (!api.perfil?aviso('Inicia sesión para invitar a este jardinero.'):esperando?aviso('Esperando respuesta.'):'' ))
 }
 function coleccion(){
  const filas=plantas().map(p=>boton('pasaporte',sello(p.clave,p.variante)+
   '<span><strong>'+html(nombrePlanta(p))+'</strong><small>'+html(recipiente(p.lugar))+' · '+html(etapa(porClave.get(p.clave),p))+'</small></span><b>›</b>','ejemplar',p.id)).join('')
  mostrar('plantas',banda('Mis plantas')+accesoAlbum()+aviso('Cada brote tiene un pasaporte propio. Elige uno para ver su historia.')+
   (filas||vacio('Falta la primera siembra',conPartida()?'Planta en tu vivero para comenzar el registro.':'Abre una campaña y entra en Pausa → Amigos.','O044')))
 }
 async function buzon(){
  if(!api.perfil){
   mostrar('cartas',banda('Cartas')+vacio('Tu buzón personal','Inicia sesión para recibir cartas de tus amigos y enviar una planta por Q-Express.','O044')+
    '<div class="grupo">'+boton('sesion','Iniciar sesión','principal')+boton('registro','Crear cuenta')+'</div>')
   return
  }
  const correo=await api.pedir('buzon',{enviadas,pagina})
  const filas=correo.cartas.map(c=>boton('leer',retrato(c.contacto.avatar)+'<span><small>'+html((enviadas?'Para ':'')+c.contacto.nombre)+
   ' · '+fecha(c.fecha)+'</small><strong translate="no">'+html(c.asunto)+'</strong></span>'+(c.regalo?icono('plantas'):'')+
   (!enviadas&&!c.leida?'<b aria-label="Sin leer">●</b>':''),'ejemplar',c.id)).join('')
  mostrar('cartas',banda('Cartas',boton('escribir',icono('lapiz')+'Escribir','principal'))+
   '<div class="grupo">'+boton('cartas','Recibidas',enviadas?'':'marcado')+boton('enviadas','Enviadas',enviadas?'marcado':'')+'</div>'+
   (filas||vacio('Buzón vacío','Las cartas se guardan hasta que abras el buzón.','O003'))+
   '<div class="grupo">'+(pagina?boton('anterior','Anteriores'):'')+(correo.mas?boton('siguiente','Siguientes'):'')+'</div>')
 }
 async function leer(id){
  const c=carta=await api.pedir('leer',{id}),recibida=c.para.id===api.perfil.id
  await actualizar()
  const puede=recibida&&!c.retirada&&c.regalo
  const instrucciones=puede&&(!conPartida()?(api.beta?'Abre tu florería de prueba para recibir esta planta.':'Abre una campaña para recibir esta planta.'):
   !incluyeEspecie(c.regalo.clave)?'Esta especie requiere la edición completa.':
   !juego.leer().vivero.regalo?'Primero recibe el kit de Cata.':'')
  mostrar('cartas',atras('buzon','Volver al buzón')+
   '<article>'+sello(c.regalo?.clave||'O044')+'<small>'+fecha(c.fecha)+'</small><h3 translate="no">'+html(c.asunto)+'</h3><p translate="no">'+html(c.cuerpo)+
   '</p><strong translate="no">'+html(c.de.nombre)+'</strong><small>Para '+html(c.para.nombre)+'</small></article>'+
   (c.regalo?'<h4>'+icono('plantas')+' '+html(nombrePlanta(c.regalo))+'</h4>'+aviso(c.retirada?'Retirada por Q-Express':instrucciones||'Regalo pendiente de retiro'):'')+
   '<div class="grupo">'+(puede&&!instrucciones?boton('recibir','Recibir en '+html(juego.leer().nombre),'principal'):'')+
   (recibida&&estado.amigos.some(p=>p.id===c.de.id)?boton('responder','Responder','',c.de.id):'')+'</div>')
 }
 function escribir(otro,responder){
  if(!estado?.amigos.length){
   mostrar('cartas',banda('Escribir carta')+vacio('Agrega una amistad','Cuando acepten la invitación podrás escribir tu primera carta.')+boton('amigos','Agregar amigo','principal'))
   return
  }
  op=identificador()
  const e=juego.leer()
  const opciones=estado.amigos.map(p=>`<option value="${p.id}" ${otro===p.id?'selected':''}>${html(p.nombre)} · ${p.id.slice(-4)}</option>`).join('')
  const candidatas=conPartida()?Object.values(e.vivero.plantas).filter(p=>!impedimento(p,e,api.perfil.id)):[]
  const regalos=candidatas.map(p=>`<option value="${html(p.lugar)}">${html(nombrePlanta(p)+' · '+recipiente(p.lugar))}</option>`).join('')
  mostrar('cartas',atras('buzon','Buzón')+banda('Escribir carta')+
   '<form data-envio="carta"><label>Para<select name="otro">'+opciones+'</select></label>'+
   campo('asunto','Asunto',responder?('Re · '+carta.asunto).slice(0,64):'',64,'required')+
   '<label>Mensaje<textarea name="cuerpo" rows="5" maxlength="1500" placeholder="Hoy salió el primer brote…" required></textarea></label>'+
   '<label>Regalo por Q-Express<select name="lugar"><option value="">Solo la carta</option>'+regalos+'</select></label>'+
   aviso(api.beta&&!conPartida()?'Para regalar plantas, abre tu florería de prueba desde Amigos.':regalos?'La planta elegida saldrá de tu vivero con su pasaporte. Tu maceta se queda aquí.':e?.abierta?'Cierra la tienda para incluir una planta.':'Puedes adjuntar un brote sano sin reservas en una maceta individual de una campaña guardada.')+
   '<button class="principal">Enviar carta</button></form>')
 }
 async function inicio(){
  await actualizar()
  if(desdeEnlace&&(!api.beta||api.perfil)){
   const k=desdeEnlace
   if(api.perfil)desdeEnlace=null
   await ver(k)
  }else amigos()
 }
 function cerrar(){
  if(seguro)return mensaje('Guarda la clave y pulsa «Ya guardé mi clave».')
  if(ocupado)return
  sonido('volver');panel.close();panel.replaceChildren()
 }
 panel.oncancel=e=>{e.preventDefault();cerrar()}
 panel.oninput=()=>{if($('form[data-envio=carta]'))op=identificador()}
 panel.onsubmit=ev=>{
  ev.preventDefault()
  const form=ev.target,d=Object.fromEntries(new FormData(form))
  ejecutar(async()=>{
   switch(form.dataset.envio){
   case 'registro':return entrar('registro',datosPerfil())
   case 'acceso':return entrar('acceso',d)
   case 'editar':
    if(api.perfil)await api.pedir('editar',datosPerfil())
    else api.local(datosPerfil())
    amigos();mensaje('Perfil guardado.');break
   case 'buscar':{
    const k=codigo(d.codigo)
    if(!k)throw Error('Pega el enlace del perfil o su código de 12 caracteres.')
    return ver(k)
   }
   case 'carta':{
    const {lugar,...datos}=d
    if(lugar&&!form.querySelector('[name=confirmar]')){
     const p=juego.leer().vivero.plantas[lugar]
     form.insertAdjacentHTML('beforeend','<label class="confirmacion"><input type="checkbox" name="confirmar" required> Confirmo que regalo '+html(nombrePlanta(p))+' y su historial.</label>')
     const b=form.querySelector('button')
     b.textContent='Confirmar envío';form.append(b);b.scrollIntoView({block:'nearest'})
     form.elements.lugar.onchange=()=>{form.querySelector('.confirmacion')?.remove();b.textContent='Enviar carta'}
     return
    }
    const resultado=await sobre.escribir({...datos,op},lugar)
    enviadas=true;pagina=0;await buzon();mensaje(resultado);break
   }}
  })
 }
 panel.onclick=ev=>{
  const b=ev.target.closest('button[data-op]')
  if(!b)return
  const {op:k,valor:v}=b.dataset
  if(k==='cerrar')return cerrar()
  if(seguro&&!['copiar','guardada'].includes(k))return mensaje('Guarda tu clave antes de continuar.')
  sonido('elegir')
  ejecutar(async()=>{
   switch(k){
   case 'prueba':{
    if(!api.beta)return
    const r=abrirFloreria(juego,api.perfil)
    if(!r.ok)throw Error(r.mensaje)
    panel.close();panel.replaceChildren();acciones.jugar();break
   }
   case 'copia':acciones.respaldo(mensaje);break
   case 'amigos':desdeEnlace=null;amigos();break
   case 'actualizar':return inicio()
   case 'registro':case 'sesion':
    if(k==='registro')formulario(true)
    else sesion()
    return conectar(k==='registro')
   case 'guardada':seguro=false;return inicio()
   case 'perfil':formulario();break
   case 'avatar':
    avatar=Number(v)
    for(const el of panel.querySelectorAll('[data-op=avatar]'))el.classList.toggle('elegido',el===b)
    break
   case 'salir':
    try{await api.pedir('salir')}finally{api.salir();estado=null;amigos()}
    break
   case 'copiar':{
    const input=b.parentElement.querySelector('input')
    input.select()
    try{await navigator.clipboard.writeText(input.value);mensaje('Copiado.')}
    catch{mensaje('Texto seleccionado. Usa Copiar en tu dispositivo.')}
    break
   }
   case 'ver':return ver(v)
   case 'vetar':case 'quitar':{
    const bloquear=k==='vetar'
    mostrar('amigos',banda(bloquear?'Bloquear contacto':'Eliminar amistad')+tarjeta(visitante)+
     aviso('Ya no podrán enviarse cartas ni regalos. Las cartas anteriores se conservarán.')+
     boton('amigos','Volver')+' '+boton(bloquear?'bloquear':'eliminar','Confirmar','principal',v))
    break
   }
   case 'invitar':case 'aceptar':case 'rechazar':case 'cancelar':case 'eliminar':case 'bloquear':case 'desbloquear':
    await api.pedir(k,{otro:v});await inicio();break
   case 'album':album.abrir();break
   case 'plantas':coleccion();break
   case 'pasaporte':mostrar('plantas',atras('plantas','Mis plantas')+historia(plantas().find(p=>String(p.id)===v)));break
   case 'cartas':case 'enviadas':enviadas=k==='enviadas';pagina=0;return buzon()
   case 'buzon':return buzon()
   case 'anterior':case 'siguiente':pagina+=k==='siguiente'?1:-1;return buzon()
   case 'leer':return leer(v)
   case 'escribir':case 'responder':escribir(v,k==='responder');break
   case 'recibir':case 'reanudar':{
    const resultado=await (k==='recibir'?sobre.recibir(carta):sobre.reanudar())
    await inicio();mensaje(resultado);break
   }}
  })
 }
 function abrir(id=null){
  if(panel.open)return
  desdeEnlace=id
  panel.showModal()
  amigos()
  if(api.iniciar()||id)ejecutar(async()=>{
   if(!api.conexion)await api.conectar()
   await inicio()
  })
 }
 return {abrir,album,get abierto(){return panel.open||album.abierto}}
}
