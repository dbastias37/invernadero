import {cartaAmiga} from '../amiga/encuentro.js'
import {fuente,escalaY} from '../plantipedia/tipo.js'
import {rotuloFecha} from '../agenda/fechas.js'
import {peso,porClave} from '../vivero/catalogo.js'
import {vecino} from '../barrio/retratos.js'
import {activa,candidatas,enfoque,tema,revistas,efectos} from './editoriales.js'
import {archivo} from './archivo.js'
import {prepararTipos,tipografia} from './tipos.js'

const tinta='#132f35',verde='#12634e',gris='#516770',linea='#dae2df',fondo='#f1f5f4',papel='#ffffff'
const cortas=['Bandeja','Portadas','Reseñas']
const fecha=d=>rotuloFecha(d,true)
const motivo=o=>tema(o)+'   ·   Vertical 3:4'
const prensa=e=>e.prensa||{ofertas:[],publicadas:[],resenas:[],total:0}
export function correoEditorial({ctx,b,caja,zona,sobre,refrescar,visible,cerrar,automatico,volver}){
 const juego=ctx.juego
 const actualizar=()=>{if(visible())refrescar()}
 const album=archivo(actualizar)
 let vista,id,pagina,fallo='',soloFoto=false
 const amiga=()=>ctx.datos?.prologo?.amiga
 const elegido=()=>prensa(juego.leer()).ofertas.find(o=>o.id===id)
 const aplicar=(accion,original)=>{
  const resultado=juego.accion('revista',{accion,id,original})
  fallo=resultado.ok?'':resultado.mensaje
  if(!resultado.ok){actualizar();return false}
  if(accion!=='leer')ctx.sonido(accion==='enviar'?'elegir':'hoja')
  return true
 }
 function ir(v,k=id,p=0){
  vista=v;id=k;pagina=p;soloFoto=false;fallo=''
  if(v!=='prueba'&&v!=='publicada')album.soltar()
  if(v==='bandeja'&&elegido()&&!elegido().leida)aplicar('leer')
  actualizar()
 }
 function iniciar(){
  const p=prensa(juego.leer())
  if(amiga()?.jpeg)album.mini(amiga())
  vista='bandeja';id=p.activa||p.ofertas[0]?.id;pagina=0;fallo='';soloFoto=false
  if(elegido()&&!elegido().leida)aplicar('leer')
  prepararTipos().then(actualizar)
 }
 const zonaReal=(k,x,y,w,h,fn)=>zona('rev-'+k,x,y*escalaY,w,h*escalaY,fn)
 const encima=k=>sobre()==='rev-'+k
 function txt(s,x,y,n=20,c=tinta,peso=450,w=1200,a='left',tipo){
  b.textAlign=a;b.textBaseline='middle';b.fillStyle=c
  b.font=tipo?tipografia(tipo,n):fuente(n,peso)
  const ancho=b.measureText(s).width
  if(ancho>w)b.font=tipo?tipografia(tipo,n*w/ancho):fuente(n*w/ancho,peso)
  b.fillText(s,x,y)
 }
 function parrafo(s,x,y,n,w,alto,c=tinta){
  b.font=fuente(n,420)
  let l=''
  for(const palabra of s.split(' ')){
   if(l&&b.measureText(l+' '+palabra).width>w){txt(l,x,y,n,c,420,w);y+=alto;l=''}
   l+=(l?' ':'')+palabra
  }
  txt(l,x,y,n,c,420,w)
 }
 function btn(k,t,x,y,w,h,fn,color=verde,letra=papel,n=20){
  const hover=fn&&encima(k)
  caja(x,y,w,h,fn?hover?tinta:color:'#e0e7e4',6)
  txt(t,x+w/2,y+h/2,n,fn?hover?papel:letra:'#61716d',660,w-18,'center')
  if(fn)zonaReal(k,x,y,w,h,fn)
 }
 function logotipo(r,x,y,tam,max){
  txt(r.nombre,x,y,tam,r.tinta,400,max,'left',r.fuente)
 }
 function barra(e,p){
  caja(0,0,1260,650,papel)
  caja(0,0,1260,66,tinta)
  b.strokeStyle='#b2efca';b.lineWidth=2.3;b.lineJoin='round'
  b.stroke(new Path2D('M25 22h32v22H25zM25 23l16 12 16-12'))
  txt('Correo',72,34,27,papel,660)
  const seccion=['publicada','portadas'].includes(vista)?1:vista==='resenas'?2:0
  for(const [i,t] of cortas.entries()){
   const x=213+i*173,sel=i===seccion
   if(sel||encima('tab'+i))caja(x,0,168,66,'#25434a')
   if(sel)caja(x,62,168,4,'#96e8bc')
   const n=[p.ofertas.length,p.publicadas.length,p.total][i]
   txt(t+(n?'   '+n:''),x+84,34,20,sel?papel:'#cee2de',580,150,'center')
   zonaReal('tab'+i,x,0,168,66,()=>ir(['bandeja','portadas','resenas'][i],p.activa||p.ofertas[0]?.id))
  }
  txt('Fuera de oficina',846,34,18,encima('auto')?'#fff':'#b6d0ca',500,181,'center')
  zonaReal('auto',750,5,195,57,()=>ir('auto'))
  if(amiga()?.jpeg){
   const pendiente=amiga().fase==='correo'
   btn('redactar',pendiente?'Redactar':'Enviados · Cata',982,11,249,44,()=>ir('amiga'),pendiente?'#ffdc9a':'#c7e5d9',tinta)
  }else txt(peso(e.saldo),1227,34,23,papel,620,266,'right')
 }
 function vacio(t,m){
  txt(t,630,285,47,tinta,600,1030,'center','Fraunces')
  txt(m,630,352,24,gris,440,1070,'center')
 }
 function camara(){
  cerrar()
  ctx.camara?.tecla('KeyF')
 }
 function enviarAmiga(){
  const a=amiga()
  if(!a?.jpeg||a.fase!=='correo')return
  Object.assign(a,{fase:'enviado',espera:24,dia:ctx.juego.leer().dia})
  if(ctx.guardar()===false){
   a.fase='correo';delete a.espera;delete a.dia
   fallo='No se pudo guardar el envío. Tu borrador sigue aquí.'
   actualizar();return
  }
  ctx.sonido('hoja')
  cerrar()
  ctx.avisar('Mensaje enviado a Cata con la foto de Amiga.')
 }
 function mensajeAmiga(){
  const a=amiga(),pendiente=a.fase==='correo',im=album.mini(a)
  caja(0,66,1260,584,fondo)
  caja(29,89,1202,535,papel,12)
  txt(pendiente?'NUEVO MENSAJE':'ENVIADOS   /   '+fecha(a.dia),64,126,17,verde,720)
  txt('Para     Cata',64,174,22,tinta,560)
  txt('Mi primera clienta',63,226,36,tinta,660)
  caja(63,260,1134,1,linea)
  const bases=[304,356,436,518]
  cartaAmiga.forEach((texto,i)=>parrafo(texto,64,bases[i],22,752,28))
  caja(850,133,345,350,fondo,9)
  if(im){
   const w=a.vertical?210:317,h=a.vertical?280:238
   b.drawImage(im,1022-w/2,293-h/2,w,h)
  }else txt('Cargando foto…',1022,293,21,gris,500,300,'center')
  txt('Amiga.jpg   ·   1 adjunto',1022,457,19,gris,550,308,'center')
  if(pendiente)btn('enviarAmiga','Enviar',850,514,345,62,enviarAmiga)
  else txt('✓   Enviado a Cata',1022,545,22,verde,650,311,'center')
 }
 function bandeja(e,p){
  const o=elegido()||activa(p)||p.ofertas[0]
  if(!o){
   vacio(p.tanda?'Estás al día':'Tu primera portada',p.tanda?'Próximas invitaciones el '+fecha(p.proxima)+'. Las respuestas están en Portadas.':
    'Consigue dos buenas reseñas atendiendo a tus clientes. Llevas '+p.total+' de 2.')
   if(p.publicadas.length)btn('verArchivo','Ver mis portadas',485,412,290,56,()=>ir('portadas'))
   return
  }
  id=o.id
  const r=revistas.get(o.revista),enCurso=o.id===p.activa
  caja(0,66,386,584,fondo);caja(385,66,1,584,linea)
  txt('INVITACIONES',24,98,16,gris,730)
  txt('Día '+e.dia,358,98,17,gris,520,100,'right')
  for(const [i,v] of p.ofertas.entries()){
   const y=126+i*81,sel=o===v,k='oferta'+i,l=revistas.get(v.revista)
   caja(0,y,385,80,sel?l.papel:encima(k)?papel:fondo)
   if(sel)caja(0,y,5,80,l.tinta)
   if(!v.leida)caja(11,y+20,9,9,l.tinta,5)
   txt(l.nombre,27,y+25,22,l.tinta,730,220)
   txt(v.id===p.activa?'En curso':peso(v.pago),360,y+25,17,v.id===p.activa?verde:gris,660,112,'right')
   txt(tema(v),27,y+54,18,tinta,450,332)
   caja(24,y+80,336,1,linea)
   zonaReal(k,0,y,385,80,()=>ir('bandeja',v.id))
  }
  txt('Nuevos correos el '+fecha(p.proxima),24,628,16,gris,540,340)
  logotipo(r,427,128,60,469)
  txt(r.linea.toUpperCase(),1216,112,16,r.tinta,710,310,'right')
  txt('Nº '+o.numero+'     /     '+fecha(o.dia),1216,141,18,gris,480,310,'right')
  caja(429,180,786,1,linea)
  txt(r.asunto,428,216,31,tinta,690,787)
  txt(r.firma+'   ·   '+r.cargo+'     →     '+e.nombre,429,254,19,gris,470,780)
  parrafo(r.carta,429,300,22,782,29)
  caja(428,405,789,95,r.papel,7)
  txt(motivo(o),450,433,24,r.tinta,720,510)
  txt('Enfoque   ·   '+enfoque(o),450,470,19,r.tinta,500,440)
  txt(peso(o.pago),1193,445,32,r.tinta,760,213,'right')
  txt('por portada',1193,475,17,r.tinta,550,210,'right')
  if(enCurso){
   const cantidad=candidatas(e,o).length
   txt(cantidad?cantidad+' '+(cantidad===1?'foto disponible':'fotos disponibles')+' en tu álbum.':'Sal con la cámara para tomar la foto y vuelve a este correo.',428,531,19,gris,460,780)
   btn('dejar','Dejar encargo',428,566,171,54,()=>{if(aplicar('dejar'))ir('bandeja')},fondo,gris,18)
   btn('camara',cantidad?'Otra toma':'Ir a la cámara',612,566,220,54,camara,cantidad?fondo:r.tinta,cantidad?tinta:papel)
   btn('adjuntar',p.adjunta?'Continuar respuesta':'Responder y adjuntar',846,566,370,54,()=>ir(p.adjunta?'prueba':'elegir'),cantidad?r.tinta:fondo,cantidad?papel:tinta)
  }else{
   txt(p.activa?'Puedes cambiar de revista. La foto anterior se conserva en el álbum.':
    p.camara?'Tu cámara ya tiene formato vertical y cinco efectos.':
    'Al colaborar desbloqueas el formato vertical y cinco efectos de cámara.',429,532,20,gris,460,784)
   btn('elegir',p.activa?'Cambiar a '+r.nombre:'Colaborar con '+r.nombre,428,565,458,56,()=>{if(aplicar('elegir'))ir('bandeja')},r.tinta)
   txt('Las fotos se envían en el juego.',1215,594,17,gris,450,305,'right')
  }
 }
 function paginas(lista,n,fn){
  const total=Math.max(1,Math.ceil(lista.length/n))
  pagina=Math.max(0,Math.min(total-1,pagina))
  if(total>1){
   btn('ant','‹',1002,84,52,43,pagina?()=>mover(-1):null,fondo,tinta,30)
   txt((pagina+1)+' / '+total,1112,107,19,gris,570,94,'center')
   btn('sig','›',1171,84,52,43,pagina+1<total?()=>mover(1):null,fondo,tinta,30)
  }
  lista.slice(pagina*n,pagina*n+n).forEach(fn)
 }
 function elegir(e){
  const o=elegido(),r=revistas.get(o.revista),lista=candidatas(e,o)
  txt('Adjuntar a '+r.nombre,39,110,31,tinta,720,514)
  txt(motivo(o),39,151,21,gris,500,940)
  if(!lista.length){
   txt('Todavía no hay fotos compatibles',630,294,33,tinta,600,1050,'center')
   txt('Usa el enfoque «'+enfoque(o)+'» y espera a ver «Encuadre listo».',630,350,23,gris,450,1130,'center')
   txt('Las fotos horizontales y las ya publicadas quedan fuera de la selección.',630,389,20,gris,450,1130,'center')
  }
  paginas(lista,5,(f,i)=>{
   const x=38+i*239,y=186,k='toma'+i,im=album.mini(f)
   caja(x-5,y-5,218,361,encima(k)?r.papel:fondo,6)
   if(im)b.drawImage(im,x,y,208,277)
   txt('Día '+f.dia+'   ·   '+efectos[f.efecto||0],x+8,y+302,19,tinta,660,193)
   txt('f/'+f.apertura+'     '+f.exposicion+' EV',x+8,y+333,17,gris,450,190)
   zonaReal(k,x-5,y-5,218,361,()=>{if(aplicar('adjuntar',f.original))ir('prueba')})
  })
  btn('volver','←  Volver al correo',38,568,253,54,()=>ir('bandeja'),fondo,tinta)
  if(lista.length)txt('Elige una toma para ver la portada antes de enviar.',316,595,19,gris,450,609)
  btn('camara',lista.length?'Tomar otra':'Ir a la cámara',940,568,282,54,camara,r.tinta)
 }
 function prueba(e,p,impresa){
  const v=impresa?p.publicadas.find(v=>v.id===id):elegido()
  const f=impresa?v:e.album?.find(f=>f.original===p.adjunta)
  if(!v||!f){bandeja(e,p);return}
  const o=impresa?v:{...v,tienda:e.nombre,cantidad:f.cantidad,variante:f.variante}
  const r=revistas.get(o.revista),a=album.ver(e.id,f,o),lista=a.hd&&a.listas
  caja(0,66,525,584,'#e3eae7')
  if(a.portada){
   b.save();b.shadowColor='#122b2a50';b.shadowOffsetY=9;b.shadowBlur=28
   b.drawImage(soloFoto?a.foto:a.portada,66,89,393,524);b.restore()
   zonaReal('ampliar',66,89,393,524,()=>album.ampliar(o,a))
   txt('Ampliar portada',262,632,16,verde,650,330,'center')
  }else txt(a.error?'Original fuera de este equipo':'Revelando la portada…',262,340,21,gris,550,411,'center')
  const x=567
  txt(impresa?'RECIBIDO     /     '+fecha(o.publicada):'RESPONDER     /     BORRADOR',x,111,17,r.tinta,740)
  txt('Nº '+o.numero,1214,111,19,gris,600,130,'right')
  logotipo(r,x,173,60,564)
  caja(x,224,648,1,linea)
  if(impresa){
   txt('¡Tu foto está en portada!',x,262,33,tinta,720,633)
   parrafo(r.gracias,x,311,22,635,31)
   txt(r.firma+'   ·   '+r.cargo,x,419,19,gris,540,623)
   caja(x,457,647,65,r.papel,6)
   txt('Honorarios abonados',x+18,490,21,r.tinta,630,366)
   txt('+'+peso(o.pago),1191,490,26,r.tinta,760,210,'right')
   btn('coleccion','←  Mis portadas',x,550,246,57,()=>ir('portadas',id,pagina),fondo,tinta)
   btn('descarga',lista?'Descargar portada JPG':'Solo copia local',834,550,381,57,lista?()=>album.descargar(o,a):null,r.tinta)
   if(!a.hd&&a.portada)txt('El original HD está en el navegador donde tomaste la foto.',x,629,16,gris,480,648)
   return
  }
  txt('Para   ·   '+r.firma,x,261,21,tinta,670,625)
  txt('Re   ·   '+r.asunto,x,298,22,tinta,660,638)
  parrafo('¡Hola, '+r.firma.split(' ')[0]+'! Te adjunto mi fotografía para el número '+o.numero+'. Me encantaría ver '+e.nombre+' en la portada.',x,345,21,638,28)
  caja(x,419,647,64,fondo,6)
  txt(tema(o)+'.jpg',x+14,440,19,tinta,660,447)
  txt((a.hd?a.portada.width+' × '+a.portada.height+' px':'Vista previa')+'    ·    '+efectos[f.efecto||0],x+14,466,16,gris,480,404)
  btn('alternar',soloFoto?'Ver portada':'Ver foto',1046,426,156,50,a.portada?()=>{soloFoto=!soloFoto;actualizar()}:null,papel,r.tinta,18)
  txt(a.error||a.portada&&!lista?'Falta el original HD o la tipografía. Vuelve a tomar la foto aquí.':
   'Al enviar se publica esta portada y recibes '+peso(o.pago)+'.',x,516,19,gris,480,648)
  btn('cambiar','Cambiar foto',x,550,170,57,()=>ir('elegir'),fondo,tinta,19)
  btn('otra','Otra toma',750,550,157,57,camara,fondo,tinta,19)
  btn('enviar','Enviar y publicar',921,550,293,57,lista?()=>{
   if(aplicar('enviar',f.original))ir('publicada')
  }:null,r.tinta)
 }
 function portadas(p){
  if(!p.publicadas.length)return vacio('Tus portadas','Aquí se guardan las ediciones publicadas y las respuestas de cada revista.')
  txt('Mis portadas',36,110,34,tinta,690)
  const suma=p.publicadas.reduce((s,v)=>s+v.pago,0)
  txt(peso(suma)+' en honorarios',334,112,20,verde,630,411)
  paginas(p.publicadas,5,(v,i)=>{
   const x=39+i*239,y=180,k='revista'+i,r=revistas.get(v.revista)
   const im=album.mini(v,true,juego.leer().id)
   caja(x-9,y-11,223,408,encima(k)?r.papel:fondo,6)
   if(im)b.drawImage(im,x,y,205,273)
   else{caja(x,y,205,273,r.papel);logotipo(r,x+10,y+136,38,182)}
   txt(r.nombre,x+6,488,22,tinta,710,192)
   txt('Nº '+v.numero+'    ·    '+fecha(v.publicada),x+6,521,18,gris,450,192)
   txt('Leer respuesta  →',x+6,552,17,r.tinta,650,192)
   zonaReal(k,x-9,y-11,223,408,()=>ir('publicada',v.id,pagina))
  })
  txt('Cada edición conserva el nombre de la florería que firmó la foto.',37,616,19,gris,450,1170)
 }
 function resenas(p){
  if(!p.resenas.length)return vacio('El barrio opina','Vende plantas en el mostrador para recibir las primeras reseñas.')
  txt('Reseñas del barrio',37,110,32,tinta,680)
  txt('Dos buenas reseñas abren las colaboraciones.',381,112,19,gris,470,590)
  paginas(p.resenas,4,(v,i)=>{
   const y=157+118*i
   caja(37,y,1185,1,linea)
   txt(vecino(v.npc).nombre,49,y+37,24,tinta,640,361)
   txt(porClave.get(v.clave).nombre,49,y+77,19,gris,480,361)
   txt(v.estrellas+' / 5',1188,y+37,21,verde,760,136,'right')
   parrafo(v.comentario||'Me llevé la planta que andaba buscando. ¡Gracias por la atención!',442,y+39,20,629,28,gris)
  })
 }
 function dibujar(e){
  if(vista==='auto')return automatico()
  const p=prensa(e)
  b.save()
  try{
   b.scale(1,escalaY);b.imageSmoothingQuality='high'
   barra(e,p)
   if(vista==='amiga'&&amiga()?.jpeg)mensajeAmiga()
   else if(vista==='portadas')portadas(p)
   else if(vista==='resenas')resenas(p)
   else if(vista==='elegir'&&elegido())elegir(e)
   else if(vista==='prueba'||vista==='publicada')prueba(e,p,vista==='publicada')
   else bandeja(e,p)
   if(fallo){
    caja(0,606,1260,44,'#893827')
    txt(fallo,630,628,19,papel,650,1200,'center')
   }
  }finally{b.restore()}
 }
 function mover(dir){
  if(vista==='bandeja'){
   const lista=prensa(juego.leer()).ofertas
   const sig=lista[lista.findIndex(o=>o.id===id)+dir]
   if(sig)ir('bandeja',sig.id)
  }else if(['resenas','elegir','portadas'].includes(vista)){
   pagina+=dir;actualizar()
  }
 }
 function tecla(k){
  if(vista==='auto')return false
  if(k==='KeyR'&&amiga()?.jpeg){ir('amiga');return true}
  if(k==='Enter'&&vista==='amiga'){enviarAmiga();return true}
  if(k==='Escape'||k==='KeyE'){
   if(vista==='bandeja')volver()
   else if(vista==='publicada')ir('portadas',id,pagina)
   else ir('bandeja',prensa(juego.leer()).activa||id)
  }else if(['ArrowDown','ArrowRight','PageDown'].includes(k))mover(1)
  else if(['ArrowUp','ArrowLeft','PageUp'].includes(k))mover(-1)
  return true
 }
 return {iniciar,dibujar,mover,tecla,salir:album.limpiar}
}
