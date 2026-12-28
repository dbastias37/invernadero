import {abonar} from '../obras/compostaje.js'
// Índices de juego, sin equivalencia química. El suelo conserva sus reservas
// al rotar cultivos, mientras que la planta conserva su historial sanitario.
import {kits,instalar,configurar,distribuir} from '../riego/motor.js'
import {malezaDe} from './malezas.js'
import {raizComun} from '../jardineras/catalogo.js'
import {raices} from '../jardineras/sustrato.js'
import {deterioro} from '../poda/estado.js'
import {cuidarVecino} from '../agenda/vecinos.js'
import {fresco,nuevo} from './ficha.js'
import {especies,banda,limitar} from '../cultivo/especies.js'
import {problemas} from '../cultivo/sanidad.js'
import {porClave} from '../vivero/catalogo.js'
import {detectar} from '../bancales/catalogo.js'
import {capacidad,listo,sector,alveolo} from '../huerto/medio.js'

const acotar=n=>limitar(n,0,100)
export const nombresNPK={N:'Nitrógeno',P:'Fósforo',K:'Potasio'}
const nutrientes=['N','P','K','micro']
const stock=['N','P','K','micro','pulgon','acaros','oidio']
const deSuelo=[...nutrientes,'ph','aire','sales']
export const medioDe=c=>Object.fromEntries([...deSuelo,'maleza','vermiculita'].map(k=>[k,c[k]]))
const mezcla=(a,b,r)=>({...b,...(a.vermiculita&&r>0?{vermiculita:true}:{}),...Object.fromEntries(deSuelo.map(k=>[k,a[k]*r+b[k]*(1-r)]))})
const perfil=e=>especies[e.id]||especies[e.roca?'echeveria_elegans':e.frutal?'solanum_lycopersicum_cherry':e.clave.startsWith('O')?'tagetes_patula':'lactuca_sativa_hoja']
export const fase=(e,p)=>perfil(e).fases.at(Math.min(Math.floor(p.edad),perfil(e).fases.length-1))
export const problema=p=>p.agua>84?'oidio':p.semillaVisual%2?'acaros':'pulgon'
export function broteActivo(p){
 const c=p.cuidados
 if(p.tratada||p.muerta||!p.plaga&&!c?.foco)return null
 return {foco:c?.foco||problema(p),intensidad:c?.foco?c.extension??c.severidad??60:12+Math.min(38,(c?.sospecha||0)/8)}
}
export const costoRiego=kits[0].precio,costoRecarga=6290
const iniciar=s=>s.cuidados??={tic:0,ml:0,stock:Object.fromEntries(stock.map(k=>[k,12])),rescate:paciente()}

function paciente(){
 const p={id:'rescate',lugar:'rescate',clave:'O001',variante:0,edad:4,agua:58,semillaVisual:3297,manual:true,
  plaga:true,revisada:false,cuarentena:true,salud:72,calidad:70}
 p.cuidados={...nuevo(p),foco:'oidio',severidad:60}
 return p
}
export const prepararRescate=s=>iniciar(s).rescate
export const rescate=s=>s.cuidados?s.cuidados.rescate:paciente()

function infectar(p,k,latente=0){
 Object.assign(p.cuidados,{foco:k,severidad:60,extension:60,latente,revisiones:0,confirmado:false})
 p.plaga=p.cuarentena=true
 p.revisada=false
 delete p.precio
}

export function enmendar(s,{material,lugar,id}){
 const planta=s.plantas[lugar],suelo=s.medio?.suelos[lugar]
 if(!['urea','coco','vermiculita'].includes(material)||planta?.id!==id||planta?.muerta||planta?.cuarentena||
    (!planta&&(!suelo?.llano||suelo.disco))||planta&&(!planta.manual||planta.aerea))
  return {error:'Elige tierra nivelada o una planta sana.'}
 const c=planta?(planta.cuidados??=nuevo(planta)):(suelo.fertilidad??=fresco())
 if(material==='urea'){
  if(c.N>=75)return {error:'Ya hay suficiente nitrógeno.'}
  c.N=Math.min(85,c.N+15)
  return {mensaje:'Urea · Nitrógeno '+Math.round(c.N)+' %'}
 }
 if(material==='coco'){
  if(c.aire>=100)return {error:'El suelo ya está aireado.'}
  c.aire=Math.min(100,c.aire+18)
  return {mensaje:'Fibra de coco · Aireación '+Math.round(c.aire)+' %'}
 }
 if(c.vermiculita)return {error:'La mezcla ya contiene vermiculita.'}
 c.vermiculita=true
 return {mensaje:'Vermiculita · El suelo retendrá más humedad.'}
}

