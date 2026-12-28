import {enCasa} from './encuentro.js'
import * as T from 'three'
import {articulos} from './catalogo.js'
import {modelo} from './modelos.js'
import {estadoEnvio} from '../proveedor/reparto.js'
import {rotular} from './etiquetas.js'
import {grafica,fichaAmiga,tinta,verde,suave,papel,rojo} from './grafica.js'

const fotos=new Map()
let estudio
function foto(q){
 if(q.tipo==='Comida'&&!fichaAmiga())return null
 if(fotos.has(q.id))return fotos.get(q.id)
 if(!estudio){
  estudio=new T.WebGLRenderer({antialias:true,alpha:true})
  estudio.setSize(640,440,false)
 }
 const escena=new T.Scene(),o=modelo(q.id),luz=new T.DirectionalLight(0xfff6ea,2.35)
 if(q.tipo==='Comida')rotular(o,q.id,fichaAmiga())
 luz.position.set(-3,5,4)
 escena.add(o,luz,new T.HemisphereLight(0xfffaff,0xc5a9a9,1.93))
 const encuadre={atun:[.31,-.08,0],crema:[.035,-.09,-.035],pollo:[.09,-.265,.005],lazo:[.1,-.23,.025],medalla:[.48,-.23,.025]}
 o.rotation.set(...(encuadre[q.id]||[q.tipo==='Camas'?.51:.17,-.23,.025]))
 const limites=new T.Box3().setFromObject(o,true),d=limites.getSize(new T.Vector3())
 o.position.sub(limites.getCenter(new T.Vector3()))
 const h=Math.max(d.y,d.x*440/640)*.56,w=h*640/440
 const cam=new T.OrthographicCamera(-w,w,h,-h,.1,220)
 cam.position.z=110
 estudio.render(escena,cam)
 const imagen=document.createElement('canvas')
 imagen.width=640;imagen.height=440
 imagen.getContext('2d').drawImage(estudio.domElement,0,0)
 fotos.set(q.id,imagen)
 return imagen
}
const pesos=n=>'$'+n.toLocaleString('es-CL')
const grupos=['Comida','Camas','Pelotas','Accesorios']
const lemas=[
 ['¡A comer, Amiga!','Elige «Darle comida» en la rueda para servirle una porción.'],
 ['Hora de la siesta','Elige una cama y acomódala en su rincón favorito.'],
 ['¡A jugar, Amiga!','Guarda la pelota si quieres volver a jugar con el ovillo.'],
 ['Un regalo para Amiga','Puedes combinar la rosita con la medallita.']
]
const pasteles={atun:'#deeee7',crema:'#ffe6dc',pollo:'#f9edcb',nido:'#f2e6e9',junco:'#e3eee3',
 mar:'#deedef',tenis:'#f5edcd',lazo:'#fbe4e1',medalla:'#e2ece3'}
const porciones=n=>n+(n===1?' porción':' porciones')
const porPagina=5
function pedidos(e){
 return (e.envios||[]).flatMap(q=>q.items.filter(p=>p.id.startsWith('mascota.'))
  .map(p=>({...p,dia:q.dia,estado:estadoEnvio(e,q),pendiente:!q.recibido}))).reverse()
}
const firma=(e,lista)=>[e.dia,e.reparto?.dia,e.saldo,...lista.map(p=>p.estado)].join('/')

