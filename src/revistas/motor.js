import {asiento,exigir,natural,positivo} from '../logistica/base.js'
import {catalogo,comercial,porClave,peso} from '../vivero/catalogo.js'
import {incluyeEspecie} from '../demo/catalogo.js'
import {nivelMercado} from '../ventas/fichas.js'
import {diaValido} from '../agenda/fechas.js'
import {jpegValido} from '../campana/herbario.js'
import {cabeceras,revistas,candidatas,activa} from './editoriales.js'

const iniciar=()=>({resenas:[],total:0,tanda:0,ofertas:[],publicadas:[]})
const porId=new Map(catalogo.map(f=>[comercial(f).id,f.clave]))
// Solo las entregas reales al cliente del mostrador generan una reseña.
export function resenar(e,npc,clave,estrellas,comentario){
 const p=e.prensa??=iniciar()
 p.resenas.unshift({npc,clave,estrellas,comentario})
 p.resenas.length=Math.min(8,p.resenas.length)
 p.total++
}
function sujeto(e,r,vuelta){
 const nivel=nivelMercado(e.campana)
 const disponibles=new Set(Object.values(e.vivero.plantas).flatMap(p=>[p,p.acompanante])
  .filter(p=>p&&!p.muerta&&p.edad>=2).map(p=>p.clave))
 const candidatas=catalogo.filter(f=>f.clave[0]===r.familia&&incluyeEspecie(f.clave)&&
  (disponibles.has(f.clave)||comercial(f).nivel<=nivel)&&
  (r.familia!=='O'||comercial(f).rasgos.includes('flores')||r.preferidas.includes(f.clave)))
 const previa=e.prensa.ofertas.find(o=>o.revista===r.id)||e.prensa.publicadas.find(o=>o.revista===r.id)
 const orden=[...new Set([...r.preferidas,...candidatas.map(f=>f.clave)])].filter(k=>candidatas.some(f=>f.clave===k))
 const rotadas=orden.slice(vuelta%orden.length).concat(orden.slice(0,vuelta%orden.length))
 const usadas=e.prensa.ofertas.filter(o=>o.revista!==r.id).map(o=>o.clave)
 const nuevas=rotadas.filter(k=>k!==previa?.clave&&!usadas.includes(k))
 return nuevas.find(k=>disponibles.has(k))||nuevas[0]||rotadas[0]
}
export function actualizarPrensa(e,cargar){
 const a=e.campana
 if(!a.fisica)return
 // Antes de existir el correo, el álbum del barrio ya registraba las ventas
 // aceptadas. No contar despachos al mayorista ni repetir reseñas al cargar.
 if(cargar&&!e.prensa){
  for(const v of (a.mercado?.album||[]).slice().reverse()){
   const clave=porId.get(v.id)
   if(clave&&natural(v.npc))resenar(e,v.npc,clave,5)
  }
 }
 const p=e.prensa
 if(!p)return
 if(cargar)validar(e)
 if(p.adjunta&&!e.album?.some(f=>f.original===p.adjunta))delete p.adjunta
 if(!a.restaurada||!e.vivero.regalo||p.total<2||a.dia<p.proxima)return
 const i=p.tanda%3*2,vuelta=Math.floor(p.tanda/3)
 const ofertas=[]
 for(const r of cabeceras.slice(i,i+2)){
  // Un encargo elegido no caduca aunque el cultivo necesite varias semanas.
  if(activa(p)?.revista===r.id)continue
  const clave=r.familia?sujeto(e,r,vuelta):undefined
  if(r.familia&&!clave)continue
  const numero=r.inicio+vuelta,id=r.id+'-'+numero
  const pago=r.pago+Math.min(12,p.total-2)*500
  ofertas.push({id,revista:r.id,numero,dia:a.dia,pago,...(clave?{clave}:{})})
 }
 p.ofertas=[...ofertas,...p.ofertas.filter(o=>!ofertas.some(n=>n.revista===o.revista))]
 p.proxima=a.dia+3;p.tanda++
}
function validar(e){
 const p=e.prensa,ids=new Set(),fotos=new Set()
 exigir(natural(p.total)&&natural(p.tanda)&&(!p.tanda||diaValido(p.proxima))&&
  Array.isArray(p.resenas)&&p.resenas.length<=8&&p.resenas.every(v=>natural(v?.npc)&&porClave.has(v.clave)&&[4,5].includes(v.estrellas))&&
  Array.isArray(p.ofertas)&&p.ofertas.length<=cabeceras.length&&Array.isArray(p.publicadas),'VERSION')
 const cobros=new Map(e.logistica.caja.filter(a=>a.concepto==='portada').map(a=>[a.referencia,a.montoCLP]))
 for(const o of [...p.ofertas,...p.publicadas]){
  const r=revistas.get(o?.revista)
  exigir(r&&positivo(o.numero)&&o.id===r.id+'-'+o.numero&&!ids.has(o.id)&&diaValido(o.dia)&&
   positivo(o.pago)&&o.pago>=r.pago&&o.pago<=r.pago+6000&&
   (r.familia?porClave.has(o.clave)&&o.clave[0]===r.familia:!o.clave),'VERSION')
  ids.add(o.id)
 }
 for(const o of p.publicadas){
  exigir(positivo(o.original)&&!fotos.has(o.original)&&cobros.get(o.id)===o.pago&&
   typeof o.tienda==='string'&&o.tienda.length<=26&&diaValido(o.publicada)&&(o.jpeg==null||jpegValido(o.jpeg)),'VERSION')
  fotos.add(o.original)
 }
 exigir(!p.activa||activa(p),'VERSION')
 exigir(!p.adjunta||candidatas(e,activa(p)).some(f=>f.original===p.adjunta),'FOTO')
}

