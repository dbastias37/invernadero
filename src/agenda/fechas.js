// El día de campaña es la única fuente de tiempo. UTC evita que los cambios
// de hora del equipo desplacen los domingos o el inicio de un mes.
const inicio=Date.UTC(2027,0,1),ms=86400000
export const meses='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ')
export const semana='lunes martes miércoles jueves viernes sábado domingo'.split(' ')
export const mayuscula=t=>t[0].toUpperCase()+t.slice(1)
export const nombreEvento={vecinal:'Llamado vecinal',nocturna:'Venta nocturna',rebajas:'Venta rebajada',retiro:'Retiro',pedido:'Pedido'}
export const maxLlamados=4
export const diaValido=dia=>Number.isSafeInteger(dia)&&dia>=1&&inicio+(dia-1)*ms<=8640000000000000-62*ms
export function fecha(dia){
 const d=new Date(inicio+(dia-1)*ms)
 return {dia,numero:d.getUTCDate(),mes:d.getUTCMonth(),ano:d.getUTCFullYear(),columna:(d.getUTCDay()+6)%7}
}
export function rotuloFecha(dia,corta=false){
 const {numero,mes,columna}=fecha(dia)
 return corta?numero+' '+meses[mes].slice(0,3):mayuscula(semana[columna])+' '+numero+' de '+meses[mes]
}
export function mesDe(dia,salto=0){
 const origen=fecha(dia)
 const primero=1+(Date.UTC(origen.ano,origen.mes+salto,1)-inicio)/ms
 const {mes,ano,columna}=fecha(primero)
 const dias=new Date(Date.UTC(ano,mes+1,0)).getUTCDate()
 return {primero,ultimo:primero+dias-1,columna,filas:Math.ceil((dias+columna)/7),mes,ano}
}
export const eventoEn=(a,dia)=>a.agenda?.eventos?.[dia]
export function llamadosDelMes(a,dia){
 const {primero,ultimo}=mesDe(dia)
 let total=0
 for(let d=primero;d<=ultimo;d++)if(eventoEn(a,d)?.tipo==='vecinal')total++
 return total
}
