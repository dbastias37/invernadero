import {envioCata} from '../prologo/envio.js'
import {listo as equipado} from '../prologo/pedido.js'
import {envio,BANCAL,CAJON} from '../bancales/planos.js'
import {alveolo,sector,listo,lleno,nuevoMedio,porCaja,pasosMarco} from '../huerto/medio.js'
import {porClave} from '../vivero/catalogo.js'
import {apta} from '../campana/caja.js'
import {estadoEnvio} from '../proveedor/reparto.js'
import {hacia,grupo,paso,tramo} from './lista.js'

const acciones=['Tira de la cinta hacia abajo.','Abre la solapa izquierda.','Abre la solapa derecha.','Levanta el contenido de la caja.']
const gestos=q=>acciones.map((a,i)=>paso(a,i<q.paso))
const basicos=new Set(['meson','bandeja','tierra','discos'])
function entrega(e,q){
 if(q.suelo)return acciones[q.paso]
 if(estadoEnvio(e,q)==='Mañana')return 'El camión ya pasó. Mañana llegará el siguiente reparto.'
 return 'Espera el camión en la vereda y abre la caja cuando la dejen en el suelo.'
}
export function paquetes(e,{datos,reparto,accion,tactil}){
 const grupos=[],{compras:c,prologo:p}=datos
 const regalo=envioCata(e),cajas=e.envios.filter(q=>!q.recibido&&!q.cata)
 const inicial=q=>!e.vivero.regalo&&q.items.some(i=>basicos.has(i.id))
 const inicio=cajas.filter(inicial)
 if(!e.vivero.regalo){
  const pedido={...c}
  for(const q of inicio)for(const i of q.items)pedido[i.id]=1
  const faltan=[!pedido.meson&&'mesón',!pedido.bandeja&&'bandeja',!(pedido.discos||pedido.tierra)&&'sustrato o discos'].filter(Boolean)
  const llega=inicio.find(q=>q.suelo)||inicio[0]
  const ayuda=llega?.suelo?entrega(e,llega):reparto||llega&&entrega(e,llega)
  const pasos=[
   paso('Lee el correo de Cata',p.correo,tactil?'Toca el botón de cierre del correo.':'Pulsa Enter para cerrar el correo.'),
   hacia('pc',paso('Pide el equipo inicial',equipado(pedido),tactil?'Abre el notebook. En Casa&Jardín elige el kit con sustrato o con discos y confirma la compra.':'Abre el notebook con '+accion+'. Elige A para sustrato o D para turba y confirma con Enter.',
    [paso('Mesón plegable',pedido.meson),paso('Bandeja de almácigos',pedido.bandeja),paso('Sustrato o discos de turba',pedido.tierra||pedido.discos)])),
   paso('Responde a Cata',p.llamada===3,tactil?'Toca una respuesta en la llamada.':'Elige 1 o 2 en la llamada.'),
   hacia(llega?.suelo?{...llega.suelo,nombre:'Equipo inicial'}:'reparto',paso('Recibe el pedido en la vereda',equipado(c),ayuda||'Abre las cajas que deje Q-Express.',inicio.flatMap(q=>q.suelo?gestos(q):[]))),
   hacia(regalo?.suelo?{...regalo.suelo,y:.23,cata:true,nombre:'Caja de Cata'}:'reparto',paso('Recoge la caja de Cata',regalo?.ubicacion,
    regalo?.suelo?'Busca la guía de Concepción en la vereda. '+(tactil?'Toca Tomar.':'Pulsa '+accion+' para recogerla.'):
    regalo&&estadoEnvio(e,regalo)==='Mañana'?'La caja de Cata llegará mañana.':'Espera a que Q-Express deje la caja de Concepción en la vereda.')),
   hacia('invernadero',paso('Instala el mesón negro',p.instalado,tactil?'Apunta al piso del invernadero y toca Instalar cuando el plano esté azul.':'Entra al invernadero, apunta al piso y confirma con '+accion+' cuando el plano esté azul.')),
   hacia('meson',paso('Deja la caja en el mesón negro',regalo?.ubicacion==='meson',tactil?'Apunta al mesón y toca Dejar.':'Apunta al mesón y pulsa '+accion+'.')),
   hacia('meson',paso('Abre el regalo de Cata'+(p.paso?' · '+p.paso+'/7':''),false,tactil?'Mira la caja del mesón, toca Abrir y sigue las flechas para sacar los sobres.':accion+' sobre la caja del mesón. Sigue las flechas hasta sacar los sobres.'))
  ]
  if(inicio.length&&faltan.length)pasos[1].ayuda='Falta pedir '+faltan.join(', ')+'. Revisa la cesta del notebook.'
  // Con un pedido dividido, instalar primero el mesón libera las manos para la otra compra.
  const instalar=c.meson&&!p.instalado&&(!equipado(c)||regalo?.ubicacion||!regalo)
  const actual=p.llamada&&p.llamada<3?2:instalar?5:llega?.suelo&&!equipado(c)?3:-1
  grupos.push(grupo('inicio','Tu primer invernadero',pasos,actual))
 }
 const otras=cajas.filter(q=>!inicial(q))
 if(otras.length){
  const filas=otras.map(q=>{
   const contenido=q.items.map(i=>i.nombre).join(', ')
   return hacia(q.suelo?{...q.suelo,nombre:'Caja de Q-Express'}:'reparto',paso(contenido+' · '+estadoEnvio(e,q),false,q.suelo?entrega(e,q):estadoEnvio(e,q)==='Mañana'?entrega(e,q):reparto||entrega(e,q),q.suelo?gestos(q):[]))
  })
  grupos.push(grupo('reparto','Reparto de Q-Express',filas,otras.findIndex(q=>q.suelo)))
 }
 return grupos
}

