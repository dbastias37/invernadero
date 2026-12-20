// Volumen entero en ml. El sustrato no plantado pertenece al recipiente.
// Una plántula viaja con su pan y desplaza solo ese volumen en el destino.
export const sector=k=>typeof k==='string'&&/^sector-[0-5]$/.test(k)
export const alveolo=k=>typeof k==='string'&&k.startsWith('celda-')
export const capacidad=k=>sector(k)?40000:alveolo(k)?100:1000
export const depositos={regadera:4000,balde:10000,spray:1000}
export const pasosMarco=['Trazar la base','Asegurar las esquinas','Fijar la primera hilera','Encajar la segunda hilera','Tender la malla de drenaje','Separar los sectores']
export function nuevoMedio(){
 return {suelos:{},apertura:false,kit:0,mezcla:0,agua:{regadera:0,spray:1000,balde:0}}
}
export const apto=(m,k)=>!sector(k)||m.kit===pasosMarco.length
export const lleno=(m,k)=>m.suelos[k]?.ml>=capacidad(k)
export const listo=(m,k)=>lleno(m,k)&&m.suelos[k]?.llano
export const reserva=k=>sector(k)?1100:alveolo(k)?50:280
export const litros=ml=>ml>=1000?(ml/1000).toLocaleString('es-CL',{maximumFractionDigits:2})+' L':ml+' ml'
const entero=n=>Number.isSafeInteger(n)&&n>0

// Adapta los gestos continuos a transacciones cortas del mismo guardado que
// usa la campaña. Nunca se modifica el original en una operación inválida.
export function trabajar(s,orden,lugares,especie){
 const {tipo,lugar:k,ml,herramienta,id}=orden
 const p=s.plantas[k],m=s.medio??=nuevoMedio()
 const suelo=m.suelos[k],vol=capacidad(k)
 const error=mensaje=>({error:mensaje})
 if(tipo==='abrirSaco'){
  if(m.apertura)return error('La costura ya está abierta.')
  m.apertura=true
  return {mensaje:'Saco abierto. Apunta a una celda y vierte la mezcla.'}
 }
 if(tipo==='armar'){
  if(m.kit!==orden.paso||m.kit>=pasosMarco.length)return error('Revisa el próximo punto de unión.')
  if(++m.kit===pasosMarco.length)m.mezcla=280000
  return {mensaje:m.mezcla?'Cajón preparado · Incluye siete sacos de 40 L.':pasosMarco[m.kit]}
 }
 if(tipo==='llenarAgua'){
  if(!Object.hasOwn(depositos,herramienta)||!entero(ml))return error('Revisa el recipiente.')
  if(m.agua[herramienta]>=depositos[herramienta])return error('Ya está lleno.')
  m.agua[herramienta]=Math.min(depositos[herramienta],m.agua[herramienta]+ml)
  return {mensaje:'Agua · '+litros(m.agua[herramienta])}
 }
 if(!lugares.includes(k)||!apto(m,k))return error('No se puede cultivar aquí.')
 if(tipo==='verterTierra'){
  if(!m.apertura)return error('Abre la costura del saco.')
  if(p||lleno(m,k)||!entero(ml))return error('Revisa el destino.')
  const disponible=sector(k)?m.mezcla+s.sustrato:s.sustrato
  const cantidad=Math.min(disponible,vol-(suelo?.ml||0),ml)
  if(cantidad<=0)return error('Repón sustrato en el notebook.')
  const granel=sector(k)?Math.min(m.mezcla,cantidad):0
  m.mezcla-=granel
  s.sustrato-=cantidad-granel
  const a=m.suelos[k]??={ml:0,llano:false,agua:0}
  a.agua*=a.ml/(a.ml+cantidad)
  a.ml+=cantidad
  a.llano=false
  return {mensaje:lleno(m,k)?'Al ras. Pasa la mano para aplanar.':litros(a.ml)+' de '+litros(vol)}
 }
 if(tipo==='alisar'){
  if(p||!lleno(m,k)||suelo.llano)return error('Completa la mezcla antes de nivelar.')
  suelo.llano=true
  return {mensaje:'Tierra nivelada. Puedes humedecerla y plantar.'}
 }
 if(tipo==='verterAgua'){
  if(p&&p.id!==id||!p&&id!=null)return error('El ejemplar se movió.')
  if(!Object.hasOwn(depositos,herramienta)||!entero(ml))return error('Revisa la herramienta.')
  if(!p&&!suelo)return error('Primero vierte sustrato.')
  if(!m.agua[herramienta])return error('Recarga en el lavadero.')
  const tope=p?especie.humedad[1]-2:74
  const base=p??suelo
  const tomar=Math.min(m.agua[herramienta],ml,Math.ceil((tope-base.agua)*reserva(k)/100))
  if(tomar<=0)return error('Ya está húmeda. Deja escurrir.')
  m.agua[herramienta]-=tomar
  base.agua=Math.min(tope,base.agua+tomar*100/reserva(k))
  return {mensaje:'Humedad '+Math.round(base.agua)+' % · Quedan '+litros(m.agua[herramienta])}
 }
 if(tipo==='plantar'){
  if(!especie||p)return error('Revisa el material de cultivo.')
  if(especie.aerea&&suelo)return error('El clavel del aire necesita un soporte sin tierra.')
  if(!especie.aerea&&!listo(m,k))return error('Llena y aplana la tierra primero.')
  return {agua:suelo?.agua||0}
 }
 if(tipo==='trasplantar'){
  const d=orden.destino
  if(!p||p.id!==id||!lugares.includes(d)||!apto(m,d)||s.plantas[d]||alveolo(d))return error('Prepara el destino.')
  if(p.edad<(sector(k)?4:alveolo(k)?3:2))return error('Deja desarrollar el cepellón.')
  if(especie.aerea){
   if(m.suelos[d])return error('Prepara un soporte sin tierra.')
   return {agua:p.agua}
  }
  if(!listo(m,d))return error('Prepara y aplana primero la tierra de destino.')
  const pan=Math.min(vol,sector(k)?350:vol)
  const aguaDestino=m.suelos[d].agua
  // Rellenar hasta la marca no desperdicia el sustrato que sale al cavar.
  if(sector(d))m.mezcla+=pan
  else s.sustrato+=pan
  if(vol>pan)m.suelos[k]={ml:vol-pan,agua:p.agua,llano:false}
  return {agua:Math.max(p.agua,aguaDestino)}
 }
 return error('Gesto no reconocido.')
}
