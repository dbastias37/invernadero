import {vecino} from '../barrio/retratos.js'
import {problemas} from '../cultivo/sanidad.js'
import {nuevo} from '../cuidados/ficha.js'

// Una sola planta materializada. Las convocatorias que se solapan esperan
// en orden de llegada. El tagete del jugador nunca sale de su propio guardado.
const plagas=[['F001','acaros'],['O002','pulgon'],['F030','oidio']]
const suelo=[['O021','hipoxia'],['F019','maleza']]
const total=3

function recibir(v){
 const dia=v.dias[v.indice]
 if(!dia){v.paciente=null;return}
 const n=v.completados
 const [clave,caso]=[plagas[v.indice%3],suelo[v.indice%2],['O001','nitrogeno_bajo']][n]
 const nombre=vecino(((dia-1)*7+n*17)%96).nombre
 const p={id:'vecinal-'+dia+'-'+n,lugar:'vecinal',nombre,caso,clave,variante:0,edad:4,agua:58,
  semillaVisual:5634+Number(clave.slice(1)),manual:true,salud:76,calidad:70,revisada:false}
 const c=p.cuidados=nuevo(p)
 if(problemas[caso].transmite){
  p.plaga=p.cuarentena=true
  c.foco=caso;c.severidad=65
 }else if(caso==='hipoxia'){c.aire=21;p.agua=92}
 else if(caso==='maleza')c.maleza=true
 else c.N=18
 v.paciente=p
}

export function iniciarLlamado(s,dia){
 const v=s.vecinal??={dias:[],indice:0,completados:0}
 if(v.dias.includes(dia))return
 v.dias.push(dia)
 if(!v.paciente)recibir(v)
 s.revision++
}

// La pista, el útil resaltado y la acción permitida siempre coinciden.
export function pasoVecinal(p){
 const c=p.cuidados
 const paso=(accion,util,guia)=>({accion,util,guia})
 if(p.alta)return paso('devolver',null,'E en Rescate para devolver la planta a '+p.nombre+'.'+
  (p.hojasCortadas?.length?'':' Antes puedes podar con las tijeras de Cuidados.'))
 if(!p.revisada)return paso('sonda','sonda','Toma la sonda y arrástrala hacia abajo sobre la planta.')
 if(p.sucio)return paso('lavar','pileta','Frota el rociador en la pileta azul de la derecha.')
 if(p.cuarentena){
  if(!c.barrera)return paso('aro','aro',problemas[c.foco].nombre+' · Baja el aro para aislar la planta.')
  if(c.foco)return paso('tratar',c.foco,'Usa el rociador de '+problemas[c.foco].nombre+' de lado a lado.')
  if(c.revisiones<2)return paso('sonda','sonda','Control '+(c.revisiones+1)+'/2 · Baja la sonda sobre las hojas.')
  return paso('aro','aro','Dos controles limpios · Levanta el aro.')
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
 const terminado=i<v.indice,espera=i>v.indice,p=v.paciente
 const guia=terminado?'Todas las plantas volvieron a casa.':espera?'Termina el llamado anterior en el carro.':pasoVecinal(p).guia
 return {dia:v.dias[i],total,terminado,espera,completados:terminado?total:espera?0:v.completados,
  nombre:i===v.indice?p.nombre:'',guia}
}

export function cuidarVecino(s,orden,aplicar){
 const v=s.vecinal,p=v?.paciente
 if(!p||orden.id!==p.id)return {error:'Esa planta ya volvió a casa.'}
 const {accion,guia,util}=pasoVecinal(p)
 const manual=accion==='horquilla'&&p.caso==='maleza'&&orden.accion==='desmalezar'
 if(!manual&&orden.accion!==accion||(['tratar','nutrir'].includes(accion)&&orden.producto!==util))return {error:guia}
 if(accion==='devolver'){
  v.completados++
  const fin=v.completados===total
  if(fin){v.indice++;v.completados=0}
  recibir(v)
  return {mensaje:p.nombre+' retiró su planta. '+(fin?'Llamado completado.':v.completados+' de '+total+' altas.')}
 }
 // Usar el motor del carro con la dosis que trae la familia. Ni el stock
 // ni el rociador del cultivo se mezclan con los del préstamo vecinal.
 const t={stock:{[util]:1},sucio:p.sucio}
 const r=aplicar({plantas:{vecinal:p},cuidados:t},{...orden,alcance:0})
 if(r.error)return r
 p.sucio=!!t.sucio
 if(accion==='sonda'){
  p.revisada=true
  if(p.corregida)p.alta=true
 }else if(accion==='aro'&&!p.cuarentena){
  p.alta=true
  // Cumple el hito sin que la migración de partidas antiguas regale el carro.
  if(!s.aislamiento)s.aislamiento=v.aislamiento=true
 }else if(accion==='nutrir'||accion==='horquilla')p.corregida=true
 return {mensaje:(p.alta?'':p.nombre+' · ')+pasoVecinal(p).guia}
}
