import {estresPoda,estresFuerte} from './formacion.js'
import {porClave} from '../vivero/catalogo.js'

// Los cambios de color se escalonan para no regenerar la planta a cada
// variación de humedad. Las hojas secas de una recuperación no reverdecen
// al aplicar el remedio ni al retirar el aro.
export function deterioro(p){
 const c=p.cuidados||{},[min,max]=porClave.get(p.clave)?.humedad||[0,100]
 const sed=p.agua<min*.55,exceso=p.agua>max+6
 if(p.caso||p.lugar==='rescate'||c.estres>=65||p.salud<65||sed||c.aire<32||c.N<21||c.foco)return 3
 if(Math.round(estresPoda(p))>=estresFuerte||p.plaga||c.estres>=36||p.salud<80||exceso||p.agua<min||c.N<31)return 2
 if(c.estres>=18||p.salud<91||p.agua>max||p.edad>=6.75)return 1
 return 0
}
export const nivelFoliar=p=>Math.max(p.danoFoliar||0,deterioro(p))
export const firmaCortes=p=>p?nivelFoliar(p)+'/'+(p.hojasCortadas?.join(',')||'')+'/'+(p.formacion?.total||0):''
export const firmaPoda=p=>firmaCortes(p)+(p?.formacion?'/'+Math.floor(p.formacion.reloj*20):'')
export const estados=['Sana','Amarilla','Marrón','Seca']

// El mismo nudo conserva su susceptibilidad al crecer, cambiar de maceta
// o pasar de la malla de la tienda a la de inspección. No se sortea al cortar.
export function dano(p,id,tipo,nivel=nivelFoliar(p)){
 if(tipo==='Espinas')return 0
 const anterior=p.hojasAfectadas?.[id]||0
 if(!nivel||anterior>=nivel)return anterior
 let h=(p.semillaVisual||0)>>>0
 for(let i=0;i<id.length;i++)h=Math.imul(h^id.charCodeAt(i),16777619)
 h=Math.imul(h^(h>>>16),2246822507)
 const azar=((h^(h>>>13))>>>0)/4294967296
 // En los casos del carro, las primeras hojas verdaderas muestran los
 // tres grados del daño incluso en ejemplares jóvenes de pocas hojas.
 if(p.caso||p.lugar==='rescate'){
  if(id==='h0')return 3
  if(id==='h1')return 2
  if(id==='h2')return 1
 }
 if(nivel===3&&azar<.102)return 3
 if(nivel>1&&azar<(nivel===3?.223:.083))return 2
 return anterior||+(azar<[0,.075,.211,.376][nivel])
}

export function ubicar(s,lugar,id){
 if(lugar==='vecinal')return s.vecinal?.paciente
 if(lugar==='rescate')return !s.vecinal?.paciente&&!s.vecinal?.visita&&s.cuidados?.rescate
 const p=s.plantas[lugar]
 return p?.acompanante?.id===id?p.acompanante:p
}

export function impedimento(p){
 if(!p||p.muerta)return 'Se necesita una planta viva.'
 if(p.edad<2)return 'Espera a que se abran las primeras hojas.'
 if(p.recogida)return 'Termina la cosecha antes de podar.'
 if(p.reserva)return 'La planta está reservada.'
}
