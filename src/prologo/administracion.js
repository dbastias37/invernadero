import {instalada} from '../obras/compostaje.js'
import {referido} from '../agenda/cata.js'
import {apta} from '../campana/caja.js'
import {envioCata,origen} from './envio.js'
import {estadoEnvio} from '../proveedor/reparto.js'
import {porClave,comercial,peso,sobresCata} from '../vivero/catalogo.js'
import {nivelMercado,tendencias} from '../ventas/fichas.js'
import {semillas,limitePedido} from './pedido.js'
import {agenda,cotizar,incluye} from './promociones.js'
import {producto as jardin} from '../jardineras/catalogo.js'
import {producto as aerea} from '../aereas/catalogo.js'
import {incluyeAerea} from '../demo/catalogo.js'

// Se guarda una marca por sucursal. Los cambios de herramienta, de cámara y
// de paso actualizan la consulta pero nunca producen más notificaciones.
export const firmaCata=e=>[e.dia,nivelMercado(e)].join('/')
export const sinLeer=(e,p)=>!!p.correo&&p.leidoCata!==firmaCata(e)

const entradas={
 inicio:'Partamos por lo que falta para armar el invernadero.',
 riego:'Antes de abrir la tienda, ¿les das una mirada a las hojas y a la tierra?',
 obras:'Me acuerdo de cómo se veía el local cuando lo compraste. Ya va tomando forma.',
 reparto:'Revisé la guía de despacho. Te dejo anotado en qué va el pedido.',
 marco:'¿Te acuerdas del mesón de tres patas? Esta vez revisemos las esquinas antes de poner tierra.',
 siembra:'Me costó elegir los seis sobres. Parte por el que más ilusión te haga ver crecer.',
 trasplante:'¿Ya asomó el brote? Prepara su lugar antes de sacarlo del almácigo.',
 vitrina:'Me quedé pensando en quién se va a llevar la primera planta.',
 citas:'Revisé la agenda. Dejemos listo el pedido antes de que lleguen a buscarlo.',
 proximas:'Anoté lo que van a venir a buscar. Así alcanzamos a preparar la vitrina.',
 cliente:'¿Te ayudo con ese pedido? Primero revisemos qué tenemos listo.',
 foto:'Prometo guardar la foto, aunque me mandes una repisa vacía.',
 vecinal:'Qué bueno que te confiaron esa planta. Veamos qué le pasa.',
 auxilio:'Para eso estoy yo. Mira el buzón verde de la entrada cuando pases por ahí.',
 cierre:'Yo me quedo revisando los pedidos. Tú descansa, que mañana seguimos.',
 portada:'¡Van a conocer la florería fuera del barrio! Revisemos el correo.',
 demanda:'Estuve mirando qué pide la gente del barrio. Te dejo una idea para la vitrina.',
 abrir:'Antes de girar el letrero, repasemos lo que nos queda.'
}
const saludos=[
 'Hoy pasé por una florería y me dieron ganas de entrar a la tuya. ¿Cómo va el día?',
 'Me hice un café y abrí la agenda de la tienda. Mira lo que anoté.',
 'Hoy me acordé de tu último día en la oficina. Y ahora tienes tu propia florería.',
 'Tengo la libreta abierta aquí al lado. Si se me pasa algo, me avisas.',
 'Desde acá también se siente un poquito mía la tienda. Gracias por hacerme parte.'
]
const regalos=new Set(sobresCata.map(f=>f.clave))
const frasesNivel=[
 '',
 'Me quedé leyendo sobre las semillas que te mandé.',
 '¿Te acuerdas de la repisa vacía? Ya sé con qué podríamos llenarla.',
 'He estado buscando algo distinto para la feria.',
 'Me tinca probar algo nuevo para los patios del barrio.',
 'Me quedé hasta tarde leyendo sobre esta especie. Me encantaría verla en la tienda.',
 'Si alguien me hubiera dicho que íbamos a ofrecer esta especie cuando contábamos patas de mesón…'
]
function saludo(e,p,g){
 if(!p.leidoCata&&e.dia===1&&!e.vivero.regalo)return 'Aunque viva fuera de Santiago, quiero llevar la tienda contigo. Tú cuida las plantas y yo reviso los pedidos.'
 if(p.foto===4&&!p.recuerdoCata&&p.album)return 'Puse la foto de esa repisa vacía al lado de mi escritorio. Cada vez que la miro pienso en nuestra primera venta.'
 if(g?.id==='inicio'&&p.llamada===3)return p.broma?'Por arriba, por favor. Todavía me acuerdo de tu idea de abrir la caja al revés.':'Me quedé más tranquila después de contar las patas del mesón contigo.'
 const cercana=saludos[e.dia%saludos.length]
 return e.dia%3===0&&['abrir','cierre','demanda','obras'].includes(g?.id)?cercana:entradas[g?.id]||cercana
}