const maceta=k=>!sector(k)&&!alveolo(k)&&k!=='patio'
const sembrada=p=>!p.muerta
const nombre=p=>porClave.get(p.clave).nombre
function preparar(m,suelos,discos,{util,accion,tactil,turba:destino},sinTierra,haySemillas){
 const disco=suelos.find(k=>m.suelos[k].disco)
 const lista=suelos.some(k=>listo(m,k))
 const turba=!!disco&&!suelos.some(k=>!m.suelos[k].disco&&listo(m,k))||!lista&&!m.apertura&&discos
 const conDiscos=util==='discos-turba',conSobre=util==='huerto-sobre'
 const colocar=tactil
  ?conDiscos?'Toca una celda vacía de la bandeja.':'Toca la caja de turba o elige Turba en Útiles → Siembra.'
  :conDiscos?'Arrastra hacia abajo sobre una celda vacía.':'Abre la caja de turba y toma los discos.'
 const sembrar=tactil
  ?conSobre?'Toca una celda lista para sembrar.':'Elige un sobre en Útiles → Siembra y toca una celda lista.'
  :conSobre?'Mantén clic sobre la celda lista.':'Clic central, grupo Siembra. Elige un sobre y mantén clic en la celda.'
 const pasos=turba?[
  hacia(conDiscos?'almaciguero':destino||'repisa-fondo',paso('Coloca un disco en la bandeja',disco,colocar)),
  hacia(['regadera','spray','balde'].includes(util)?disco:'spray',paso('Hidrata el disco',suelos.some(k=>m.suelos[k].disco&&listo(m,k)),tactil?'Con el pulverizador, apunta al disco y mantén Usar hasta que se hinche.':'Guarda los discos con Q. Usa el pulverizador hasta que se hinche.'))
 ]:[
  hacia(sinTierra?'pc':'saco',paso(sinTierra?'Consigue sustrato':'Abre el saco de sustrato',m.apertura||lista,sinTierra?'Pide sustrato o turba en el notebook.':'Tira del hilo del saco en la repisa del fondo.')),
  hacia(util==='saco'?'almaciguero':'saco',paso('Llena una celda del almácigo',suelos.some(k=>lleno(m,k)),tactil?'Toma el saco, apunta a una celda y mantén Usar.':util==='saco'?'Mantén el clic sobre una celda vacía del mesón negro.':accion+' para tomar el saco. Mantén clic sobre una celda del mesón negro.')),
  hacia(suelos.find(k=>lleno(m,k)),paso('Aplana la tierra',lista,tactil?'Devuelve el saco y toca la tierra de una celda llena.':'Guarda el saco con Q y arrastra la mano sobre la tierra.'))
 ]
 pasos.push(hacia(!haySemillas?'pc':conSobre?suelos.find(k=>listo(m,k)):'semillero',paso('Siembra una semilla',false,!haySemillas?'Pide un sobre en Casa&Jardín.':sembrar)),
  paso('Comprueba la humedad',false,'Usa el pulverizador si falta agua.'))
 return grupo('siembra','Tu primer almácigo',pasos)
}

