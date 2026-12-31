import {contenido,incorporar,nivelar,porRaiz,raices,tierraRestante,volumenJardin} from '../jardineras/sustrato.js'
import {raizComun,unidad} from '../jardineras/catalogo.js'
import {porId,detectar,encargar,cotizar} from '../bancales/catalogo.js'
// Volumen entero en ml. El sustrato no plantado pertenece al recipiente.
// Una plántula viaja con su pan y desplaza solo ese volumen en el destino.
export const sector=k=>typeof k==='string'&&(/^sector-[0-5]$/.test(k)||!!detectar(k))
export const alveolo=k=>typeof k==='string'&&k.startsWith('celda-')
export const capacidad=k=>sector(k)?40000:alveolo(k)?100:raizComun(k)?porRaiz:k==='patio'?35000:(porId.get(k)?.ml??1000)
export const depositos={regadera:4000,balde:10000,spray:1000}
// La altura de la columna determina la velocidad de salida. La bomba
// manual del atomizador conserva más caudal con el depósito casi vacío.
export function presion(id,ml){
 if(!(ml>0)||!Object.hasOwn(depositos,id))return 0
 const minimo=id==='spray'?.55:.18
 return minimo+(1-minimo)*Math.sqrt(Math.min(1,ml/depositos[id]))
}
export const pasosMarco=['Trazar la base','Asegurar las esquinas','Fijar la primera hilera','Encajar la segunda hilera','Tender la malla de drenaje','Separar los sectores']
export function nuevoMedio(){
 return {suelos:{},apertura:false,kit:0,mezcla:0,agua:{regadera:0,spray:1000,balde:0}}
}
export function apto(m,k){
 const b=detectar(k)
 if(!b)return !sector(k)||m.kit===pasosMarco.length
 const a=m.bancales?.[+b[1]-1]
 return a?.paso===pasosMarco.length&&+b[2]<a.w*a.d
}
export const lleno=(m,k)=>m.suelos[k]?.ml>=capacidad(k)&&
 (!raizComun(k)||raices(k).every(q=>!m.suelos[q]||m.suelos[q].ml>=porRaiz))
export const listo=(m,k)=>lleno(m,k)&&m.suelos[k]?.llano
export const reserva=k=>sector(k)?1100:alveolo(k)?50:Math.round(Math.min(1100,280*Math.sqrt(capacidad(k)/1000)))
export const litros=ml=>ml>=1000?(ml/1000).toLocaleString('es-CL',{maximumFractionDigits:2})+' L':ml+' ml'
const entero=n=>Number.isSafeInteger(n)&&n>0

// Antes se guardaba sólo el total retirado. Las docenas intactas llegan
// selladas y una docena empezada se conserva abierta, incluso en partidas viejas.
export const porCaja=12
export function estadoTurba(m,i){
 const caja=m.cajasTurba?.[i]
 if(caja)return caja
 const usados=Math.min(porCaja,Math.max(0,(m.discosPrevios??m.discosUsados??0)-i*porCaja))
 return {paso:usados?3:0,quedan:porCaja-usados}
}
function registrarCaja(m,orden){
 const i=orden.caja
 if(!Number.isSafeInteger(i)||i<0||!entero(orden.paquetes)||i>=orden.paquetes)return
 const caja=estadoTurba(m,i)
 if(!caja.quedan)return
 m.discosPrevios??=m.discosUsados||0
 ;(m.cajasTurba??={})[i]=caja
 return caja
}

