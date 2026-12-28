import {perfil as luzCultivo,etapas as ciclos} from '../fotones/programas.js'
// Adaptador de lectura del herbario original para la campaña en primera persona.
// El libro observa la partida. No ejecuta compras, riegos ni ventas.
import {estilo} from './estilo.js'
import {icono,filete,exlibris} from './iconos.js'
import {ilustrador} from './lamina.js'
import lectura from './lectura.css'
import {especies,fuentes} from '../cultivo/especies.js'
import {porId} from '../campana/catalogo.js'
import {porClave,peso,etapa} from '../vivero/catalogo.js'
import {mismaPlanta} from '../campana/herbario.js'
import {enlazarOriginal} from '../campana/originales.js'
import {claveMarcadores} from '../campana/espacios.js'

const pestanas=[
 ['guia','Guía','pluma','#9b5233'],
 ['herbario','Herbario','catalogo','#325941'],
 ['album','Álbum','hoja','#366464'],
 ['diario','Diario','cultivos','#75522e']
]
const lecciones={
 F001:['Humedad','Toca la mezcla antes de regar. Corta las hojas exteriores de lado y levanta el manojo. Conserva el centro para que vuelva a crecer.'],
 O001:['Floración','Observa el botón hasta que abra la flor. Sujeta el tallo con un movimiento hacia abajo y corta a un lado.'],
 F019:['Bajo tierra','En el cajón, baja el collar del kit y agrega 24 L con el saco. Si prefieres vender el plantín, levanta el collar antes de que forme tubérculos. Al madurar, mueve la pala de lado y luego hacia abajo. Pulsa Q y levanta cada una de las tres papas con la mano.'],
 F030:['Luz','Usa un bancal profundo o una maceta Patio. Revisa la luz antes de añadir lámparas. Cuando maduren, gira y baja los tomates de a uno.'],
 X001:['Paciencia','Espera al hijuelo junto a la roseta. Sepáralo de lado y levántalo con la raíz. Encontrarás el nuevo ejemplar en la repisa.'],
 O021:['Drenaje','Revisa que el agua escurra. Cuando las espigas estén listas, júntalas hacia arriba y corta por encima de las hojas con una pasada lateral.']
}
const primera=[
 ['Prepara la bandeja','Abre el saco, llena una celda y nivela con la mano. Si usas un disco, hidrátalo con el aspersor.'],
 ['Elige un sobre','Toma una variedad de la repisa. Puedes sembrar seis celdas distintas y dejar las otras seis para repetir.'],
 ['Siembra','Deja caer una semilla en la celda. La lechuga apenas se afirma. La papa se entierra con una cubierta ligera. Humedece con una niebla fina.'],
 ['Observa','Mira de cerca con F. Las dos primeras hojitas de la lechuga son cotiledones. Espera las hojas verdaderas.'],
 ['Levanta el cepellón','Cuando las raíces sostengan la tierra, rodea la base con la pala. Lleva la planta hasta el cajón preparado.'],
 ['Elige el destino','Trasplanta a una maceta para vender, o deja el ejemplar en el cajón hasta la cosecha.']
]
const cuidados=[
 ['Equipo','En el notebook, pide el carro de cuidados en Casa&Jardín. Incluye la sonda, los frascos y una mesa de aislamiento.'],
 ['Hojas débiles','Baja la sonda hasta la tierra. Con la rueda, consulta humedad, nutrientes, aireación y pH. Si la tierra está compacta, mueve la horquilla de lado a lado.'],
 ['Nutrición','Si falta un nutriente, toma el frasco correspondiente y vierte una medida. Deja que la planta responda antes de repetir.'],
 ['Manchas o insectos','Confirma el problema con la sonda, baja el anillo sobre la planta y barre las hojas con el rociador adecuado.'],
 ['Observación','Si la bandeja central está libre, levanta una planta aislada con la mano libre y bájala sobre la bandeja. Haz clic para examinarla. Su lugar queda reservado.'],
 ['Enjuague','Mueve el rociador de lado a lado bajo la llave. Si lo guardaste, pulsa E en la pileta para recuperarlo.'],
 ['Alta','Haz dos controles con la sonda. Cuando estén limpios, mira el anillo de la planta y pulsa E o arrastra hacia arriba. Si está en Observación, levanta la planta y devuélvela a su lugar.'],
 ['Luz y agua','Pulsa E en la luz para ajustar su altura, reloj y potencia. Lúmina programa el LED adaptativo desde el notebook. En Cuidados, compra el tambor y mejora a presión y cortina. E en la máquina para tender la red o mover el equipo. E sobre cada planta para conectar o retirar una salida y Q para terminar. Gira la llave para abrir o cerrar. Desde el nivel 2 puedes programar hora y caudal. El nivel 3 regula cada planta por humedad en automático.']
]
const fases=[['Semilla',.02],['Raíz',.65],['Brote',2.15],['Cepellón',3.19],['Madurez',6.89]]
const alias={X029:'patitas de oso',O101:'flor de la pasión pasionaria passiflora'}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const frase=(a,b)=>'<div class="lb-linea"><span>'+esc(a)+'</span><b>'+esc(b)+'</b></div>'
const titulo=s=>'<div class="lb-capitulo">'+filete()+'<h2>'+esc(s)+'</h2></div>'
const sello=s=>'<div class="lb-signatura">'+esc(s)+'</div>'
const detalle=s=>'<p class="lb-lapiz">'+esc(s)+'</p>'
const toque=(a,t,extras='')=>'<button type="button" data-accion="'+a+'" '+extras+'>'+t+'</button>'
const volver=toque('volver',icono('atras')+'Volver al índice','class="lb-volver"')
const seleccion=(a,k,n,sub,activo,ok=false)=>toque(a,icono(ok?'visto':'catalogo')+'<span>'+esc(n)+'</span><span class="lb-estado '+(ok?'lb-disponible':'')+'">'+esc(sub)+'</span>','class="lb-fila" data-k="'+esc(k)+'" aria-pressed="'+activo+'"')
const minutos=n=>Math.floor(n/60)+(n%60?':'+String(n%60).padStart(2,'0'):'')+' min'
const fuentesDe=f=>{
 const urls=(especies[f.id]?.fuentes||[]).map(k=>fuentes[k]).concat(f.fuentes||[],[f.fuente,f.referencia]).filter(u=>typeof u==='string'&&u.startsWith('https://'))
 const sitios=[...new Set(urls.map(u=>u.split('/')[2].replace(/^www\./,'')))].slice(0,2)
 return sitios.length?'<p class="lb-fuente">Fuentes · '+esc(sitios.join(' · '))+'</p>':''
}
const capturas=e=>{
 const pares=[]
 for(const f of (e.album||[]).slice().reverse()){
  const a=pares.find(p=>mismaPlanta(p[0],f))
  if(a)a.unshift(f)
  else pares.push([f])
 }
 const enviada=e.mundo?.prologo?.album
 if(enviada?.startsWith?.('data:image/jpeg;base64,'))pares.push([{jpeg:enviada,nota:'La primera venta'}])
 return pares
}