export function cambioSuelo(s,orden,previo){
 const {tipo,lugar:k,destino:d}=orden
 const suelos=s.medio?.suelos,original=previo.medio?.suelos
 const a=previo.plantas[k],c=a?.cuidados
 if(tipo==='plantar'&&s.plantas[k]){
  const p=s.plantas[k]
  p.cuidados=nuevo(p,original?.[k]?.fertilidad)
 }else if(tipo==='verterTierra'&&suelos?.[k]){
  const destinos=raizComun(k)?raices(k):[k]
  const ml=destinos.reduce((total,q)=>total+Math.max(0,(suelos[q]?.ml||0)-(original?.[q]?.ml||0)),0)
  const aporte=abonar(s.compost,ml),entrada=fresco()
  for(const n of nutrientes)entrada[n]+=aporte
  for(const q of destinos){
   const origen=original?.[q],t=suelos[q]
   if(!t?.ml||origen?.ml===t.ml)continue
   t.fertilidad=mezcla(origen?.fertilidad||fresco(),entrada,(origen?.ml||0)/t.ml)
   t.fertilidad.maleza=origen?.fertilidad?.maleza||false
  }
 }else if(tipo==='trasplantar'&&s.plantas[d]){
  const p=s.plantas[d],pan=sector(k)?350:capacidad(k)
  p.cuidados??=nuevo(p)
  const suelo=medioDe(c||p.cuidados)
  if(suelos?.[k])suelos[k].fertilidad=suelo
  Object.assign(p.cuidados,mezcla(suelo,original?.[d]?.fertilidad||fresco(),Math.min(1,pan/capacidad(d))))
 }else if(tipo==='cosechar'&&c&&!s.plantas[k]&&suelos?.[k])suelos[k].fertilidad=medioDe(c)
}

function vecindad(p,s){
 const k=p.lugar,i=+k.split('-').at(-1)
 if(alveolo(k)||sector(k)){
  const id=detectar(k)?.[1]
  const ancho=id?(s.medio?.bancales?.find(b=>b.n===+id)?.w||4):sector(k)?3:4
  return [k.slice(0,k.lastIndexOf('-')),i%ancho,Math.floor(i/ancho)]
 }
 if(p.pos)return ['suelo',Math.round(p.pos.x/.4),Math.round(p.pos.z/.4)]
 return [k,0,0]
}
function peso(p,q,s){
 // Las macetas en estantes distintos no son vecinas por compartir X/Z.
 // Usar distancia física entre soportes y conservar la cuadrícula de siembra.
 if(p.pos&&q.pos){
  if(Math.abs((p.pos.y??0)-(q.pos.y??0))>.31)return 0
  if(!sector(p.lugar)&&!alveolo(p.lugar)||!sector(q.lugar)&&!alveolo(q.lugar)){
   const d=Math.hypot(p.pos.x-q.pos.x,p.pos.z-q.pos.z)
   return d<=.41?1:d<=.57?.35:0
  }
 }
 const [a,x,z]=vecindad(p,s),[b,u,v]=vecindad(q,s)
 if(a!==b||Math.abs(x-u)>1||Math.abs(z-v)>1)return 0
 return x===u||z===v?1:.35
}
function contagios(plantas,s,humedad){
 const altas=[]
 const fuentes=plantas.filter(p=>!p.muerta&&!p.tratada&&p.cuidados.foco&&!p.cuidados.barrera&&!p.cuidados.latente)
 for(const p of plantas){
  const c=p.cuidados
  if(c.latente)c.latente--
  if(c.foco||p.cuarentena||p.muerta||p.tratada||c.barrera)continue
  for(const tipo of ['pulgon','acaros','oidio']){
   const r=problemas[tipo],e=perfil(porClave.get(p.clave))
   if(p.edad<r.desde||r.huespedes!=='*'&&!r.huespedes.includes(e.producto))continue
   const ambiente=tipo==='oidio'?(c.ventilacion>85?.5:p.agua>80?1.3:1)*(1+(p.pos?.x>=8.4?humedad/50:0)):tipo==='acaros'&&p.agua<30?1.25:1
   let suma=0
   for(const q of fuentes)if(q.cuidados.foco===tipo&&(tipo!=='oidio'||q.clave===p.clave))suma+=peso(p,q,s)*q.cuidados.severidad/10
   const exp=c.exposicion[tipo]=acotar((c.exposicion[tipo]||0)+(suma?suma*ambiente:-3))
   if(exp>=30){altas.push([p,tipo]);break}
  }
 }
 for(const [p,tipo] of altas)infectar(p,tipo,1)
}

