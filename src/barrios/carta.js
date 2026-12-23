import {espacioParaCita} from '../barrio/jornada.js'
import {exigir} from '../logistica/base.js'
import {hitos,sedeActual} from '../campana/red.js'
import {vecino} from '../barrio/retratos.js'
import {esDemo} from '../demo/edicion.js'

export const disponible=(sede,dia,s,h)=>!esDemo()&&sede==='hoja'&&s?.fisica&&
 (h?.jornadas>=3||h?.subgrupos>=6)&&
 (!s.carta||s.carta.respuesta==='despues'&&s.carta.dia<dia)

// Una cita ordinaria, sin alterar el acuerdo vigente. Se presenta en una
// próxima jornada de esta sede y sólo se cobra al entregar las macetas.
export function recibirCarta({e},{respuesta}){
 const a=e.campana,s=a.mercado
 exigir(a.restaurada&&disponible(sedeActual(e),a.dia,s,hitos(e)),'ETAPA','Este correo ya no está pendiente.')
 exigir(['encargo','visita','despues'].includes(respuesta),'ETAPA','Elige cómo responder a la oficina.')
 if(respuesta==='despues'){
  s.carta={respuesta,dia:a.dia}
  return 'Guardaste la carta. Podrás responder mañana o seguir con el barrio.'
 }
 const diaCita=s.jornada==null?a.dia:a.dia+1
 exigir(espacioParaCita(s,diaCita),'ETAPA','La libreta está llena. Mueve una cita antes de responder.')
 const ocupados=new Set([s.actual?.npc,...s.recientes,...s.encargos.map(q=>q.npc),...s.retiros.map(q=>q.npc)])
 const npc=Array.from({length:96},(_,i)=>(i+42)%96).find(i=>!ocupados.has(i))
 exigir(npc!=null,'ETAPA','Espera hasta que se libere una visita.')
 const pedido=respuesta==='encargo'
 const resumen=pedido?'Vengo de tu antigua oficina por las dos Echeveria elegans para recepción.':
  'Gracias por invitarme. ¿Qué planta compacta llevarías a la recepción de la oficina?'
 s.encargos.push({diaCita,npc,n:pedido?2:1,id:pedido?'echeveria_elegans':null,rasgos:pedido?[]:['compacta'],
  salud:60,tope:pedido?15000:7500,intentos:0,inicio:resumen,resumen,oficina:true})
 s.carta={respuesta,dia:a.dia,npc}
 return vecino(npc).nombre+' vendrá de la oficina en una próxima jornada'+
  (pedido?' por dos Echeveria elegans.':' a elegir una planta compacta.')
}