// El kit de cajón puede pedirse sin dibujo previo. Un bancal a medida
// necesita las dos esquinas. Ambos usan los mismos seis gestos de montaje.
function estructura(e,{datos,accion,util},m,bancal,plantula){
 const fijo=!bancal
 const b=fijo?datos.planoCajon:datos.trazado
 const kit=fijo?!!datos.compras.kit:!!e.vivero.kitPagado
 const enCamino=envio(e,fijo?CAJON:BANCAL)
 const instalada=fijo?kit&&!b:!!bancal.n
 const avance=fijo?m.kit:bancal.paso||0
 const pedido=kit||enCamino||instalada
 const caja=enCamino&&e.envios.find(q=>!q.recibido&&q.items.includes(enCamino))
 const pasos=[]
 if(!fijo)pasos.push(paso('Traza el bancal',b||instalada,'En Herramientas elige Plano azul. Marca dos esquinas con '+accion+'.'))
 pasos.push(hacia('pc',paso(fijo?'Pide el kit de cajón':'Pide el bancal a medida',pedido,
  fijo?'Notebook → Tienda → Insumos. También puedes trazar un bancal con el plano azul.':'Notebook → Tienda → Obras.')),
  hacia('reparto',paso('Recibe las tablas',kit||instalada,caja?entrega(e,caja):'Abre la caja de Q-Express en la vereda.')),
  hacia(b&&{x:b.x,z:b.z,nombre:'Plano del suelo'},paso('Instala el kit sobre el plano',instalada,'Arrastra de lado sobre el plano azul del suelo. Con '+accion+' puedes moverlo.')))
 const martillo=util==='martillo'
 const golpes=pasosMarco.map((t,i)=>paso(t,i<avance,[0,4].includes(i)?'Arrastra de lado.':'Arrastra hacia abajo.'))
 pasos.push(hacia(martillo?(fijo?'cajon-01':b&&{x:b.x,z:b.z,nombre:'Bancal'}):'martillo',tramo('Arma el marco',golpes,martillo&&golpes[avance]?pasosMarco[avance]+' · '+golpes[avance].ayuda:'Toma el martillo del escritorio. Suelta el clic entre golpes.')))
 if(plantula)pasos.push(paso('Prepara un sector para el brote',false,'Llena y aplana la tierra.'))
 return grupo('marco',fijo?'Arma el cajón':'Arma el bancal',pasos)
}