export function tiendaMascotas(panel){
 const {ctx,caja,b,refrescar}=panel
 const ui=grafica(panel),{texto,icono,accion}=ui
 let categoria=0,aviso='',error=false,historia=false,pagina=0,ultima=''
 function iniciar(){
  categoria=pagina=0;historia=false;aviso=''
  ui.iniciar()
 }
 function elegir(i){
  categoria=i;historia=false;aviso='';refrescar()
 }
 function mover(dir){
  if(historia){
   const fin=Math.max(0,Math.ceil(pedidos(ctx.juego.leer()).length/porPagina)-1)
   pagina=Math.max(0,Math.min(fin,pagina+Math.sign(dir)));refrescar()
  }else elegir((categoria+grupos.length+Math.sign(dir))%grupos.length)
 }
 function tecla(e){
  if(historia&&e.code==='Escape'){elegir(categoria);return true}
  if(['Tab','ArrowLeft','ArrowRight'].includes(e.code)){
   mover(e.code==='ArrowLeft'||e.code==='Tab'&&e.shiftKey?-1:1);return true
  }
 }
 function hacer(q,modo){
  const r=ctx.juego.accion('mascotas',{id:q.id,modo})
  error=!r.ok
  aviso=(r.ok?q.nombre+'  ·  ':'')+r.mensaje
  if(r.ok)ctx.sonido('hoja')
  refrescar()
 }
 function barra(e){
  const anchos=[154,146,147,180]
  let x=303
  grupos.forEach((tipo,i)=>{
   const activo=i===categoria&&!historia
   accion('mascotas'+i,tipo,x,15,anchos[i],46,()=>elegir(i),{
    simbolo:tipo,fondo:activo?verde:papel,letra:activo?papel:tinta,hover:activo?'#113d31':'#e7efe8',n:20})
   x+=anchos[i]+8
  })
  caja(997,17,1,42,'#d5dbd2')
  icono('saldo',1042,38,30)
  texto('Saldo',1071,25,16,suave,500)
  texto(pesos(e.saldo),1071,48,24,verde,750,157)
 }
 function exposicion(q,x,w,ocupado){
  const camas=q.tipo==='Camas',c=x+w/2
  const alto=ocupado?141:168,ancho=alto*640/440,base=434
  const apoyo={nido:.145,junco:.124,lazo:.08}[q.id]||.055
  b.save();b.translate(c,base-apoyo*alto)
  b.scale((camas?1.46:q.id==='crema'?.61:1)*alto/168,.126)
  const g=b.createRadialGradient(0,0,0,0,0,108)
  g.addColorStop(0,'#42230d45');g.addColorStop(.53,'#42230d23');g.addColorStop(1,'#42230d00')
  caja(-108,-108,216,216,g);b.restore()
  const imagen=foto(q)
  if(imagen)b.drawImage(imagen,c-ancho/2,base-alto,ancho,alto)
 }
 function ficha(q,x,w,e,lista){
  const n=e.mascotas?.stock[q.id]||0,activo=e.mascotas?.uso[q.slot]===q.id
  const pendientes=lista.filter(p=>p.pendiente&&p.id==='mascota.'+q.id)
  const envio=pendientes.length>1?pendientes.length+' pedidos pendientes':pendientes[0]?.estado
  const compra=q.unidad||!n&&!envio
  caja(x,264,w,329,'#e4e2da',18)
  caja(x+1,265,w-2,327,'#ffffff',17)
  caja(x,264,w,177,pasteles[q.id],[17,17,0,0])
  exposicion(q,x,w,n||envio)
  const almacen=n?(activo?'En uso':'Guardado')+(q.unidad?' · '+porciones(n):''):''
  if(almacen)texto(almacen,x+16,284,17,verde,700,envio?w*.51:w-32)
  if(envio)texto(envio,x+w-16,284,17,'#83351e',650,almacen?w*.4:w-32,'right')
  texto(q.nombre,x+21,471,25,tinta,730,w-42)
  texto(q.detalle+(q.unidad?'  ·  '+porciones(q.unidad):''),x+21,501,19,suave,450,w-42)
  const derecha=x+w-19
  texto(pesos(q.precio),x+21,551,26,verde,760,110)
  if(compra){
   const bloqueado=!enCasa(e)?'Cerrado':e.saldo<q.precio?'Falta saldo':''
   const chico=n&&q.unidad
   const ancho=chico?126:156
   accion('pedir'+q.id,bloqueado||'Comprar',derecha-ancho,527,ancho,48,
    bloqueado?null:()=>hacer(q,'comprar'),bloqueado?{fondo:'#edece6',letra:'#685953',n:18}:{simbolo:chico?null:'bolsa'})
  }
  if(n){
   const ancho=compra?110:156
   accion('usar'+q.id,activo?'Guardar':'Usar',derecha-ancho-(compra?134:0),527,ancho,48,
    ()=>hacer(q,'usar'),{fondo:'#e1eee6',letra:verde,hover:'#c7e3d4',n:19})
  }else if(!compra){
   icono('caja',derecha-148,550,22)
   texto('Pedido hecho',derecha,552,19,verde,650,128,'right')
  }
 }
 function pie(e,lista){
  const cerrado=!enCasa(e),alerta=cerrado||aviso&&error
  const mensaje=cerrado?'Termina las obras y ábrele la puerta a Amiga para comprar aquí.':aviso||
   (!e.fisica?'Los artículos se añaden a tu colección al comprar.':e.reparto?.dia===e.dia?
    'Q-Express ya pasó hoy. El próximo reparto llega mañana.':'Q-Express deja tus pedidos en la vereda de la florería.')
  icono(alerta?'aviso':aviso?'listo':e.fisica?'envio':'caja',49,622,26,alerta?rojo:verde)
  texto(mensaje,76,624,19,alerta?rojo:verde,500,e.fisica?902:1140)
  if(e.fisica){
   const total=lista.filter(p=>p.pendiente).length
   accion('pedidosAmiga','Mis pedidos'+(total?' ('+total+')':''),1003,601,227,43,()=>{
    historia=true;pagina=0;refrescar()
   },{simbolo:'caja',fondo:papel,letra:verde,hover:'#e7efe8'})
  }
 }
 function historial(lista){
  const paginas=Math.max(1,Math.ceil(lista.length/porPagina))
  pagina=Math.min(pagina,paginas-1)
  caja(30,76,1200,94,'#ffda9f',18)
  texto('Mis pedidos',55,124,37,tinta,700,300,'left',true)
  texto('Abre las cajas de Q-Express en la vereda para recibir tus compras.',390,125,21,tinta,500,809)
  if(!lista.length)texto('Aquí podrás seguir los pedidos de Amiga.',630,349,25,suave,500,900,'center')
  lista.slice(pagina*porPagina,(pagina+1)*porPagina).forEach((p,i)=>{
   const y=219+i*79
   const q=articulos.find(q=>'mascota.'+q.id===p.id)
   if(q){
    caja(34,y-32,88,64,pasteles[q.id],11)
    const imagen=foto(q)
    if(imagen)b.drawImage(imagen,37,y-28,82,56)
   }
   texto(p.nombre,147,y,23,tinta,670,365)
   texto('Día '+p.dia,530,y,20,suave,500,119)
   icono(p.pendiente?'envio':p.estado==='Devuelto'?'atras':'listo',718,y,23)
   texto(p.estado,744,y,21,verde,600,235)
   texto(pesos(p.precio),1207,y,22,tinta,700,185,'right')
   caja(34,y+39,1192,1,'#e2e4dc')
  })
  accion('volverMascotas','Volver a la tienda',30,584,244,48,()=>elegir(categoria),{simbolo:'atras'})
  if(paginas>1){
   const opciones={letra:verde,fondo:'#e1eee6',hover:'#c7e3d4'}
   if(pagina)accion('antesAmiga','Anterior',682,584,172,48,()=>mover(-1),opciones)
   texto((pagina+1)+' / '+paginas,955,609,21,verde,600,160,'center')
   if(pagina+1<paginas)accion('despuesAmiga','Siguiente',1058,584,172,48,()=>mover(1),opciones)
  }
 }
 function dibujar(e){
  const lista=pedidos(e)
  ultima=firma(e,lista)
  ui.pintar(()=>{
   barra(e)
   if(historia)return historial(lista)
   ui.cabecera(...lemas[categoria])
   const productos=articulos.filter(q=>q.tipo===grupos[categoria]),paso=1220/productos.length
   productos.forEach((q,i)=>ficha(q,30+paso*i,paso-20,e,lista))
   pie(e,lista)
  })
 }
 // La entrega puede avanzar con la ventana abierta. No actualizar la textura por cada tick del reloj.
 function cambio(){
  const e=ctx.juego.leer()
  if(ultima===firma(e,pedidos(e)))return false
  aviso=''
  return true
 }
 return {dibujar,iniciar,mover,tecla,cambio}
}
