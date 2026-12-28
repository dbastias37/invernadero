import {recibirBonsai} from '../bonsai/motor.js'
import {equipoCompost,instalada,instalarCompostera,iniciarCiclo,tandaML} from '../obras/compostaje.js'
import {agenda,cotizar} from '../prologo/promociones.js'
import {abrirRegalo} from '../amigos/envios.js'
import {decodificar as leerJardin,recibir as recibirJardin} from '../jardineras/catalogo.js'
import {incluyeAerea} from '../demo/catalogo.js'
import {recibirMascota} from '../amiga/catalogo.js'
import {decodificar,recibir} from '../aereas/catalogo.js'
import {entregarFeria} from '../feria/motor.js'
import {maxCajas} from '../feria/catalogo.js'
import {exigir,asiento,disponible} from '../logistica/base.js'
import {listado,plazo,pendiente} from '../prologo/ofertas.js'
import {productos,discos,semillas,presupuesto,limitePedido,disponible as seVende} from '../prologo/pedido.js'
import {porClave,peso} from '../vivero/catalogo.js'
import {macetas,mismaForma} from '../bancales/catalogo.js'
import {BANCAL,CAJON,cotizacion,inicialCajon} from '../bancales/planos.js'
import {recibirEquipo as instalar} from '../expansion/tienda.js'
import {recibirEquipo as cosechar} from '../cosechas/tienda.js'

