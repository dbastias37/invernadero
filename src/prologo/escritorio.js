import {traducir} from '../idioma/texto.js'
import {sinLeer} from './administracion.js'
import {rotulo,simbolo,verde,gris,ancho,alto} from './ventana.js'
// Todo se dibuja sobre el panel físico del notebook, incluso el inicio de
// sesión. La textura y el cursor comparten el mismo sistema de coordenadas.
const apps=[
 ['Insumos','Tienda','#187e8e','M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18ZM3 12h18M12 3v18M12 3C5 8 5 16 12 21C19 16 19 8 12 3Z'],
 ['Correo','Correo','#2972c8','M2 5h20v14H2ZM2 6l10 8L22 6'],
 ['Cata','Mensajes','#278463','M3 4h18v13H10l-5 4v-4H3ZM7 9h10M7 12h6'],
 ['Locales','Sucursales','#674ea0','M3 21V8l9-5 9 5v13ZM7 21v-7h5v7m4-11h1m-9 0h1'],
 ['Mascotas','Mascotas','#a23d63','M5 17Q12 5 19 17Q21 22 12 20Q3 22 5 17M3 9a1.6 2 0 1 0 .01 0M9 4a1.6 2 0 1 0 .01 0M15 4a1.6 2 0 1 0 .01 0M21 9a1.6 2 0 1 0 .01 0'],
 ['Archivo','Mis archivos','#c87925','M2 6h8l2 2h10v12H2ZM2 11h20'],
 ['Lumina','Lúmina','#245546','M4 5h16v7H4ZM8 15l-3 5M12 15v6M16 15l3 5'],
 ['Plantipedia','Plantipedia','#246044','M3 16Q8 15 12 18Q16 15 21 16V21Q16 20 12 22Q8 20 3 21ZM12 21V9M12 12Q4 12 3 4Q12 4 12 12ZM12 9Q13 2 21 2Q20 10 12 9Z']
]
const lienzo=()=>Object.assign(document.createElement('canvas'),{width:ancho,height:750})
function paisaje(){
 const papel=lienzo(),b=papel.getContext('2d')
 const cielo=b.createLinearGradient(0,0,0,690)
 for(const [p,c] of [[0,'#307693'],[.44,'#83b9b3'],[.66,'#fbd693'],[1,'#447065']])cielo.addColorStop(p,c)
 b.fillStyle=cielo;b.fillRect(0,0,1260,750)
 function oval(x,y,w,h,a,c){
  b.fillStyle=c;b.beginPath();b.ellipse(x,y,w,h,a,0,Math.PI*2);b.fill()
 }
 let sem=163
 const azar=()=>((sem=Math.imul(sem,1664525)+1013904223)>>>0)/4294967296
 const luz=b.createRadialGradient(849,254,72,849,254,430)
 luz.addColorStop(0,'#ffe5a887');luz.addColorStop(1,'#ffe5a800')
 oval(849,254,430,430,0,luz);oval(849,254,80,80,0,'#fff4ce')
 for(let i=0;i<35;i++)oval(azar()*1260,125+azar()*219,40+azar()*115,1+azar()*5,-.034,'#fff4da36')
 const cordillera=(c,y,d,a)=>{
  b.fillStyle=c;b.beginPath();b.moveTo(0,750)
  for(let x=0;x<=1264;x+=4)b.lineTo(x,y+d*(.69*Math.sin(x/139+a)+.23*Math.cos(x/49+a)+.1*Math.sin(x/19)+azar()*.038))
  b.lineTo(1260,750);b.fill()
 }
 cordillera('#78979b',372,67,1.7);cordillera('#547f81',424,73,2.6)
 b.fillStyle='#9bbcb1';b.fillRect(0,471,1260,247)
 for(let i=0;i<180;i++)oval(azar()*1260,472+azar()*91,azar()*55,1,0,'#ffeac09e')
 cordillera('#306865',516,84,3.1);cordillera('#1a4d48',583,86,2.4)
 cordillera('#123c39',657,55,.5)
 for(let i=0;i<165;i++){
  const x=azar()*1390-50,h=azar()*145+30+128*Math.abs(x-610)/630,y=714-h
  const lado=azar()-.5,c=['#255142','#387059','#1b473c','#427b5e'][i%4]
  b.strokeStyle=c;b.lineWidth=3;b.beginPath();b.moveTo(x+lado*110,720);b.quadraticCurveTo(x,y+h*.34,x,y);b.stroke()
  for(let j=0;j<4;j++){
   const s=j%2?1:-1,r=h*.12
   oval(x+lado*j*j*2+s*r*.62,y+j*h*.15,r,r*.27,-s*.87,c)
  }
  if(i%6===0){
   const d=5+azar()*10
   for(let j=0;j<7;j++){
    const a=j*6.28/7
    oval(x+d*Math.cos(a),y+d*Math.sin(a),d*.86,d*.39,a,i%4?'#ffeac6':'#ef9c60')
   }
   oval(x,y,d*.46,d*.46,0,'#da8135')
  }
 }
 const sombra=b.createLinearGradient(0,0,500,0)
 sombra.addColorStop(0,'#0b233c8a');sombra.addColorStop(1,'#0b233c00')
 b.fillStyle=sombra;b.fillRect(0,0,500,750)
 return papel
}

