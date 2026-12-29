import {ajustarLineas} from '../idioma/lineas.js'
import {traducir,ingles,chino,idioma} from '../idioma/texto.js'
import {existenciasBonsai} from '../bonsai/catalogo.js'
import {equipoCompost} from '../obras/compostaje.js'
import {agenda,cotizar,incluye,sello} from './promociones.js'
import {escaparate,referencia} from './portada.js'
import {macetas as jardineras,paneles,producto as jardin,decodificar as leerJardin} from '../jardineras/catalogo.js'
import {trepa} from '../jardineras/guias.js'
import {incluyeAerea} from '../demo/catalogo.js'
import {raton} from '../menu/raton.js'
import {plantipedia} from '../plantipedia/app.js'
import {crearLumina} from '../fotones/lumina.js'
import {tiendaMascotas} from '../amiga/mostrador.js'
import {macetas as aereas,producto,inicial,cuerdas,metales,diametros,anillos,trenzas,modos,decodificar,compatible} from '../aereas/catalogo.js'
import {correoEditorial} from '../revistas/correo.js'
import {conversaciones} from './mensajes.js'
import {interfaz,escalaY,rotulo} from './ventana.js'
import {respuestaAutomatica} from './respuesta.js'
import {escritorioVirtual} from './escritorio.js'
import {crearGestion} from '../campana/gestion.js'
import {archivo} from './archivo.js'
import {nota} from './envio.js'
import {ofertas,historial,plazo,pendiente} from './ofertas.js'
import {expositor,medidas,skuModelo} from './expositor.js'
import {porSku} from '../estudio/manifiesto.js'
import {macetas,porId} from '../bancales/catalogo.js'
import {especies} from '../cultivo/especies.js'
import {rasgos} from '../barrio/catalogo.js'
import {porClave,peso,comercial} from '../vivero/catalogo.js'
import {tendencias,nivelMercado} from '../ventas/fichas.js'
import {productos,discos,semillas,pagar,disponible,listo,filtrar,limitePedido} from './pedido.js'