// Son pistas de uso para objetos que ya existen, sin nuevas condiciones de victoria.
const herramientas=[
 ['regadera','La regadera','Llénala en el lavadero y devuélvela a la repisa del fondo.'],
 ['pala','La pala','Sirve para sacar el brote con su tierra y trasplantarlo.'],
 ['martillo','El martillo','Úsalo para armar los marcos o guárdalo en el escritorio.'],
 ['spray','El pulverizador','Te sirve para hidratar la turba y regar los almácigos.'],
 ['saco','El saco','Guárdalo en la repisa para la siguiente siembra.']
]
function pendiente(e,datos,plantas,objetos){
 const regalo=envioCata(e)
 if(regalo?.ubicacion==='meson')return 'Mi caja ya está en el mesón negro. Ábrela ahí, así no se te pierde ningún sobre.'
 if(regalo?.ubicacion==='manos')return datos.prologo.instalado?'Deja mi caja sobre el mesón negro.':'Primero instala el mesón negro en el invernadero.'
 const caja=e.envios.find(q=>q.suelo&&!q.recibido&&!q.cata)
 if(caja)return 'Quedó una caja de '+(caja.regalo?'regalo':'Q-Express')+' por abrir. '+['Tira de la cinta hacia abajo.','Abre la primera solapa.','Abre la otra solapa.','Levanta el contenido.'][caja.paso]
 const {vivero:v}=e
 if(regalo?.suelo)return '¡Llegó mi caja de '+origen+'! Cuando tengas el equipo, recógela en la vereda y llévala al mesón negro.'
 if(regalo)return estadoEnvio(e,regalo)==='Mañana'?'Mi caja llega mañana con Q-Express. Guárdale un espacio en el mesón negro.':'Te mandé una caja desde '+origen+'. Va con Q-Express. Recíbela en la vereda.'
 if(!v.regalo)return 'Guarda la plata de las semillas. De eso me encargué yo.'
 if(v.auxilio?.pendiente)return 'Te mandé un paquete. Pasa por el buzón verde, al lado de la puerta.'
 for(const [id,nombre,uso] of herramientas){
  const o=objetos?.get(id)
  if(o&&!o.parent&&o.node.visible&&o.node.position.y===0){
   return nombre+' quedó en el suelo del '+(o.node.position.x<8.4?'salón':'invernadero')+'. '+uso
  }
 }
 const c=v.compost
 if(instalada(datos.compras)){
  if(c?.paso===1)return 'Quedó mezcla en la compostera. Gira la manivela para airearla.'
  if(c?.paso===2&&e.tiempo>=c.lista)return 'El compost ya reposó. Retira los tres litros para el saco de sustrato.'
  if(!c?.paso&&v.restosOrganicos>0)return 'Guardaste restos de cosecha. Llévalos a la compostera para preparar sustrato.'
 }
 const lista=plantas.find(q=>!q.precio&&apta(q))
 if(lista)return porClave.get(lista.clave).nombre+' ya se puede vender. Ponle precio antes de llevarla a la vitrina.'
 const brote=plantas.find(q=>q.lugar?.startsWith('celda-')&&q.edad>=3&&!q.cuarentena)
 if(brote)return 'Hay un brote de '+porClave.get(brote.clave).nombre+' en la bandeja. Prepara una maceta y trasplántalo con la pala.'
 if(datos.planoCajon?.entregado&&!e.hitos?.cajon)return 'Ya llegaron las tablas. Busca el plano azul para instalar el cajón y después usa el martillo.'
 return ''
}
function estados(e,carro,plantas){
 const mapa=new Map()
 for(const p of carro)if(p.clave)mapa.set(p.clave,'cesta')
 for(const q of e.envios)if(!q.recibido)for(const p of q.items)if(p.clave)mapa.set(p.clave,q.suelo?'caja':'viaje')
 for(const [k,n] of Object.entries(e.vivero.lotes))if(n>0)mapa.set(k.split('-')[0],'bodega')
 for(const p of plantas)mapa.set(p.clave,'cultivo')
 return mapa
}
const estadosPedido={
 cesta:'Ya está en la cesta. Revisa el total antes de confirmar.',
 viaje:'¡Gracias por pedirlo! Ya lo anoté en los despachos de Q-Express.',
 caja:'Llegó el pedido. Nos queda abrir la caja que dejó Q-Express.',
 bodega:'Ya tenemos material en la repisa de semillas. Aprovechemos lo que hay.',
 cultivo:'¡Ya está creciendo! Cuéntame cómo sigue cuando asomen hojas nuevas.'
}
// La misma selección y el mismo cálculo de la cesta de Casa&Jardín.
// Solo mencionar una oferta si hay cómo aprovecharla en esta partida.
function vitrina(promos,opciones,saldo,espacio,dia){
 const [hoy,semana]=promos
 for(const p of (dia===semana.desde?[semana,hoy]:[hoy,semana])){
  const n=p.min==='par'?2:p.min
  if(n>espacio)continue
  const ids=p.claves.map(Number)
  const surtido=p.tipo==='flor'?opciones.filter(q=>incluye(p,q)):
   p.tipo==='jardín'?ids.map(i=>jardin(i,null)):
   p.tipo==='panel'?ids.map(i=>jardin(null,i)):ids.filter(incluyeAerea).map(i=>aerea(i))
  if(!surtido.some(q=>cotizar(Array(n).fill(q),promos).total<=saldo))continue
  const plazo=p===hoy?'Solo hoy.':'Hasta el día '+p.hasta+'.'
  const par=p.min==='par'?' de menor precio':''
  return {codigo:p.codigo,seccion:p===hoy?'Hoy':'Semana',
   texto:'Vi «'+p.titulo+'» en Casa&Jardín. '+p.etiqueta+par+'. '+plazo}
 }
}
function investigar(e,p,carro,plantas){
 const nivel=nivelMercado(e),anterior=p.encargoCata
 const mismos=anterior?.nivel===nivel
 const stock=estados(e,carro,plantas)
 const promos=agenda(e),saldo=e.saldo-cotizar(carro,promos).total
 const precioUnitario=q=>cotizar([q],promos).total
 const opciones=semillas(e).filter(q=>!q.bloqueada)
 const nuevas=opciones.filter(q=>comercial(porClave.get(q.clave)).nivel===nivel)
 const demanda=tendencias(e)
 const pendiente=nuevas.find(q=>mismos&&q.clave===anterior.clave)
 const candidatas=nuevas.filter(q=>!stock.has(q.clave)&&precioUnitario(q)<=saldo)
 const cita=e.mercado?.encargos.find(i=>i.id&&candidatas.some(q=>comercial(porClave.get(q.clave)).id===i.id))
 const paraCita=cita&&candidatas.find(q=>comercial(porClave.get(q.clave)).id===cita.id)
 const pedida=candidatas.find(q=>demanda.includes(comercial(porClave.get(q.clave))))
 const viejo=pendiente&&e.envios.findLast(q=>q.recibido&&q.items.some(i=>i.clave===pendiente.clave))
 const devuelta=viejo?.devuelto
 const cumplido=!!(viejo||pendiente&&anterior.cumplido)
 // La primera siembra utiliza el regalo. En los demás niveles, un solo
 // encargo, también si la partida se abre por primera vez en un nivel alto.
 const encargo=nivel>1&&(pendiente?(cumplido&&!stock.has(pendiente.clave)?null:pendiente):paraCita||pedida||candidatas.find(q=>porClave.get(q.clave).sobre)||candidatas[0])
 const conocidas=opciones.filter(q=>stock.has(q.clave))
 const muestras=conocidas.length?conocidas:nuevas.length?nuevas:opciones
 const lista=nivel===1&&e.ventas&&conocidas.find(q=>referido(e,e.vivero,q.clave))
 const muestra=lista||muestras[e.dia%muestras.length]
 const articulo=encargo||muestra
 if(!articulo)return null
 const {nombre,clave}=articulo,precio=precioUnitario(articulo),f=porClave.get(clave),estado=stock.get(clave)
 const consejo=comercial(f).consejo
 const invitacion=estado==='cultivo'&&referido(e,e.vivero,clave)
 const pieza=f.sobre?'un sobre de ':(f.inicio==='Corona'?'una ':'un ')+f.inicio.toLowerCase()+' de '
 const compra=!!encargo&&!estado&&precio<=saldo&&!devuelta&&carro.length<limitePedido
 const estadoReal=estado||(devuelta?'devuelta':compra?'pedido':'estudio')
 const propuesta=invitacion?'¿Le anoto una maceta para mañana? Si te acomoda, la dejo en la pizarra.':
  compra?'¿Me encargas '+pieza+nombre+'? Sale '+peso(precio)+'.':
  !estado&&carro.length>=limitePedido?'Ya llenamos la cesta. Revisemos ese pedido primero.':
  estadosPedido[estado]||(devuelta?'Anoté la devolución. Dejémoslo para más adelante.':'Guardemos el dato para cuando haya más margen en caja.')
 const frase=invitacion?'Le conté a alguien del barrio lo que estamos cultivando y quiere venir a comprar.':
  paraCita===articulo?'Revisé la agenda. Nos falta esta especie para un pedido.':
  encargo&&!mismos?frasesNivel[nivel]:nivel===1&&regalos.has(clave)?frasesNivel[1]:'Estuve investigando '+nombre+'.'
 return {nivel,clave,nombre,cumplido,invitacion,estado:estadoReal,consejo,frase,propuesta,compra,encargo:!!encargo,
  oferta:!invitacion&&vitrina(promos,opciones,saldo,limitePedido-carro.length,e.dia)}
}

