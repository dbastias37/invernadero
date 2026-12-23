import {incluyeEspecie} from '../demo/catalogo.js'
import {clientesLocal} from './ventas.js'
import {catalogo as vivero} from '../vivero/catalogo.js'
import {congelar} from '../logistica/base.js'

// El cuaderno y el libro comparten la misma clave de especie.
// Luz, riego y días son categorías de juego. El texto del estudio conserva los matices.
const primeras=[
 ['Hojas','Sol suave','Regular','Roseta de hojas onduladas para cosechar por fuera.','Tierra fresca y aireada con humedad uniforme.','Calor y falta de agua'],
 ['Flores de jardín','Sol','Regular','Flores anaranjadas sobre hojas divididas.','Mezcla suelta con buen drenaje.','Exceso de nitrógeno y pulgones'],
 ['Reservas y frutales','Sol','Regular','Se obtiene de semilla botánica y forma tubérculos.','Tierra profunda y suelta, con espacio para aporcar.','Luz sobre los tubérculos'],
 ['Frutos','Sol','Regular','Racimos de tomates pequeños en una planta compacta.','Mezcla fértil y tutor para sostener los racimos.','Riegos irregulares'],
 ['Suculentas','Sol suave','Escaso','Roseta de hojas carnosas azuladas con hijuelos.','Mezcla mineral muy drenante. Dejar secar.','Exceso de agua y sombra'],
 ['Cultivos y aromáticas','Sol','Escaso','Espigas violetas muy aromáticas para el jardín.','Suelo mineral y aireado. Dejar secar entre riegos.','Encharcamiento de raíces'],
 ['Flores de jardín','Sol','Regular','Gran flor amarilla con disco central y tallo alto.','Suelo profundo, con buen drenaje y espacio para las raíces.','Viento y falta de luz']
]
function presentar(f,i){
 if(!f.inicial)return f
 const [grupo,luz,riego,rasgo,suelo,riesgo]=primeras[i]
 return {...f,grupo,luz,riego,rasgo,suelo,riesgo}
}
function caracteristicas(f){
 const sitio=(f.ubicacion||f.suelo).toLowerCase(), suelo=(f.sustratoRiego||f.suelo).toLowerCase()
 const luz=f.luz||(/visillo|tamizada|filtrad[oa]|difusa|protegido del sol/.test(sitio)?'Luz indirecta':
  /suave|moderado|mañana luminosa|gradual|estación fresca/.test(sitio)||f.grupo==='Hojas'?'Sol suave':'Sol')
 const riego=f.riego||(f.roca||/secar|secado|secas|espaciado/.test(suelo)?'Escaso':
  /pareja|húmed[oa]|constante/.test(suelo)?'Frecuente':'Regular')
 return {luz,riego}
}
export const catalogo=congelar(vivero.map(presentar).map(f=>{
 const {id,clave,nombre,latin,grupo,suelo,riesgo,inicio='Semilla'}=f
 const {luz,riego}=caracteristicas(f), lento=f.roca||f.frutal||f.familia===5||f.familia===8
 const dias=lento||id==='lavandula_angustifolia'?3:[4,6,7,11,12,14].includes(f.familia)||grupo==='Frutos'?2:1
 const precio=f.precioVivoCLP??(f.familia>=10?f.venta:f.familia===8?11990:f.familia===5?13990:f.roca?6990:dias===2?5990:id==='helianthus_annuus'?4990:3490)
 const costo=Math.max(1090,Math.floor(precio*.32/100)*100+90)
 return {id,clave,nombre,latin,grupo,luz,riego,rasgo:f.rasgo||f.adulta,suelo,riesgo,inicio,dias,precio,costo}
}))
export const porId=new Map(catalogo.map(f=>[f.id,f]))
export const iniciales=['lavandula_angustifolia','echeveria_elegans','tagetes_patula','solanum_lycopersicum_cherry','o003','o076']

