import {activa,candidatas,revistas,tema} from '../revistas/editoriales.js'
import {disponible as carta} from '../barrios/carta.js'
import {eventoEn,nombreEvento,rotuloFecha} from '../agenda/fechas.js'
import {hacia,grupo,paso,tramo} from './lista.js'
import {cultivo,paquetes} from './cultivo.js'
import {tutorialCompost} from './compost.js'
import {comercio,rescate} from './ventas.js'

function restauracion(c){
 if(!c.obras.length)return
 const [isla,pisos,hojas,greda,reparar,limpiar,pintar]=c.obras
 const falta=lista=>lista.find(p=>!p.hecho)?.texto
 const guia=(lista,util)=>falta(lista)?'Usa '+util+' para '+falta(lista)+'.':''
 const porcentaje=n=>Math.floor(100*n)+' %'
 const tareas=[
  hacia('isla-1',paso('Mueve la isla central',isla[0].hecho,'Mantén '+c.accion+' en la base, camina un metro y suelta con '+c.accion+'.')),
  paso('Barre el salón y la vereda',pisos.every(p=>p.hecho),
   'Arrastra a la izquierda para barrer · Suelta para recoger',pisos.map(p=>paso(p.nombre+' · '+porcentaje(p.avance),p.hecho))),
  paso('Retira la bolsa de hojas',hojas[0].hecho,'Está junto a la entrada. Llévala a la compostera o al basurero del invernadero.'),
  tramo('Retira la greda rota',greda,greda[0].hecho?'Lleva la bolsa al basurero del fondo.':'Recoge los trozos junto a la pared sin estantes.'),
  tramo('Repara vitrinas y caja',reparar,guia(reparar,'la llave')),
  tramo('Limpia vidrios y puertas',limpiar,guia(limpiar,'la plumilla')+' Pulsa '+c.accion+' sobre el cristal y espera los dos disparos.'),
  tramo('Pinta paredes y pilares',pintar,guia(pintar,'el rodillo'))
 ]
 const herramienta={escoba:tareas[0].hecho?1:0,bolsa0:2,bolsa3:3,llave:4,plumilla:5,rodillo:6}
 const indice=herramienta[c.util]
 if(indice!=null&&c.pistaObra&&!tareas[indice].hecho)tareas[indice].ayuda=c.pistaObra
 const trabajo=grupo('obras','Restaura la tienda',tareas,indice)
 const i=trabajo.actual
 if(i>0)tareas[i].destino=(c.obras[i].find(p=>!p.hecho&&p.cerca)||c.obras[i].find(p=>!p.hecho))?.destino
 return trabajo
}

function apertura(e,c,obras){
 const tareas=[]
 if(!e.restaurada&&e.vivero.regalo){
  tareas.push(paso('Abre el regalo de Cata',true))
  if(e.vivero.serie>0)tareas.push(paso('Haz tu primera siembra',true))
  if(e.hitos?.cajon)tareas.push(paso('Arma un cajón o bancal',true))
 }
 if(!e.restaurada||obras?.actual>=0)tareas.push(paso('Termina la restauración',!obras||obras.actual<0,'Busca los útiles en Taller con el clic central o en Solo personal.'))
 if(!e.ventas)tareas.push(paso('Exhibe una planta con precio',c.expuestas.length,'Usa una maceta sana y arraigada. Pulsa T para atar el precio.'))
 if(!c.caja)tareas.push(hacia(c.util==='caja'?'mostrador':'caja',paso('Devuelve la caja al mostrador',false,'Coloca la registradora sobre el mesón de atención.')))
 if(!c.acceso)tareas.push(paso('Despeja el paso al mostrador',false,'Mueve los muebles que bloquean el camino desde la entrada.'))
 const retiro=e.mercado?.encargos.some(q=>(q.diaCita??e.dia)<=e.dia&&q.tipoCita!=='pedido')
 tareas.push(hacia('letrero',paso('Abre la tienda',e.abierta,'Arrastra de lado el letrero de la entrada.'+(retiro?' Hacia arriba abre solo para retiros.':''))))
 return grupo('abrir','Antes de abrir',tareas)
}