// Adapta los gestos continuos a transacciones cortas del mismo guardado que
// usa la campaña. Nunca se modifica el original en una operación inválida.
export function trabajar(s,orden,lugares,especie){
 const {tipo,lugar:k,ml,herramienta,id}=orden
 const p=s.plantas[k],m=s.medio??=nuevoMedio()
 const suelo=m.suelos[k],vol=capacidad(k)
 const error=mensaje=>({error:mensaje})
 if(tipo==='abrirTurba'){
  const caja=registrarCaja(m,orden)
  if(!caja||caja.paso!==orden.paso||caja.paso>=3)return error('Revisa la caja de turba.')
  caja.paso++
  return {mensaje:['','Abre la solapa izquierda.','Abre la solapa derecha.','Tomar discos de turba'][caja.paso]}
 }
 if(tipo==='abrirSaco'){
  if(m.apertura)return error('La costura ya está abierta.')
  m.apertura=true
  return {mensaje:'Saco abierto. Apunta a una celda y vierte la mezcla.'}
 }
 if(tipo==='bancal')return encargar(s,m,orden)
 if(tipo==='montarBancal'){
  const a=m.bancales?.[orden.n-1]
  if(!a||a.paso!==orden.paso||a.paso>=pasosMarco.length)return error('Revisa el próximo punto de unión.')
  if(++a.paso===pasosMarco.length){
   const sacos=a.sacos??cotizar(a.w,a.d).sacos
   m.mezcla+=sacos*40000
   return {mensaje:'Bancal listo · '+sacos+' sacos de 40 L junto al sustrato.'}
  }
  return {mensaje:pasosMarco[a.paso]}
 }
 if(tipo==='armar'){
  if(m.kit!==orden.paso||m.kit>=pasosMarco.length)return error('Revisa el próximo punto de unión.')
  if(++m.kit===pasosMarco.length)m.mezcla+=280000
  return {mensaje:m.kit===pasosMarco.length?'Cajón preparado · Incluye siete sacos de 40 L.':pasosMarco[m.kit]}
 }
 if(tipo==='vaciarBalde'){
  m.agua.balde=0
  return {mensaje:'Balde vacío'}
 }
 if(tipo==='llenarAgua'){
  if(!Object.hasOwn(depositos,herramienta)||!entero(ml))return error('Revisa el recipiente.')
  if(m.agua[herramienta]>=depositos[herramienta])return error('Ya está lleno.')
  m.agua[herramienta]=Math.min(depositos[herramienta],m.agua[herramienta]+ml)
  return {mensaje:'Agua · '+litros(m.agua[herramienta])}
 }
 if(!lugares.includes(k)||!apto(m,k))return error('No se puede cultivar aquí.')
 if(tipo==='ponerDisco'){
  if(!alveolo(k)||p||suelo)return error('Busca una celda vacía en el almácigo.')
  const caja=registrarCaja(m,orden)
  if(!caja)return error('No quedan discos. Pide otra docena.')
  if(caja.paso!==3)return error('Abre la caja de turba.')
  caja.quedan--
  m.discosUsados=(m.discosUsados||0)+1
  m.suelos[k]={disco:true,ml:10,llano:false,agua:0}
  return {mensaje:'Disco seco · Usa el aspersor hasta que se hinche.'}
 }
 if(tipo==='verterTierra'){
  if(suelo?.disco)return error('El disco solo necesita agua.')
  if(!m.apertura)return error('Abre la costura del saco.')
  if(p||lleno(m,k)||!entero(ml))return error('Revisa el destino.')
  const jardin=raizComun(k)&&unidad(s,k)
  const total=jardin?volumenJardin:vol,antes=jardin?contenido(s,jardin).ml:suelo?.ml||0
  const suelto=orden.ilimitado?total:orden.soloKit?Math.max(0,s.sustrato-10000):s.sustrato
  const disponible=m.mezcla+suelto
  const cantidad=Math.min(disponible,total-antes,ml)
  if(cantidad<=0)return error('Repón sustrato en el notebook.')
  const granel=sector(k)?Math.min(m.mezcla,cantidad):Math.max(0,cantidad-suelto)
  m.mezcla-=granel
  if(!orden.ilimitado)s.sustrato-=cantidad-granel
  if(jardin){
   incorporar(s,jardin,k,cantidad)
   return {mensaje:antes+cantidad===total?'Jardinera llena · Alisa toda la tierra de una pasada.':litros(antes+cantidad)+' de '+litros(total)}
  }
  const a=m.suelos[k]??={ml:0,llano:false,agua:0}
  a.agua*=a.ml/(a.ml+cantidad)
  a.ml+=cantidad
  a.llano=false
  return {mensaje:lleno(m,k)?'Al ras. Pasa la mano para aplanar.':litros(a.ml)+' de '+litros(vol)}
 }
 if(tipo==='alisar'){
  if(p||!lleno(m,k)||suelo.llano)return error('Completa la mezcla antes de nivelar.')
  if(raizComun(k)){
   if(!nivelar(s,k))return error('Completa la jardinera antes de nivelar.')
   return {mensaje:'Jardinera nivelada · Puedes plantar en cualquiera de los tres espacios.'}
  }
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
  if(base.disco){
   base.ml=Math.min(100,10+Math.floor(base.agua*1.8))
   base.llano=base.ml===100
  }
  return {mensaje:'Humedad '+Math.round(base.agua)+' % · Quedan '+litros(m.agua[herramienta])}
 }
 if(tipo==='plantar'){
  if(!especie||p)return error('Revisa el material de cultivo.')
  if(especie.aerea&&(suelo||raizComun(k)))return error('El clavel del aire necesita un soporte sin tierra.')
  if(!especie.aerea&&!listo(m,k))return error('Llena y aplana la tierra primero.')
  return {agua:suelo?.agua||0}
 }
 if(tipo==='trasplantar'){
  const d=orden.destino
  if(!p||p.collar||p.recogida?.paso>0||p.id!==id||!lugares.includes(d)||!apto(m,d)||s.plantas[d]||alveolo(d))return error('Prepara el destino.')
  if(p.edad<(sector(k)?4:alveolo(k)?3:2))return error('Deja desarrollar el cepellón.')
  if(especie.aerea){
   if(m.suelos[d]||raizComun(d))return error('Prepara un soporte sin tierra.')
   return {agua:p.agua}
  }
  if(!listo(m,d))return error('Prepara y aplana primero la tierra de destino.')
  const pan=Math.min(vol,capacidad(d),sector(k)?350:vol)
  const aguaDestino=m.suelos[d].agua
  if(Math.max(p.agua,aguaDestino)<especie.humedad[0])return error('Humedece la mezcla antes de asentar el cepellón.')
  if(aguaDestino>Math.max(75,especie.humedad[1]))return error('Espera a que escurra la mezcla antes de trasplantar.')
  // Rellenar hasta la marca no desperdicia el sustrato que sale al cavar.
  // La tierra desplazada por el cepellón vuelve al hueco de la jardinera.
  if(raizComun(k))m.suelos[k]=tierraRestante(k,p.agua,vol)
  else{
   if(sector(d))m.mezcla+=pan
   else s.sustrato+=pan
   if(vol>pan)m.suelos[k]={ml:vol-pan,agua:p.agua,llano:false}
  }
  return {agua:Math.max(p.agua,aguaDestino)}
 }
 return error('Gesto no reconocido.')
}