const nombres=['Paula','Mateo','Elena','Bruno','Rosario','Diego','Lucía','Jorge','Antonia','Martín','Olivia','Felipe']
export function coincide(ficha,cliente){
 return Boolean(ficha&&cliente&&(!cliente.especie||cliente.especie===ficha.id)&&
  ['luz','riego','grupo'].every(k=>!cliente[k]||cliente[k]===ficha[k]))
}
const primerasVisitas=[
 {especie:iniciales[0],texto:'¿Tienes lavanda inglesa? Quiero perfumar el patio.'},
 {especie:'helianthus_annuus',texto:'Busco un girasol para mi hija. Si no tienes, puedo esperar.'},
 {grupo:'Suculentas',riego:'Escaso',texto:'Viajo harto. ¿Tienes una suculenta que necesite poco riego?'},
 {grupo:'Plantas de interior',luz:'Luz indirecta',texto:'Necesito una planta de interior. A mi ventana solo le llega luz indirecta.'},
 {grupo:'Frutos',luz:'Sol',texto:'Me encantaría cosechar frutos en mi balcón. Le llega sol directo.'},
 {grupo:'Flores de jardín',riego:'Regular',texto:'Quiero flores de jardín. Puedo darles un riego regular.'}
]
// Quien no recuerda un nombre puede dar una pista que también aparece
// en la descripción ilustrada de la especie.
const recuerdos=[
 ['o060','En casa de mi abuela había una enredadera de campana roja. ¿Sabes cuál es?'],
 ['o044','Me acuerdo de una flor como una copa roja. Partía de un bulbo.'],
 ['o085','Busco una planta de interior con venas rojas. De noche pliega las hojas.'],
 ['x029','Era una suculenta de hojas vellosas, como patitas de oso. ¿La conoces?'],
 ['o045','Mi mamá quiere la flor con forma de trompeta amarilla.'],
 ['o061','Busco el árbol de corteza canela que vi en el sur.'],
 ['x041','Vi un agave con trazos blancos en las hojas. ¿Me conseguirías uno?'],
 ['o035','Quiero cubrir la pérgola con esos racimos lilas que cuelgan.'],
 ['o084','Una amiga tiene una planta de bandas plateadas. ¡Levanta las hojas de noche!'],
 ['o054','Busco una flor naranja que dura un día. Es para mi patio.']
]
const sol={'Sol':'sol directo','Sol suave':'sol suave','Luz indirecta':'luz indirecta'}
const agua={'Escaso':'regar muy poco','Regular':'regar con regularidad','Frecuente':'regar seguido'}
function solicitud(turno,stock){
 if(turno<primerasVisitas.length)return primerasVisitas[turno]
 if(turno%6===1){
  const pistas=recuerdos.filter(([id])=>incluyeEspecie(porId.get(id).clave))
  const [especie,texto]=pistas[(Math.floor(turno/6)-1)%pistas.length]
  return {especie,texto}
 }
 // Alternar pedidos de nombre, de ambiente y de familia. Cada tercer turno
 // un vecino descubre lo que está en la vitrina, incluso si acaba de cambiar.
 const oferta=catalogo.filter(f=>incluyeEspecie(f.clave))
 const vitrina=stock.filter(p=>incluyeEspecie(porId.get(p.especie).clave))
 const f=turno%3===0&&vitrina.length?porId.get(vitrina[turno%vitrina.length].especie):oferta[(turno*97+29)%oferta.length]
 if(turno%4===1)return {luz:f.luz,riego:f.riego,texto:'Tengo '+sol[f.luz]+' y puedo '+agua[f.riego]+'. ¿Qué me recomiendas?'}
 if(turno%4===2)return {grupo:f.grupo,riego:f.riego,texto:'Me interesa la sección «'+f.grupo+'». ¿Algo que pueda '+agua[f.riego]+'?'}
 const texto=[
  'Anoté este nombre, «'+f.nombre+'». ¿Tienes?',
  'Quería regalar una planta. ¿Me consigues «'+f.nombre+'»?',
  'Me encargaron «'+f.nombre+'». ¿Te queda alguna?',
  'Le hice un espacio en casa a una planta. Busco «'+f.nombre+'».'
 ][(Math.floor(turno/4)+turno)%4]
 return {especie:f.id,texto}
}
export function proximaVisita(e,stock=e.campana.stock){
 const a=e.campana
 if(a.mercado)return clientesLocal(e)
 if(!a.abierta)return null
 const listo=a.pedidos.find(p=>p.cliente&&p.fase==='listo'&&p.pospuesto!==a.apertura)
 if(listo)return {id:'retiro-'+listo.id+'-'+a.apertura,nombre:listo.cliente,especie:listo.especie,pedido:listo.id,
  texto:'¡Hola de nuevo! Vengo por mi pedido de '+porId.get(listo.especie).nombre+'.'}
 // Conservar la misma petición aunque el stock cambie mientras el cliente espera.
 if(a.visita)return a.visita
 let turno=a.turno
 while(a.ultimaVisita===nombres[turno%nombres.length]||a.pedidos.some(p=>p.cliente===nombres[turno%nombres.length]))turno++
 return a.visita={id:'visita-'+a.turno,nombre:nombres[turno%nombres.length],...solicitud(a.turno,stock)}
}
