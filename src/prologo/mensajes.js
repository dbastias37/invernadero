import {nota as notaCaja,origen} from './envio.js'
import {prepararNota,leerNota,firmaCata} from './administracion.js'

import {album as fotosPlantas} from '../plantipedia/laminas.js'
import {verde,tinta,gris,borde,suave,papel,teja,fuente} from './ventana.js'

const secundario={fondo:papel,letra:verde}
export function conversaciones({ctx,b,caja,ui,refrescar,activa,abrir,diario,carro}){
 const {txt,parrafo,boton,icono,tarjeta,foto,lineas}=ui
 const lamina=fotosPlantas(()=>{if(activa()&&!archivo)refrescar()})
 let paginas=[]
 let actual,album,respuesta,archivo=false,indice=0,desde=0
 const prologo=()=>ctx.datos.prologo
 // El encuentro se lo cuenta el jugador. Cata aún no conoce a la gatita.
 const consultar=()=>prepararNota(ctx.juego.leer(),ctx.datos,
  (ctx.misiones?.leer(true)||[]).filter(g=>g.id!=='amiga'&&g.id!=='visita'),carro(),ctx.objects)
 function aviso(){
  if(!actual||actual.firma!==firmaCata(ctx.juego.leer()))actual=consultar()
  return actual
 }
 function iniciar(restaurar){
  const anterior=actual
  actual=consultar()
  if(!restaurar||anterior?.firma!==actual.firma){
   archivo=false;indice=desde=0;respuesta=''
  }else indice=Math.min(indice,Math.max(0,actual.tareas.length-1))
  paginas=[]
  const p=prologo()
  leerNota(p,actual)
  ctx.guardar()
  if(p.album&&album?.src!==p.album){
   album=new Image()
   album.onload=()=>{if(activa()&&archivo)refrescar()}
   album.src=p.album
  }
 }
 function anotar(){
  const cita=actual.ficha?.invitacion
  if(!cita)return
  const r=ctx.juego.accion('agenda',cita)
  actual=consultar()
  respuesta=r.ok?'Listo, ya lo anoté. '+r.mensaje+'. Puedes cambiar la fecha en la pizarra.':r.mensaje
  indice=0
  refrescar()
 }
 function historialGuardado(){
  const p=prologo()
  const notas=(p.notasCata||[]).map(n=>({autor:'Cata   ·   Día '+n.dia,texto:n.cuerpo}))
  const hilo=(p.historial||[]).map(s=>({autor:s.startsWith('Tú · ')?'Tú':'Cata',texto:s.replace(/^Tú · /,'')}))
  return hilo.concat(notas).reverse()
 }
 // Agrupar por altura real del texto, sin comprimir la última línea de una
 // carta larga ni perder respuestas cortas entre dos páginas.
 function paginar(){
  paginas=[[]]
  let usado=0
  for(const {autor,texto} of historialGuardado()){
   const filas=lineas(texto,602,20)
   for(let i=0;i<filas.length;i+=13){
    const parte=filas.slice(i,i+13),h=57+parte.length*26
    if(usado+h>452){paginas.push([]);usado=0}
    paginas.at(-1).push({autor,filas:parte,h})
    usado+=h+14
   }
  }
  desde=Math.min(desde,paginas.length-1)
 }
 function mover(dir){
  const fin=archivo?paginas.length-1:actual.tareas.length-1
  const i=Math.max(0,Math.min(fin,(archivo?desde:indice)+dir))
  if(archivo)desde=i
  else indice=i
  refrescar()
 }
 function flechas(x,y,n,i){
  if(n<=1)return
  boton('cataPaso-1','',x,y,46,42,i>0?()=>mover(-1):null,{...secundario,icono:'anterior'})
  txt((i+1)+' / '+n,x+88,y+22,18,gris,700,76,'center')
  boton('cataPaso1','',x+131,y,46,42,i+1<n?()=>mover(1):null,{...secundario,icono:'siguiente'})
 }
 function recuerdos(){
  const hayTarjeta=prologo().paso>=5||ctx.juego.leer().vivero.regalo
  const hayFoto=album?.complete&&album.naturalWidth
  if(hayTarjeta){
   caja(778,123,445,205,'#fff2d9',14)
   icono('correo',815,158,26,teja)
   txt('Tarjeta de Cata · '+origen,843,159,20,teja,700,354)
   parrafo(notaCaja.join(' '),803,185,395,126,20,'#663b20')
  }
  if(hayFoto){
   const y=hayTarjeta?350:124
   foto(album,779,y,444,221)
   icono('foto',797,y+251,23,gris)
   txt('La primera venta',822,y+252,20,gris,700)
  }else if(!hayTarjeta){
   icono('adjunto',806,158,25)
   txt('Archivos compartidos',836,159,23,verde,700)
   parrafo('Aquí encontrarás la tarjeta y las fotos que compartan.',795,193,399,120,21,gris)
  }
 }
 function historial(){
  if(!paginas.length)paginar()
  txt('Mensajes guardados',39,139,29,verde,700,456,'left',true)
  flechas(531,117,paginas.length,desde)
  let y=181
  for(const {autor,filas,h} of paginas[desde]){
   const propio=autor==='Tú'
   b.font=fuente(20)
   const w=Math.min(651,Math.max(205,...filas.map(f=>Math.ceil(b.measureText(f).width)+44)))
   const x=propio?708-w:38
   caja(x,y,w,h,propio?'#cdebd5':papel,propio?[16,4,16,16]:[4,16,16,16])
   txt(autor,x+22,y+24,17,propio?verde:teja,700,w-44)
   filas.forEach((f,i)=>txt(f,x+22,y+54+i*26,20,tinta,400,w-44))
   y+=h+14
  }
  if(!paginas[desde].length)txt('Todavía no hay mensajes guardados.',40,234,22,gris)
  recuerdos()
 }
 function ayudaInicial(pista){
  const x=784
  icono('planta',x+15,145,30)
  txt('Antes de pedir',x+42,146,29,verde,700,375,'left',true)
  parrafo(pista,x,185,428,141,23)
  caja(x,350,433,237,'#fff3dc',14)
  icono('correo',x+41,392,30,teja)
  txt('Una cosa más…',x+71,393,24,teja,700)
  parrafo('Busca mi letra en la guía de '+origen+'. Cuando abras la caja, lee la tarjetita que te dejé adentro.',x+26,427,380,128,21,'#67412a')
 }
 function sugerencia(ficha,pista){
  if(!ficha)return ayudaInicial(pista)
  const {clave,nombre,nivel,oferta,consejo,frase,propuesta,estado,compra}=ficha
  const x=772,im=lamina(clave)
  const titulo=ficha.invitacion?'Un pedido del barrio':ficha.encargo?'Encargo de Cata':'Mis apuntes'
  icono('planta',x+14,134,26,verde)
  txt(titulo,x+38,135,22,verde,700,300)
  txt('Nivel '+nivel,1218,135,18,gris,700,100,'right')
  if(im)foto(im,x,162,96,90,12)
  else caja(x,162,96,90,suave,12)
  const filas=lineas(nombre,328,25,700)
  if(filas.length===1)txt(nombre,x+116,208,27,tinta,700,328)
  else parrafo(nombre,x+116,175,328,70,24,tinta,700)
  const fin=parrafo(frase+' '+propuesta,x,266,449,105,20)
  parrafo(consejo,x,fin+8,449,426-fin,19,gris)
  const ver=ficha.invitacion?['Agendar mañana']:compra?['Ver en tienda','Semillas']:estado==='cesta'?['Ver cesta','Cesta']:['viaje','caja'].includes(estado)?['Ver entregas','Entregas']:null
  boton('cataWiki','Plantipedia',x,445,ver?207:449,50,()=>abrir('Plantipedia',clave),{...secundario,icono:'libro',n:19})
  if(ver)boton('cataCompra',ver[0],991,445,230,50,ficha.invitacion?anotar:()=>abrir(ver[1],clave),{n:19})
  if(respuesta||oferta||pista){
   const promo=!respuesta&&oferta
   caja(x,515,449,111,promo?'#fff2d9':suave,12)
   parrafo(respuesta||oferta?.texto||pista,x+17,525,promo?346:414,92,19,promo?'#783716':verde)
   if(promo)boton('cataOferta','',1153,544,52,52,()=>abrir(oferta.seccion),{icono:'siguiente',fondo:'#f8d596',letra:teja})
  }
 }
 function jornada(){
  const {texto:saludo,tareas,pista,ficha}=actual
  const tarea=tareas[indice]
  caja(37,122,660,119,papel,[4,18,18,18])
  parrafo(saludo,61,141,610,84,22)
  icono('tareas',53,286,28,verde)
  txt('Para hoy',83,287,29,verde,700,362,'left',true)
  flechas(521,265,tareas.length,indice)
  tarjeta(37,328,661,215,14)
  txt(tarea?.titulo||'Todo al día',62,361,19,teja,700,610)
  const fin=parrafo(tarea?.texto||'Podemos tomarnos un respiro.',62,386,610,63,24,tinta,700)
  parrafo(tarea?.ayuda,62,fin+9,609,520-fin,20,gris)
  const acciones={
   inicio:tarea?.destino==='pc'&&['Ver el equipo inicial','Insumos','kit'],
   reparto:['Revisar entregas','Entregas'],cliente:['Abrir Plantipedia','Plantipedia'],portada:['Abrir Correo','Correo']
  }
  const ir=acciones[tarea?.id]
  if(ir)boton('cataIr',ir[0],37,564,305,56,()=>abrir(ir[1],ir[2]))
  if(ctx.misiones)boton('cataDiario','Ver todas las misiones',ir?354:37,564,ir?344:661,56,diario,{...secundario,icono:'tareas'})
  sugerencia(ficha,pista)
 }
 function dibujar(){
  ui.pintar(()=>{
   caja(0,0,1260,650,papel)
   caja(0,94,737,556,'#edf5ef');caja(737,94,1,556,borde)
   caja(0,93,1260,1,borde)
   caja(35,15,64,64,'#ffe0a0',32)
   txt('C',67,48,36,verde,700,55,'center',true)
   txt('Cata',119,34,30,verde,700,315,'left',true)
   txt('Tu hermana   ·   Día '+actual.dia,120,67,18,gris)
   caja(855,18,367,58,'#edf3ef',29)
   for(const [i,t] of ['Hoy','Historial'].entries()){
    const elegida=!!i===archivo
    boton('pestanaCata'+i,t,860+i*179,23,178,48,()=>{archivo=!!i;refrescar()},
     {icono:i?'reloj':'mensaje',fondo:elegida?verde:'#edf3ef',letra:elegida?papel:verde,radio:24})
   }
   if(archivo)historial()
   else jornada()
  })
 }
 return {aviso,iniciar,dibujar,mover,invalidar(){actual=null},reiniciar(){actual=album=null;archivo=false;paginas=[]}}
}