const tintas=['#194c3d','#faf5e8','#e9b55e','#b45034','#547761']
const [tinta,papel,miel,teja,oliva]=tintas
const cierres=['Para todo lo demás, también.','Si es por las plantas, ahora atiendo en persona.','No voy a echar de menos las reuniones.']
export {nota}
export function tienda(ctx,pc,acciones){
 const escritorio=escritorioVirtual(ctx,pc,{cambiar,cerrar,actualizar:dibujar,invalidar:()=>{sucia=true},guardarWeb,restaurarWeb,avisoCata:()=>chat.aviso()})
 const guia=document.createElement('aside')
 guia.className='pistaPC';guia.hidden=true
 document.body.append(guia)
 const b=escritorio.pagina.getContext('2d')
 let seccion='Insumos',carro=[],zonas=[],encima='',variedades={},desde=0,busqueda='',buscando=false,lista=[],mensaje='',correo=false
 const p=()=>ctx.datos.prologo,c=()=>ctx.datos.compras
 const soportes=pared=>aereas.filter(p=>p.pared===pared&&incluyeAerea(p.i))

 let orden=0,filtro=0,ancla=null,comparando=false
 const ordenes=['Catálogo','Precio ↑','Precio ↓','A → Z']
 const filtros=['Todos','Disponibles','Al alcance']
 let visible=false,elegido=0,cantidad=1,prueba=-1,foto=false,arrastre=null,tiempo=0,sucia=false
 const blanco='#ffffff',arena='#e5ece7',fondo='#f4f4ee'
 const ui=interfaz({b,caja,zona,sobre:()=>encima})
 const panel={ctx,caja,texto,boton,avisar,cerrar,refrescar:dibujar,desde:()=>desde,b,ui}
 const chat=conversaciones({...panel,activa:()=>visible&&escritorio.app==='Cata',abrir:escritorio.abrir,carro:()=>carro,
  diario:()=>{cerrar();ctx.misiones.diario.abrir()}})
 const buzon=correoEditorial({...panel,zona,sobre:()=>encima,automatico:pantallaCorreo,volver:()=>escritorio.abrir(''),
  visible:()=>visible&&!correo&&escritorio.app==='Correo'})
 const wikiActiva=()=>visible&&!correo&&escritorio.app==='Plantipedia'
 const wiki=plantipedia({...panel,zona,sobre:()=>encima,activa:wikiActiva,escritorio:()=>escritorio.abrir('')})
 const lumina=crearLumina({...panel,abrir:escritorio.abrir})
 const locales=crearGestion(panel),mascotas=tiendaMascotas({...panel,zona,sobre:()=>encima,activa:()=>visible&&!correo&&escritorio.app==='Mascotas'})
 const estudio=expositor(()=>{if(visible&&!correo)dibujar()})
 const sumados=q=>carro.filter(t=>t.id===q.id).length
 let calendario
 function promociones(e){
  if(!calendario||calendario.id!==e.id||calendario.dia!==e.dia)
   calendario={id:e.id,dia:e.dia,ofertas:agenda(e)}
  return calendario.ofertas
 }
 const total=()=>resumen().total
 const productosActivos=()=>!['Plantipedia','Lumina','Mascotas','Cesta','Entregas','Cata','Archivo','Locales','Correo'].includes(seccion)
 const lineas=()=>seccion==='Cesta'?6:5
 const seleccion=()=>lista[elegido]
 const unico=q=>q.categoria==='Bonsáis'||q.categoria==='Jardineras'||q.categoria==='Aéreas'||q.id.startsWith('cosechera.')?false:q.extra||q.maximo===1||(!q.clave&&!['discos'].includes(q.id))
 const enViaje=q=>pendiente(ctx.juego.leer(),q.id)
 // Un kit pagado libera los controles de compra, aunque aún esté en tránsito.
 const comprado=q=>c()[q.id]||enViaje(q)
 const kitPedido=()=>comprado(productos[0])&&comprado(productos[1])&&(comprado(productos[2])||comprado(discos))
 const falta=q=>!q?'':q.bloqueada?(q.razon||'Disponible en el nivel '+q.nivel):unico(q)&&enViaje(q)?'Pedido en camino':!q.extra&&!disponible(q,c())?'Ya recibido':''
 const maximo=q=>unico(q)?1:Math.min(q.maximo||limitePedido,Math.max(1,limitePedido-carro.length))
 const misPlantas=()=>Object.values(ctx.juego.leer().vivero.plantas).filter(p=>p.edad>=2&&!p.muerta)
 const tabs=['Insumos','Semillas','Maceteros','Aéreas','Cuidados','Iluminación','Cosecha','Obras','Equipos','Jardineras','Bonsáis','Bodega','Entregas']
 const fichas=()=>productos.concat(discos).map(p=>{
  const q={...p,...(p.id==='tierra'&&c().tierra?{bloqueada:true,razon:'Ya tienes sustrato ilimitado'}:{}),categoria:['cuadro','adorno'].includes(p.id)?'Equipos':'Insumos'}
  if(p.id==='kit'&&ctx.juego.leer().vivero.medio?.martillo)Object.assign(q,{precio:116230,detalle:'Tablas y clavos · Ya tienes martillo'})
  return q
 })
 function entrega(q){
  if(!q)return ''
  const e=ctx.juego.leer()
  if(e.reparto?.dia===e.dia)return 'Q-Express · Mañana'
  if(!e.vivero.regalo&&!c()[q.id]&&['meson','bandeja','tierra','discos'].includes(q.id))return 'Primer reparto'
  return plazo(q)?plazo(q)/60+' min de preparación':'Q-Express · Hoy'
 }
 function avisar(s){mensaje=s;dibujar()}
 function zona(id,x,y,w,h,fn){zonas.push({id,x,y,w,h,fn})}
 function parrafo(s,x,y,n,w,alto,max=3,color=tinta){
  b.font=n+'px Arial, FlorSC, "Liberation Sans", sans-serif'
  const lineas=ajustarLineas(b,traducir(String(s||'')),w,max)
  lineas.forEach((l,i)=>texto(l,x,y+i*alto,n,color,'',w))
 }
 function nombre(t,x,y,n,w){
  t=traducir(t)
  b.font='bold '+n+'px Georgia, FlorSC, "Liberation Serif", serif'
  const idx=t.lastIndexOf(' ',Math.ceil(t.length*.62))
  if(b.measureText(t).width>w*1.15&&idx>0){
   texto(t.slice(0,idx),x,y,n-2,tinta,'bold serif',w)
   texto(t.slice(idx+1),x,y+n-2,n-2,tinta,'bold serif',w)
  }else texto(t,x,y+n*.38,n,tinta,'bold serif',w)
 }
 
 function caja(x,y,w,h,color,r=0){
  b.beginPath();b.roundRect(x,y,w,h,r);b.fillStyle=color;b.fill()
 }
 function texto(t,x,y,n=23,color=tinta,peso='',w=1200,alinear='left'){
  if(seccion==='Locales'||seccion==='Archivo'){
   b.save();b.translate(x,y);b.scale(1,escalaY)
   rotulo(b,String(t),0,0,Math.round(n*.94),color,peso.includes('bold')?700:400,w,alinear,peso.includes('serif'))
   b.restore()
   return
  }
  b.textAlign=alinear;b.textBaseline='middle'
  b.font=(peso.includes('serif')?peso.replace('serif','')+' '+n+'px Georgia, FlorSC, "Liberation Serif", serif':peso+' '+n+'px Arial, FlorSC, "Liberation Sans", sans-serif')
  b.fillStyle=color;b.fillText(traducir(String(t)),x,y,w)
 }
 function boton(id,label,x,y,w,h,fn,bg=tinta,fg=papel,size=22){
  const sobre=fn&&encima===id
  caja(x,y,w,h,sobre?(seccion==='Locales'?'#27694e':bg===teja?'#903a26':teja):bg,seccion==='Locales'?10:5)
  texto(label,x+w/2,y+h/2+1,size,sobre?papel:fg,'bold',w-16,'center')
  if(fn)zona(id,x,y,w,h,fn)
 }
 function variar(){p().linea=((p().linea||0)+1)%cierres.length;ctx.sonido('hoja');dibujar()}
 function cerrar(){
  if(correo){p().correo=true;ctx.guardar()}
  ocultar();ctx.sonido('volver');acciones.cerrar()
 }
 function abrir(seVeCorreo){
  chat.invalidar();surtido=null
  visible=true;correo=seVeCorreo;restablecer('Insumos');encima=''
  escritorio.iniciar()
  dibujar()
 }
 function pantallaCorreo(volver){
  respuestaAutomatica(panel,cierres[p().linea||0],variar,guardarCorreo,volver)
 }
 function guardarCorreo(){
  if(correo)return cerrar()
  ctx.guardar();escritorio.abrir('')
 }
 function ocultar(){
  campoTienda?.blur()
  guia.hidden=true;wiki.salir();buzon.salir();escritorio.ocultar()
  bolsa=visible=buscando=sucia=comparando=false;arrastre=ancla=null
  surtido=null;ruedaPendiente=cambioFoco=false;ultimoFoco=''
  estudio.quitar()
 }
 // La cesta puede quedar abierta al alternar entre aplicaciones. Conserva
 // por separado el catálogo desde el que se llegó a ella.
 let navegacion,ultimoCatalogo,grupoBonsai=0
 const vistaWeb=()=>({grupoBonsai,grilla,offset,regreso,compatibles,seccion,desde,busqueda,elegido,cantidad,orden,filtro,prueba,foto,comparando})
 function guardarWeb(){
  navegacion=vistaWeb()
  buscando=false;arrastre=null
 }
 function restaurarWeb(vista=navegacion){
  if(!vista)return false
  bolsa=false;buscando=false
  ;({grupoBonsai,grilla,offset,regreso,compatibles,seccion,desde,busqueda,elegido,cantidad,orden,filtro,prueba,foto,comparando}=vista)
  mensaje='';dibujar()
  return true
 }
 function volverAlCatalogo(){
  if(!ultimoCatalogo)return ir('Destacados')
  restaurarWeb({...ultimoCatalogo,cantidad:1})
 }
 function restablecer(sec){
  grupoBonsai=0
  regreso=null;offset=0;bolsa=grilla=compatibles=false;seccion=sec;orden=filtro=desde=elegido=0;cantidad=1;prueba=-1;foto=comparando=false
  buscando=false;mensaje=busqueda='';arrastre=null
 }
 function cambiar(sec,destino,restaurar=false){
  if(productosActivos())ultimoCatalogo=vistaWeb()
  restablecer(sec)
  if(['Destacados','Hoy','Semana'].includes(sec))grilla=true
  if(sec==='Correo')buzon.iniciar(restaurar)
  if(sec==='Plantipedia')return wiki.iniciar(destino)
  if(sec==='Mascotas'&&!restaurar)mascotas.iniciar()
  if(sec==='Locales'&&!restaurar)locales.iniciar()
  if(sec==='Cata')chat.iniciar(restaurar)
  if(sec==='Semillas'&&destino){
   surtido=null;variedades[destino]=0
   const i=ordenar(ctx.juego.leer()).findIndex(q=>q.clave===destino)
   if(i>=0)elegido=desde=i
  }
  ctx.sonido('hoja');dibujar()
 }
 function escoger(i){
  elegido=Math.max(0,Math.min(lista.length-1,i))
  desde=Math.min(desde,elegido)
  if(elegido>desde+4)desde=elegido-4
  prueba=-1;cantidad=1;mensaje='';foto=comparando=false;arrastre=null
  dibujar()
 }
 function agrupar(){
  const grupos=new Map()
  for(const q of carro){
   if(!grupos.has(q.id))grupos.set(q.id,{...q,n:0})
   grupos.get(q.id).n++
  }
  return [...grupos.values()]
 }
 function sacar(q){
  const n=carro.findIndex(a=>a.id===q.id)
  if(n>=0)carro.splice(n,1)
  chat.invalidar()
  mensaje='';if(seccion==='Cesta')desde=Math.min(desde,Math.max(0,agrupar().length-6))
  ctx.sonido('hoja');dibujar()
 }
 function agregar(prod,n=1,directa=false,mostrar=false){
  if(!prod)return
  if(falta(prod))return avisar(falta(prod))
  if(unico(prod)&&sumados(prod))return cambiar('Cesta')
  if(equipoCompost(prod.id)&&carro.some(p=>equipoCompost(p.id)))return avisar('Hay una sola base. Retira la otra compostera de la cesta para cambiar de modelo.')
  if(carro.length+n>limitePedido)return avisar('La cesta admite '+limitePedido+' artículos. Confirma el pedido o retira una unidad.')
  chat.invalidar()
  omitidos.delete(prod.id)
  for(let i=0;i<n;i++)carro.push(prod)
  if(carro.length+Number(!!c().meson)+Number(!!c().bandeja)+Number(!!(c().tierra||c().discos))>=2&&!listo(c()))acciones.llamar()
  cantidad=1;mensaje='';ctx.sonido('hoja')
  if((directa||carro.length===limitePedido)&&seccion!=='Cesta')cambiar('Cesta')
  else if(mostrar&&seccion!=='Cesta')abrirBolsa()
  else dibujar()
 }
 function trio(conDiscos=false){
  if(kitPedido())return avisar('Ya pediste los tres insumos iniciales.')
  const medio=conDiscos?discos:productos[2]
  const necesarios=productos.slice(0,2).filter(q=>!comprado(q)&&!sumados(q))
  if(!comprado(discos)&&!comprado(productos[2])&&!sumados(medio))necesarios.push(medio)
  const anteriores=carro.filter(q=>q.id!==(conDiscos?'tierra':'discos'))
  if(anteriores.length+necesarios.length>limitePedido)return avisar('Deja espacio en la cesta para el primer pedido.')
  carro=anteriores
  for(const q of necesarios)agregar(q)
  if(seccion!=='Cesta')cambiar('Cesta')
  else dibujar()
 }
 function confirmar(){
  if(ultimaFecha!==ctx.juego.leer().dia)return avisar('Cambió el día. Revisa el total actualizado antes de confirmar.')
  if(!carro.length)return avisar('Primero agrega a la cesta los artículos que vas a pedir.')
  const compra=seleccionados()
  if(!compra.length)return avisar('Selecciona los artículos del pedido.')
  mensaje=pagar(ctx,compra,total())
  if(mensaje){ctx.sonido('error');dibujar();return}
  chat.invalidar()
  surtido=null;carro=carro.filter(q=>omitidos.has(q.id));omitidos.clear();bolsa=false
  ctx.sonido('monedas');acciones.recibir()
  if(!listo(c()))ctx.avisar(ctx.ultimoPedido)
  if(seccion==='Cesta')return volverAlCatalogo()
  cantidad=1
  dibujar()
 }
 let campoTienda
 function buscar(){
  if(seccion!=='Buscar')cambiar('Buscar')
  buscando=true;desde=elegido=0;mensaje='';dibujar()
  // El IME necesita un campo nativo para componer y confirmar el pinyin.
  if(idioma()!=='zh-CN'||typeof document==='undefined')return
  if(!campoTienda){
   campoTienda=document.createElement('input')
   campoTienda.type='search';campoTienda.maxLength=36
   campoTienda.setAttribute('aria-label','搜索商品')
   campoTienda.style.cssText='position:fixed;top:20%;left:35%;width:1px;opacity:0;pointer-events:none'
   campoTienda.tabIndex=-1
   campoTienda.oninput=()=>{
    if(!buscando)return
    busqueda=campoTienda.value;desde=elegido=0;prueba=-1;cantidad=1;dibujar()
   }
   campoTienda.onblur=()=>{buscando=false;sucia=true}
   document.body.append(campoTienda)
  }
  campoTienda.value=busqueda
  campoTienda.focus({preventScroll:true})
 }
 function mover(dir,e){
  if(correo||!dir||!escritorio.app||escritorio.app==='Entrar')return
  const punto=e&&escritorio.punto(pc.cursor(e,ctx.camera,ctx.canvas))
  if(e&&!punto)return
  if(bolsa){paginaBolsa+=Math.sign(dir);ruedaPendiente=sucia=true;return}
  if(grilla)return desplazar(dir,true)
  if(seccion==='Cata')return chat.mover(dir)
  if(seccion==='Correo')return buzon.mover(dir)
  if(wikiActiva())return wiki.mover(dir,punto)
  if(seccion==='Mascotas')return mascotas.mover(dir)
  if(productosActivos()&&punto&&enVisor(...punto)&&!foto&&!comparando){
   zoomRueda-=dir*.14;return
  }
  if(productosActivos()&&lista.length)return escoger(elegido+dir)
  desde=Math.max(0,Math.min(lista.length-lineas(),desde+dir))
  dibujar()
 }
 const portada=escaparate({b,caja,zona,sobre:()=>encima,invalidar(){sucia=true},ir,ver,buscar,
  cesta:()=>{if(seccion==='Cesta')return;abrirBolsa()},agregar:q=>agregar(q,1,false,true),falta,
  favorito:k=>favoritos().has(k),guardar:k=>{
   const f=favoritos()
   if(f.has(k))f.delete(k);else f.add(k)
   try{localStorage.setItem(claveFav,JSON.stringify([...f]))}catch{}
   dibujar()
  }})
 let claveFav,guardados
 function favoritos(){
  const clave='invernadero.casa.favoritos.'+ctx.juego.leer().id
  if(clave!==claveFav){
   claveFav=clave
   try{guardados=new Set(JSON.parse(localStorage.getItem(clave)||'[]'))}catch{guardados=new Set()}
  }
  return guardados
 }
 let grilla=false,offset=0,regreso=null,bolsa=false,paginaBolsa=0,omitidos=new Set(),ultimaFecha
 const seleccionados=()=>carro.filter(q=>!omitidos.has(q.id))
 const resumen=(items=seleccionados())=>cotizar(items,promociones(ctx.juego.leer()))
 const destacado=()=>seccion==='Destacados'
 function ir(sec){
  if(['Bodega','Entregas','Cesta'].includes(sec))return cambiar(sec)
  restablecer(sec)
  grilla=true;offset=0;regreso=null
  ctx.sonido('hoja');dibujar()
 }
 function ver(q){
  const vista=vistaWeb()
  let cat=q.clave?'Semillas':q.categoria
  if(cat==='Jardineras'){
   modoJardin=q.maceta==null?1:q.panel==null?0:2
   if(q.panel!=null)celosia=q.panel
  }
  if(cat==='Aéreas'){
   muro=aereas[q.i].pared
   receta={...inicial}
   for(const k of Object.keys(inicial))receta[k]=q[k]
  }
  restablecer(cat);regreso=vista
  const pos=ordenar(ctx.juego.leer()).findIndex(l=>l.id===q.id)
  elegido=Math.max(0,pos);desde=Math.max(0,elegido-2)
  ctx.sonido('hoja');dibujar()
 }
 function desplazar(d,diferir=false){
  const paso=destacado()?5:10,n=Math.ceil(lista.length/paso)
  if(n<=1)return
  offset=((Math.floor(offset/paso)+Math.sign(d)+n)%n)*paso
  if(diferir){ruedaPendiente=sucia=true}
  else dibujar()
 }
 // El surtido de una vista sólo depende de la campaña y las variantes.
 // Selección, desplazamiento y resaltado no lo modifican.
 let surtido,ruedaPendiente=false,ultimoFoco='',cambioFoco=false
 function catalogoActual(e){
  if(surtido?.estado===e&&surtido.dia===e.dia&&surtido.revision===e.revision)return surtido
  const todos=[...fichas(),...ofertas(ctx),...semillas(e,'',variedades),
   ...jardineras.map(m=>jardin(m.i,null)),...paneles.map(t=>jardin(null,t.i)),
   ...aereas.filter(a=>incluyeAerea(a.i)).map(a=>producto(a.i))]
  const porRef=new Map(todos.map(q=>[referencia(q),q]))
  return surtido={estado:e,dia:e.dia,revision:e.revision,todos,porRef}
 }
 function mostrarCatalogo(e,parcial){
  const promos=promociones(e),p=promos[seccion==='Hoy'?0:1]
  const {todos,porRef}=catalogoActual(e)
  if(!parcial){
  let datos=todos
  if(destacado()){
   const escoger=p=>todos.filter(q=>incluye(p,q)&&!falta(q))
   const delDia=escoger(promos[0]),semana=escoger(promos[1])
   const base=['greda0','tierra','O021','a0','j0','X001','bandeja','O002','foco.panel','coco','trenza0','O001','salud.carro','discos','kit','cosechera.azul','F030','F061'].map(k=>porRef.get(k))
   datos=[...new Set([delDia[0],base[0],semana[0],base[1],base[3],...semana,...delDia,...base].filter(Boolean))]
  }else if(seccion==='Hoy'||seccion==='Semana'){
   datos=todos.filter(q=>incluye(p,q)).sort((a,b)=>Number(!!falta(a))-Number(!!falta(b)))
  }else if(seccion==='Favoritos')datos=todos.filter(q=>favoritos().has(referencia(q)))
  else if(seccion!=='Todo')datos=todos.filter(q=>q.clave?seccion==='Semillas':q.categoria===seccion)
  if(seccion==='Bonsáis'&&grupoBonsai){
   const clases=['','planton','arbol','maceta']
   datos=datos.filter(q=>grupoBonsai===4?!clases.includes(q.clase):q.clase===clases[grupoBonsai])
  }
  lista=ordenar(e,datos)
  if(offset>=lista.length)offset=0
  }
  portada.catalogo({grupoBonsai,cambiarGrupo:n=>{grupoBonsai=n;offset=0;dibujar()},sec:seccion,lista,todos,offset,promos,girar:desplazar,kit:kitPedido(),trio,
   ordenar:n=>{if(n===1)orden=(orden+1)%ordenes.length;else filtro=(filtro+1)%filtros.length;offset=0;dibujar()},
   orden:'Orden · '+ordenes[orden],filtro:'Ver · '+filtros[filtro],anterior:()=>ir('Destacados')})
 }
 function abrirBolsa(){
  bolsa=true;paginaBolsa=Math.max(0,agrupar().length-4)
  buscando=false;arrastre=null;dibujar()
 }
 function ocultarBolsa(){bolsa=false;dibujar()}
 function linea(q,i,x,y,w,mini){
  const id=q.id,off=omitidos.has(id),h=mini?99:69
  const col=off?oliva:tinta
  caja(x,y,w,1,'#dce7df')
  caja(x,y+h/2-11,22,22,off?'#c3d0c4':tinta,5)
  if(off)caja(x+2,y+h/2-9,18,18,blanco,4);else portada.icono('check',x+11,y+h/2,18,blanco)
  zona('marcar'+i,x-6,y+5,36,h-10,()=>{if(off)omitidos.delete(id);else omitidos.add(id);dibujar()})
  portada.imagen(referencia(q),x+32,y+4,60,h-9)
  texto(q.nombre,x+101,y+21,20,col,'bold',mini?w-234:270)
  const detalle=q.formas?.[q.variante]||q.detalle?.split(' · ')[0]||entrega(q)
  texto(detalle,x+101,y+46,17,oliva,'',mini?w-234:248)
  const bx=x+(mini?102:369),by=y+(mini?59:14)
  boton('menos'+i,'−',bx,by,39,36,q.n>1?()=>sacar(q):null,arena,q.n>1?tinta:oliva,23)
  texto(q.n,bx+62,by+19,20,tinta,'bold',40,'center')
  if(!unico(q))boton('mas'+i,'+',bx+86,by,39,36,carro.length<8?()=>agregar(q):null,arena,tinta,23)
  texto(peso(q.precio*q.n),x+w-5,y+23,21,col,'bold',mini?123:160,'right')
  if(q.n>1)texto(peso(q.precio)+' c/u',x+w-5,y+47,16,oliva,'',124,'right')
  const tx=mini?x+w-19:x+539,ty=mini?y+76:y+33
  portada.icono('trash',tx,ty,22,encima==='eliminar'+i?teja:tinta)
  zona('eliminar'+i,tx-21,ty-19,42,39,()=>{carro=carro.filter(p=>p.id!==id);omitidos.delete(id);mensaje='';dibujar()})
 }
 function totales(e,x,y,w){
  const {subtotal,ahorro,total,aplicadas}=resumen()
  const fila=(k,n,dy,grande=false,c=tinta)=>{
   texto(k,x,y+dy,grande?24:18,c,grande?'bold':'',w*.59)
   texto(n,x+w,y+dy,grande?27:19,c,'bold',w*.40,'right')
  }
  fila('Productos ('+seleccionados().length+')',peso(subtotal),0)
  aplicadas.forEach((a,i)=>fila(a.titulo,'−'+peso(a.ahorro),31+29*i,false,'#1c7546'))
  if(!ahorro)fila('Despacho Q-Express','Sin costo',32)
  caja(x,y+80,w,1,'#ccded0')
  fila('Total',peso(total),106,true)
  if(!bolsa)fila('Saldo final',peso(e.saldo-total),149,false,e.saldo<total?teja:tinta)
 }
 function lateral(e){
  const items=agrupar()
  paginaBolsa=Math.max(0,Math.min(items.length-4,paginaBolsa))
  caja(0,0,1260,750,'#10291f73');caja(736,0,524,750,blanco)
  zonas=[];zona('fondo',0,0,736,750,ocultarBolsa)
  texto('Tu cesta ('+carro.length+')',762,40,30,tinta,'bold')
  texto(carro.length+' de 8 artículos',762,79,18,oliva,'bold')
  portada.accion('cerrarBolsa','×',1192,16,48,45,ocultarBolsa)
  if(items.length>4)for(const d of [-1,1])portada.accion('desplazar'+d,d<0?'↑':'↓',1040+d*30,55,52,39,()=>{paginaBolsa+=d;dibujar()})
  items.slice(paginaBolsa,paginaBolsa+4).forEach((q,i)=>linea(q,i,760,103+i*100,476,true))
  if(!items.length)texto('Tu cesta está vacía.',761,195,23,oliva)
  caja(760,510,476,1,arena);totales(e,760,538,476)
  portada.accion('seguirBolsa','Seguir comprando',756,677,238,53,ocultarBolsa)
  portada.accion('irCesta','Ir a la cesta  →',1006,677,230,53,()=>cambiar('Cesta'),true)
 }
 function cesta(e){
  lista=agrupar()
  desde=Math.max(0,Math.min(desde,lista.length-6))
  caja(24,163,785,507,blanco,16)
  texto('Tu cesta',49,205,36,tinta,'bold serif')
  texto(carro.length+' de '+limitePedido+' artículos',579,205,20,oliva,'bold',180,'right')
  if(lista.length>6){
   boton('arriba','↑',649,183,57,44,()=>mover(-6),arena,tinta,23)
   boton('abajo','↓',715,183,57,44,()=>mover(6),arena,tinta,23)
  }
  if(!lista.length)texto('Todavía no agregas productos.',60,306,27,oliva,'italic serif')
  lista.slice(desde,desde+6).forEach((q,i)=>linea(q,i,48,243+i*69,727,false))
  caja(827,163,405,507,blanco,16)
  texto('Resumen de la compra',854,205,29,tinta,'bold',355)
  totales(e,854,254,350)
  parrafo(e.reparto?.dia===e.dia?'Q-Express ya pasó hoy. El pedido llegará mañana.':'Q-Express pasa una vez al día por la vereda de tu florería.',854,453,20,342,24,2)
  portada.accion('seguir','Seguir comprando',852,514,355,51,volverAlCatalogo)
  if(seleccionados().length)portada.accion('pagar','Enter   Confirmar pedido',852,581,355,62,confirmar,true)
  else texto('Selecciona artículos para continuar',1028,607,20,oliva,'bold',345,'center')
 }


 function pie(e){
  const popular=tendencias(e).slice(0,3).map(f=>f.nombre).join('   ·   ')
  const consejo=seccion==='Cesta'&&carro.length===limitePedido?'Cesta llena. Confirma el pedido para seguir comprando.':
    !kitPedido()?'Primera siembra   ·   Necesitas mesón, bandeja y sustrato o discos.':
    seccion==='Entregas'?'Devoluciones sin abrir · Cajas en la vereda y sobres en el buzón de Cata.':
    seccion==='Bodega'?'Las existencias pertenecen a esta sucursal.':'En demanda   ·   '+popular
  caja(0,696,1260,54,mensaje?'#923a28':'#e2ebe4')
  if(!mensaje&&seccion==='Jardineras'){
   ;['Solo maceta','Solo panel','Con panel'].forEach((label,i)=>boton('modoJardin'+i,label,22+i*156,704,148,39,()=>{
    modoJardin=i;restablecer('Jardineras');dibujar()
   },i===modoJardin?tinta:blanco,i===modoJardin?papel:tinta,19))
   boton('trepadoras','Ver trepadoras',496,704,178,39,()=>{
    restablecer('Semillas');compatibles='jardin';dibujar()
   },blanco,tinta,19)
   boton('colgarEnPanel','Macetas para colgar',686,704,240,39,()=>{
    receta.u=2;muro=false;cambiar('Aéreas')
   },blanco,tinta,19)
  }else if(!mensaje&&seccion==='Aéreas'){
   boton('especies','Ver plantas compatibles',22,704,263,39,()=>{
    restablecer('Semillas');compatibles=true;dibujar()
   },tinta,papel,19)
   texto(receta.u===2?'Para colgar en un panel, busca el recambio en la rueda · Jardineras':muro?'Semiaéreas   ·   Suculentas y colgantes en pared lateral':'Techo   ·   Guías de potus o tallos de cola de burro',306,723,20,tinta,'bold',670)
  }else if(!mensaje&&seccion==='Semillas'&&compatibles==='jardin'){
   boton('regresar','‹   Volver a Jardineras',22,704,242,39,()=>cambiar('Jardineras'),tinta,papel,19)
   texto('Trepadoras para paneles · Con tijeras, apunta a un tramo y pulsa E.',282,723,20,tinta,'bold',702)
  }else if(!mensaje&&seccion==='Semillas'&&compatibles){
   boton('regresar','‹   Volver a Aéreas',22,704,224,39,()=>cambiar('Aéreas'),tinta,papel,19)
   texto(muro?'Para soportes de pared':'Para macetas de techo',275,723,20,tinta,'bold',456)
   boton('todas','Ver todas las especies',743,704,233,39,()=>cambiar('Semillas'),blanco,tinta,19)
  }else if(!mensaje&&productosActivos()&&kitPedido()){
   boton('orden','Orden · '+ordenes[orden],22,704,183,39,()=>{orden=(orden+1)%ordenes.length;escoger(0)},papel,tinta,19)
   boton('filtro','Ver · '+filtros[filtro],215,704,187,39,()=>{filtro=(filtro+1)%filtros.length;escoger(0)},filtro?tinta:papel,filtro?papel:tinta,19)
   const q=seleccion()
   const igual=ancla&&ancla.q.id===q?.id
   if(q)boton('comparar',!ancla?'Fijar para comparar':igual?'Quitar referencia':comparando?'Volver al visor':'Comparar con '+ancla.q.nombre,412,704,279,39,()=>{
    if(!estudio.listo)return
    if(igual){ancla=null;comparando=false}
    else if(ancla)comparando=!comparando
    else{
     const lienzo=document.createElement('canvas')
     lienzo.width=estudio.estudio.width;lienzo.height=estudio.estudio.height
     lienzo.getContext('2d').drawImage(estudio.estudio,0,0)
     ancla={q,lienzo,tam:estudio.tamanio||medidas(q)}
    }
    dibujar()
   },ancla?tinta:papel,ancla?papel:tinta,19)
   if(ancla&&!igual)boton('quitarComparacion','Quitar referencia',714,704,257,39,()=>{ancla=null;comparando=false;dibujar()},papel,teja,19)
   else{
    const promo=q&&promociones(e).find(p=>incluye(p,q))
    if(promo)portada.accion('fichaPromo',promo.etiqueta+' →',707,704,284,38,()=>ir(promo.hasta===promo.desde?'Hoy':'Semana'))
    else texto('En demanda · '+popular.split('   ·   ')[0],711,723,19,tinta,'bold',279)
   }
  }else texto(mensaje||consejo,27,724,21,mensaje?papel:tinta,'bold',963)
  texto(carro.length?'Cesta · '+peso(total()):'Día '+e.dia,1230,724,20,mensaje?papel:tinta,'bold',230,'right')
 }
 function existencias(q,e){
  if(q.categoria==='Bonsáis')return existenciasBonsai(e.vivero,q)
  if(q.categoria==='Jardineras')return (e.vivero.jardineras||[]).filter(f=>f.maceta===q.maceta&&f.panel===q.panel).length
  if(q.clave)return e.vivero.lotes[q.id]||0
  const mac=q.id.startsWith('maceta.')&&porId.get(q.id.slice(7))
  if(mac)return macetas.reduce((n,p)=>n+(p.tipo===mac.tipo&&p.v===mac.v&&c()['maceta.'+p.id]||0),0)
  return c()[q.id]||0
 }
 let receta={...inicial},muro=false,compatibles=false
 function armar(q){
  const p=aereas[q.i]
  caja(870,160,365,435,blanco,5)
  for(const [j,tipo] of ['Techo','Pared'].entries()){
   const t=tipo+' · '+soportes(!!j).length
   const activa=!!j===muro
   boton('tipo'+j,t,882+j*173,171,166,40,()=>{muro=!!j;escoger(0)},activa?tinta:arena,activa?papel:tinta,19)
  }
  texto(p.nombre,885,239,25,tinta,'bold serif',328)
  texto(p.material+'   ·   '+(p.n===3?'Triple':'Individual')+'   ·   Ø '+Math.round(p.r*200)+' cm',885,268,18,oliva,'',329)
  const filas=[['u','Pedido',modos],['c','Cuerda',cuerdas.map(x=>x.nombre)],['b','Trenza',trenzas],['a','Argolla',anillos],['m','Material',metales],['d','Diámetro',diametros.map(x=>x+' cm')]]
  filas.forEach(([k,label,valores],i)=>{
   if(i&&q.u===2)return
   const y=289+i*43
   const cambiarValor=n=>{
    receta[k]=(receta[k]+n+valores.length)%valores.length
    mensaje='';ctx.sonido('hoja');dibujar()
   }
   texto(label,884,y+18,17,oliva,'bold',83)
   for(const d of [-1,1])boton(k+d,d<0?'‹':'›',d<0?970:1191,y,34,36,()=>cambiarValor(d),arena,tinta,25)
   texto(valores[q[k]],1098,y+18,17,tinta,'bold',176,'center')
   zona('valor'+k,1006,y,182,36,()=>cambiarValor(k==='c'?10:1))
  })
  if(q.u===2)parrafo('Para un colgante vacío de la misma forma. Apunta al soporte y pulsa E para encajar la maceta.',888,366,21,319,31,4)
  texto(q.u===2?'Recambio · Serie '+p.forma:'Cuerda '+(q.c+1)+'/50   ·   Argolla '+(q.a+1)+'/10',885,568,18,teja,'bold',329)
 }
 let modoJardin=2,celosia=0
 function cargar(e){
  if(seccion==='Jardineras')return modoJardin===1?paneles.map(p=>jardin(null,p.i)):
   jardineras.map(m=>jardin(m.i,modoJardin===2?celosia:null))
  if(seccion==='Aéreas')return soportes(muro).map(p=>producto(p.i,receta))
  if(seccion==='Semillas')return semillas(e,'',variedades).filter(q=>compatibles==='jardin'?trepa(q.clave):!compatibles||compatible(muro?30:0,q.clave))
  const base=fichas(),extra=ofertas(ctx,seccion==='Bodega')
  if(seccion==='Bodega'){
   const inventario=[...base,...extra].filter(q=>existencias(q,e)||q.razon?.includes('instalad'))
   const stock={}
   for(const [id,n] of Object.entries(e.vivero.lotes)){
    if(!n)continue
    const [clave,variante]=id.split('-')
    stock[clave]??=Number(variante)
   }
   return inventario.concat(semillas(e,'',{...stock,...variedades},true).filter(q=>q.clave in stock))
  }
  if(seccion==='Buscar'){
   const q=filtrar(busqueda.trim())
   const todo=base.concat(extra,jardineras.map(m=>jardin(m.i,null)),paneles.map(p=>jardin(null,p.i))).filter(a=>filtrar([a.id,a.nombre,a.categoria,a.detalle,ingles(a.nombre),ingles(a.categoria),ingles(a.detalle),chino(a.nombre),chino(a.categoria),chino(a.detalle)].join(' ')).includes(q))
   const a=soportes(false).concat(soportes(true)).map(t=>producto(t.i)).filter(p=>filtrar([p.nombre,p.detalle,ingles(p.nombre),ingles(p.detalle),chino(p.nombre),chino(p.detalle)].join(' ')).includes(q))
   return todo.concat(a,semillas(e,q,variedades))
  }
  return base.concat(extra).filter(q=>q.categoria===seccion)
 }
 function ordenar(e,datos=cargar(e)){
  if(filtro){
   const elegidos=filtro===2?seleccionados():null
   datos=datos.filter(q=>!falta(q)&&(!elegidos||resumen([...elegidos,q]).total<=e.saldo))
  }
  if(orden===1||orden===2){
   const ofertas=promociones(e),precios=new Map(datos.map(q=>[q,cotizar([q],ofertas).total]))
   datos=datos.slice().sort((a,b)=>(precios.get(a)-precios.get(b))*(orden===1?1:-1))
  }
  if(orden===3)datos=datos.slice().sort((a,b)=>traducir(a.nombre).localeCompare(traducir(b.nombre),idioma()))
  return datos
 }
 function estante(){
  caja(22,160,295,435,blanco,5)
  caja(35,213,267,2,arena)
  const n=lista.length
  const paginar=n>5
  if(regreso)portada.accion('regresarLista','‹  Volver',35,169,151,38,()=>restaurarWeb(regreso))
  else texto(seccion==='Buscar'?'Resultados':seccion,40,188,26,tinta,'bold serif',paginar?151:200)
  if(paginar){
   boton('prev','↑',206,169,42,38,()=>escoger(elegido-5),arena,tinta)
   boton('next','↓',257,169,42,38,()=>escoger(elegido+5),arena,tinta)
  }else texto(n,295,188,21,oliva,'bold',50,'right')
  lista.slice(desde,desde+5).forEach((q,i)=>{
   const y=219+i*74,activa=elegido===desde+i,marcada=sumados(q)
   if(i)caja(40,y-3,258,1,arena)
   if(activa||encima==='lista'+i)caja(28,y,280,68,activa?'#dcebe1':'#eff4ef',3)
   if(activa)caja(28,y,5,68,tinta,2)
   texto(q.nombre,45,y+21,21,tinta,'bold',250)
   const info=marcada?'En cesta × '+marcada:q.nivel?'Nivel '+q.nivel:seccion==='Bodega'?q.categoria:q.categoria==='Aéreas'?(aereas[q.i].n===3?'Triple':'Individual'):''
   texto(peso(resumen([q]).total),45,y+48,20,tinta,'',124)
   texto(info,294,y+48,18,marcada?teja:oliva,'',124,'right')
   zona('lista'+i,28,y,280,68,()=>escoger(desde+i))
  })
  if(n>5){
   caja(311,219,3,363,'#c7cbb6',2)
   caja(310,219+Math.round(305*desde/(n-5)),5,58,oliva,3)
  }
 }
 function alternar(){foto=!foto;arrastre=null;dibujar()}
 const enVisor=(x,y)=>x>=337&&x<=851&&y>=159&&y<=593
 function galeria(q){
  const plantines=misPlantas(),v=prueba<0?null:plantines[prueba]
  estudio.preparar(q,v,foto,true)
  if(comparando&&ancla&&ancla.q.id!==q.id&&estudio.listo){
   caja(337,160,514,435,blanco,5)
   for(const [i,item] of [ancla,{q,lienzo:estudio.estudio,tam:estudio.tamanio||medidas(q)}].entries()){
    const x=351+245*i
    texto(i?'ELEGIDO':'REFERENCIA',x+11,193,17,oliva,'bold',211)
    b.drawImage(item.lienzo,x,216,234,197)
    texto(item.q.nombre,x+8,440,22,tinta,'bold serif',216)
    texto(item.q.formas?.[item.q.variante]||item.tam||item.q.categoria,x+8,473,17,oliva,'',216)
    texto(peso(resumen([item.q]).total),x+8,507,25,teja,'bold',216)
   }
   boton('salirComparar','Volver al visor',355,536,475,41,()=>{comparando=false;dibujar()},arena,tinta,20)
   return
  }
  const x=337,y=160,w=514,h=435
  b.save();b.beginPath();b.roundRect(x,y,w,h,5);b.clip()
  if(estudio.listo&&(!foto||estudio.fotoLista))b.drawImage(foto?estudio.foto:estudio.estudio,x,y,w,h)
  else{
   caja(x,y,w,h,blanco)
   portada.imagen(referencia(q),x+63,y+57,w-126,h-136)
   texto(estudio.fallo||foto&&estudio.errorFoto?'Vista no disponible':foto?'Preparando foto…':'Preparando vista 3D…',x+w/2,501,18,oliva,'',340,'center')
  }
  b.restore()
  if(!foto){
   zona('modelo',x,y,w,h,()=>{})
   boton('menosZoom','−',791,220,44,43,()=>{estudio.aumentar(-.17);dibujar()},blanco,tinta,26)
   boton('masZoom','+',791,169,44,43,()=>{estudio.aumentar(.17);dibujar()},blanco,tinta,26)
   boton('base','Centrar',748,539,86,41,()=>{estudio.base();dibujar()},blanco,tinta,20)
   caja(351,547,107,34,blanco,8)
   texto(estudio.medida,405,564,18,tinta,'bold',90,'center')
   caja(366,542,77,2,tinta);caja(366,538,2,10,tinta);caja(441,538,2,10,tinta)
  }
  boton('alterna',foto?'Ver en 3D':'Ver foto',350,172,133,45,alternar,tinta,papel,21)
  if(estudio.listo){
   const a=354,borde=227
   caja(a-3,borde-3,99,84,blanco,5)
   if(foto||estudio.fotoLista)b.drawImage(foto?estudio.estudio:estudio.foto,a,borde,93,78)
   else portada.imagen(referencia(q),a,borde,93,78)
   zona('mini',a,borde,93,78,alternar)
  }
  if(!foto){
   const mac=porSku.get(skuModelo(q))
   if(mac?.familia==='Maceteros'&&mac.tipo!=='juego'&&plantines.length){
    boton('probar',v?'#'+v.id+' '+porClave.get(v.clave).nombre+'  ↻':'Probar mi planta',471,539,266,41,()=>{
     prueba=prueba===plantines.length-1?-1:prueba+1;dibujar()
    },blanco,tinta,19)
   }else{
    caja(475,543,255,36,'#ffffffde',4)
    texto('Arrastra para girar',603,561,19,tinta,'bold',237,'center')
   }
  }
 }
 function dato(etiqueta,valor,y,color=tinta){
  texto(etiqueta,897,y,19,oliva,'',113)
  texto(valor,1216,y,20,color,'bold',201,'right')
 }
 function detalle(q,e){
  const f=porClave.get(q.clave),stock=existencias(q,e)
  caja(870,160,368,435,blanco,5)
  texto(f?f.clave+'   /   NIVEL '+q.nivel:(q.categoria||'Equipo').toUpperCase(),897,191,17,oliva,'bold',190)
  texto((elegido+1)+' / '+lista.length,1216,191,18,oliva,'bold',96,'right')
  nombre(q.nombre,896,231,32,321)
  texto(peso(resumen([q]).total),895,307,35,tinta,'bold',157)
  const oferta=promociones(e).find(p=>incluye(p,q))
  if(oferta)portada.accion('detalleOferta',sello(oferta)+'   ·   '+(oferta.hasta===oferta.desde?'Hoy':'Semana'),1060,285,153,39,()=>ir(oferta.hasta===oferta.desde?'Hoy':'Semana'))
  caja(896,338,319,2,arena)
  if(seccion==='Jardineras'){
   const m=jardineras[q.maceta],p=paneles[q.panel]
   const elegir=d=>{celosia=(celosia+d+paneles.length)%paneles.length;mensaje='';dibujar()}
   if(m&&p){
    boton('panelPrev','‹',894,353,43,41,()=>elegir(-1),arena,tinta,28)
    texto(p.nombre+'   '+(celosia+1)+'/20',1055,374,20,tinta,'bold',218,'center')
    boton('panelNext','›',1172,353,43,41,()=>elegir(1),arena,tinta,28)
   }else texto(m?'Hasta 3 plantas':'2 ganchos para macetas',897,373,22,tinta,'bold',318)
   dato(m?'Material':'Trama',m?.material||p.trama,422)
   dato('Medidas',estudio.tamanio||'—',455)
   parrafo(m?'Hasta tres plantas comparten el sustrato. El conjunto se vende con una sola etiqueta.':'Usa un recambio de Aéreas. Elige la maceta en la rueda y apunta a la celosía.',897,490,19,320,23,3)
   texto('Rueda · Jardineras · Interior y vereda',897,571,18,oliva,'bold',320)
  }else if(f){
   const v=comercial(f),r=especies[f.id]
   const mins=s=>Math.round(s/6)/10+' min'
   const t=''+f.formas[q.variante]+' · '+(f.sobre?f.unidades+' semillas':f.inicio)
   if(f.formas.length>1)boton('variar',t+'   ↻',892,350,325,41,()=>{
    surtido=null;variedades[q.clave]=(q.variante+1)%q.formas.length;prueba=-1;cantidad=1;mensaje='';dibujar()
   },arena,tinta,20)
   else texto(t,898,371,21,tinta,'bold',316)
   dato('En bodega',stock+' u.  ·  '+peso(Math.round(q.precio/f.unidades))+' c/u',413)
   dato('Ubicación',rasgos[v.luz]?.nombre||v.luz,446)
   dato('Humedad',f.humedad.join('–')+' %',479)
   dato('Venta viva',mins(f.segundos),512)
   if(r)dato('Cosecha',mins(r.esperas.cosechar),545)
   else dato('Producto',f.producto,545)
   texto(falta(q)||f.latin||v.consejo,896,573,19,q.bloqueada?teja:oliva,'italic serif',319)
  }else{
   parrafo(q.detalle,897,370,22,318,27,3)
   const tam=estudio.tamanio||medidas(q)
   if(tam)dato('Medidas',tam,464)
   else dato('Estado',enViaje(q)?'En viaje':stock?'Recibido':'En catálogo',464)
   dato('En bodega',stock+' u.',500)
   parrafo(falta(q)||q.donde,897,543,21,317,26,2,falta(q)?teja:oliva)
  }
 }
 function cobro(q){
  caja(0,608,1260,88,blanco)
  if(!kitPedido()){
   texto('Primer pedido',25,634,22,tinta,'bold serif',159)
   texto('Kit de siembra',25,666,19,oliva,'',153)
   boton('trio','A   Con saco',191,627,139,52,()=>trio(),miel,tinta,20)
   boton('discos','D   Con discos',339,627,163,52,()=>trio(true),arena,tinta,20)
  }else if(q){
   texto('Entrega',24,636,19,oliva)
   texto(entrega(q),24,666,22,tinta,'bold',228)
   if(!unico(q)){
    boton('menos','−',255,626,48,51,()=>{cantidad=Math.max(1,cantidad-1);dibujar()},arena,tinta,27)
    texto(cantidad,332,651,25,tinta,'bold',52,'center')
    boton('mas','+',360,626,48,51,()=>{cantidad=Math.min(maximo(q),cantidad+1);dibujar()},arena,tinta,26)
   }
  }
  if(q){
   const ocupado=falta(q),agregado=sumados(q)&&unico(q)
   const oferta=promociones(ctx.juego.leer()).find(p=>incluye(p,q))
   if(oferta)zona('verPromo',510,612,185,73,()=>ir(oferta.hasta===oferta.desde?'Hoy':'Semana'))
   texto(oferta?sello(oferta)+' · Hasta el día '+oferta.hasta:'Subtotal',520,635,18,oferta?teja:oliva,'bold',169)
   texto(peso(resumen(Array(cantidad).fill(q)).total),520,665,25,tinta,'bold',167)
   boton('agregar',ocupado?'No disponible':agregado?'Ver cesta':'Agregar a cesta',701,624,196,56,ocupado?null:()=>agregar(q,cantidad,false,true),arena,ocupado?oliva:tinta,21)
  }
  if(carro.length)boton('pagar','Enter   Comprar   '+peso(total()),913,624,320,56,confirmar,teja)
  else if(q)boton('directa','Comprar ahora',913,624,320,56,falta(q)?null:()=>agregar(q,cantidad,true),falta(q)?arena:teja,falta(q)?oliva:papel)
 }
 function entregas(e){
  // La etiqueta identifica el paquete físico. Los sobres de una misma variedad
  // se muestran en una sola línea aunque cada uno conserve su propio sello.
  const paquetes=new Map(),agrupados=new Map()
  for(const [i,p] of (e.envios||[]).entries())for(const a of p.items)paquetes.set(a.numero,i+1)
  for(const q of historial(ctx)){
   const lote=paquetes.get(q.numero)
   const k=lote?lote+'-'+q.id:agrupados.size
   if(!agrupados.has(k))agrupados.set(k,{...q,lote,n:0,cobrado:0,ahorro:0})
   const registro=agrupados.get(k)
   registro.n++;registro.cobrado+=q.precio;registro.ahorro+=(q.precioLista||q.precio)-q.precio
  }
  lista=[...agrupados.values()]
  const catalogo=fichas().concat(ofertas(ctx))
  texto('Entregas',34,193,33,tinta,'bold serif')
  texto('Rueda para revisar el historial',954,193,21,oliva,'',356,'right')
  boton('anterior','↑',1060,164,72,48,()=>mover(-5),arena,tinta,24)
  boton('siguiente','↓',1148,164,72,48,()=>mover(5),arena,tinta,24)
  if(!lista.length)texto('Tus pedidos aparecerán aquí.',35,286,27,oliva,'italic serif')
  lista.slice(desde,desde+5).forEach((q,i)=>{
   const y=226+91*i
   caja(26,y,1209,83,blanco,11)
   const titulo=(q.lote?'Paquete '+q.lote+'   ·   ':'')+q.nombre+(q.n>1?'  × '+q.n:'')
   texto(titulo,47,y+26,24,tinta,'bold',590)
   texto('Día '+q.dia+'   ·   '+q.donde,47,y+58,20,oliva,'',720)
   texto(q.estado,820,y+29,22,q.estado==='En reparto'?teja:tinta,'bold',178)
   texto(q.restante||'',820,y+58,20,oliva,'',178)
   texto(peso(q.cobrado),1208,y+(q.ahorro?27:40),25,tinta,'bold',186,'right')
   if(q.ahorro)texto('Ahorro '+peso(q.ahorro),1208,y+58,17,oliva,'bold',176,'right')
   if(q.estado==='Recibido'||q.estado==='Devuelto'){
    const item=leerJardin(q.id)||decodificar(q.id)||(q.clave?semillas(e,q.clave,{[q.clave]:q.variante}).find(p=>p.id===q.id):catalogo.find(p=>p.id===q.id||(!q.id&&p.nombre===q.nombre)))
    if(item&&(!q.id?.startsWith('aerea.')||incluyeAerea(item.i))&&!falta(item))boton('repetir'+i,'Repetir',657,y+11,128,38,()=>agregar(item,q.n,true),arena,tinta,19)
   }
  })
 }
 // En el notebook los atajos pertenecen a la aplicación abierta, no a
 // los controles reasignables de la cámara de primera persona.
 function sugerencia(){
  if(ctx.tactil||!ctx.prefs?.ayudas||buscando||escritorio.confirmando)return ''
  if(correo)return ''
  if(encima==='modelo'&&productosActivos()&&escritorio.app==='Insumos'&&!foto&&!comparando)
   return raton(ctx.prefs.quieto,'libre')+'Arrastra para girar　·　Rueda para acercar'
  if(p().llamada===1||p().llamada===2)return '<kbd>1</kbd> o <kbd>2</kbd>　Responde a Cata'
  if(p().amiga?.fase==='correo'&&!escritorio.app)return '<kbd>M</kbd> Correo　·　Redactar para Cata'
  if(listo(c())||ctx.juego.leer().vivero.regalo)return ''
  const app=escritorio.app
  if(app==='Entrar')return '<kbd>Enter</kbd> Iniciar sesión'
  if(!app)return '<kbd>Enter</kbd> Abrir Tienda'
  if(app!=='Insumos'&&app!=='Cesta')return ''
  if(seccion==='Cesta'&&carro.length)return '<kbd>Enter</kbd> Confirmar pedido　·　<kbd>Esc</kbd> Revisar la tienda'
  if(!productosActivos()&&seccion!=='Cesta')return ''
  if(kitPedido())return 'Puedes seguir comprando　·　<kbd>Esc</kbd> Salir a buscar el pedido'
  return 'Primer kit　 <kbd>A</kbd> Con sustrato　 <kbd>D</kbd> Con discos de turba'
 }
 function guiar(){
  const texto=sugerencia()
  if(guia.dataset.texto!==texto){
   guia.dataset.texto=texto
   guia.innerHTML=texto&&!texto.startsWith('<svg')?raton(ctx.prefs.quieto,'clic')+'<span>'+texto+'</span>':texto
  }
  guia.hidden=!texto
 }
 // Limitar el repintado al área que dejó el puntero y la que recibe el
 // foco. La hoja y el escritorio conservan intacto el resto de la imagen.
 function refrescarFoco(giro=false){
  if(!escritorio.admiteZonas||correo||seccion==='Entregas'||ultimaFecha!==ctx.juego.leer().dia)return dibujar()
  const ids=[...new Set([ultimoFoco,encima].filter(Boolean))]
  const regiones=[],tarjetas=new Set()
  for(const id of ids){
   const z=zonas.findLast(z=>z.id===id)
   if(!z||id==='fondo')continue
   const m=grilla&&!bolsa&&id.match(/^(?:ficha|sumar|fav)([0-9]+)$/)
   if(m)tarjetas.add(+m[1])
   const punto=id.startsWith('punto')
   const x=Math.max(0,Math.floor(z.x)-(punto?121:3)),y=Math.max(0,Math.floor(z.y)-(punto?43:3))
   regiones.push({x,y,w:Math.min(1260-x,Math.ceil(z.w)+(punto?242:7)),h:Math.min(750-y,Math.ceil(z.h)+(punto?47:7))})
  }
  if(giro)regiones.push({x:337,y:160,w:514,h:435})
  ultimoFoco=encima;cambioFoco=false;guiar()
  if(!regiones.length)return
  const anteriores=zonas
  b.save();b.beginPath()
  for(const r of regiones)b.rect(r.x,r.y,r.w,r.h)
  b.clip()
  try{
   zonas=[]
   const e=ctx.juego.leer()
   if(bolsa)lateral(e)
   else if(grilla&&tarjetas.size&&ids.every(k=>/^(ficha|sumar|fav)\d+$/.test(k))){
    for(const r of regiones)caja(r.x,r.y,r.w,r.h,blanco)
    portada.tarjetas(lista,offset,destacado(),promociones(e),tarjetas)
   }else if(!grilla&&giro&&ids.every(k=>k==='modelo'))galeria(seleccion())
   else pintar(regiones)
  }finally{
   b.restore();zonas=anteriores
  }
  escritorio.actualizarZonas(regiones)
 }
 function dibujar(){
  if(!visible)return
  zoomRueda=0;ultimoFoco=encima;cambioFoco=ruedaPendiente=false
  pintar(null)
 }
 function pintar(regiones){
  if(!visible)return
  if(escritorio.app!=='Insumos')bolsa=false
  if(estudio.preparando&&(grilla||!productosActivos()||escritorio.app!=='Insumos'))estudio.quitar()
  if(escritorio.app!=='Correo')buzon.salir()
  guiar()
  zonas=[];sucia=false
  if(wikiActiva()){wiki.dibujar();escritorio.pintar(seccion);return}
  wiki.salir()
  if(correo){pantallaCorreo();escritorio.cartaInicial();return}
  if(!escritorio.app||escritorio.app==='Entrar'){escritorio.pintar();return}
  if(seccion==='Correo'){buzon.dibujar(ctx.juego.leer());escritorio.pintar(seccion);return}
  const e=ctx.juego.leer(),web=escritorio.app==='Insumos'
  if(seccion==='Cata'){chat.dibujar();escritorio.pintar(seccion);return}
  if(seccion==='Lumina'){lumina(e);escritorio.pintar(seccion);return}
  if(seccion==='Mascotas'){mascotas.dibujar(e);escritorio.pintar(seccion);return}
  if(web){
   ultimaFecha=e.dia
   portada.cabecera(e,{busqueda,buscando,n:carro.length,sec:seccion})
  }
  if(seccion==='Locales'){
   ui.pintar(()=>{
    ui.cabecera('local','Sucursales','Administración de sucursales')
    ui.txt('Día '+e.dia+'   ·   '+peso(e.saldo),1220,42,21,tinta,700,342,'right')
   })
   locales.dibujar()
  }
  else if(seccion==='Archivo')archivo(panel)
  else if(grilla)mostrarCatalogo(e,regiones)
  else if(seccion==='Cesta')cesta(e)
  else if(seccion==='Entregas')entregas(e)
  else{
   if(!regiones)lista=ordenar(e)
   desde=Math.max(0,Math.min(desde,lista.length-5))
   elegido=Math.max(0,Math.min(elegido,lista.length-1))
   estante()
   const q=seleccion()
   if(q){cantidad=Math.min(cantidad,maximo(q));galeria(q);if(seccion==='Aéreas')armar(q);else detalle(q,e)}
   else{
    if(estudio.preparando)estudio.quitar()
    texto(seccion==='Bodega'?'La bodega está vacía':'No hay coincidencias.',398,303,41,tinta,'bold serif',744)
    texto(seccion==='Bodega'?'Los insumos de la primera siembra están en el catálogo.':'Prueba con otro nombre o un código del libro.',398,371,24,oliva,'',744)
    boton('volver','Ver insumos',398,424,239,55,()=>cambiar('Insumos'))
   }
   cobro(q)
  }
  if(web&&!grilla)pie(e)
  else if(mensaje){caja(0,705,1260,45,'#fff8e9');texto(mensaje,35,725,21,teja,'bold',1190)}
  if(web&&bolsa)lateral(e)
  if(!regiones)escritorio.pintar(seccion)
 }
 function apuntar(e,clic=false){
  if(clic)campoTienda?.blur()
  if(clic&&ruedaPendiente)dibujar()
  const pos=pc.cursor(e,ctx.camera,ctx.canvas)
  if(!(e.buttons&1))arrastre=null
  if(!arrastre&&escritorio.puntero(pos,clic,e.buttons)){
   if(encima){encima='';sucia=true;if(!pos)ctx.canvas.style.cursor=''}
   if(clic)buscando=false
   return
  }
  const punto=escritorio.punto(pos)
  if(!clic&&arrastre&&punto){
   const [x,y]=punto
   arrastre.dx+=x-arrastre.x;arrastre.dy+=y-arrastre.y;arrastre.x=x;arrastre.y=y
   return
  }
  const z=punto&&zonas.findLast(a=>punto[0]>=a.x&&punto[0]<a.x+a.w&&punto[1]>=a.y&&punto[1]<a.y+a.h)
  if(encima!==(z?.id||'')){
   encima=z?.id||''
   ctx.canvas.style.cursor=encima==='modelo'?'grab':encima?'pointer':''
   cambioFoco=true
  }
  if(clic){
   buscando=false
   if(wikiActiva()&&z?.id!=='buscarWiki'&&z?.id!=='borrar')wiki.soltar()
   arrastre=z?.id==='modelo'?{x:punto[0],y:punto[1],dx:0,dy:0}:null
   z?.fn()
  }
 }
 let ultimoPaso,zoomRueda=0
 function paso(dt){
  if(!visible)return
  if(correo){if(sucia||cambioFoco)dibujar();return}
  if(p().llamada!==ultimoPaso){ultimoPaso=p().llamada;guiar()}
  let giro=false
  if(zoomRueda){
   if(!grilla&&productosActivos()&&!bolsa&&!foto&&!comparando&&estudio.listo&&seleccion()){
    estudio.aumentar(zoomRueda);giro=true
   }
   zoomRueda=0
  }
  if(arrastre&&(arrastre.dx||arrastre.dy)){
   estudio.girar(-arrastre.dx*.012,arrastre.dy*.012)
   arrastre.dx=arrastre.dy=0;giro=true
  }
  if((tiempo-=dt)<=0){
   tiempo=.64
   if(escritorio.app==='Insumos'&&ultimaFecha!==ctx.juego.leer().dia)sucia=true
   if(escritorio.app==='Mascotas'&&mascotas.cambio())sucia=true
   if(seccion==='Lumina'||seccion==='Entregas'||seccion==='Locales'||!escritorio.app||escritorio.app==='Entrar')sucia=true
  }
  if(sucia)dibujar()
  else if(cambioFoco||giro)refrescarFoco(giro)
 }
 function tecla(e){
  if(ruedaPendiente)dibujar()
  const k=e.code
  if(wikiActiva())return wiki.tecla(e)
  if(!correo&&escritorio.app==='Correo'&&buzon.tecla(k))return
  if(correo||escritorio.app==='Correo'){
   if(['Escape','Enter','Space','KeyE'].includes(k))guardarCorreo()
   if(k==='KeyR')variar()
   return
  }
  if(bolsa){
   if(k==='Escape')return ocultarBolsa()
   if(k==='Enter'||k==='KeyC')return cambiar('Cesta')
   if(k==='ArrowDown'||k==='ArrowUp')return mover(k==='ArrowDown'?1:-1)
   return
  }
  if(buscando){
   if(k==='Backspace')busqueda=busqueda.slice(0,-1)
   else if(k==='Escape'||k==='Enter'||k==='Tab'){buscando=false;campoTienda?.blur()}
   else if(e.key?.length===1)busqueda=(busqueda+e.key).slice(0,36)
   desde=elegido=0;prueba=-1;cantidad=1;dibujar();return
  }
  if(escritorio.confirmando){
   if(k==='Escape')escritorio.cancelar()
   return
  }
  if(k==='KeyE'&&escritorio.app==='Entrar')return escritorio.entrar()
  if(k==='Escape'&&(!escritorio.app||escritorio.app==='Entrar'))return cerrar()
  if(k==='KeyN'&&!escritorio.app)return escritorio.abrir('Plantipedia')
  if(k==='KeyP')return escritorio.abrir('Mascotas')
  if(k==='KeyL')return escritorio.abrir('Locales')
  if(k==='KeyG')return escritorio.abrir('Archivo')
  if(k==='KeyC')return escritorio.abrir('Cesta')
  if(k==='KeyW'&&escritorio.app!=='Insumos')return escritorio.abrir('Insumos')
  if(k==='KeyM')return escritorio.abrir('Correo')
  if(k==='KeyI')return escritorio.abrir('Cata')
  if(k==='Slash'){escritorio.abrir('Buscar');return buscar()}
  if((k==='KeyA'||k==='KeyD')&&!listo(c())&&escritorio.app!=='Insumos'){
   escritorio.abrir('Insumos');return trio(k==='KeyD')
  }
  if(escritorio.app==='Entrar'){if(k==='Enter'||k==='Space')escritorio.entrar();return}
  if(!escritorio.app){if(k==='Enter')escritorio.abrir('Insumos');return}
  if(seccion==='Mascotas'&&mascotas.tecla(e))return
  if(k==='Escape'&&comparando){comparando=false;dibujar();return}
  if(k==='Escape'&&regreso)return restaurarWeb(regreso)
  if(k==='Escape')return seccion==='Cesta'?volverAlCatalogo():cerrar()
  if(k==='Tab'&&escritorio.app==='Insumos'){
   const actual=destacado()?0:tabs.indexOf(seccion),n=tabs.length
   return cambiar(tabs[actual===-1?0:(actual+(e.shiftKey?-1:1)+n)%n])
  }
  if(seccion==='Locales'&&locales.tecla(e))return
  if((k==='KeyA'||k==='KeyD')&&!listo(c())&&(productosActivos()||seccion==='Cesta'))return trio(k==='KeyD')
  if(grilla){
   if(k==='Enter'||k==='Space')return k==='Enter'&&carro.length?confirmar():lista[offset]&&ver(lista[offset])
   if(['ArrowDown','ArrowRight','PageDown'].includes(k))return desplazar(1)
   if(['ArrowUp','ArrowLeft','PageUp'].includes(k))return desplazar(-1)
   return
  }
  if(k==='Enter'){
   if(seccion==='Cesta')return confirmar()
   if(productosActivos())return carro.length?confirmar():agregar(seleccion(),cantidad,true)
  }
  if(k==='ArrowDown'||k==='PageDown')return mover(k==='ArrowDown'?1:5)
  if(k==='ArrowUp'||k==='PageUp')return mover(k==='ArrowUp'?-1:-5)
  if(!productosActivos()||!seleccion())return
  if(k==='Space')return agregar(seleccion(),cantidad)
  if(k==='KeyF')return alternar()
  if(!foto&&['ArrowLeft','ArrowRight','Equal','Minus','KeyB'].includes(k)){
   if(k==='KeyB')estudio.base()
   else if(k==='Equal'||k==='Minus')estudio.aumentar(k==='Equal'?.2:-.2)
   else estudio.girar(k==='ArrowLeft'?-.38:.38)
   dibujar()
  }
 }
 return {escritorio,abrir,tecla,apuntar,mover,paso,ocultar,campoWiki:e=>!!campoTienda&&e.target===campoTienda&&buscando||wikiActiva()&&wiki.esCampo(e),reiniciar(){ocultar();wiki.reiniciar();escritorio.reiniciar();navegacion=ultimoCatalogo=null;carro=[];omitidos.clear();variedades={};chat.reiniciar()},get correo(){return correo},get buscando(){return buscando||wikiActiva()&&wiki.buscando}}
}
