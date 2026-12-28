import {vecino} from '../barrio/retratos.js'
import {problemas} from '../cultivo/sanidad.js'
import {nuevo} from '../cuidados/ficha.js'

// Una sola planta materializada. Las convocatorias que se solapan esperan
// en orden de llegada. El tagete del jugador nunca sale de su propio guardado.
const plagas=[['F001','acaros'],['O002','pulgon'],['F030','oidio']]
const suelo=[['O021','hipoxia'],['F019','maleza']]
const total=3

export const tieneCarro=a=>a.mundo?.compras?.['salud.carro']>0
export const faltaCarro='Pide el carro en Casa&Jardín → Cuidados. Podrás agendar al recibirlo.'
const identidad=(dia,n)=>((dia-1)*7+n*17)%96

// La visita se reserva al llegar la fecha. Solo el depósito en la bandeja
// la convierte en paciente. La mano es temporal, como en Observación.
function citar(v){
 const dia=v.dias[v.indice]
 v.paciente=null
 if(!dia){v.visita=null;return}
 const n=v.completados
 const [clave,caso]=[plagas[v.indice%3],suelo[v.indice%2],['O001','nitrogeno_bajo']][n]
 const nombre=vecino(identidad(dia,n)).nombre
 const p={id:'vecinal-'+dia+'-'+n,lugar:'vecinal',nombre,caso,clave,variante:0,edad:4,agua:58,
  semillaVisual:5634+Number(clave.slice(1)),manual:true,salud:76,calidad:70,revisada:false}
 const c=p.cuidados=nuevo(p)
 if(problemas[caso].transmite){
  p.plaga=p.cuarentena=true
  c.foco=caso;c.severidad=65
 }else if(caso==='hipoxia'){c.aire=21;p.agua=92}
 else if(caso==='maleza')c.maleza=true
 else c.N=18
 v.visita=p
}

// Las partidas anteriores ya podían tener tratamientos en curso. Se
// conserva su ficha y se cita de nuevo solo a quien todavía no fue atendido.
export function migrarLlamado(s){
 const v=s?.vecinal,p=v?.paciente
 if(p&&!p.recibida&&!v.visita&&!p.revisada&&!p.alta&&!p.hojasCortadas?.length&&!p.cuidados?.confirmado){
  v.visita=p
  v.paciente=null
 }
}

export function visitaRescate(a,s){
 const v=s.vecinal,p=v?.visita||v?.paciente
 if(!p||!tieneCarro(a)||!a.abierta||a.mercado?.soloRetiros)return
 const npc=identidad(v.dias[v.indice],v.completados)
 return {id:p.id,npc,nombre:p.nombre,rescate:true}
}

export function iniciarLlamado(s,dia){
 const v=s.vecinal??={dias:[],indice:0,completados:0}
 if(v.dias.includes(dia))return
 v.dias.push(dia)
 if(!v.paciente&&!v.visita)citar(v)
 s.revision++
}

// La pista, el útil resaltado y la acción permitida siempre coinciden.
export function pasoVecinal(p){
 const c=p.cuidados
 const paso=(accion,util,guia)=>({accion,util,guia})
 if(p.alta)return paso('devolver',null,'Pulsa E sobre la maceta y devuélvela a '+p.nombre+'.'+
  (p.hojasCortadas?.length?'':' Antes puedes podar con las tijeras de Cuidados.'))
 if(!p.revisada)return paso('sonda','sonda','Baja la sonda hasta la tierra para medir y revisar la planta.')
 if(p.sucio)return paso('lavar','pileta','En la pileta de Enjuague, mueve el rociador de lado a lado.')
 if(p.cuarentena){
  if(!c.barrera)return paso('aro','aro',problemas[c.foco].nombre+' · Baja el anillo de aislamiento sobre la planta.')
  if(c.foco)return paso('tratar',c.foco,'Usa el rociador de '+problemas[c.foco].nombre+' de lado a lado.')
  if(c.revisiones<2)return paso('sonda','sonda','Control '+(c.revisiones+1)+'/2 · Baja la sonda y revisa la planta.')
  return paso('aro',null,'Dos controles limpios · Arrastra el anillo de la planta hacia arriba.')
 }
 if(p.corregida)return paso('sonda','sonda','Comprueba la recuperación con la sonda.')
 if(p.caso==='nitrogeno_bajo')return paso('nutrir','N','Nitrógeno bajo · Vierte una medida del frasco N.')
 return paso('horquilla','horquilla',p.caso==='hipoxia'?'Poco aire · Drena con la horquilla.':'Con la mano libre, tira de la maleza hacia arriba o usa la horquilla.')
}

export function estadoLlamado(s,dia){
 const v=s?.vecinal
 if(!v)return null
 const i=dia==null?v.indice:v.dias.indexOf(dia)
 if(i<0||i>=v.dias.length)return null
 const terminado=i<v.indice,espera=i>v.indice,p=v.paciente||v.visita
 const guia=terminado?'Todas las plantas volvieron a casa.':espera?'Termina el rescate anterior en el carro.':
  v.visita?'Abre al público y recibe la maceta de '+p.nombre+' en el mesón.':pasoVecinal(p).guia
 return {dia:v.dias[i],total,terminado,espera,completados:terminado?total:espera?0:v.completados,
  nombre:i===v.indice?p.nombre:'',guia}
}

export function cuidarVecino(s,orden,aplicar){
 const v=s.vecinal,p=v?.paciente
 if(orden.accion==='recibir'){
  if(p||!v?.visita||v.visita.id!==orden.id)return {error:'Esta maceta ya no está pendiente.'}
  v.paciente=v.visita
  v.paciente.recibida=true
  v.visita=null
  return {mensaje:v.paciente.nombre+' · '+pasoVecinal(v.paciente).guia}
 }
 if(!p||orden.id!==p.id)return {error:'Esa planta ya volvió a casa.'}
 const {accion,guia,util}=pasoVecinal(p)
 const manual=accion==='horquilla'&&p.caso==='maleza'&&orden.accion==='desmalezar'
 if(!manual&&orden.accion!==accion||(['tratar','nutrir'].includes(accion)&&orden.producto!==util))return {error:guia}
 if(accion==='devolver'){
  v.completados++
  const fin=v.completados===total
  if(fin){v.indice++;v.completados=0}
  citar(v)
  return {mensaje:p.nombre+' retiró su planta. '+(fin?'Rescate vecinal completado.':v.completados+' de '+total+' altas.')}
 }
 // Usar el motor del carro con la dosis que trae la familia. Ni el stock
 // ni el rociador del cultivo se mezclan con los de la visita vecinal.
 const t={stock:{[util]:1},sucio:p.sucio,rociadorSucio:p.rociadorSucio}
 const r=aplicar({plantas:{vecinal:p},cuidados:t},{...orden,alcance:0})
 if(r.error)return r
 p.sucio=!!t.sucio
 if(t.rociadorSucio)p.rociadorSucio=t.rociadorSucio
 else delete p.rociadorSucio
 if(accion==='sonda'){
  p.revisada=true
  if(p.corregida)p.alta=true
 }else if(accion==='aro'&&!p.cuarentena){
  p.alta=true
  s.aislamiento=true
 }else if(accion==='nutrir'||accion==='horquilla')p.corregida=true
 return {mensaje:(p.alta?'':p.nombre+' · ')+pasoVecinal(p).guia}
}
