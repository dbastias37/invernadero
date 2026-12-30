import {idioma} from '../idioma/texto.js'
import {incluyeEspecie} from '../demo/catalogo.js'
import {fuente,robotoLista} from './tipo.js'
import {crearIndice,buscar,consulta,listasParaVender} from './indice.js'
import {rasgos} from '../barrio/catalogo.js'
import {desbloqueada} from '../album/progreso.js'
import {album,creditos} from './laminas.js'
import {lector,apartados} from './lector.js'
import {pincel,tinta,papel,musgo,hoja,borde,teja,suave} from './dibujo.js'

const ejemplos=[
  ['Me estoy iniciando. ¿Qué me recomiendas para la casa?', ['interior','facil']],
  ['Viajo mucho y quiero una suculenta que aguante poco riego.', ['suculenta','poco']],
  ['Mi patio recibe sol directo y quiero flores para el florero.', ['ramo','sol']],
  ['Me gustaría cultivar algo aromático para aliñar la comida.', ['hierba','aroma']],
  ['Busco una planta chilena que se pueda guiar por una reja.', ['chilena','trepadora']],
  ['Tengo un balcón chico. ¿Qué puedo plantar para mi huerta?', ['compacta','huerta']]
]
const filas=6
const limpiar=()=>({texto:'',filtros:[],taxon:null,pedido:null})
const inicio=()=>({...limpiar(),clave:'O101',tab:0,scroll:0,max:0,desde:0,grande:false})
const limitar=(v,min,max)=>Math.max(min,Math.min(v,max))
export function plantipedia(panel){
 const {b,caja,zona,sobre,refrescar,activa,ctx}=panel
 const estado=inicio(),historia=[]
 let listaVenta,lengua,indice,resultados=[],elegida,modo='',edicion=false,pendientes=[],pegatinas,cliente
 const p=pincel(panel,album(()=>{if(activa())refrescar()}))
 const {texto,accion,simbolo,marca,foto,parrafo,lineas}=p
 robotoLista.then(lista=>{if(lista&&indice&&activa())refrescar()})
 const pintarFicha=lector(panel,p,estado,{ir,tab,filtrarTaxon,mover,ampliar:()=>ventana('foto')})
 // Este campo nativo permite IME, pegar y teclado táctil. Solo la textura
 // del notebook es visible. Nunca se insertan consultas en el HTML.
 let campo
 function editar(){
  if(!campo){
   campo=document.createElement('input')
   campo.type='search';campo.maxLength=70;campo.tabIndex=-1;campo.autocomplete='off'
   campo.setAttribute('aria-label','Buscar en Plantipedia')
   campo.style.cssText='position:fixed;left:0;top:0;width:390px;height:46px;opacity:0;pointer-events:none;font-size:16px'
   campo.oninput=()=>{if(edicion&&activa())escribir(campo.value)}
   campo.onselectionchange=()=>{if(edicion&&activa())refrescar()}
   campo.onblur=()=>{if(edicion){edicion=false;if(activa())refrescar()}}
   document.body.append(campo)
  }
  campo.value=estado.texto;campo.focus({preventScroll:true});edicion=true;refrescar()
 }
 function soltar(){edicion=false;campo?.blur()}
 function escribir(s){
  estado.texto=s.slice(0,70)
  if(campo&&campo.value!==estado.texto)campo.value=estado.texto
  actualizar()
 }
 function ventana(m){soltar();modo=m;refrescar()}
 function recordar(){
  historia.push({...estado})
  if(historia.length>32)historia.shift()
 }
 function actualizar(clave,restaurar=false){
  resultados=buscar(indice,estado)
  if(estado.pedido){
   const prioridad=r=>{
    const cantidad=listaVenta.get(r.f.clave)||0
    if(cantidad>=estado.pedido.cantidad)return 0
    if(cantidad)return 1
    if(!incluyeEspecie(r.f.clave))return 4
    return desbloqueada(r.f.clave,pegatinas)?2:3
   }
   resultados.sort((a,b)=>prioridad(a)-prioridad(b)||a.venta.precio-b.venta.precio)
  }
  elegida=resultados.find(r=>r.f.clave===clave)||resultados[0]
  estado.clave=elegida?.f.clave
  if(!restaurar){
   estado.desde=Math.max(0,Math.floor(resultados.indexOf(elegida)/filas)*filas)
   estado.tab=estado.scroll=0
  }
  refrescar()
 }
 function iniciar(clave){
  if(!indice||lengua!==idioma()){indice=crearIndice();lengua=idioma()}
  const e=ctx.juego.leer()
  pegatinas=e.pegatinas;cliente=consulta(e);listaVenta=listasParaVender(e)
  if(clave){
   recordar();salir();Object.assign(estado,limpiar());actualizar(clave);return
  }
  const actualizarPedido=!!estado.pedido
  if(actualizarPedido){estado.pedido=cliente;historia.length=0}
  modo='';soltar();actualizar(estado.clave,!actualizarPedido)
 }
 function reiniciar(){salir();Object.assign(estado,inicio());historia.length=0}
 function salir(){soltar();modo=''}
 function volver(){
  if(!historia.length)return
  soltar();Object.assign(estado,historia.pop())
  const previo=estado.pedido
  if(previo)estado.pedido=cliente
  actualizar(estado.clave,!previo||previo===cliente)
 }
 function todo(){
  recordar();salir();Object.assign(estado,limpiar());actualizar(estado.clave||'O101')
 }
 function ir(r){
  if(!r)return
  soltar();modo=''
  if(r!==elegida)recordar()
  if(!resultados.includes(r))Object.assign(estado,limpiar())
  actualizar(r.f.clave)
 }
 function tab(i){
  soltar();estado.scroll=0;estado.tab=i;refrescar()
 }
 function pagina(d){
  const fila=limitar(estado.desde+d*filas,0,Math.floor((resultados.length-1)/filas)*filas)
  if(fila!==estado.desde&&resultados[fila])ir(resultados[fila])
 }
 function mover(dir,punto){
  if(modo)return
  if(punto&&punto[0]<351)return pagina(dir)
  estado.scroll=limitar(estado.scroll+dir*120,0,estado.max)
  refrescar()
 }
 function filtrarTaxon(taxon){
  recordar();salir();Object.assign(estado,limpiar(),{taxon});actualizar(estado.clave)
 }
 function filtrar(){
  pendientes=[...estado.filtros];ventana('filtros')
 }
 function aplicar(){
  recordar();salir();estado.filtros=pendientes;actualizar()
 }
 function pedido(){
  if(!cliente)return ventana('ejemplos')
  if(estado.pedido)return todo()
  recordar();salir();Object.assign(estado,limpiar(),{pedido:cliente});actualizar()
 }
 function cabecera(){
  const n=estado.filtros.length
  caja(0,0,1260,94,'#0e4036');marca(48,46)
  texto('Plantipedia',86,48,39,papel,660,239)
  zona('inicioWiki',0,0,339,94,todo)
  caja(351,17,472,60,edicion?'#efb85b':papel,5)
  caja(354,20,466,54,papel,3)
  simbolo('buscar',383,46,24,hoja)
  const s=estado.texto
  b.font=fuente(21)
  const medir=s=>b.measureText(s).width
  const izq=medir(s.slice(0,edicion?campo.selectionStart:s.length))
  const der=medir(s.slice(0,edicion?campo.selectionEnd:s.length))
  const x=409-Math.max(0,der-343)
  b.save();b.beginPath();b.rect(407,20,358,54);b.clip()
  if(edicion)caja(x+izq,30,Math.max(2,der-izq),33,der===izq?hoja:'#c7dfc1')
  texto(s||(!edicion?'Nombre, familia o característica':''),x,48,21,s?tinta:musgo,400,s?Infinity:355,'left',!!s)
  b.restore()
  zona('buscarWiki',351,17,472,60,editar)
  if(estado.texto)accion('borrar','',769,23,47,48,()=>{escribir('');editar()},{icono:'cerrar'})
  accion('filtros','Filtros'+(n?' · '+n:''),838,17,161,60,filtrar,{icono:'filtros',fondo:n?'#ffd99e':'#e4f1eb'})
  accion('pedido',estado.pedido?'Salir del pedido':cliente?'Ver pedido':'Por cliente',1014,17,226,60,pedido,{icono:'cliente',fondo:'#ffcf87',t:21,peso:600})
 }
 function lateral(){
  caja(0,94,350,656,'#f5f8f7');caja(349,94,1,656,borde)
  const {taxon,pedido:q,filtros,desde}=estado
  const filtrada=taxon||q||filtros.length||estado.texto
  const titulo=taxon?taxon.valor:q?q.nombre:filtros.length?'Con filtros':'Índice A–Z'
  texto(titulo,21,133,22,tinta,620,filtrada?165:195)
  texto(resultados.length+' '+(resultados.length===1?'ficha':'fichas'),filtrada?285:328,133,17,musgo,450,95,'right')
  if(filtrada)accion('limpiar','',294,108,44,46,todo,{icono:'cerrar',fondo:'#e6eeea'})
  const lote=resultados.slice(desde,desde+filas)
  for(const [i,r] of lote.entries()){
   const f=r.f,y=168+i*86,id='fila'+i,activa=r===elegida
   const centro=activa?'#dceee5':sobre()===id?'#eaf2ee':null
   if(centro)caja(0,y,349,84,centro)
   if(activa)caja(0,y,5,84,hoja)
   foto(f.clave,21,y+10,56,64,4)
   const partes=lineas(f.nombre,20,239,550)
   if(partes.length>1){
    texto(partes[0],92,y+18,18,tinta,550,239)
    texto(partes.slice(1).join(' '),92,y+41,18,tinta,550,239)
   }else texto(f.nombre,92,y+28,20,tinta,550,239)
   const listas=listaVenta.get(f.clave)
   const venta=listas?listas+(listas===1?' lista':' listas'):!incluyeEspecie(f.clave)?'Juego completo':desbloqueada(f.clave,pegatinas)?'En tienda':'Álbum · '+r.nivel
   texto(q?venta+' · Ref. $'+r.venta.precio.toLocaleString('es-CL'):r.taxon.familia,92,y+(partes.length>1?66:57),17,musgo,400,239)
   zona(id,0,y,349,84,()=>ir(r))
  }
  const total=Math.ceil(resultados.length/filas)
  caja(0,689,349,1,borde)
  if(total){
   texto(1+Math.floor(desde/filas)+'  /  '+total,174,721,19,tinta,530,150,'center')
   for(const [i,d] of [-1,1].entries()){
    const vale=d<0?desde>0:desde+filas<resultados.length
    accion('pagina'+d,'',18+i*251,698,62,44,vale?()=>pagina(d):null,{icono:i?'adelante':'atras',fondo:vale?'#e4eee9':'',color:vale?hoja:'#8b9b8c'})
   }
  }
 }
 function ayuda(){
  const q=estado.pedido
  if(q){
   parrafo('Ninguna ficha de este pedido coincide con tu búsqueda. Puedes volver a ver todas las opciones que sirven para el cliente.',394,287,725,25)
   accion('soloPedido','Ver opciones del pedido',394,439,343,58,()=>{Object.assign(estado,limpiar(),{pedido:q});actualizar()},{fondo:hoja,color:papel})
  }else{
   texto('No hay coincidencias',394,218,37,tinta,670)
   parrafo('Prueba con un nombre más corto o quita un filtro. También puedes combinar rasgos como «interior» y «poco riego».',394,267,720,25)
   accion('reinicio','Ver todas las plantas',394,414,278,58,todo,{fondo:hoja,color:papel})
  }
 }
 function sugerencias(){
  caja(0,0,1260,750,papel)
  texto('Pistas del mesón',41,52,37,tinta,670)
  accion('cerrarEjemplos','',1170,20,60,55,()=>ventana(''),{icono:'cerrar',fondo:suave})
  texto('Elige una consulta para practicar. Cuando llegue un cliente, podrás usar «Ver pedido».',41,109,23,musgo)
  for(const [i,[frase,claves]] of ejemplos.entries()){
   const id='ejemplo'+i,y=154+i*95
   if(sobre()===id)caja(26,y,1208,94,suave,6)
   simbolo('cliente',67,y+46,30,hoja)
   texto(frase,104,y+31,23,tinta,540,877)
   texto(claves.map(k=>rasgos[k].nombre).join('   ·   '),104,y+63,20,musgo)
   const n=buscar(indice,{filtros:claves}).length
   texto(n+(n===1?' opción':' opciones')+'    →',1198,y+47,22,hoja,580,200,'right')
   caja(40,y+94,1174,1,borde)
   zona(id,26,y,1207,94,()=>{
    recordar();salir();Object.assign(estado,limpiar(),{filtros:claves});actualizar()
   })
  }
 }
 function filtros(){
  caja(0,0,1260,750,papel)
  texto('Buscar por características',38,49,36,tinta,670)
  accion('cerrarFiltros','',1171,19,59,54,()=>ventana(''),{icono:'cerrar',fondo:suave})
  const q=cliente
  const mensaje=q?q.nombre+' pide '+q.detalle+'.': 'Cuando te pidan una planta, combina las pistas del cliente. Si está esperando, usa «Ver pedido».'
  texto(mensaje,40,107,23,musgo,'',q?945:1180)
  if(q)accion('auto','Ver pedido',1010,84,211,47,()=>{if(estado.pedido)ventana('');else pedido()},{icono:'cliente',fondo:'#f9d399'})
  const opciones=Object.entries(rasgos)
  for(const [i,[k,r]] of opciones.entries()){
   const x=34+300*Math.floor(i/8),y=156+i%8*59
   const elegido=pendientes.includes(k),id='filtro'+k
   if(sobre()===id||elegido)caja(x,y,291,55,elegido?suave:'#f0f5f3',4)
   caja(x+9,y+13,25,28,elegido?hoja:'#83a394',3)
   if(elegido)simbolo('marca',x+23,y+27,22,papel)
   else caja(x+11,y+15,21,24,papel,1)
   texto(r.nombre,x+48,y+28,20,tinta,elegido?580:'',237)
   zona(id,x,y,291,55,()=>{
    pendientes=elegido?pendientes.filter(t=>t!==k):[...pendientes,k];refrescar()
   })
  }
  const n=buscar(indice,{...estado,filtros:pendientes}).length
  caja(0,652,1260,98,'#f1f6f4')
  accion('limpiarTodo','Quitar todos los filtros',36,671,273,59,()=>{pendientes=[];todo()},{color:hoja})
  if(!n)texto('Prueba con menos condiciones.',357,703,23,teja)
  accion('aplicar','Ver '+n+(n===1?' ficha':' fichas'),890,669,327,63,n?aplicar:null,{fondo:n?hoja:'#718475',color:papel,t:24})
 }
 function ampliada(){
  const k=elegida.f.clave,c=creditos[k]
  caja(0,0,1260,750,'#142f29')
  foto(k,15,12,1230,614,0,true)
  accion('cerrarFoto','Cerrar',1082,22,149,51,()=>ventana(''),{icono:'cerrar',fondo:papel})
  texto(elegida.f.nombre,41,663,32,papel,670,826)
  texto(c.autor+'   ·   '+c.sitio+'   ·   '+c.licencia,42,710,21,'#cfe5d4','',905)
  accion('fuentesFoto','Ver fuentes',984,655,235,58,()=>{modo='';tab(4)},{fondo:suave,icono:'enlace'})
 }
 function dibujar(){
  if(modo==='ejemplos')return sugerencias()
  if(modo==='filtros')return filtros()
  if(modo==='foto')return ampliada()
  caja(0,0,1260,750,papel);cabecera();lateral()
  if(elegida)pintarFicha(indice,elegida)
  else ayuda()
  if(estado.pedido){
   const q=estado.pedido
   caja(351,94,909,116,papel)
   texto(q.nombre+'   ·   '+q.detalle,383,119,20,teja,580,830)
   texto(elegida?.f.nombre||'Sin coincidencias',383,162,33,tinta,670,815)
   const datos=[q.cantidad+(q.cantidad===1?' unidad':' unidades'),q.tope?'Tope total $'+q.tope.toLocaleString('es-CL'):'',q.salud?'Salud mínima '+q.salud+' %':'',elegida?.f.clave]
   texto(datos.filter(Boolean).join('   ·   '),383,201,18,musgo,'',817)
  }
  if(historia.length)accion('volver','Volver',571,698,130,44,volver,{icono:'atras',color:hoja,t:19})
 }
 function tecla(e){
  const k=e.code
  if(modo){
   if(k==='Escape')ventana('')
   else if(k==='Enter'&&modo==='filtros'&&buscar(indice,{...estado,filtros:pendientes}).length)aplicar()
   return
  }
  if(edicion){
   if(k==='Enter'||k==='Escape'){soltar();refrescar();return}
   if(k==='Backspace')escribir(estado.texto.slice(0,-1))
   else if(e.key?.length===1)escribir(estado.texto+e.key)
   return
  }
  if(k==='Escape')return panel.escritorio()
  if(k==='Slash')return editar()
  if(k==='KeyF')return filtrar()
  if(k==='Backspace')return volver()
  if(!elegida)return
  if(k==='ArrowUp'||k==='ArrowDown')return mover(k==='ArrowUp'?-1:1)
  if(k==='PageUp'||k==='PageDown')return pagina(k==='PageUp'?-1:1)
  if(k==='ArrowRight'||k==='ArrowLeft')return ir(resultados[resultados.indexOf(elegida)+(k==='ArrowRight'?1:-1)])
  if(k==='Tab')return tab((estado.tab+(e.shiftKey?-1:1)+apartados.length)%apartados.length)
  if(k==='Enter')return ventana('foto')
 }
 return {dibujar,iniciar,reiniciar,salir,tecla,mover,soltar,get buscando(){return edicion},esCampo:e=>e.target===campo}
}