function evaluar(p,e,dt,ausente){
 const c=p.cuidados,f=fase(e,p),[min,max]=e.humedad
 const avance=Math.max(0,p.edad-c.edad)
 c.edad=p.edad
 c.temperatura=20+(p.calor||0)
 c.ventilacion=c.barrera?90:70
 if(!e.aerea){
  for(const k of nutrientes)c[k]=acotar(c[k]-avance*f[k][1]*.148)
  c.saturacion=p.agua>87?(c.saturacion||0)+dt:0
  c.aire=limitar(c.aire+dt*(c.saturacion>120?-.14:.06),12,100)
  c.ph=limitar(c.ph+avance*c.sales/280,4,9)
  if(!c.desmalezado&&p.edad>=4&&!p.muerta&&(
   sector(p.lugar)?p.semillaVisual%7===1:
   p.manual&&!alveolo(p.lugar)&&!['vecinal','rescate'].includes(p.lugar)&&p.semillaVisual%13===3
  ))c.maleza=true
 }
 const limites=[
  [banda(c.temperatura,f.temp),'Calor · Baja la luz artificial'],
  [banda(c.aire,f.aire),'Poco aire · Drena con la horquilla'],
  [banda(c.ph,f.ph),'pH fuera de rango · Remueve la mezcla'],
  [1-c.sales/110,'Sales altas · Airear y retirar el exceso'],
  [c.maleza?.76:1,c.maleza?malezaDe(p).nombre+' · Tira hacia arriba con la mano libre':''],
  ...nutrientes.map(k=>[banda(c[k],f[k]),c[k]>82?'Exceso de '+k+' · Usa la horquilla':'Falta '+k+' · Busca el frasco en Cuidados'])
 ]
 const [factor,causa]=limites.reduce((a,b)=>a[0]<=b[0]?a:b)
 p.salud??=100
 p.calidad??=100
 if(!ausente){
  const riesgo=Math.min(factor,p.factorLuz??1,p.agua<min*.7||p.agua>max+5?.2:1,c.foco?.15:1)
  c.estres=acotar(c.estres+dt*(riesgo<.85?(1-riesgo)/10:-.16))
  if(c.estres>=80&&riesgo<.85)p.salud=Math.max(10,p.salud-dt*.045)
  if(!c.estres)p.salud=acotar(p.salud+dt*.06)
  p.calidad=acotar(Math.min(p.salud,c.cicatriz?91:100))
 }
 p.factorCuidados=limitar(factor*(.4+.006*p.salud)*(c.estres>=55?.75:1))
 p.avisoCuidados=c.foco?c.confirmado?problemas[c.foco].nombre+' · '+(c.barrera?'Tratar en aislamiento':'Instala el aro'):problemas[c.foco].senal+' · Usa la sonda':
  p.cuarentena?c.revisiones>=2?'Retira el aro':'Comprueba con la sonda':
  factor<1?causa:Math.max(0,...Object.values(c.exposicion))>=10?'Exposición · Revisa las vecinas':
  c.estres>=25?'En recuperación · Estrés '+Math.round(c.estres):''
}

export function avanzarCuidados(s,mundo,seg,horaInicio,ausente=false,delegado=false){
 if(!Number.isFinite(seg)||seg<=0)return
 const plantas=Object.values(s.plantas)
 if(!plantas.length&&!s.cuidados)return
 const t=iniciar(s)
 // La vecina se hace cargo de la llave al delegar el riego.
 if(!delegado)distribuir(s,mundo,seg,horaInicio)
 for(const p of plantas){
  const e=porClave.get(p.clave)
  const c=p.cuidados??=nuevo(p)
  if(p.plaga&&!c.foco&&!p.cuarentena&&!ausente){
   // Una simple mota en el tutorial aún puede quitarse a mano.
   c.sospecha=(c.sospecha||0)+seg
   if(c.sospecha>=300)infectar(p,problema(p))
  }
  if(!p.plaga)c.sospecha=0
  // Un foco sin tratar se extiende en tiempo de juego. La barrera
  // frena su desarrollo y el tratamiento elimina inmediatamente la colonia.
  if(c.foco&&!ausente&&!c.latente){
   const favorable=c.foco==='oidio'?p.agua>80:c.foco==='acaros'?p.agua<30:c.estres>45
   c.extension=acotar((c.extension??c.severidad??60)+seg*(favorable?.038:.022)*(c.barrera?.35:1))
  }
  const antes=c.estres
  evaluar(p,e,seg,ausente)
  // Conservar el tejido necrosado tras corregir el ambiente. El daño leve
  // sigue siendo reversible y no afecta a brotes sin hojas verdaderas.
  if(p.edad>=2&&!ausente&&(antes<36&&c.estres>=36||antes<65&&c.estres>=65))
   p.danoFoliar=Math.max(p.danoFoliar||0,deterioro(p))
 }
 if(!ausente){
  t.tic+=seg
  while(t.tic>=300){contagios(plantas,s,mundo?.techo?.humedad||0);t.tic-=300}
 }
}

