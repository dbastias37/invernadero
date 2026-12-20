import {peso} from '../vivero/catalogo.js'
import {tendencias,nivelMercado} from '../ventas/fichas.js'
import {productos,discos,semillas,presupuesto,pagar,disponible,listo} from './pedido.js'

const tintas=['#194c3d','#faf5e8','#e9b55e','#b45034','#547761']
const [tinta,papel,miel,teja,oliva]=tintas
const cierres=['Para todo lo demás, también.','Si es por las plantas, ahora atiendo en persona.','No voy a echar de menos las reuniones.']
export const nota=['Guardé el sobre más chico dentro del más grande.','Me pareció un sistema excelente hasta que tuve que escribirte esto.']
export function tienda(ctx,pc,acciones){
 const {hoja}=pc,b=hoja.getContext('2d')
 let seccion=0,carro=[],zonas=[],encima='',variedades={},desde=0,busqueda='',buscando=false,lista=[],mensaje='',correo=false
 const p=()=>ctx.datos.prologo,c=()=>ctx.datos.compras
 const cabo=()=>Math.max(0,lista.length-5)
 let album=null
 function caja(x,y,w,h,color,r=0){
  b.beginPath();b.roundRect(x,y,w,h,r);b.fillStyle=color;b.fill()
 }
 function texto(t,x,y,n=23,color=tinta,peso='',w=1200,alinear='left'){
  b.textAlign=alinear;b.textBaseline='middle'
  b.font=(peso.includes('serif')?peso.replace('serif','')+' '+n+'px Georgia':peso+' '+n+'px Arial')
  b.fillStyle=color;b.fillText(String(t),x,y,w)
 }
 function boton(id,label,x,y,w,h,fn,bg=tinta,fg=papel,size=22){
  const sobre=encima===id
  caja(x,y,w,h,sobre?teja:bg,9)
  texto(label,x+w/2,y+h/2+1,size,sobre?papel:fg,'bold',w-16,'center')
  zonas.push({id,x,y,w,h,fn})
 }
 function logo(x,y){
  b.save();b.translate(x,y);b.lineWidth=4;b.lineCap='round';b.strokeStyle=miel
  b.beginPath();b.moveTo(0,-18);b.lineTo(0,16);b.lineTo(36,16);b.moveTo(8,-12);b.lineTo(22,8);b.moveTo(6,-10);b.lineTo(12,-15);b.stroke()
  b.fillStyle=miel;b.beginPath();b.ellipse(2,-18,6,12,.87,0,Math.PI*2);b.fill();b.restore()
 }
 function variar(){p().linea=((p().linea||0)+1)%cierres.length;ctx.sonido('hoja');dibujar()}
 function cerrar(){
  if(correo){p().correo=true;ctx.guardar()}
  buscando=false;ctx.sonido('volver');acciones.cerrar()
 }
 function abrir(seVeCorreo){
  correo=seVeCorreo;seccion=0;desde=0;mensaje=busqueda=encima='';buscando=false
  dibujar()
 }
 function pantallaCorreo(){
  caja(0,0,1260,750,'#ecede3')
  caja(0,0,1260,91,tinta)
  logo(52,45);texto('Correo',121,46,37,papel,'bold serif')
  texto('Lunes     ·     08:00',1205,47,25,papel,'',360,'right')
  caja(76,134,1108,489,'#fffdf6',18)
  texto('RESPUESTA AUTOMÁTICA',128,188,22,oliva,'bold')
  caja(921,164,213,46,'#e2eed2',24)
  texto('●   Activada',1029,188,22,tinta,'bold',185,'center')
  texto('Fuera de oficina',124,266,58,tinta,'bold serif')
  caja(128,321,997,2,'#d8dbc8')
  texto('Estaré fuera de la oficina a partir del lunes.',128,376,32,tinta,'serif')
  texto('Para temas urgentes, por favor contactar a la persona',128,424,32,tinta,'serif')
  texto('que contratemos para reemplazarme.',128,469,32,tinta,'serif')
  texto(cierres[p().linea||0],128,552,31,teja,'italic serif',715)
  boton('editar','R   Cambiar cierre',861,526,273,54,variar,'#f5e0cc',teja,23)
  texto('El invernadero es tu nueva oficina.',85,681,28,oliva,'italic serif')
  boton('cerrar','Enter    Guardar y cerrar',815,647,369,68,cerrar)
 }
 function cambiar(i){
  acciones.voz.callar()
  seccion=i;desde=0;buscando=false;mensaje=''
  if(i===4){
   desde=Math.max(0,(p().historial||[]).length-5)
   if(p().album&&!album){
    album=new Image()
    album.onload=()=>{if(seccion===4)dibujar()}
    album.src=p().album
   }
  }
  dibujar()
 }
 function agregar(prod){
  if(!prod||prod.bloqueada||!disponible(prod,c()))return
  if(carro.includes(prod))carro.splice(carro.indexOf(prod),1)
  else if(carro.some(q=>q.id===prod.id))carro=carro.filter(q=>q.id!==prod.id)
  else{
   if(carro.length===8){mensaje='Confirma los ocho artículos antes de preparar otro pedido.';dibujar();return}
   carro.push(prod)
   if(carro.length+Number(!!c().meson)+Number(!!c().bandeja)+Number(!!(c().tierra||c().discos))>=2&&!listo(c()))acciones.llamar()
  }
  mensaje='';ctx.sonido('hoja');dibujar()
 }
 function trio(conDiscos=false){
  const medio=conDiscos?discos:productos[2]
  for(const q of productos.slice(0,2))if(!c()[q.id]&&!carro.includes(q))agregar(q)
  if(!c().discos&&!c().tierra&&!carro.includes(medio)){
   const otro=conDiscos?productos[2]:discos
   if(carro.includes(otro))agregar(otro)
   agregar(medio)
  }
 }
 function confirmar(){
  mensaje=pagar(ctx,carro)
  if(mensaje){ctx.sonido('error');dibujar();return}
  ctx.sonido('monedas');acciones.recibir()
  if(!listo(c())){mensaje='Despacho recibido. Completa los tres artículos iniciales.';dibujar();return}
  cerrar()
 }
 function buscar(){
  buscando=true;busqueda='';desde=0;dibujar()
 }
 function mover(dir){
  desde=Math.max(0,Math.min(cabo(),desde+dir));dibujar()
 }
 function dibujar(){
  zonas=[]
  if(correo){pantallaCorreo();pc.actualizar();return}
  const e=ctx.juego.leer()
  caja(0,0,1260,750,'#f5f1e4')
  caja(0,0,1260,88,tinta);logo(38,43)
  texto('Rama y Clavo',93,45,40,papel,'bold serif')
  texto('Nivel '+nivelMercado(e),603,45,25,miel,'bold')
  texto('Caja   '+peso(e.saldo),984,45,26,papel,'bold',258,'right')
  boton('cerrar','Esc    Salir',1037,18,193,52,cerrar,'#386958')
  const tabs=['Insumos','Semillas','Decoración','Recibos','Cata']
  tabs.forEach((t,i)=>boton('sec'+i,t,27+i*168,110,159,49,()=>cambiar(i),seccion===i?tinta:'#e4e5d7',seccion===i?papel:tinta))
  caja(888,110,346,568,'#e8e7d8',17)
  texto('Tu pedido',912,145,32,tinta,'bold serif')
  texto('Entrega local incluida',912,183,22,oliva)
  if(!carro.length){
   texto('El carro está vacío.',912,249,22)
   if(!listo(c())){
    texto('Para empezar',912,300,25,tinta,'bold serif')
    texto('Mesón, bandeja y un medio',912,333,22)
    boton('trio','A   Con saco de sustrato',909,367,305,57,trio,miel,tinta,21)
    boton('discos','D   Con discos de turba',909,434,305,57,()=>trio(true),tinta,papel,21)
   }
  }
  carro.forEach((q,i)=>{
   const y=221+i*41
   boton('sacar'+i,'×',903,y-16,34,32,()=>agregar(q),'#dadaca',teja)
   texto(q.nombre,944,y,21,tinta,'',154)
   texto(peso(q.precio),1212,y,20,tinta,'bold',107,'right')
  })
  caja(911,542,300,2,'#c6c6ac')
  texto('Total',912,580,26,tinta,'bold')
  texto(peso(presupuesto(c(),carro).costo),1210,580,27,tinta,'bold',179,'right')
  boton('pagar','Enter   Confirmar pedido',905,609,311,53,confirmar,carro.length?tinta:'#d5d7c8',carro.length?papel:oliva)
  if(seccion===0){
   lista=[...productos.slice(0,4),discos]
   if(e.vivero.medio?.martillo)lista[3]={...lista[3],precio:116230,detalle:'Tablas y clavos · ya tienes martillo'}
   texto('Todo para la primera siembra',33,208,33,tinta,'bold serif')
   if(!listo(c())){
    boton('agrupar','A   Con saco',521,182,163,50,trio,miel,tinta,21)
    boton('turba','D   Con discos',694,182,176,50,()=>trio(true),miel,tinta,21)
   }
  }
  if(seccion===1){
   lista=semillas(e,busqueda,variedades)
   boton('buscar',buscando?(busqueda||'Escribe aquí')+' ▏':busqueda||'/    Buscar planta o código',27,178,371,49,buscar,buscando?tinta:'#fffdf5',buscando?papel:tinta)
   texto(''+lista.length+' fichas',414,205,22,oliva,'bold')
   boton('anterior','↑',633,178,68,49,()=>mover(-5),'#dde4d2',tinta,27)
   texto(1+Math.ceil(desde/5)+' / '+Math.max(1,Math.ceil(lista.length/5)),748,204,20,tinta,'bold',88,'center')
   boton('siguiente','↓',796,178,68,49,()=>mover(5),'#dde4d2',tinta,27)
  }
  if(seccion===2){
   lista=productos.slice(4)
   texto('Para las paredes de tu tienda',33,208,33,tinta,'bold serif')
  }
  if(seccion===3){
   lista=p().recibos||[]
   texto('Entregas de la bodega',33,208,33,tinta,'bold serif')
   texto('Rueda para revisar el historial',857,208,21,oliva,'',300,'right')
  }
  if(seccion===4){
   lista=p().historial||[]
   texto('Mensajes guardados',33,208,33,tinta,'bold serif')
   texto('Rueda para revisar el historial',860,208,20,oliva,'',300,'right')
   if(!lista.length)texto('Todavía no recibes mensajes.',37,309,27,oliva,'italic serif')
   lista.slice(desde,desde+5).forEach((s,i)=>{
    const x=35,y=264+i*49,esPropio=s.startsWith('Tú · ')
    if(!esPropio&&acciones.voz.disponible)boton('escuchar'+i,'Oír',x,y-19,65,38,()=>acciones.voz.leer(s),'#dce5d4',tinta,20)
    texto(s,x+80,y,23,esPropio?teja:tinta,'serif',745)
   })
   if(e.vivero.regalo){
    texto('Nota de la caja',33,529,25,teja,'bold serif')
    nota.forEach((s,i)=>texto(s,34,570+i*33,23,teja,'italic serif',album?570:825))
   }
   if(album?.complete&&album.naturalWidth){
    caja(622,494,246,180,'#fffdf6',7)
    b.drawImage(album,632,505,226,135)
    texto('La primera venta',745,656,20,tinta,'italic serif',214,'center')
   }
  }
  if(!lista.length&&seccion!==4)texto(seccion===3?'Tus entregas aparecerán aquí.':'No hay coincidencias.',37,309,27,oliva,'italic serif')
  if(seccion!==4)lista.slice(desde,desde+5).forEach((q,i)=>{
   const y=239+i*87,existe=carro.some(r=>r.id===q.id),bloqueada=q.bloqueada
   caja(26,y,845,80,existe?'#e2ead1':'#fffdf7',9)
   if(seccion===3){
    texto('Día '+q.dia+'   ·   '+q.nombre,48,y+25,25,tinta,'bold',583)
    texto(q.donde,48,y+56,21,oliva,'',633)
    texto(peso(q.precio),844,y+40,25,tinta,'bold',156,'right')
    return
   }
   texto(q.nombre,47,y+25,25,bloqueada?oliva:tinta,'bold',361)
   texto(q.detalle,47,y+56,21,oliva,'',361)
   if(q.formas?.length>1)boton('var'+i,'Var. ↻',417,y+16,113,48,()=>{
    variedades[q.clave]=(q.variante+1)%q.formas.length;dibujar()
   },'#e3e8dc',tinta)
   texto(peso(q.precio),669,y+40,24,tinta,'bold',134,'right')
   if(bloqueada||!disponible(q,c()))texto(bloqueada?'Nivel '+q.nivel:'Recibido',777,y+40,21,oliva,'bold',144,'center')
   else boton('add'+i,existe?'−   Quitar':'+   Agregar',693,y+15,159,50,()=>agregar(q),existe?'#cfddba':'#e8ecd9',tinta)
  })
  if(seccion===2)texto('Retira tus compras en el soporte de útiles, junto a la puerta de servicio.',35,459,24,oliva,'italic serif',825)
  const populares=tendencias(e).slice(0,5).map(f=>f.nombre).join('  ·  ')
  caja(0,696,1260,54,mensaje?'#923a28':'#dce4ce')
  texto(mensaje||(populares?'Hoy se busca    '+populares:'Tab   Cambiar sección      ·      Rueda   Recorrer       ·       Enter   Confirmar'),32,724,23,mensaje?papel:tinta,'bold',1192)
  pc.actualizar()
 }
 function apuntar(e,clic=false){
  const punto=pc.cursor(e,ctx.camera,ctx.canvas)
  const z=punto&&zonas.find(a=>punto[0]>=a.x&&punto[0]<=a.x+a.w&&punto[1]>=a.y&&punto[1]<=a.y+a.h)
  if(encima!==(z?.id||'')){encima=z?.id||'';ctx.canvas.style.cursor=encima?'pointer':'';dibujar()}
  if(clic){buscando=false;z?.fn()}
 }
 function tecla(e){
  const k=e.code
  if(correo){
   if(['Escape','Enter','Space','KeyE'].includes(k))cerrar()
   if(k==='KeyR')variar()
   return
  }
  if(buscando){
   if(k==='Backspace')busqueda=busqueda.slice(0,-1)
   else if(k==='Escape'||k==='Enter')buscando=false
   else if(e.key.length===1)busqueda=(busqueda+e.key).slice(0,36)
   desde=0;dibujar();return
  }
  if(k==='Escape')cerrar()
  if(k==='Tab')cambiar((seccion+(e.shiftKey?4:1))%5)
  if(k==='KeyA')trio()
  if(k==='KeyD'&&seccion===0)trio(true)
  if(k==='Slash'){cambiar(1);buscar()}
  if(k==='Enter')confirmar()
  if(k==='ArrowDown'||k==='PageDown')mover(5)
  if(k==='ArrowUp'||k==='PageUp')mover(-5)
 }
 return {abrir,tecla,apuntar,mover,reiniciar(){carro=[];variedades={};album=null},get correo(){return correo},get buscando(){return buscando}}
}
