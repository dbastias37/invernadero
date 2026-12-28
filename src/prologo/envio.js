import {exigir} from '../logistica/base.js'
import {listo} from './pedido.js'

export const origen='Concepción'
export const nota=[
 'Sabes que no soy buena para envolver,',
 'pero espero que cada semilla que viene',
 'aquí dentro se transforme en una plantita',
 'que te ayude a sentir compañía',
 'en tu nueva tienda.'
]
export const envioCata=e=>e.envios?.find(q=>q.cata&&!q.recibido)

// Al cerrar la carga se considera el equipo de todos los pedidos del día,
// incluso si la llamada sigue en curso. El regalo no genera un cobro.
export function prepararCata(e,carga=[]){
 const a=e.campana,m=a.mundo
 if(!a.fisica||e.vivero.regalo||!m?.compras||envioCata(a))return
 const equipo={...m.compras}
 for(const q of carga)for(const item of q.items)equipo[item.id]=1
 if(!listo(equipo))return
 const numero='CCP-'+a.dia+'-'+(e.revision+1)
 const q={numero,dia:a.dia,llega:e.reloj.cultivoSeg,paso:0,cata:true,origen,
  items:[{id:'cata',nombre:'Regalo de Cata · '+origen,precio:0,donde:'Mesón negro',numero}]}
 // Conservar la apertura ya empezada de una partida anterior.
 if(m.prologo?.paso>0)q.ubicacion='meson'
 a.envios??=[]
 a.envios.push(q)
}

export function moverCata(e,{accion,numero}){
 const a=e.campana,q=envioCata(a),m=a.mundo
 exigir(q&&q.numero===numero&&listo(m.compras)&&m.prologo?.llamada===3,'ENTREGA','Termina la llamada y recibe primero el equipo del invernadero.')
 if(accion==='tomar'){
  exigir(q.suelo&&!q.ubicacion,'ENTREGA','Espera a que Q-Express deje el paquete en la vereda.')
  delete q.suelo
  q.ubicacion='manos'
  return 'De Cata · '+origen+' · Lleva la caja al mesón negro del invernadero.'
 }
 exigir(accion==='apoyar'&&q.ubicacion==='manos'&&m.prologo.instalado,'ENTREGA','Instala el mesón negro antes de dejar la caja.')
 q.ubicacion='meson'
 return 'Regalo de Cata · E para abrir la caja.'
}