export function colaborar(ctx,{accion,id,original}){
 const {e}=ctx,p=e.prensa,o=p?.ofertas.find(v=>v.id===id)
 exigir(e.campana.fisica&&o,'ETAPA','Esta edición ya se cerró.')
 const r=revistas.get(o.revista)
 o.leida=true
 if(accion==='leer')return ''
 if(accion==='elegir'){
  if(p.activa!==id)delete p.adjunta
  p.activa=id;p.camara=true
  return r.nombre+' · Cámara vertical y efectos disponibles.'
 }
 exigir(p.activa===id,'ETAPA','Elige esta colaboración antes de responder.')
 if(accion==='dejar'){
  delete p.activa;delete p.adjunta
  return 'Tu foto sigue en el álbum.'
 }
 const f=candidatas(e,o).find(v=>v.original===original)
 exigir(f,'FOTO','Elige una foto vertical inédita que cumpla el encargo.')
 if(accion==='adjuntar'){
  p.adjunta=original
  return 'Foto adjunta. Revisa la portada antes de enviar.'
 }
 exigir(accion==='enviar'&&p.adjunta===original,'FOTO','Revisa primero la portada de esta foto.')
 // La publicación y el abono forman una misma revisión. No son una venta.
 asiento(ctx,'portada',o.pago,id)
 p.publicadas.unshift({...o,original,jpeg:f.jpeg,tienda:e.campana.nombre,publicada:e.campana.dia,
  efecto:f.efecto||0,cantidad:f.cantidad,variante:f.variante})
 p.ofertas=p.ofertas.filter(v=>v!==o)
 delete p.activa;delete p.adjunta
 // El historial mantiene las referencias HD. Acotar el peso de las copias
 // portátiles, que también deben dejar sitio a las otras tres campañas.
 let bytes=0
 for(const v of p.publicadas)if(v.jpeg&&(bytes+=v.jpeg.length)>180000)delete v.jpeg
 return '¡En portada de '+r.nombre+'!  +'+peso(o.pago)
}