export function cultivo(e,c){
 const v=e.vivero,m=v.medio||nuevoMedio(),{datos,expuestas,util}=c
 const {compras}=datos
 const plantas=Object.values(v.plantas).filter(sembrada)
 const suelos=Object.keys(m.suelos).filter(k=>!v.plantas[k])
 const conVenta=e.ventas||expuestas.length||e.abierta
 const lista=plantas.find(p=>maceta(p.lugar)&&apta(p)&&p.precio)||plantas.find(p=>maceta(p.lugar)&&apta(p))
 const plantula=plantas.find(p=>alveolo(p.lugar))
 const enTierra=plantas.find(p=>sector(p.lugar)&&!p.collar&&!p.recogida)
 const macetero=plantas.find(p=>maceta(p.lugar))
 const bancal=m.bancales?.find(b=>b.paso<pasosMarco.length)
 const proyecto=bancal||datos.trazado
 const armar=proyecto||datos.planoCajon||compras.kit&&m.kit<pasosMarco.length||envio(e,CAJON)
 const grupos=[]
 if(!v.regalo)return grupos
 const urgentes=plantas.filter(p=>p.plaga||p.cuarentena||p.agua<porClave.get(p.clave).humedad[0])
 if(urgentes.length){
  const tareas=urgentes.map(p=>{
   if(p.cuarentena)return paso('Aísla y trata '+nombre(p),false,'Usa el carro de cuidados y haz dos controles con la sonda.')
   if(p.plaga)return hacia(p.lugar,paso('Examina '+nombre(p),false,'Revisa las hojas con la mano libre.'))
   return hacia(['spray','regadera','balde'].includes(util)?p.lugar:'spray',paso('Riega '+nombre(p),false,'Usa el pulverizador o llena la regadera en el lavadero.'))
  })
  const unicas=new Map()
  for(const t of tareas){
   const repetida=unicas.get(t.texto)
   if(repetida)repetida.cantidad++
   else unicas.set(t.texto,{t,cantidad:1})
  }
  const resumen=Array.from(unicas.values(),({t,cantidad})=>cantidad===1?t:{...t,texto:t.texto+' × '+cantidad})
  const primera=!e.ventas&&plantas.length===1&&!plantas[0].edad
  if(primera)resumen.unshift(paso('Siembra la primera semilla',true))
  grupos.push(grupo('riego',primera?'Primer riego':'Cuida tus plantas',resumen))
 }
 const sugerir=plantula&&!conVenta&&!enTierra&&!macetero&&!e.hitos?.cajon&&!suelos.some(k=>maceta(k)&&listo(m,k))
 if(armar||sugerir)grupos.push(estructura(e,c,m,proyecto,plantula&&!conVenta))
 if(conVenta)return grupos
 if(!plantas.length){
  const discos=(compras.discos||0)*porCaja>(m.discosUsados||0)
  grupos.push(preparar(m,suelos,discos,c,!compras.tierra&&!m.mezcla,Object.values(v.lotes).some(n=>n>0)))
  return grupos
 }
 if(lista||macetero){
  const p=lista||macetero
  grupos.push(grupo('vitrina','Prepara la primera venta',[
   paso('Cultiva '+nombre(p)+' en maceta',true),
   paso('Espera a que arraigue',apta(p),'Revisa el riego y la salud. Puedes avanzar con la restauración.'),
   hacia(p.lugar,paso('Ponle precio',apta(p)&&p.precio,c.etiqueta?'Ajusta con la rueda y arrastra de lado para anudar.':'Apunta a la planta y pulsa T. Ajusta con la rueda y ata el cordel.')),
   hacia(util===p.lugar?'salon':p.lugar,paso('Exhibe la maceta',false,'Llévala a una vitrina, isla o repisa del salón.'))
  ]))
 }else if(enTierra||plantula){
  const p=enTierra||plantula,celda=alveolo(p.lugar)
  if(celda&&sugerir)return grupos
  const usarSector=celda&&e.hitos?.cajon&&!suelos.some(k=>maceta(k)&&listo(m,k))
  const destinos=suelos.filter(usarSector?sector:maceta)
  const preparado=destinos.some(k=>listo(m,k)),llena=destinos.some(k=>lleno(m,k))
  const brote=p.edad>=(celda?3:4)
  grupos.push(grupo('trasplante',usarSector?'Del almácigo al bancal':'Trasplanta a una maceta',[
   paso('Siembra '+nombre(p),true),
   hacia(util==='saco'?destinos.find(k=>!lleno(m,k)):'saco',paso(usarSector?'Llena un sector':'Llena una maceta',llena,m.apertura?'Vierte el sustrato hasta el borde.':'Tira del hilo del saco de sustrato de la repisa.')),
   hacia(destinos.find(k=>lleno(m,k)),paso('Nivela la tierra',preparado,c.tactil?'Devuelve el saco y toca la tierra para aplanarla.':'Guarda el saco con Q y alisa con la mano.')),
   paso('Espera a que crezca el brote',brote,'Mantén la humedad. Mientras crece puedes trabajar en el salón.'),
   hacia(c.cepellon?destinos.find(k=>listo(m,k)):util==='pala'?p.lugar:'pala',paso('Trasplanta con la pala',false,c.cepellon?'Mantén '+(c.tactil?'Usar':'el clic')+' sobre el destino preparado.':'Con la pala en la base del brote, arrastra hacia arriba '+(c.tactil?'desde Usar':'con el clic izquierdo')+' para hacer palanca.'))
  ]))
 }else grupos.push(grupo('viva','Prepara una planta viva',[paso('Cultiva otra planta en maceta',false,'Reserva la cosecha para la feria y prepara una maceta para la vitrina.')]))
 return grupos
}