export function encuadernar(ctx){
 const raiz=document.createElement('section'),arte=ilustrador(ctx.renderer)
 raiz.id='libroBotanico'
 raiz.tabIndex=-1
 raiz.setAttribute('role','dialog')
 raiz.setAttribute('aria-modal','true')
 raiz.setAttribute('aria-label','Lo que creció aquí')
 raiz.innerHTML='<style>'+estilo+lectura+'</style><div class="lb-volumen"><nav class="lb-tablas" aria-label="Separadores">'+
  pestanas.map(([k,t,ico,color])=>toque('pestana',icono(ico)+t,'data-k="'+k+'" style="--tela:'+color+'"')).join('')+
  '<span class="lb-saldo"></span></nav><article class="lb-hoja lb-izquierda"></article><article class="lb-hoja lb-derecha"></article>'+
  '<span class="lb-lomo"></span>'+toque('cerrar',icono('cerrar'),'class="lb-salir" title="Cerrar · Esc" aria-label="Cerrar libro"')+'</div>'
 const $=s=>raiz.querySelector(s),izq=$('.lb-izquierda'),der=$('.lb-derecha')
 const grano=document.createElement('canvas')
 grano.width=grano.height=96
 const tinta=grano.getContext('2d'),fibra=tinta.createImageData(96,96)
 for(let i=3,n=313;i<fibra.data.length;i+=4){n=n*16807%2147483647;fibra.data[i]=n%11}
 tinta.putImageData(fibra,0,0)
 raiz.style.setProperty('--fibra','url('+grano.toDataURL()+')')
 let e,seccion,clave='F001',fotos=[],num=0,lista=[],ang=0,corte=false,historia=false,arrastre,tab='todos',buscar='',ultimaRueda=0
 let fase=3,marcas=new Set()
 const llave=()=>claveMarcadores(e.id)
 function marcar(){
  if(marcas.has(clave))marcas.delete(clave)
  else marcas.add(clave)
  try{localStorage.setItem(llave(),JSON.stringify([...marcas]))}catch{}
  if(tab==='marcas')filtrar()
  else indice()
  ctx.sonido('hoja')
 }
 const ejemplares=new Map()
 const vivo=k=>ejemplares.get(k)
 function cerrar(){
  if(!raiz.isConnected)return
  arte.cancelar();arrastre=null;raiz.remove();izq.replaceChildren();der.replaceChildren()
  ctx.sonido('hoja');ctx.modal(false)
 }
 function abrir(destino,objetivo){
  e=ctx.juego.leer()
  try{marcas=new Set(JSON.parse(localStorage.getItem(llave())||'[]'))}catch{marcas=new Set()}
  if(objetivo&&e.herbario?.[objetivo])clave=objetivo
  ejemplares.clear()
  for(const grupo of Object.values(e.vivero.plantas)){
   for(const p of [grupo,grupo.acompanante]){
    if(p&&(!ejemplares.has(p.clave)||p.avisoCuidados||p.avisoLuz))ejemplares.set(p.clave,p)
   }
  }
  fotos=capturas(e)
  num=0
  ctx.modal(true)
  document.body.append(raiz)
  $('.lb-saldo').textContent='Día '+e.dia+'  ·  '+Object.keys(e.herbario||{}).length+' fichas'
  cambiar(destino)
  raiz.focus({preventScroll:true})
 }
 function cambiar(s){
  seccion=s;ang=0;corte=historia=false
  tab='todos';buscar=''
  arte.cancelar();arrastre=null;raiz.classList.remove('lb-detalle')
  for(const b of raiz.querySelectorAll('.lb-tablas button'))b.setAttribute('aria-pressed',b.dataset.k===s)
  if(s==='guia')guia()
  if(s==='herbario')herbario()
  if(s==='album')album()
  if(s==='diario')diario()
  izq.scrollTop=der.scrollTop=0
  ctx.sonido('hoja')
 }
 function guia(){
  if(!lecciones[clave])clave='F001'
  lista=Object.keys(lecciones)
  izq.innerHTML=titulo('La primera hoja')+sello('Los seis sobres de Cata')+
   '<div class="lb-lista">'+lista.map(k=>seleccion('leccion',k,porClave.get(k).nombre,lecciones[k][0],clave===k,!!e.herbario?.[k]?.cosecha)).join('')+'</div>'+
   '<div class="lb-cita"><p>Empieza por el sobre que más te guste. Para abrir la florería basta una planta sana en exhibición y el local listo.</p><em>Cata</em></div>'+
   '<div class="lb-pie">'+toque('inicio','Cómo preparar la primera siembra','class="lb-texto"')+
   toque('cuidados','Nutrición, luz y cuidados','class="lb-texto"')+
   toque('tiempo','Clima, herramientas y notebook','class="lb-texto"')+
   '<p class="lb-indicio">N Guía de bolsillo &nbsp; · &nbsp; B Herbario &nbsp; · &nbsp; Esc Cerrar</p></div>'
  leccion()
 }
 function jornada(){
  arte.cancelar()
  const c=ctx.clock.clima
  const temas=[
   ['En el invernadero','Con nubosidad parcial, una nube puede quitar hasta el 35 % de la luz solar. Mide la luz con el fotómetro antes de ajustar una lámpara.'],
   ['Días de agua','La garúa deja neblina y pequeñas gotas. Con lluvia o tormenta, busca el goteo bajo el techo. El charco se seca solo y tus macetas aún necesitan riego.'],
   ['La rueda','Gira hacia arriba para avanzar a la derecha y hacia abajo para ir a la izquierda. Mantén el clic y desliza hacia arriba o abajo para cambiar de categoría. Haz clic izquierdo para elegir.'],
   ['Mientras trabajas','Al ajustar el precio, una lámpara o el zoom, la rueda conserva esa función. Pulsa el botón central para abrir el carrusel y Q para cerrarlo.'],
   ['Portadas','Tras dos buenas reseñas, elige una colaboración en Correo. Usa F para fotografiar, V para el formato y X para los efectos. Vuelve a Correo para adjuntar, revisar y publicar.'],
   ['En el escritorio','Pulsa E frente al notebook. Entra con tu perfil. W abre la tienda, M el correo, I los mensajes de Cata, L las sucursales y G los archivos.']
  ]
  der.innerHTML=volver+sello('Día '+e.dia+' · '+(c?.nombre||'Mi florería'))+'<h3>Notas para hoy</h3>'+
   '<div class="lb-notas">'+temas.map(([t,s])=>'<p><strong>'+t+'.</strong> '+s+'</p>').join('')+'</div>'
  der.scrollTop=0
 }
 function inicio(sanidad=false){
  arte.cancelar()
  const pasos=sanidad?cuidados:primera
  der.innerHTML=volver+sello(sanidad?'El carro de cuidados':'De la semilla al cajón')+'<h3>'+(sanidad?'Nutrición, luz y cuidados':'Mi primera siembra')+'</h3><div class="lb-notas">'+pasos.map(([t,s],i)=>'<p><strong>'+(i+1)+'. '+t+'.</strong> '+s+'</p>').join('')+'</div>'+
   '<div class="lb-pie">'+toque('leccion','Ver la lección de '+esc(porClave.get(clave).nombre),'class="lb-texto" data-k="'+clave+'"')+'</div>'
  der.scrollTop=0
 }
 function imagen(){
  return '<figure class="lb-ilustracion" title="Arrastra para girar"><canvas aria-label="Muestra en 3D"></canvas>'+
   toque('raiz',icono('buscar')+(corte?'Planta':'Raíces'),'class="lb-girar raiz" aria-pressed="'+corte+'"')+
   toque('girar',icono('girar'),'class="lb-girar" aria-label="Girar muestra"')+'</figure>'+
   '<div class="lb-linea lb-cortes" hidden>'+fases.map(([s],i)=>toque('fase',i===0&&!porClave.get(clave).sobre?'Inicio':s,'data-k="'+i+'"')).join('')+'</div>'
 }
 function imprimir(){
  const f=porClave.get(clave),r=e.herbario?.[clave],canvas=$('.lb-ilustracion canvas')
  if(!canvas)return
  const muestras=$('.lb-cortes')
  if(muestras){
   muestras.hidden=!corte
   for(const b of muestras.children)b.setAttribute('aria-pressed',+b.dataset.k===fase)
  }
  arte.pintar(canvas,f,ang,{corte,fase:corte&&muestras?fases[fase][1]:undefined,semillaVisual:r?.semilla??74129,variante:r?.variante??0})
 }
 function leccion(){
  const f=porClave.get(clave),d=especies[f.id],r=e.herbario?.[clave]||{}
  const pasos=[['catalogo','Brote',r.brote],['cultivos','Trasplante',r.trasplante],['hoja','Madurez',r.madura],['visto','Cosecha',r.cosecha]]
  const etapaActual=vivo(clave)
  const aviso=etapaActual?.avisoCuidados||etapaActual?.avisoLuz
  der.innerHTML=volver+sello('Lección '+(lista.indexOf(clave)+1)+' de 6 · '+lecciones[clave][0])+'<h3>'+esc(f.nombre)+'</h3>'+
   '<p class="lb-latin">'+esc(f.latin)+'</p>'+imagen()+
   '<div class="lb-fases">'+pasos.map(([ico,t,n])=>'<span class="'+(n?'lb-hecha':'')+'">'+icono(n?'visto':ico)+t+'</span>').join('<i></i>')+'</div>'+
   '<div class="lb-notas"><p><strong>'+esc(d.gesto)+'.</strong> '+esc(lecciones[clave][1])+'</p></div>'+
   '<div class="lb-pie">'+frase('Cajón · Venta · Cosecha',[d.alCajon,d.venta,d.esperas.cosechar].map(minutos).join(' · '))+
   detalle(aviso||(clave==='F019'?'Para vender el lote, vende primero una planta viva y monta el módulo lavable y la balanza en el mostrador.':d.cuidado))+'</div>'
  der.scrollTop=0;imprimir()
 }
 function herbario(){
  izq.innerHTML=titulo('Lo que creció aquí')+sello('Índice de especies')+
   '<label class="lb-buscar">'+icono('buscar')+'<input type="search" aria-label="Buscar en el herbario" placeholder="Nombre, síntoma, espacio, luz…" maxlength="75" autocomplete="off" spellcheck="false"></label>'+
   '<div class="lb-linea">'+[['todos','Todas'],['F','Comestibles'],['O','Ornamentales'],['X','Exóticas'],['marcas','★ Mis fichas']].map(([k,t])=>toque('grupo',t,'data-k="'+k+'"')).join('')+'</div>'+
   '<div class="lb-lista"></div><div class="lb-paginas"></div><p class="lb-indicio">B Buscar &nbsp; · &nbsp; E Raíces &nbsp; · &nbsp; Rueda para pasar hojas</p>'
  $('input').addEventListener('input',ev=>{buscar=ev.target.value;filtrar()})
  filtrar()
 }
 function filtrar(){
  const palabras=normal(buscar).split(/\s+/).filter(Boolean)
  lista=Object.keys(e.herbario||{}).filter(k=>{
   const f=porClave.get(k)
   if(!f||(tab==='marcas'?!marcas.has(k):tab!=='todos'&&k[0]!==tab))return false
   if(!palabras.length)return true
   const d=porId.get(f.id),p=vivo(k),dato=especies[f.id]
   const luz=d.luz==='Sol'?'sol directo':d.luz
   const riego=d.riego==='Escaso'?'poco riego escaso':'riego '+d.riego
   const texto=normal([k,f.nombre,f.latin,alias[k],...f.formas,f.inicio,d.grupo,d.rasgo,d.suelo,d.riesgo,f.riesgo,f.ubicacion,f.porte,f.zona,f.tipo,f.producto,f.seccion,riego,luz,dato?.cuidado,dato?.vivo,p?.avisoLuz,p?.avisoCuidados].join(' '))
   return palabras.every(t=>texto.includes(t))
  })
  if(palabras.length){
   const porNombre=k=>palabras.every(t=>normal(porClave.get(k).nombre).includes(t))
   lista.sort((a,b)=>Number(porNombre(b))-Number(porNombre(a)))
  }
  if(!lista.includes(clave))clave=lista[0]||'F001'
  for(const b of izq.querySelectorAll('[data-accion="grupo"]'))b.classList.toggle('elegido',b.dataset.k===tab)
  indice()
 }
 function indice(){
  const i=lista.indexOf(clave),desde=Math.max(0,Math.floor(i/7)*7)
  $('.lb-lista').innerHTML=lista.slice(desde,desde+7).map(k=>{
   const f=porClave.get(k),r=e.herbario[k],p=vivo(k)
   return seleccion('ficha',k,f.nombre,p?etapa(f,p):r.venta?'Vendida':r.cosecha?'Cosechada':'Día '+r.dia,k===clave,!!p)
  }).join('')||'<p class="lb-ayuda">'+(tab==='marcas'?'Pulsa la estrella en una ficha para guardarla aquí.':'No hay coincidencias. Prueba otro término o cambia de grupo.')+'</p>'
  $('.lb-paginas').innerHTML=navegar(i,lista.length)
  if(!lista.length){arte.cancelar();der.innerHTML=volver+exlibris(esc(e.nombre))+detalle('La ficha aparece cuando llega el primer sobre de esa especie.');return}
  especie()
 }
 function navegar(i,n){
  if(!n)return ''
  return toque('atras',icono('atras')+'Anterior',n===1?'disabled':'')+'<span class="lb-marca">'+(i+1)+' de '+n+'</span>'+toque('sigue','Siguiente'+icono('sigue'),n===1?'disabled':'')
 }
 function especie(){
  const f=porClave.get(clave),d=porId.get(f.id),r=e.herbario[clave],p=vivo(clave)
  const cab=volver+toque('marcar',marcas.has(clave)?'★':'☆','class="lb-cinta" aria-label="Marcar ficha" title="Marcar ficha" aria-pressed="'+marcas.has(clave)+'"')+sello(d.grupo+' · '+f.clave)+'<h3>'+esc(f.nombre)+'</h3><p class="lb-latin">'+esc(f.latin)+'</p>'
  const pie='<div class="lb-pie">'+toque('historia',historia?'Volver a la ilustración':'Mi cultivo y sus fechas','class="lb-texto"')+'</div>'
  if(historia){
   arte.cancelar()
   const dia=n=>n?'Día '+n:'—'
   der.innerHTML=cab+sello('En este juego')+'<div class="lb-historia">'+
    [['Primer sobre',dia(r.dia)],['Siembra',dia(r.siembra)],['Brote',dia(r.brote)],['Trasplante',dia(r.trasplante)],['Alta sanitaria',dia(r.alta)],['Madurez',dia(r.madura)],['Cosecha',dia(r.cosecha)],['Primera venta',r.venta?dia(r.venta.dia)+' · '+peso(r.venta.monto):'—']].map(([a,b])=>frase(a,b)).join('')+
    '</div>'+detalle('Variedades · '+(r.variantes.map(n=>f.formas[n]).filter(Boolean).join(', ')||f.formas[0]))+
    detalle('Cosecha · '+f.producto)+(fotos.some(a=>a[0].clave===clave)?toque('fotos','Ver mis fotos','class="lb-texto"'):'')+pie
  }else{
   const guia=[0,1,3,5,6].map(edad=>luzCultivo({edad,clave})).filter((q,i,a)=>!i||q.fase!==a[i-1].fase)
   const actual=luzCultivo(p||{clave,edad:0})
   const natural=clave==='F019'?'Lo habitual es plantar un tubérculo con yemas. El sobre TPS de Cata trae semillas botánicas que sí caben en una celda. Los tubérculos crecen en los extremos de los estolones.':especies[f.id]?.naturaleza||f.adulta||d.rasgo
   const aviso=p?.avisoCuidados||p?.avisoLuz||d.riesgo
   der.innerHTML=cab+imagen()+
    '<div class="lb-cuidados"><span>'+icono('luz')+esc(d.luz)+'</span><span>'+icono('riego')+'Riego '+esc(d.riego.toLowerCase())+'</span></div>'+
    '<div class="lb-notas"><p><strong>En la naturaleza.</strong> '+esc(natural)+'</p>'+
    '<p><strong>En este juego.</strong> '+esc(f.inicio)+' · '+minutos(f.segundos)+' hasta la venta · '+peso(f.venta)+'</p>'+
    '<p>'+esc(d.suelo)+'</p><p><strong>Vigila</strong> · '+esc(aviso)+'</p>'+
    '<details><summary>Iluminación por etapa</summary><p>Guía del juego · Comprueba el aporte del sol con el fotómetro.</p>'+
    guia.map(q=>'<p><b>'+ciclos[q.fase]+'</b> · '+q.ideal+' h de luz · '+(24-q.ideal)+' h de descanso</p>').join('')+
    '<p>'+actual.consejo+'</p></details></div>'+fuentesDe(f)+pie
   imprimir()
  }
  der.scrollTop=0
 }
 function album(){
  arte.cancelar()
  if(!fotos.length){
   izq.innerHTML=titulo('Álbum de campo')+exlibris(esc(e.nombre))+detalle('Pulsa F para encuadrar cualquier escena. Usa la rueda para acercarte, ← y → para la apertura y ↑ y ↓ para la exposición. Haz clic o pulsa Enter para tomar la foto. Guarda la cámara con Q.')
   der.innerHTML=volver+sello('Antes y después')+detalle('Fotografía dos veces el mismo ejemplar. Aquí compararás el crecimiento, el agua y los avisos de cada toma.')
   return
  }
  num=(num+fotos.length)%fotos.length
  const par=fotos[num],f=porClave.get(par[0].clave)
  const copia=(a,s)=>{
   const nombre=f?.nombre||(a.nota?'El primer recuerdo':a.tipo==='conjunto'?'Conjunto de plantas':'Vista general')
   const motivo=a.cantidad?a.cantidad+' plantas':a.etapa
   const pie=a.nota||'Día '+a.dia+(motivo?' · '+motivo:'')
   const ajustes=[]
   if(a.apertura!=null)ajustes.push('f/'+a.apertura)
   if(a.exposicion!=null)ajustes.push((a.exposicion>0?'+':'')+Number(a.exposicion.toFixed(2))+' EV')
   return sello(s)+'<h3>'+esc(nombre)+'</h3>'+
    '<figure class="lb-fotografia"><img src="'+esc(a.jpeg)+'" alt="'+esc(nombre)+'"><figcaption>'+esc(pie)+'</figcaption></figure>'+
    (ajustes.length?sello(ajustes.join(' · ')):'')+
    (a.nota?detalle('Cata · Entonces manda una del espacio que dejó.'):f?frase('Ejemplar '+a.id,'Agua '+a.agua+' %')+detalle(a.aviso||'Sin avisos al tomar la foto.'):'')
  }
  izq.innerHTML=(par.length===2?copia(par[0],'Toma anterior'):titulo('Álbum de campo')+exlibris(esc(e.nombre))+detalle('Las dos últimas fotos de un mismo ejemplar se muestran juntas.'))+
   '<div class="lb-paginas">'+navegar(num,fotos.length)+'</div>'+toque('derecha',par.length===2?'Ver última toma':'Ver foto','class="lb-volver"')
  der.innerHTML=volver+copia(par.at(-1),par[0].nota?'Para Cata':par.length===2?'Última toma':'Foto de campo')+(f?toque('ficha','Volver a la ficha','data-k="'+f.clave+'" class="lb-texto"'):'')
  const figuras=raiz.querySelectorAll('.lb-fotografia')
  par.forEach((a,i)=>{
   if(!a.original)return
   figuras[i].dataset.original=''
   enlazarOriginal(figuras[i],a.original,e.id)
  })
 }
 function diario(){
  const h=e.hitos,s=e.vivero
  izq.innerHTML=titulo('Diario de la tienda')+sello('Día '+e.dia)+'<div class="lb-historia">'+
   [['Ventas del local',e.ventas],['Margen de hoy',peso(h.margen)],['Cierres positivos',h.jornadas],['Subgrupos vendidos',h.subgrupos+' / 6'],['Agua de goteo',((s.cuidados?.ml||0)/1000).toFixed(2)+' L'],['Energía de luz',(s.energia?.kWh||0).toFixed(2)+' kWh'],['Lotes en el canasto',s.cosecha.length]].map(([a,b])=>frase(a,b)).join('')+'</div>'+
   exlibris(esc(e.nombre))+toque('derecha','Ver recuerdos','class="lb-volver"')
  der.innerHTML=volver+titulo('Para recordar')+sello('Hitos de este local')+'<div class="lb-historia">'+
   [[h.cajon,'El primer cajón'],[h.floracion,'Una flor abierta'],[h.cosecha,'La primera cosecha'],[h.aislamiento,'Fin del aislamiento'],[h.encargoMultiple,'Varias macetas en un pedido'],[h.riego,'Riego por goteo'],[h.red>1,'Visita a otro barrio']].map(([ok,s])=>frase(s,ok?'✓':'○')).join('')+'</div>'+
   '<div class="lb-cita"><p>Guardé el sobre más chico dentro del más grande. Me pareció un sistema excelente hasta que tuve que escribirte esto.</p><em>Cata</em></div>'
 }
 function girar(delta){
  ang=((ang+delta)%4+4)%4
  imprimir()
 }
 function repasar(){
  if(!$('.lb-ilustracion'))return
  corte=!corte;ang=0;fase=clave==='F019'?4:3
  const boton=$('.raiz')
  boton.setAttribute('aria-pressed',corte)
  boton.innerHTML=icono('buscar')+(corte?'Planta':'Raíces')
  imprimir()
 }
 function pasar(n){
  if(seccion==='album'){
   if(fotos.length<2)return
   num+=n;album()
  }else if(seccion==='diario'||!lista.length)return
  else{
   const i=lista.indexOf(clave)
   clave=lista[(i+n+lista.length)%lista.length]
   ang=0;corte=historia=false
   if(seccion==='guia')guia()
   else indice()
  }
  if(!ctx.prefs.quieto)der.animate([{opacity:.4,transform:'perspective(55em) rotateY('+n*15+'deg)',transformOrigin:'left center'},{opacity:1,transform:'none',transformOrigin:'left center'}],{duration:220,easing:'ease-out'})
  ctx.sonido('hoja')
 }
 function buscarAhora(){
  if(seccion!=='herbario')cambiar('herbario')
  raiz.classList.remove('lb-detalle')
  $('input').focus()
  $('input').select()
 }
 raiz.addEventListener('click',ev=>{
  const b=ev.target.closest('button')
  if(!b)return
  const {accion:a,k}=b.dataset
  switch(a){
   case 'cerrar':cerrar();return
   case 'pestana':cambiar(k);return
   case 'volver':raiz.classList.remove('lb-detalle');return
   case 'derecha':raiz.classList.add('lb-detalle');return
   case 'grupo':tab=k;filtrar();return
   case 'ficha':case 'leccion':
    clave=k;ang=0;corte=historia=false
    if(seccion==='guia')guia()
    else if(seccion==='album')cambiar('herbario')
    else indice()
    break
   case 'marcar':marcar();break
   case 'tiempo':jornada();break
   case 'inicio':inicio();break
   case 'cuidados':inicio(true);break
   case 'girar':girar(1);return
   case 'fase':fase=+k;imprimir();return
   case 'raiz':repasar();return
   case 'atras':pasar(-1);return
   case 'sigue':pasar(1);return
   case 'historia':historia=!historia;especie();break
   case 'fotos':num=fotos.findIndex(p=>p[0].clave===clave);cambiar('album');return
   default:return
  }
  raiz.classList.add('lb-detalle')
  ctx.sonido('hoja')
 })
 raiz.addEventListener('pointerdown',ev=>{
  if(ev.button!==0||ev.target.closest('button,input,.lb-fotografia[data-original]'))return
  const hoja=ev.target.closest('.lb-hoja')
  if(!hoja)return
  arrastre={x:ev.clientX,y:ev.clientY,id:ev.pointerId,modelo:!!ev.target.closest('.lb-ilustracion')}
  if(!document.pointerLockElement)hoja.setPointerCapture(ev.pointerId)
 })
 raiz.addEventListener('pointermove',ev=>{
  if(ev.pointerId!==arrastre?.id||!arrastre.modelo)return
  const delta=ev.clientX-arrastre.x
  if(Math.abs(delta)<9)return
  girar(Math.sign(delta)*.25)
  arrastre.x=ev.clientX
 })
 raiz.addEventListener('pointerup',ev=>{
  if(ev.pointerId!==arrastre?.id)return
  const {x,y,modelo}=arrastre
  arrastre=null
  const dx=x-ev.clientX
  if(!modelo&&Math.abs(dx)>Math.max(53,Math.abs(ev.clientY-y)*1.28)){
   document.getSelection()?.removeAllRanges()
   pasar(Math.sign(dx))
  }
 })
 raiz.addEventListener('pointercancel',()=>{arrastre=null})
 raiz.addEventListener('wheel',ev=>{
  if(!ev.deltaY||ev.ctrlKey||ev.metaKey)return
  const hoja=ev.target.closest('.lb-hoja')
  if(hoja&&hoja.scrollHeight>hoja.clientHeight+3)return
  ev.preventDefault()
  const ahora=performance.now()
  if(ahora-ultimaRueda<185)return
  ultimaRueda=ahora
  pasar(Math.sign(ev.deltaY))
 },{passive:false})
 window.addEventListener('keydown',ev=>{
  if(!raiz.isConnected||ev.altKey||ev.ctrlKey||ev.metaKey||document.querySelector('dialog[open]'))return
  ev.stopImmediatePropagation()
  const k=ev.code
  if(ev.target.tagName==='INPUT'){
   if(k==='Escape'||k==='Enter'){
    ev.preventDefault();ev.target.blur()
    if(k==='Enter'&&lista.length)raiz.classList.add('lb-detalle')
    raiz.focus({preventScroll:true})
   }
   return
  }
  if(['Tab','Enter','Space'].includes(k))return
  ev.preventDefault()
  if(ev.repeat)return
  if(k==='Escape'||k==='KeyQ'){cerrar();return}
  if(k==='KeyN'){cambiar('guia');return}
  if(k==='KeyB'){buscarAhora();return}
  if(k==='KeyE'){repasar();return}
  if(k==='ArrowRight'||k==='PageDown')pasar(1)
  if(k==='ArrowLeft'||k==='PageUp')pasar(-1)
 },true)
 return {abrir,cerrar}
}