export function diagnostico(p){
 const c=p.cuidados||nuevo(p)
 const r=Math.round
 const cambio=c.anterior!=null?r(c.anterior)+'→':''
 const h='Agua '+cambio+r(p.agua)+'% · N · Nitrógeno '+r(c.N)+' · P · Fósforo '+r(c.P)+' · K · Potasio '+r(c.K)+' µ '+r(c.micro)
 const riesgo=p.avisoCuidados||p.avisoLuz||'Sin señales activas'
 return h+' · pH '+c.ph.toFixed(1)+' · Aire '+r(c.aire)+'% · '+r(c.temperatura||20)+'° · Salud '+r(p.salud??100)+' · '+riesgo
}

const error=error=>({error}),bien=mensaje=>({mensaje})
export function opciones(s,p,producto,alcance){
 const grupo=[p]
 if(alcance&&p.lugar!=='rescate'&&(sector(p.lugar)||alveolo(p.lugar))){
  const [a,x,z]=vecindad(p,s)
  for(const q of Object.values(s.plantas)){
   if(q.id===p.id)continue
   const [b,u,v]=vecindad(q,s)
   if(a===b&&(alcance===2||z===v&&Math.floor(x/2)===Math.floor(u/2)))grupo.push(q)
  }
 }
 const compatibles=grupo.filter(q=>q.cuidados?.barrera&&q.cuidados.foco===producto&&q.cuidados.confirmado)
 return {compatibles,excluidas:grupo.length-compatibles.length}
}
export function cuidar(s,orden){
 if(['programar','conexion','tender'].includes(orden.accion))return configurar(s,orden)
 return orden.lugar==='vecinal'?cuidarVecino(s,orden,aplicar):aplicar(s,orden)
}
function aplicar(s,{accion,lugar:k,id,producto,alcance}){
 const t=iniciar(s)
 if(accion==='riego'){
  if(!s.riego){
   if(s.saldo<costoRiego)return error('Falta saldo para instalar el goteo.')
   s.saldo-=costoRiego;s.riego=true
  }
  t.abierto=!t.abierto
  return bien(t.abierto?'Llave abierta · Revisa el riego.':'Llave cerrada · Riego manual.')
 }
 if(accion==='reponer'){
  if(!stock.includes(producto)||t.stock[producto])return error('Todavía queda producto.')
  if(s.saldo<costoRecarga)return error('Saldo insuficiente.')
  s.saldo-=costoRecarga;t.stock[producto]=12
  return bien('Envase recargado · 12 usos.')
 }
 if(accion==='lavar'){
  if(producto&&producto!=='pileta'&&t.rociadorSucio&&producto!==t.rociadorSucio)return error('Ese no es el rociador usado.')
  t.sucio=false
  delete t.rociadorSucio
  return bien('Rociador limpio · Haz dos controles con la sonda.')
 }
 if(accion==='adoptar'){
  const p=t.rescate
  if(!p||p.cuarentena||s.plantas[k]||!s.medio||!listo(s.medio,k)||alveolo(k)||sector(k))return error('Prepara una maceta vacía con tierra nivelada.')
  p.id=++s.serie;p.lugar=k
  const suelo=s.medio.suelos[k],fraccion=Math.min(1,100/capacidad(k))
  p.agua=p.agua*fraccion+(suelo.agua||0)*(1-fraccion)
  Object.assign(p.cuidados,mezcla(medioDe(p.cuidados),suelo.fertilidad||fresco(),fraccion))
  s.sustrato+=Math.min(100,capacidad(k))
  s.plantas[k]=p
  t.rescate=null
  delete s.medio.suelos[k]
  return bien('Tagete recuperado · Cuídalo hasta la floración.')
 }
 const p=k==='rescate'?t.rescate:s.plantas[k]
 if(!p||p.id!==id)return error('El ejemplar cambió de sitio.')
 const c=p.cuidados??=nuevo(p),e=porClave.get(p.clave)
 const terminar=mensaje=>{evaluar(p,e,0,false);return bien(mensaje||diagnostico(p))}
 if(accion==='sonda'){
  if(p.plaga&&!c.foco&&!p.cuarentena)infectar(p,problema(p))
  if(c.foco){
   c.confirmado=true
   return terminar(problemas[c.foco].nombre+' en '+problemas[c.foco].organo+' · '+(c.barrera?'Busca el rociador correspondiente':'Coloca el anillo de aislamiento.'))
  }
  if(p.cuarentena){
   if(t.sucio)return error('Mueve el rociador de lado a lado bajo la llave de Enjuague.')
   c.revisiones=Math.min(2,c.revisiones+1)
   return terminar(c.revisiones===2?'Dos controles limpios · Levanta el anillo directamente desde la planta.':'Control 1 de 2 · Suelta y revisa otra hoja.')
  }
  evaluar(p,e,0,false)
  const lectura=diagnostico(p)
  c.anterior=p.agua
  return terminar(lectura)
 }
 if(accion==='aro'){
  if(!c.barrera){
   if(!c.confirmado)return error('Confirma la causa con la sonda.')
   c.barrera=true
   return terminar('Aislamiento · Usa el rociador de '+problemas[c.foco].nombre+'.')
  }
  if(c.foco||c.revisiones<2)return error('Trata el foco y confirma dos controles sin síntomas.')
  c.barrera=c.confirmado=p.cuarentena=p.tratada=p.plaga=false
  p.revisada=c.cicatriz=s.aislamiento=true
  c.exposicion={}
  return terminar(k==='rescate'?'Alta · Lleva el tagete a una maceta con tierra.':'Alta · Quedaron pequeñas marcas en las hojas.')
 }
 if(accion==='desmalezar'){
  if(!c.maleza||e.aerea||p.muerta)return error('No hay maleza en esta base.')
  if(p.cuarentena)return error('Completa el aislamiento antes de tocar la base.')
  c.desmalezado=true;c.maleza=false
  return terminar(malezaDe(p).nombre+' · Maleza retirada de raíz.')
 }
 if(accion==='horquilla'){
  if(e.aerea)return error('Esta planta no lleva tierra.')
  if(p.cuarentena)return error('Completa el aislamiento antes de tocar la base.')
  if(c.maleza)c.desmalezado=true
  c.maleza=false;c.aire=96;c.sales=0;c.ph=6.5;c.saturacion=0
  p.agua=Math.min(p.agua,e.humedad[1]-7)
  for(const n of nutrientes)c[n]=Math.min(c[n],74)
  return terminar('Raíces aireadas · Mezcla equilibrada y sin malezas.')
 }
 if(accion==='nutrir'){
  if(e.aerea||!nutrientes.includes(producto)||p.cuarentena)return error('Revisa el medio y el estado sanitario.')
  if(!t.stock[producto])return error('Pide una recarga en Casa&Jardín.')
  t.stock[producto]--
  c[producto]=acotar(c[producto]+22)
  if(c[producto]>82)c.sales=acotar(c.sales+32)
  return terminar((nombresNPK[producto]?producto+' · '+nombresNPK[producto]:'Micronutrientes')+' en '+Math.round(c[producto])+' · '+(c.sales?'Exceso de sales · Usa la horquilla.':'Quedan '+t.stock[producto]+' usos.'))
 }
 if(accion==='tratar'){
  if(!c.barrera||!c.confirmado||!c.foco)return error('Primero inspecciona con la sonda y separa con el aro.')
  if(producto!==c.foco)return error('Producto incompatible · Busca '+problemas[c.foco].nombre+'.')
  if(t.sucio)return error('Limpia el rociador en la pileta.')
  const {compatibles}=opciones(s,p,producto,alcance)
  if(t.stock[producto]<compatibles.length)return error('Faltan usos. Reduce el alcance o recarga el rociador.')
  t.stock[producto]-=compatibles.length
  t.sucio=true
  t.rociadorSucio=producto
  for(const q of compatibles){
   Object.assign(q.cuidados,{foco:null,severidad:0,extension:0,revisiones:0})
   q.tratada=true
   evaluar(q,porClave.get(q.clave),0,false)
  }
  return terminar('Foco tratado · Mueve el rociador de lado a lado bajo la llave de Enjuague.')
 }
 return error('Revisa la herramienta.')
}

// Entrega del proveedor. El costo se cargó al confirmar la orden, de modo
// que la primera apertura de la válvula y la reposición carecen de cargo.
export function equiparCuidados(s,sku){
 const t=iniciar(s)
 const kit=kits.find(k=>k.sku===sku)
 if(kit)instalar(s,kit)
 else if(sku.startsWith('salud.recarga.')){
  const producto=sku.split('.').at(-1)
  if(!stock.includes(producto)||t.stock[producto])throw new RangeError('Recarga no disponible')
  t.stock[producto]=12
 }
 s.revision++
}