export function prepararNota(e,datos,grupos,carro=[],objetos){
 const p=datos.prologo,plantas=Object.values(e.vivero.plantas).filter(q=>!q.muerta)
 const tareas=grupos.filter(g=>g.actual>=0).map(g=>({id:g.id,titulo:g.titulo,...g.pasos[g.actual]}))
 const texto=saludo(e,p,tareas[0])
 const pista=pendiente(e,datos,plantas,objetos)
 const ficha=e.vivero.regalo?investigar(e,p,carro,plantas):null
 if(ficha&&pista)ficha.oferta=null
 return {firma:firmaCata(e),dia:e.dia,tareas,texto,pista,ficha}
}

export function leerNota(p,nota){
 const {firma,dia,texto,tareas,ficha}=nota
 const nueva=p.leidoCata!==firma
 p.leidoCata=firma
 if(p.album&&p.foto===4)p.recuerdoCata=true
 if(ficha?.encargo)p.encargoCata={nivel:ficha.nivel,clave:ficha.clave,cumplido:ficha.cumplido||['bodega','cultivo'].includes(ficha.estado)}
 if(nueva){
  const paso=tareas[0]?.texto
  const actividad=paso&&!/[.!?]$/.test(paso)?paso+'.':paso
  const consejo=ficha&&(ficha.invitacion?'Me pidieron una maceta de '+ficha.nombre+'.':ficha.compra?ficha.propuesta:ficha.nombre+' · '+ficha.consejo)
  const cuerpo=[texto,actividad,consejo,ficha?.oferta?.texto].filter(Boolean).join(' ')
  p.notasCata=[...(p.notasCata||[]).slice(-13),{dia,cuerpo}]
 }
}