const base=[...productos,discos]
export function encargar(ctx,{lineas,revision,totalMostrado},vista){
 const {e}=ctx,a=e.campana,m=a.mundo
 exigir(a.fisica&&m?.compras&&revision===e.revision&&Array.isArray(lineas)&&lineas.length>0&&lineas.length<=limitePedido,'PEDIDO','Revisa la cesta y vuelve a confirmar.')
 const extras=listado(vista),opciones=[...base,...extras],elegidos=new Set()
 const pedido=lineas.map(({id,precio,clave,variante})=>{
  let p=id?.startsWith('jardin.')?leerJardin(id):id?.startsWith('aerea.')?decodificar(id):clave?semillas(vista,clave,{[clave]:variante}).find(q=>q.id===id):opciones.find(q=>q.id===id)
  if(id?.startsWith('aerea.'))exigir(p&&incluyeAerea(p.i),'PEDIDO','Este soporte está disponible en el juego completo.')
  if(id==='kit'&&e.vivero.medio?.martillo)p={...p,precio:p.precio-8990}
  exigir(p&&p.precio===precio&&Number.isSafeInteger(precio)&&precio>0&&!p.bloqueada&&seVende(p,m.compras),'PRECIO',p?.razon||'Revisa la disponibilidad y el precio de cada artículo.')
  if(!clave&&!id.startsWith('bonsai.')&&!id.startsWith('jardin.')&&!id.startsWith('aerea.')&&id!=='discos'&&id!=='tierra'&&!id.startsWith('cosechera.')){
   exigir(!elegidos.has(id)&&!pendiente(vista,id),'DUPLICADO','Ya hay un pedido para '+p.nombre+'.')
   if(id.startsWith('techo.'))exigir(![...elegidos].some(k=>k.startsWith('techo.')&&k.split('.').at(-1)===id.split('.').at(-1)),'TECHO','Elige un vidrio por tramo.')
   if(equipoCompost(id))exigir(![...elegidos].some(equipoCompost),'DUPLICADO','Elige una sola compostera para esta sucursal.')
   elegidos.add(id)
  }
  return p
 })
 exigir(!(elegidos.has('maceta.cacao.9u')&&[...elegidos].some(k=>k.startsWith('maceta.cacao-'))),'DUPLICADO','Elige una maceta Cacao o el juego completo.')
 const cajas=l=>l.filter(p=>p.id.startsWith('cosechera.')).length
 const viajan=(a.envios||[]).reduce((n,q)=>n+(q.recibido?0:cajas(q.items)),0)
 exigir((e.vivero.feria?.bandejas.length||0)+viajan+cajas(pedido)<=maxCajas,'PEDIDO','Hay espacio para doce bandejas por sucursal.')
 // No volver a reservar dinero para el equipo inicial que ya se pagó.
 const reservados={...m.compras}
 for(const q of a.envios||[])if(!q.recibido)for(const item of q.items)reservados[item.id]=1
 const {reserva}=presupuesto(reservados,pedido)
 // Recalcular sobre los precios y el día de la campaña, nunca sobre rebajas del cliente.
 const {total:costo,pagos}=cotizar(pedido,agenda(vista))
 exigir(totalMostrado===undefined||totalMostrado===costo,'PRECIO','Cambió la promoción. Revisa el nuevo total.')
 exigir(costo+reserva<=disponible(e.logistica),'FONDOS','Falta saldo para la cesta y los insumos iniciales.')
 const envios=a.envios??=[],agrupados=new Map()
 const apertura=!e.vivero.regalo
 for(const [i,p] of pedido.entries()){
  const {id,nombre,clave,variante}=p,precio=pagos[i],numero=ctx.c.opId+'-'+i
  asiento({...ctx,c:{opId:numero}},clave?'vivero.comprar':'proveedor',-precio,clave||id)
  const donde=clave?'Repisa de semillas del fondo':p.donde
  const item={id,nombre,precio,donde,clave,variante,numero}
  if(precio!==p.precio)item.precioLista=p.precio
  if(id==='bancal.medida'){
   const {w,d}=m.trazado
   item.plano={w,d,amplia:cotizacion(vista,BANCAL,m.trazado).amplia||0}
  }
  const inicial=apertura&&['meson','bandeja','tierra','discos'].includes(id)&&!m.compras[id]
  const seg=inicial?0:plazo(p)
  if(!agrupados.has(seg)){
   const q={numero,dia:a.dia,llega:e.reloj.cultivoSeg+seg,paso:0,items:[]}
   agrupados.set(seg,q);envios.push(q)
  }
  agrupados.get(seg).items.push(item)
 }
 a.envios=envios.filter(q=>!q.recibido||envios.indexOf(q)>=envios.length-32)
 return 'Q-Express · '+(a.reparto?.dia===a.dia?'Próximo reparto mañana.':'Retira tus cajas en la vereda al llegar el camión.')
}
function colocar(e,p){
 const {id,clave,numero}=p,a=e.campana,m=a.mundo,c=m.compras,s=e.vivero
 if(id.startsWith('mascota.'))recibirMascota(a,id.slice(8))
 else if(id.startsWith('bonsai.'))recibirBonsai(s,id,a.dia)
 else if(id.startsWith('jardin.'))recibirJardin(s,leerJardin(id))
 else if(id.startsWith('aerea.'))recibir(s,decodificar(id))
 else if(/^(feria|cosechera)\./.test(id))entregarFeria(e,id)
 else if(clave){
  const f=porClave.get(clave)
  s.lotes[id]=(s.lotes[id]||0)+f.unidades
  s.sellos??={};(s.sellos[id]??=[]).push(numero)
 }else if(id==='maceta.cacao.9u'){
  for(const x of macetas)if(x.tipo==='cacao')c['maceta.'+x.id]=1
  c[id]=1
 }else if(id==='bancal.medida'){
  exigir(m.trazado,'PLANO','No se encontró el trazado del bancal.')
  const {w,d}=m.trazado
  const dimensiones=p.plano||{w,d}
  exigir(mismaForma(m.trazado,dimensiones),'PLANO','Las medidas cambiaron durante el envío.')
  m.trazado.entregado=true
  s.kitPagado={...m.trazado,...dimensiones,precio:p.precio}
 }else if(id==='kit'){
  c.kit=1
  // Un pedido directo también permite elegir sitio antes de colocar las tablas.
  m[CAJON]??=inicialCajon()
  m[CAJON].entregado=true
 }else if(equipoCompost(id)){
  instalarCompostera(e,equipoCompost(id))
 }else if(id.startsWith('maceta.')||base.some(q=>q.id===id)){
  if(id==='tierra'&&c.tierra)s.sustrato+=10000
  c[id]=(c[id]||0)+1
 }else if(['collar','lavable','balanza'].includes(id))cosechar(e,id)
 else instalar(e,id)
}
const disponibleEnVereda=(e,numero)=>e.campana.envios?.find(q=>q.numero===numero&&q.suelo&&!q.recibido&&!q.cata)
export function retirar(ctx,{numero,paso,primeraSolapa,lugares}){
 const {e}=ctx
 const q=disponibleEnVereda(e,numero)
 exigir(q&&numero===q.numero&&q.paso===paso,'ENTREGA','El paquete cambió. Revisa la etiqueta.')
 if(paso===1)q.primeraSolapa=primeraSolapa===1?1:-1
 if(++q.paso===4){
  if(q.regalo)abrirRegalo(e,q,lugares)
  else for(const p of q.items)colocar(e,p)
  q.recibido=true
  e.vivero.revision++
  return 'Recibido · '+q.items.map(p=>p.nombre+' · '+p.donde).join(' / ')
 }
 return ['','Cinta retirada. Abre la solapa izquierda.','Abre la solapa derecha.','Levanta el contenido de la caja.'][q.paso]
}
export function devolverEnvio(ctx,{numero}){
 const {e}=ctx,q=disponibleEnVereda(e,numero)
 exigir(q&&q.numero===numero&&q.paso===0&&!q.regalo&&q.items.length,'SELLO','Solo se devuelve una caja en la vereda con la cinta intacta.')
 let total=0
 for(const [i,p] of q.items.entries()){
  const pago=e.logistica.caja.find(x=>x.opId===p.numero)
  exigir(pago&&pago.sede===e.sede&&pago.referencia===(p.clave||p.id)&&pago.montoCLP===-p.precio&&p.precio>0&&
   pago.concepto===(p.id.startsWith('mascota.')?'mascotas':p.clave?'vivero.comprar':'proveedor')&&
   !e.logistica.caja.some(x=>x.concepto==='devolucion.proveedor'&&x.referencia===p.numero),
   'SELLO','No queda un pago por devolver.')
  asiento({...ctx,c:{opId:ctx.c.opId+'-'+i}},'devolucion.proveedor',p.precio,p.numero)
  total+=p.precio
 }
 q.recibido=q.devuelto=true
 return 'Q-Express · Paquete devuelto · Reintegro de '+peso(total)
}
export function compostar(ctx,{paso,hojas}){
 const {e}=ctx,s=e.vivero,c=s.compost??={paso:0}
 const compras=e.campana.mundo?.compras,equipo=instalada(compras)
 exigir(equipo&&c.paso===paso&&[0,1,2].includes(paso),'COMPOST','Revisa el estado de la compostera.')
 const practica=e.campana.id==='ensayo-compost'
 let mensaje
 if(paso===0){
  if(hojas){
   const d=e.campana.mundo.obras
   exigir(d?.avance&&!d.avance.bolsa0,'COMPOST','La bolsa ya se vació.')
   d.avance.bolsa0=1
  }else{
   exigir(s.restosOrganicos>0,'COMPOST','Usa restos vegetales de una cosecha o la bolsa de hojas.')
   s.restosOrganicos--
  }
  c.paso=1
  mensaje='Gira la manivela para airear la mezcla.'
 }
 if(paso===1||paso===0&&equipo.automatica){
  iniciarCiclo(c,equipo,e.reloj.cultivoSeg,practica)
  mensaje=(equipo.automatica?'Ciclo automático iniciado.':'Mezcla aireada.')+' Cuando la barra verde se llene, retira el compost.'
 }else if(paso===2){
  exigir(e.reloj.cultivoSeg>=c.lista,'COMPOST','El compost aún no está maduro.')
  s.sustrato+=tandaML
  if(!compras.tierra){compras.tierra=1;s.sustrato=Math.max(0,s.sustrato-10000)}
  const reserva=c.enriquecido?'ricoML':'normalML'
  c[reserva]=(c[reserva]||0)+tandaML
  mensaje=(c.tutorialCompleto?'':'Tutorial completado · ')+'Recogiste 3 L de compost'+(c.enriquecido?' enriquecido':'')+' para el saco de sustrato.'+(practica?' Vuelve al menú de pausa para salir.':'')
  c.tutorialCompleto=true
  c.paso=0
  delete c.lista
  delete c.duracion
  delete c.enriquecido
 }
 s.revision++
 return mensaje
}
