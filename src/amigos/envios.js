import {incluyeEspecie} from '../demo/catalogo.js'
import {porClave} from '../vivero/catalogo.js'
import {porId} from '../bancales/catalogo.js'
import {exigir} from '../logistica/base.js'
import {anotar,ejemplares,recipiente} from './pasaporte.js'
import {operacionValida,codigoValido,empaquetar} from './paquete.js'

const maceta=k=>/^(vivero-[0-4]|(arcilla|marron|cacao)-[0-2]|negra|surco(-mini)?|marfil|crema|pliegue|patio|grafito)$/.test(k)||!!porId.get(k)?.ml
export function impedimento(p,a,yo){
 if(!maceta(p.lugar)||p.acompanante)return 'Usa una maceta individual de pie.'
 if(p.edad<2||p.muerta||p.plaga||p.cuarentena||p.tratada||p.cuidados?.foco)return 'Espera un brote sano y con alta.'
 if(p.reserva||p.recogida||p.collar||a.mercado?.acuerdo?.lote?.some(v=>v.id===p.id||v.lugar===p.lugar))return 'Termina la reserva o la cosecha.'
 if(p.pasaporte?.duenos.length&&p.pasaporte.duenos.at(-1).id!==yo)return 'Entra con la cuenta que recibió esta planta.'
 if(a.abierta)return 'Cierra la tienda antes de preparar regalos.'
 return ''
}
const verificar=(ok,mensaje='Revisa la entrega pendiente.')=>exigir(ok,'REGALO',mensaje)
const misma=(r,d)=>r&&r.id===d.id&&r.yo===d.yo
// Una operación en dos pasos por sentido. El identificador de reintento
// se escribe en la partida ANTES de publicar o reclamar en el servidor.
export function intercambio(e,d){
 const {campana:a,vivero:s}=e,m=e.correspondencia??={}
 verificar(a.fisica&&codigoValido(d.yo)&&operacionValida(d.id))
 if(d.accion==='enviar'){
  const p=s.plantas[d.lugar]
  verificar(!m.salida&&!m.entrada&&p?.pasaporte?.uid===d.uid&&d.revision===e.revision,'La planta cambió. Revisa la carta antes de enviarla.')
  const motivo=impedimento(p,a,d.yo)
  verificar(!motivo,motivo)
  m.salida={id:d.id,yo:d.yo,planta:p,sede:e.sede}
  delete s.plantas[d.lugar]
  if(a.mercado?.expuestas)a.mercado.expuestas=a.mercado.expuestas.filter(id=>id!==p.id)
  s.revision++
  return 'Planta embalada.'
 }
 if(d.accion==='confirmar'){
  verificar(misma(m.salida,d)&&m.salida.sede===e.sede,'Confirma la entrega en la sucursal de origen.')
  if(d.devuelta){
   const p=m.salida.planta
   verificar(!s.plantas[p.lugar]&&!s.medio?.suelos[p.lugar],'Libera la maceta de origen para recuperar la planta.')
   s.plantas[p.lugar]=p
   s.revision++
  }
  delete m.salida
  return d.devuelta?'Envío cancelado. La planta volvió a su sitio.':'Carta y planta enviadas por Q-Express.'
 }
 if(d.accion==='reservar'){
  verificar(!m.salida&&!m.entrada&&operacionValida(d.recibo)&&s.regalo&&a.mundo?.compras,'Recibe primero el kit de Cata y termina los retiros pendientes.')
  verificar(incluyeEspecie(d.clave),'Esta especie requiere la edición completa.')
  verificar(!a.envios?.some(q=>q.regalo&&!q.recibido),'Abre primero tu regalo anterior en la vereda.')
  m.entrada={id:d.id,yo:d.yo,recibo:d.recibo,sede:e.sede}
  return 'Solicitando el envío.'
 }
 verificar(misma(m.entrada,d)&&m.entrada.recibo===d.recibo&&m.entrada.sede===e.sede,'Vuelve a la sucursal donde solicitaste el envío.')
 if(d.accion==='liberar'){
  delete m.entrada
  return 'La carta ya se retiró en otra partida.'
 }
 verificar(d.accion==='recibir')
 const planta=empaquetar(d.planta),f=planta.pasaporte
 verificar(f.viaje===d.id&&f.duenos.at(-1)?.id===d.yo&&incluyeEspecie(planta.clave))
 for(const local of [e,...Object.values(e.red?.reposo||{})]){
  verificar(!ejemplares(local.vivero).some(p=>p.pasaporte?.uid===f.uid)&&
   !local.campana.envios?.some(q=>q.numero==='regalo-'+d.id||q.regalo?.pasaporte.uid===f.uid),'Ya tienes este ejemplar en una sucursal.')
 }
 const nombre=porClave.get(planta.clave).nombre+' de '+f.duenos.at(-2).nombre
 const numero='regalo-'+d.id
 a.envios??=[]
 a.envios.push({numero,dia:a.dia,llega:e.reloj.cultivoSeg,paso:0,regalo:planta,
  items:[{id:'regalo',nombre,precio:0,donde:'Maceta libre',numero}]})
 delete m.entrada
 return 'Q-Express · '+nombre+' llegará en el próximo reparto.'
}
export function abrirRegalo(e,q,lugares){
 const s=e.vivero,p=q.regalo
 verificar(incluyeEspecie(p.clave),'Abre la caja en la edición completa.')
 const libre=k=>maceta(k)&&!s.plantas[k]&&!s.medio?.suelos[k]&&(!porId.has(k)||e.campana.mundo?.compras?.['maceta.'+k])
 const lugar=lugares?.find(libre)
 verificar(lugar,'Deja una maceta individual vacía, sin tierra y sin apilar. Tu planta sigue en la caja.')
 if(p.edad>=7)p.recibidaMadura=true
 p.id=++s.serie;p.lugar=lugar
 anotar(p,e.campana.dia,'regalo','Recibida por Q-Express · '+recipiente(lugar))
 s.plantas[lugar]=p
 q.items[0].donde=recipiente(lugar)
 delete q.regalo
}
