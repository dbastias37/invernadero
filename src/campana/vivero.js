import {accionBonsai} from '../bonsai/motor.js'
import {tieneCarro,faltaCarro} from '../agenda/vecinos.js'
import {adaptarJardineras} from '../jardineras/sustrato.js'
import {nuevoMedio} from '../huerto/medio.js'
import {cajas} from '../proveedor/vereda.js'
import {accionJardin,reservada} from '../jardineras/motor.js'
import {unidad,jardin} from '../jardineras/catalogo.js'
import {podarHoja,podarRama} from '../poda/motor.js'
import {accionAerea} from '../aereas/motor.js'
import {ayudar} from '../auxilio/motor.js'
import {disponible as sePuedeComprar} from '../album/progreso.js'
import {asiento,exigir,idNuevo,local} from '../logistica/base.js'
import {porClave} from '../vivero/catalogo.js'
import {transcurrir} from './tiempo.js'
import {cuidar} from '../cuidados/motor.js'
import {nueva,operar} from '../vivero/motor.js'

// Una sola caja, incluso al continuar un guardado anterior al cuaderno.
export function sincronizar(e){
 const s=e.vivero??=nueva()
 exigir(s.version===1&&s.plantas&&s.lotes&&Array.isArray(s.cosecha)&&Array.isArray(s.ventas),'VERSION')
 adaptarJardineras(s,nuevoMedio)
 s.saldo=e.logistica.disponibleCLP
 // El riego automático y la protección durante la ausencia también actúan
 // sobre el único depósito del cuenco, incluso en una sede en reposo.
 for(const p of Object.values(s.plantas))if(p.acompanante)p.acompanante.agua=p.agua
}
export function existencias(e){
 const stock=[...e.campana.stock]
 for(const p of Object.values(e.vivero.plantas)){
  const f=porClave.get(p.clave)
  const q=p.acompanante
  if(q&&(q.edad<(q.cortes?6:5)||q.plaga||q.tratada||q.cuarentena||q.muerta||p.agua<porClave.get(q.clave).humedad[0]||p.agua>porClave.get(q.clave).humedad[1]))continue
  if(f&&p.edad>=5&&!p.plaga&&p.agua>=f.humedad[0]&&(!p.manual||
    !p.cuarentena&&!p.tratada&&!p.recogida&&p.agua<=f.humedad[1]&&!/^(sector|celda)-/.test(p.lugar))){
   stock.push({id:'vivero-'+p.id,especie:f.id,origen:'vivero',lugar:p.lugar,
    ejemplar:p.id,variante:p.variante,semillaVisual:p.semillaVisual})
  }
 }
 return stock
}
function registrarVenta(ctx,tipo,recibo,cliente){
 const {e}=ctx,l=e.logistica,s=local(e)
 const id=idNuevo(l,'venta'),totalCLP=recibo.monto,especie=porClave.get(recibo.clave).id
 const sku=(tipo==='cobrar'?'cosecha.':'planta.')+especie
 // Las compras de lotes y sustrato ya son egresos. El cuaderno no
 // distribuye el valor de un sobre entre sus ejemplares.
 const producto={id:'vivero-'+recibo.id,sku,lote:null,precioCLP:totalCLP,costoCLP:0,
  margenCLP:totalCLP,exposicionSeg:0,cantidad:1,unidad:'u',variante:recibo.variante}
 const lote=tipo==='cobrar'&&e.vivero.cosecha.find(x=>x.id===recibo.id)
 if(lote&&lote.origen!=null)Object.assign(producto,{lote:lote.id,origen:lote.origen,apta:lote.apta,cantidad:lote.gramos,unidad:'g'})
 l.ventas[id]={id,sede:e.sede,cliente:cliente?.id??lote?.feria?.cliente??'vivero',reserva:null,origen:'vivero',
  productos:[producto],totalCLP,abonoCLP:totalCLP,costoCLP:0,margenCLP:totalCLP,seg:e.reloj.cultivoSeg}
 asiento(ctx,'venta',totalCLP,id)
 e.campana.ventas++
 s.hitos.primera_venta=true
 const dia=e.campana.dia-1
 s.margenes[dia]=(s.margenes[dia]||0)+totalCLP
}
export function gestionar(ctx,{orden,lugares=[]},cliente=null,precio=null,enCaja=false){
 const {e}=ctx,s=e.vivero
 exigir(orden&&typeof orden.tipo==='string'&&Array.isArray(lugares),'INCOMPATIBLE','Revisa la acción del cuaderno.')
 if(orden.tipo==='abrirTurba'||orden.tipo==='ponerDisco'){
  exigir(orden.manual&&orden.paquetes===e.campana.mundo?.compras?.discos,'VIVERO','Revisa la caja de turba.')
 }
 if(orden.lugar==='vecinal'){
  const a=e.campana
  exigir(tieneCarro(a),'CARRO',faltaCarro)
  if(orden.tipo==='cuidar'&&['recibir','devolver'].includes(orden.accion))
   exigir(a.abierta&&a.cliente?.rescate&&a.cliente.id===orden.id,'CLIENTE','Espera a la persona de la cita en el mesón.')
 }
 const acuerdo=e.campana.mercado?.acuerdo?.lote
 if(orden.tipo==='bonsai'){
  const r=accionBonsai(s,orden)
  exigir(!r.error,'VIVERO',r.error)
  s.revision++
  return r.mensaje
 }
 if(orden.tipo==='jardin'){
  const mensaje=accionJardin(s,orden,acuerdo,cajas(e.campana))
  exigir(mensaje,'VIVERO','Revisa los anclajes, la reserva y el espacio disponible.')
  s.revision++
  return mensaje
 }
 if([orden.lugar,orden.destino].some(k=>reservada(unidad(s,k),acuerdo)))
  exigir(false,'RESERVA','Termina la venta de la jardinera antes de modificarla.')
 if(e.campana.fisica&&e.campana.mercado){
  if(orden.tipo==='vender'&&jardin(orden.lugar))exigir(false,'RESERVA','Vende la jardinera completa en el mostrador.')
  if(['unirRosetas','separarRosetas','trasplantar'].includes(orden.tipo)){
   const reservadas=e.campana.mercado.acuerdo?.lote||[]
   exigir(!reservadas.some(x=>x.lugar===orden.lugar||x.lugar===orden.destino),'RESERVA','Deshaz el acuerdo antes de modificar la maceta.')
  }
  if(orden.tipo==='vender'&&s.plantas[orden.lugar]?.acompanante)
   exigir(false,'RESERVA','Vende la composición como una sola maceta en el mostrador.')
  if(orden.tipo==='cobrar'&&s.cosecha.some(l=>l.id===orden.id&&l.origen!=null))
   exigir(enCaja,'ETAPA','Lleva el canasto al mostrador y retira la boleta.')
  if(orden.tipo==='cosechar'&&s.plantas[orden.lugar]?.manual)
   exigir(false,'ETAPA','Cosecha cada órgano en su lugar.')
 }
 if(orden.tipo==='podarHoja'||orden.tipo==='podarRama'){
  const podar=orden.tipo==='podarRama'?podarRama:podarHoja
  const r=podar(s,orden,e.campana.mercado?.acuerdo?.lote)
  exigir(!r.error,'VIVERO',r.error)
  s.revision++
  return r.mensaje
 }
 if(['colgar','insertar','podar'].includes(orden.tipo)){
  const msg=accionAerea(s,orden,e.campana.mercado?.acuerdo?.lote,8.4+2.4*(e.campana.mundo?.expansion?.modulos||5))
  exigir(msg,'VIVERO','Revisa el soporte, el espacio y las reservas antes de continuar.')
  s.revision++
  return msg
 }
 if(orden.tipo==='auxilio')return ayudar(ctx,orden)
 if(orden.tipo==='tiempo'){
  exigir(Number.isFinite(orden.segundos)&&orden.segundos>0&&orden.segundos<=3600,'INTERVALO','Intervalo de cultivo inválido.')
  transcurrir(ctx,orden)
  return ''
 }
 if(orden.tipo==='cuidar'){
  const saldo=s.saldo
  const r=cuidar(s,orden)
  exigir(!r.error,'VIVERO',r.error)
  if(saldo!==s.saldo)asiento(ctx,'cuidados',s.saldo-saldo,orden.accion)
  s.revision++
  return r.mensaje
 }
 if(e.campana.fisica&&orden.tipo==='comprar'){
  exigir(sePuedeComprar(orden.clave,e.pegatinas),'NIVEL','Esta especie aún no está disponible.')
 }
 if(orden.tipo==='muestra'){
  exigir(e.campana.ventas>0&&!s.muestra,'ETAPA','La muestra de Miga de Monte se entrega una vez tras la primera venta.')
  s.muestra=true;s.sustrato+=10000;s.revision++
  return 'Miga de Monte · Recibiste una muestra de 10 L.'
 }
 if(e.campana.fisica&&orden.tipo==='sustrato'){
  asiento(ctx,'sustrato',-9990,'10 L')
  s.sustrato+=10000;s.revision++
  return 'Se recibieron 10 L de sustrato.'
 }
 if(orden.tipo==='armar'&&e.campana.fisica&&e.campana.mundo?.planoCajon)
  exigir(false,'PLANO','Coloca primero las tablas sobre el plano del cajón.')
 if(orden.tipo==='bancal'&&e.campana.fisica){
  exigir(e.campana.mundo?.trazado?.entregado&&s.kitPagado,'PLANO','Recibe el kit antes de instalar el bancal.')
  const b=e.campana.mundo.trazado
  exigir(['x','z','w','d'].every(k=>b[k]===orden[k]),'PLANO','Guarda la nueva ubicación del bancal.')
  delete e.campana.mundo.trazado
 }
 const compras=e.campana.mundo?.compras
 if(orden.tipo==='enmendar')exigir(compras?.[orden.material],'ETAPA','Recibe el saco en la vereda.')
 if(orden.tipo==='verterTierra')orden={...orden,ilimitado:!!compras?.tierra}
 const r=operar(s,orden,lugares)
 exigir(r.ok,'VIVERO',r.mensaje)
 const diferencia=r.s.saldo-s.saldo
 if(diferencia<0){
  asiento(ctx,'vivero.'+orden.tipo,diferencia,orden.clave||'sustrato')
 }else if(diferencia>0){
  const recibo=r.s.ventas[0]
  exigir(recibo?.monto===diferencia&&recibo.id===orden.id,'CAJA')
  // El cliente paga el precio anunciado en el libro. El precio del
  // cuaderno solo se aplica a las ventas directas desde el notebook.
  if(cliente)recibo.monto=precio
  registrarVenta(ctx,orden.tipo,recibo,cliente)
 }
 const actual=r.s.plantas[orden.destino||orden.lugar]
 if(actual&&orden.pos)actual.pos=orden.pos
 e.vivero=r.s
 return r.mensaje
}
