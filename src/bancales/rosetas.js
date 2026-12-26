// Una composición es una única maceta. El segundo ejemplar conserva su
// identidad dentro del primero, nunca ocupa otra entrada de plantas.
import {raizComun} from '../jardineras/catalogo.js'
import {tierraRestante} from '../jardineras/sustrato.js'
import {porClave} from '../vivero/catalogo.js'
import {objetivo} from '../fotones/motor.js'
import {capacidad,apto,alveolo,sector,listo} from '../huerto/medio.js'
import {restringida} from '../cosechas/motor.js'
import {medioDe} from '../cuidados/motor.js'

export const cuenco=k=>k?.startsWith('pliegue-extra-')&&capacidad(k)===1500
export const asociado=(p,id)=>!p||id==null?null:p.id===id?p:p.acompanante?.id===id?p.acompanante:null
export const roseta=p=>{
 const f=porClave.get(p?.clave)
 return f?.clave==='X001'||f?.tipo==='Suculenta en roseta'||f?.tipo==='Roseta xerófita'||f?.nombre.startsWith('Haworthia ')
}
const nombre=p=>porClave.get(p.clave).nombre
export const nombrePareja=p=>p.acompanante?nombre(p)+' + '+nombre(p.acompanante):nombre(p)
const intervalo=([a,b],[c,d])=>[Math.max(a,c),Math.min(b,d)]
export const humedad=p=>p.acompanante?intervalo(porClave.get(p.clave).humedad,porClave.get(p.acompanante.clave).humedad):porClave.get(p.clave).humedad
// Reserva de raíces en el cuenco. Las rosetas pequeñas admiten dos panes,
// las variedades de porte alto necesitan un recipiente individual.
const reserva=p=>Math.max(400,Math.ceil((porClave.get(p.clave).h||32)*20/50)*50)
const sana=p=>!restringida(p)&&!p.recogida&&!p.reserva&&!p.collar
export function impedimento(titular,otra){
 if(!cuenco(titular?.lugar))return 'Se necesita una Pliegue de 1,5 L para combinar dos rosetas.'
 if(!otra||titular.id===otra.id||titular.acompanante||otra.acompanante)return 'Hay espacio para dos ejemplares diferentes.'
 if(!roseta(titular)||!roseta(otra))return 'El cuenco solo admite una pareja de suculentas en roseta.'
 if(!sana(titular)||!sana(otra))return 'Revisa la salud de las dos plantas antes de unirlas.'
 if(titular.edad<2||otra.edad<(alveolo(otra.lugar)?3:sector(otra.lugar)?4:2))return 'Deja que se desarrollen los dos cepellones.'
 if(reserva(titular)+reserva(otra)>capacidad(titular.lugar))return 'Las dos raíces necesitan más de 1,5 L. Elige una roseta pequeña.'
 const [a,b]=intervalo(objetivo(titular),objetivo(otra))
 if(b-a<2)return 'Estas dos especies necesitan distinta luz.'
 const [min,max]=intervalo(porClave.get(titular.clave).humedad,porClave.get(otra.clave).humedad)
 if(max-min<10)return 'Estas dos especies no comparten un rango de riego.'
 if(Math.min(titular.agua,otra.agua)<min)return 'Hidrata ambas rosetas hasta al menos '+min+' %.'
 if(Math.max(titular.agua,otra.agua)>max)return 'Deja escurrir ambas rosetas hasta '+max+' %.'
 return ''
}
function desmarcar(p){
 delete p.precio;delete p.angulo
}
export function componer(s,orden,lugares){
 const {lugar:k,destino:d,id}=orden
 const m=s.medio,p=s.plantas[k],q=s.plantas[d]
 if(!m||!p||k===d||!lugares.includes(k)||!lugares.includes(d)||!apto(m,k)||!apto(m,d))return {error:'Revisa el origen y el destino.'}
 if(orden.tipo==='unirRosetas'){
  if(!q||p.id!==id||q.id!==orden.titular||p.lugar!==k||q.lugar!==d)return {error:'La composición cambió.'}
  const error=impedimento(q,p)
  if(error)return {error}
  const vol=capacidad(k),pan=Math.min(vol,350)
  if(vol>pan){
   const suelo=m.suelos[k]=tierraRestante(k,p.agua,vol-pan)
   if(p.cuidados)suelo.fertilidad=medioDe(p.cuidados)
  }
  // Se guarda únicamente la tierra desplazada en el cuenco.
  if(!raizComun(k))s.sustrato+=pan
  q.agua=p.agua=(q.agua*(capacidad(d)-pan)+p.agua*pan)/capacidad(d)
  desmarcar(q);desmarcar(p)
  delete s.plantas[k];delete p.pos
  p.lugar=d;q.acompanante=p
  return {mensaje:nombrePareja(q)+' · Un solo precio con T. Pala para volver a separar.'}
 }
 if(!p.acompanante||p.id!==orden.titular||!asociado(p,id)||!sana(p)||!sana(p.acompanante))return {error:'Revisa las dos rosetas antes de separarlas.'}
 if(q||alveolo(d)||!listo(m,d))return {error:'Prepara y nivela la tierra en un destino vacío.'}
 const sale=asociado(p,id),queda=sale===p?p.acompanante:p
 const [min,max]=porClave.get(sale.clave).humedad
 if(p.agua<min||m.suelos[d].agua>max)return {error:'Comprueba la humedad del cuenco y del destino.'}
 // Intercambio de dos panes de igual volumen. No se acredita sustrato extra.
 const agua=p.agua,pan=Math.min(350,capacidad(d))
 sale.agua=agua;queda.agua=agua+(m.suelos[d].agua-agua)*pan/capacidad(k)
 delete p.acompanante;delete m.suelos[d]
 desmarcar(sale);desmarcar(queda)
 s.plantas[k]=queda;s.plantas[d]=sale
 queda.pos=p.pos;sale.lugar=d;delete sale.pos
 return {mensaje:nombre(sale)+' asentada. '+nombre(queda)+' queda en el cuenco.'}
}
