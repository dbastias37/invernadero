import {nota as notaCaja,origen} from './envio.js'
import {prepararNota,leerNota,firmaCata} from './administracion.js'

const tinta='#194c3d',verde='#356853',oliva='#536e61',papel='#fffdf7',arena='#e1eee2',teja='#974931'
export function conversaciones({ctx,b,caja,texto,boton,parrafo,voz,refrescar,abrir,diario,carro}){
 let actual,album,respuesta,archivo=false,indice=0,desde=0
 const prologo=()=>ctx.datos.prologo
 const consultar=()=>prepararNota(ctx.juego.leer(),ctx.datos,ctx.misiones?.leer(true)||[],carro(),ctx.objects)
 function aviso(){
  if(!actual||actual.firma!==firmaCata(ctx.juego.leer()))actual=consultar()
  return actual
 }
 function iniciar(){
  archivo=false;indice=desde=0;respuesta=''
  actual=consultar()
  const p=prologo()
  leerNota(p,actual)
  ctx.guardar()
  if(p.album&&album?.src!==p.album){
   album=new Image()
   album.onload=()=>{if(archivo)refrescar()}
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
 function mover(dir){
  const limite=archivo?historialGuardado().length-3:actual.tareas.length-1
  const i=Math.max(0,Math.min(limite,(archivo?desde:indice)+dir))
  if(archivo)desde=i
  else indice=i
  refrescar()
 }
 function escuchar(id,s,x,y){
  if(voz.disponible)boton(id,'Oír',x,y,77,41,()=>voz.leer(s),arena,tinta,20)
 }
 function flechas(x,y,n,i,paso=1){
  if(n<=paso)return
  const ir=(d,etiqueta,izq,ok)=>boton('cataPaso'+d,etiqueta,izq,y,49,46,ok?()=>mover(d):null,arena,ok?tinta:'#9eafa5',28)
  ir(-paso,'‹',x,i>0)
  texto((i+1)+(paso>1?'–'+(i+paso):'')+' / '+n,x+106,y+24,19,oliva,'bold',96,'center')
  ir(paso,'›',x+163,i+paso<n)
 }
 function historial(){
  const lista=historialGuardado()
  texto('Mensajes guardados',45,165,32,tinta,'bold serif')
  flechas(554,139,lista.length,desde,3)
  lista.slice(desde,desde+3).forEach(({autor,texto:s},i)=>{
   const y=205+i*173
   caja(42,y,723,164,autor==='Tú'?arena:papel,14)
   texto(autor,66,y+29,21,teja,'bold')
   if(autor!=='Tú')escuchar('oirArchivo'+i,s,662,y+9)
   parrafo(s,66,y+65,s.length>228?18:21,673,22,5)
  })
  if(prologo().paso>=5||ctx.juego.leer().vivero.regalo){
   caja(796,207,420,189,'#ffedc7',10)
   texto('Tarjeta de Cata · '+origen,820,237,23,teja,'bold serif',370)
   parrafo(notaCaja.join(' '),820,268,19,369,25,5,teja)
  }
  if(album?.complete&&album.naturalWidth){
   caja(796,418,420,295,papel,9)
   b.drawImage(album,809,431,394,232)
   texto('La primera venta',1006,690,23,tinta,'italic serif',372,'center')
  }
 }
 function jornada(){
  const {texto:saludo,tareas,pista,ficha}=actual
  const tarea=tareas[indice]
  caja(40,149,664,135,papel,16)
  parrafo(saludo,66,182,24,610,33,3)
  texto('Para hoy',47,332,33,tinta,'bold serif')
  flechas(487,308,tareas.length,indice)
  caja(42,377,660,2,'#d0dace')
  texto(tarea?.titulo||'Todo al día',47,413,21,teja,'bold',550)
  const paso=tarea?.texto||'Podemos tomarnos un respiro.'
  parrafo(paso,47,460,27,642,33,2)
  parrafo(tarea?.ayuda,47,545,22,632,29,4,oliva)
  escuchar('oirCata',[saludo,paso,tarea?.ayuda].filter(Boolean).join(' '),619,392)
  if(tarea?.id==='inicio'&&tarea.destino==='pc')
   boton('cataKit','Ver el equipo inicial',45,655,294,59,()=>abrir('Insumos','kit'))
  else if(tarea?.id==='reparto')boton('cataEnvios','Revisar entregas',45,655,294,59,()=>abrir('Entregas'))
  else if(tarea?.id==='cliente')boton('cataPedido','Abrir Plantipedia',45,655,294,59,()=>abrir('Plantipedia'))
  else if(tarea?.id==='portada')boton('cataCorreo','Abrir Correo',45,655,294,59,()=>abrir('Correo'))
  if(ctx.misiones)boton('cataDiario','Ver todas las misiones',369,655,330,59,diario,arena,tinta)
  const x=767
  caja(738,149,482,565,'#f7ead0',17)
  if(!ficha){
   texto('Antes de pedir',x,196,32,tinta,'bold serif')
   parrafo(pista,x,253,25,420,33,5)
   caja(x,418,417,2,'#e2d1b0')
   texto('Una cosa más…',x,465,26,teja,'italic serif')
   parrafo('Busca mi letra en la guía de '+origen+'. Cuando abras la caja, lee la tarjetita que te dejé adentro.',x,514,23,412,31,5,teja)
   return
  }
  const {clave,nombre,nivel,oferta,consejo,frase,propuesta,estado,compra}=ficha
  texto((ficha.invitacion?'Un pedido del barrio':ficha.encargo?'Encargo de Cata':'Mis apuntes')+'   ·   Nivel '+nivel,x,188,21,teja,'bold',418)
  texto(nombre,x,237,32,tinta,'bold serif',421)
  parrafo(frase+' '+propuesta,x,288,22,424,27,5)
  parrafo(consejo,x,437,21,422,26,3,verde)
  const ver=ficha.invitacion?['Agendar mañana']:compra?['Ver en tienda','Semillas']:estado==='cesta'?['Ver cesta','Cesta']:['viaje','caja'].includes(estado)?['Ver entregas','Entregas']:null
  boton('cataWiki','Plantipedia',x,518,ver?192:418,53,()=>abrir('Plantipedia',clave),tinta,papel)
  if(ver)boton('cataCompra',ver[0],974,518,211,53,ficha.invitacion?anotar:()=>abrir(ver[1],clave),'#ecd099',tinta)
  if(respuesta||oferta||pista){
   caja(x,596,418,2,'#dfcba6')
   if(respuesta)parrafo(respuesta,x,623,20,419,25,3,teja)
   else if(oferta){
    parrafo(oferta.texto,x,618,19,357,23,4,teja)
    boton('cataOferta','→',1138,621,49,52,()=>abrir(oferta.seccion),'#ecd099',tinta,26)
   }else parrafo(pista,x,623,20,419,25,3,teja)
  }
 }
 function dibujar(){
  caja(0,0,1260,750,'#f1f3eb')
  caja(0,0,1260,114,tinta)
  caja(41,20,74,74,'#f8c779',37)
  texto('C',78,59,44,tinta,'bold serif',60,'center')
  texto('Cata',136,43,35,papel,'bold serif')
  texto('Tu hermana   ·   Día '+actual.dia,137,82,20,'#c6e3ce')
  for(const [i,t] of ['Hoy','Historial'].entries()){
   const activa=!!i===archivo
   boton('pestanaCata'+i,t,868+i*172,31,161,52,()=>{archivo=!!i;voz.callar();refrescar()},activa?papel:verde,activa?tinta:papel)
  }
  if(archivo)historial()
  else jornada()
 }
 return {aviso,iniciar,dibujar,mover,invalidar(){actual=null},reiniciar(){actual=album=null;archivo=false}}
}