export function escritorioVirtual(ctx,pc,{cambiar,cerrar,actualizar,invalidar,guardarWeb,restaurarWeb,avisoCata}){
 const fondo=paisaje(),b=pc.hoja.getContext('2d'),pagina=lienzo()
 // En tamaño completo se copia píxel por píxel, sin volver a filtrar las letras.
 pagina.width=pc.hoja.width;pagina.height=Math.round(pc.hoja.width*alto/ancho)
 pagina.getContext('2d').scale(pagina.width/1260,pagina.height/750)
 let confirmando=false,inicio=false,sesion=false,app='',ventana=null,objetivos=[],sobre='',moviendo=null
 const reducida=1060,barra=44,limite=694
 const alta=Math.round(reducida*alto/ancho)+barra
 let llena=true,left=100,top=51
 const abiertas=new Set()
 const rect=(x,y,w,h,c,r=0)=>{b.fillStyle=c;b.beginPath();b.roundRect(x,y,w,h,r);b.fill()}
 function texto(t,x,y,n=20,c='white',centro=false,w=1200,literal=false){
  rotulo(b,t,x,y,n,c, n<32?400:700,w,centro?'center':'left',false,literal)
 }
 function icon(i,x,y,t){
  const [,,color,d]=apps[i]
  rect(x,y,t,t,color,t*.17)
  b.save();b.translate(x+t*.08,y+t*.08);b.scale(t*.035,t*.035)
  b.lineWidth=1.6;b.strokeStyle='white';b.lineJoin=b.lineCap='round';b.stroke(new Path2D(d));b.restore()
 }
 function zona(id,x,y,w,h,fn,c='#ffffff33'){
  objetivos.push({id,x,y,w,h,fn})
  if(sobre===id)rect(x,y,w,h,c,2)
 }
 function abrir(k,destino){
  if(app==='Insumos'&&k!=='Insumos')guardarWeb()
  inicio=false;moviendo=null
  if(!k||k==='Entrar'){app=k;actualizar();return}
  sesion=true
  app=apps.some(a=>a[0]===k)?k:'Insumos'
  const restaurar=!destino&&k===app&&abiertas.has(app)
  abiertas.add(app)
  if(restaurar&&app==='Insumos'&&restaurarWeb())return
  cambiar(k==='Insumos'&&!destino?'Destacados':k,destino,restaurar)
 }
 function confirmar(valor){
  confirmando=valor
  actualizar()
 }
 function apagar(){
  const e=ctx.juego.leer()
  if(!confirmando||e.abierta||e.cliente||e.mercado?.acuerdo)return
  ctx.dormir()
 }
 function entrar(){sesion=true;abrir('')}
 function ocultar(){confirmando=false;inicio=false;moviendo=null;app='';sobre=''}
 function dibujarPagina(){
  const {x,y,w,h,radio}=ventana
  if(!radio){
   b.drawImage(pagina,x,y,w,h)
   // El filete también se repone después de un cambio parcial de foco.
   b.strokeStyle='#29483e';b.lineWidth=2
   b.strokeRect(x+1,y-barra+1,w-2,h+barra-2)
   return
  }
  b.save()
  b.beginPath();b.roundRect(x,y,w,h,[0,0,radio,radio]);b.clip()
  b.imageSmoothingQuality='high'
  b.drawImage(pagina,x,y,w,h)
  b.restore()
 }
 function marco(k,sec,nombre,inicial=false){
  const i=apps.findIndex(a=>a[0]===k),web=k==='Insumos'
  const x=inicial?20:llena?0:left,y=inicial?30:llena?0:top,w=inicial?1220:llena?ancho:reducida
  const h=barra+Math.round(w*alto/ancho),r=inicial||!llena?12:0
  const espacio=inicial?50:150
  // El borde queda fuera del contenido, también en una actualización parcial.
  b.save()
  if(r){
   b.shadowColor='#081e22a8';b.shadowBlur=42;b.shadowOffsetY=12
   rect(x-3,y-3,w+6,h+6,'#15332f',r+3)
   b.shadowBlur=b.shadowOffsetY=0
   rect(x-2,y-2,w+4,h+4,'#f5faf7',r+2)
   zona('borde',x-3,y-3,w+6,h+6,()=>{},'transparent')
  }
  rect(x,y,w,barra,'#e7edea',[r,r,0,0])
  rect(x,y+barra-1,w,1,'#a3b4ac')
  if(!inicial)zona('titulo',x,y,w-espacio,barra,()=>{},'transparent')
  icon(i,x+14,y+8,28)
  rotulo(b,apps[i][1],x+54,y+23,19,'#20392e',700,177)
  if(web){
   rect(x+238,y+6,w-410,32,'#fff',16)
   simbolo(b,'candado',x+261,y+22,17,verde)
   rotulo(b,'casayjardin.cl   /   '+sec.toLowerCase(),x+281,y+23,17,gris,400,w-470)
  }else{
   rect(x+220,y+11,1,22,'#bdcbc4')
   rotulo(b,nombre,x+243,y+23,18,gris,400,w-427,'left',false,true)
  }
  for(const [j,signo] of ['minimizar',llena?'restaurar':'ampliar','cerrar'].entries()){
   if(inicial&&j!==2)continue
   const cx=x+w-150+j*50,id='control'+j
   zona(id,cx,y,50,barra,()=>{
    if(j===1){llena=!llena;actualizar();return}
    if(inicial)return cerrar()
    if(j===2)abiertas.delete(app)
    abrir('')
   },'transparent')
   if(sobre===id)rect(cx,y,50,barra-1,j===2?'#c0392b':'#cbd9d1',[0,j===2?r:0,0,0])
   simbolo(b,signo,cx+25,y+22,21,j===2&&sobre===id?'#fff':'#213930',1.9)
  }
  b.restore()
  ventana={x,y:y+barra,w,h:h-barra,radio:r}
  dibujarPagina()
 }
 function cartaInicial(){
  objetivos=[];b.drawImage(fondo,0,0);rect(0,0,1260,750,'#0b2b2975')
  marco('Correo','',ctx.datos.perfil?.nombre||ctx.juego.leer().nombre,true)
  pc.actualizar()
 }
 function pintar(sec){
  objetivos=[];ventana=null
  const e=ctx.juego.leer(),nombre=ctx.datos.perfil?.nombre||e.nombre
  const tiempo=ctx.clock.hour,hora=[Math.floor(tiempo),Math.floor(tiempo*60)%60].map(i=>String(i).padStart(2,'0')).join(':')
  const cubierto=llena&&app&&app!=='Entrar'
  if(!cubierto)b.drawImage(fondo,0,0)
  if(app==='Entrar'){
   rect(0,0,1260,750,'#09313963')
   if(confirmando){
    rect(280,204,700,342,'#102e39fa',16)
    texto('¿Terminar el día?',630,280,40,'white',true)
    texto('Volverás a las 08:00. Las plantas seguirán creciendo.',630,348,23,'#d2e8de',true)
    rect(326,419,280,68,'#ffffff24',7)
    zona('cancelar',326,419,280,68,()=>confirmar(false))
    texto('Esc   Cancelar',466,453,23,'white',true)
    rect(654,419,280,68,'#e8d7ae',7)
    zona('confirmarApagado',654,419,280,68,apagar)
    texto('Apagar y salir',794,453,23,'#143e36',true)
    pc.actualizar();return
   }
   rect(550,164,160,160,'#f9f0d9e3',80)
   texto(nombre.trim().slice(0,1).toUpperCase(),630,251,87,'#174b40',true)
   texto(nombre,630,384,49,'white',true,900,true)
   rect(499,441,262,59,'#ffffff52',4);zona('entrar',499,441,262,59,entrar)
   texto('Iniciar sesión   →',630,472,25,'white',true)
   texto('E o Enter para ingresar',630,535,19,'#e7eddf',true)
   const bloqueo=e.cliente||e.mercado?.acuerdo?'Termina de atender al cliente':e.abierta?'Cierra la tienda para terminar el día':''
   rect(423,597,414,61,bloqueo?'#132e39ac':'#174b40',7)
   if(!bloqueo)zona('apagar',423,597,414,61,()=>confirmar(true))
   texto(bloqueo||'Apagar y terminar el día',630,628,23,'white',true)
   texto('Regreso a las 08:00',630,687,19,'#e7eddf',true)
   texto(hora,49,604,73);texto(e.nombre+'   ·   '+traducir('Día')+' '+e.dia,52,670,25,'white',false,349,true)
   zona('salir',1045,646,173,51,cerrar);texto('Esc   Salir',1131,672,22,'white',true)
   pc.actualizar();return
  }
  const nuevo=sinLeer(e,ctx.datos.prologo)
  const invitaciones=e.prensa?.ofertas.filter(o=>!o.leida).length||0
  if(!cubierto)for(const [i,[k,n]] of apps.entries()){
   const y=10+(i%6)*112,x=i>=6?179:0
   zona('icon'+i,14+x,y,177,110,()=>abrir(k))
   icon(i,74+x,y+9,58)
   if(k==='Correo'&&invitaciones||k==='Cata'&&nuevo){
    rect(115+x,y+1,32,32,'#af381f',16)
    texto(k==='Cata'?1:invitaciones,131+x,y+18,19,'white',true)
   }
   b.shadowColor='#001f28';b.shadowBlur=5;texto(n,103+x,y+90,21,'white',true,165);b.shadowBlur=0
  }
  if(!app){
   rect(787,32,436,120,'#102e3eb8',13)
   rotulo(b,e.nombre,812,69,28,'white',700,382,'left',false,true)
   texto('Día '+e.dia+'    ·    '+(ctx.clock.clima?.nombre||'Despejado'),812,113,21,'#c7e6da',false,382)
   rect(397,627,370,51,'#112e36c9',25)
   zona('abrirweb',397,627,370,51,()=>abrir('Insumos'))
   texto('Enter   Abrir Tienda',582,653,22,'#fcffe9',true)
   if(nuevo){
    const nota=avisoCata()
    const tarea=nota.tareas[0]
    rect(787,456,436,222,'#061e2885',15)
    rect(787,452,436,222,'#103b34',15)
    zona('avisoCata',787,452,436,222,()=>abrir('Cata'),'#ffffff13')
    rect(807,469,45,45,'#f7c779',24)
    rotulo(b,'C',829,493,27,'#183c33',700,40,'center',true)
    rotulo(b,'Cata',867,484,24,'#fff8e1',700)
    texto('Tu hermana  ·  Día '+e.dia,867,509,18,'#c2dfcb')
    rect(1184,477,13,13,'#ffc16f',7)
    texto(tarea?.titulo||'La florería',809,550,20,'#f8cf8b',false,389)
    texto(tarea?.texto||'Te dejé una nota para hoy',809,583,23,'white',false,389)
    rect(808,611,392,1,'#587971')
    texto(nota.ficha?.oferta?'También vi una oferta':'Ver mensajes',809,642,20,'#f4f3e1',false,255)
    texto(ctx.tactil?'→':'I   →',1167,642,21,'#f4f3e1',true)
   }
   const colaboracion=e.prensa?.ofertas.find(o=>o.id===e.prensa.activa)
   if(invitaciones||colaboracion){
    rect(787,333,436,100,'#102e3ee6',12)
    zona('invitaciones',787,333,436,100,()=>abrir('Correo'))
    icon(1,805,350,39)
    texto('Correo   ·   Revistas',862,370,24,'#f8dc9e')
    texto(invitaciones?'Nuevas invitaciones de portada  ·  '+invitaciones:'Responde con tu foto de portada',810,405,21,'white',false,389)
   }
   const pedido=e.cliente&&!e.cliente.feria&&!e.cliente.rescate
   const amiga=ctx.datos.prologo?.amiga?.fase
   if(['caricia','foto','correo'].includes(amiga)){
    const carta=amiga==='correo'
    rect(331,452,436,113,'#102e3ee6',12)
    zona('primeraClienta',331,452,436,113,()=>abrir(carta?'Correo':'Mascotas'))
    icon(carta?1:4,349,468,41)
    texto(carta?'Correo   ·   Cata':'Mascotas   ·   Bigotes',406,491,24,'#f8dc9e')
    texto(carta?'Redactar con la foto de Amiga':'Camas, comida y juguetes para Amiga',354,535,21,'white',false,390)
   }
   rect(787,174,436,146,'#102e3ee6',12)
   zona('consejoWiki',787,174,436,146,()=>abrir('Plantipedia'))
   icon(apps.findIndex(a=>a[0]==='Plantipedia'),805,188,42)
   texto('Plantipedia',862,211,26,'#f8dc9e')
   texto(pedido?'¿Qué planta le sirve a '+e.cliente.nombre+'?':'¿Dudas con los cuidados?',810,255,22,'white',false,389)
   texto(pedido?'Abre «Ver pedido» y compara opciones.':'Busca por especie o pistas del cliente.',810,290,21,'#dbefdb',false,389)
  }else{
   marco(app,sec,e.nombre)
  }
  rect(0,694,1260,56,'#0b242eff')
  zona('inicio',0,694,71,56,()=>{inicio=!inicio;actualizar()})
  for(let i=0;i<4;i++)rect(22+(i%2)*15,709+Math.floor(i/2)*15,12,12,'#c0f4ea')
  for(const [i,[k]] of apps.entries()){
   const x=75+i*64
   if(app===k)rect(x,694,63,56,'#ffffff25')
   zona('barra'+i,x,694,63,56,()=>abrir(app===k?'':k))
   icon(i,x+14,704,35)
   if(k==='Cata'&&nuevo||k==='Correo'&&invitaciones){
    rect(x+39,698,21,21,'#bd492b',11)
    texto(k==='Cata'?1:invitaciones,x+49,709,15,'white',true)
   }
   if(abiertas.has(k))rect(x+5,746,53,4,'#89e4f4')
  }
  texto(ctx.clock.clima?.nombre||'',850,723,19,'#c9e5e8',true,255)
  texto(hora,1026,722,23,'white',true)
  zona('salir',1090,694,170,56,cerrar);texto('Esc   Salir',1171,722,21,'white',true)
  if(inicio){
   rect(0,176,419,518,'#102e39fa')
   texto(nombre,32,222,26,'white',false,362)
   for(const [i,[k,n]] of apps.entries()){
    const y=246+47*i
    zona('menu'+i,10,y,400,46,()=>abrir(k))
    icon(i,29,y+6,34);texto(n,88,y+23,23)
   }
   zona('bloquear',10,625,400,62,()=>{sesion=false;abrir('Entrar')})
   texto('Cerrar sesión',30,657,22,'#c4e6e5')
  }
  pc.actualizar()
 }
 // Durante un cambio de foco sólo hay que trasladar los rectángulos
 // afectados. Mantener la misma transformación que usa la página completa.
 function actualizarZonas(regiones){
  const {x,y,w,h}=ventana
  b.save();b.beginPath()
  for(const r of regiones){
   const x0=Math.floor(x+r.x*w/1260),y0=Math.floor(y+r.y*h/750)
   b.rect(x0,y0,Math.ceil(x+(r.x+r.w)*w/1260)-x0,Math.ceil(y+(r.y+r.h)*h/750)-y0)
  }
  b.clip()
  dibujarPagina()
  b.restore()
  pc.actualizar()
 }
 function punto(p){
  if(!p||!ventana||inicio)return null
  const {x,y,w,h}=ventana
  return p[0]>=x&&p[0]<x+w&&p[1]>=y&&p[1]<y+h?[(p[0]-x)*1260/w,(p[1]-y)*750/h]:null
 }
 function puntero(p,clic,botones){
  if(!(botones&1))moviendo=null
  if(p&&moviendo&&!llena){
   left=Math.max(3,Math.min(ancho-reducida-3,Math.round(p[0]-moviendo.x)))
   top=Math.max(3,Math.min(limite-alta-3,Math.round(p[1]-moviendo.y)));invalidar();return true
  }
  // La ventana cubre los accesos del escritorio. Inicio también bloquea
  // el fondo, incluso en sus márgenes y entre sus opciones.
  const contenido=punto(p)
  const z=p&&!contenido&&objetivos.findLast(o=>
   (!inicio||o.id==='inicio'||o.id==='bloquear'||o.id.startsWith('menu'))&&
   p[0]>=o.x&&p[0]<o.x+o.w&&p[1]>=o.y&&p[1]<o.y+o.h)
  const actual=z?.id||''
  if(actual!==sobre){
   sobre=actual;ctx.canvas.style.cursor=actual==='titulo'?(llena?'default':'move'):z&&actual!=='borde'?'pointer':'';invalidar()
  }
  if(clic&&z){
   if(z.id==='titulo'&&!llena)moviendo={x:p[0]-left,y:p[1]-top}
   else z.fn()
  }else if(clic&&inicio){inicio=false;actualizar();return true}
  return !!z||!contenido
 }
 return {actualizarZonas,cartaInicial,get admiteZonas(){return app==='Insumos'&&ventana&&!inicio&&!moviendo},get confirmando(){return confirmando},cancelar:()=>confirmar(false),pagina,pintar,punto,puntero,abrir,entrar,ocultar,
  reposo(){ocultar();app=sesion?'':'Entrar';pintar()},
  iniciar(){ocultar();abiertas.clear();app=sesion?'':'Entrar'},
  reiniciar(){sesion=false;ocultar()},
  get app(){return app}}
}