// Los números sólo ordenan las secciones. Ninguna marca concede premios,
// modifica el reloj, aparta existencias ni impone otra condición de apertura.
export function jornada(e,c){
 const compost=tutorialCompost(e,c)
 if(e.id==='ensayo-compost'&&compost)return [compost]
 const secciones=[]
 const agregar=(g,prioridad)=>{
  if(g?.pasos.length)secciones.push({g,prioridad:g.actual<0?0:prioridad})
 }
 const ev=eventoEn(e,e.dia)
 const especial=ev&&!ev.terminado&&ev.tipo!=='vecinal'
 const trabajo=restauracion(c)
 const fase=c.datos.prologo.amiga?.fase
 if(fase==='puerta'||fase==='entrada'){
  agregar(grupo('visita','Alguien llama a la puerta',[
   hacia({x:0,z:4.53,y:.58,nombre:'Puerta de la calle'},paso('Ábrele a la gatita',false,c.tactil?'Mira la puerta de la calle y toca Abrir.':'Apunta a la puerta de la calle y pulsa '+c.accion+'.'))
  ]),124)
 }else if(['caricia','foto','correo'].includes(fase)){
  const rueda=c.tactil?'En Útiles, toca Amiga y elige Acariciarla.':'Clic central, luego K. Elige Acariciarla y confirma con clic izquierdo.'
  const camara=c.tactil?'Abre Biblioteca en Útiles, elige Cámara y toca Disparar.':'Pulsa F, encuadra su carita y dispara con clic o Enter. F para salir.'
  agregar(grupo('amiga','Amiga · Mi primera clienta',[
   hacia(c.gata,paso('Acaricia a Amiga',fase!=='caricia',rueda)),
   hacia(c.gata,paso('Sácale una foto',fase==='correo',camara)),
   hacia('pc',paso('Escríbele a Cata',false,'En el notebook, abre Correo y elige Redactar. Revisa la foto y pulsa Enviar.'))
  ]),117)
 }
 const faltaObra=trabajo?.actual>=0
 const necesitaPlanta=!e.ventas&&!c.expuestas.length
 const faltaAbrir=!c.caja||!c.acceso||faltaObra||necesitaPlanta
 const vendiendo=e.mercado?.jornada===e.dia
 const final=vendiendo&&e.mercado.fin&&!especial
 const preparando=!e.abierta&&!final
 const otras=paquetes(e,c)
 for(const g of otras)agregar(g,g.id==='inicio'?110:e.envios.some(q=>q.suelo&&!q.recibido)?88:42)
 if(!e.restaurada||faltaObra){
  agregar(trabajo,c.enObras?114:c.salon||!necesitaPlanta?90:54)
 }
 for(const g of cultivo(e,c)){
  const pesos={riego:95,marco:c.util==='martillo'?108:!necesitaPlanta||e.abierta?34:72,siembra:82,trasplante:78,vitrina:81}
  agregar(g,pesos[g.id]||74)
 }
 if(compost){
  const cerca=c.util==='bolsa0'||c.juntoCompost&&!c.util&&!e.cliente?.rescate
  agregar(compost,cerca?116:compost.etapa==='recogida'?87:compost.etapa==='aireacion'?83:38)
 }
 const rescatar=rescate(e,c.accion,c)
 agregar(rescatar,e.cliente?.rescate?115:c.util?.startsWith('cuidados-')?111:faltaAbrir?36:85)
 if(rescatar&&ev?.tipo==='vecinal'&&e.vivero.vecinal.dias[e.vivero.vecinal.indice]<e.dia)
  agregar(grupo('espera','Rescate de hoy',[paso('Termina el rescate anterior',false,'El siguiente vecino llegará cuando devuelvas la planta.')]),40)

 if(e.mercado){
  const venta=comercio(e,c)
  const restringida=venta.some(g=>g.id==='publico')
  for(const g of venta){
   const pesos={cliente:120,publico:92,citas:84,cierre:e.abierta?98:70,evento:ev?.tipo==='nocturna'&&!ev.iniciado&&c.hora<19?63:86,proximas:37,demanda:45}
   agregar(g,pesos[g.id])
  }
  if(preparando&&!restringida&&(!especial||faltaAbrir||!e.restaurada||venta.some(g=>g.id==='citas'))){
   const primera=!e.restaurada||!e.ventas
   agregar(apertura(e,c,trabajo),!c.caja||!c.acceso?87:faltaAbrir?48:primera?80:vendiendo?61:39)
  }
  if(carta(e.sede,e.dia,e.mercado,e.hitos))agregar(grupo('carta','Carta de la oficina',[paso('Lee el sobre del atril',false,'Está junto al taller. Elige cómo responder a la oficina.')]),51)
  const foto=c.datos.prologo.foto
  if(foto&&foto<4)agregar(grupo('foto','Tu primera venta',[
   paso('Responde a Cata',foto>1,'Pulsa M para responder el mensaje.'),
   paso('Fotografía el espacio vacío',false,'Apunta a la repisa donde estaba la planta y pulsa M.')
  ]),67)
 }
 const oferta=activa(e.prensa)
 if(oferta){
  const tomada=candidatas(e,oferta).length>0
  const ayuda=c.tactil?'Abre la cámara en Biblioteca y espera a ver «Encuadre listo».':'F abre la cámara. V cambia el formato y X el efecto.'
  agregar(grupo('portada',revistas.get(oferta.revista).nombre,[
   paso('Foto vertical · '+tema(oferta),tomada,ayuda),
   hacia('pc',paso('Adjunta tu foto en Correo',!!e.prensa.adjunta,'Vuelve al notebook y elige Responder y adjuntar.')),
   hacia('pc',paso('Revisa y envía la portada',false,'Abre tu borrador en Correo. Solo cobras al publicar.'))
  ]),tomada?65:53)
 }else if(e.prensa?.ofertas.some(o=>!o.leida)){
  agregar(grupo('portada','Invitación de revista',[
   hacia('pc',paso('Mira el correo del notebook',false,'El barrio recomendó tu florería. Elige una revista para colaborar.'))
  ]),54)
 }
 const proximo=eventoEn(e,e.dia+1)
 if(proximo)agregar(grupo('manana','Mañana · '+rotuloFecha(e.dia+1,true),[
  paso(nombreEvento[proximo.tipo]+(proximo.tipo==='nocturna'?' · 19:00':''),false,'Revisa la pizarra del ventanal para preparar la jornada.')
 ]),22)
 for(const [id,titulo,texto,activo] of c.otras||[]){
  if(texto)agregar(grupo(id,titulo,[paso(texto)]),e.id==='ensayo-aereas'&&id==='aereas'?130:activo?112:43)
 }
 const grupos=secciones.sort((a,b)=>b.prioridad-a.prioridad).map(r=>r.g)
 return grupos
}
