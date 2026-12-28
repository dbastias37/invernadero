import {nombres,claves} from './caja.js'
import {tarifa,intervalo,comparador} from './delegacion.js'
import {litros} from '../barrios/parte.js'
import {nombrePareja} from '../bancales/rosetas.js'
import {peso} from '../vivero/catalogo.js'
import {alveolo,sector} from '../huerto/medio.js'

const tinta='#134635',papel='#fff',miel='#efbf77',teja='#a44121',oliva='#51655b'
const hoja='#ffffff',savia='#e7f2e9',linea='#d5e1d9'
const destinos=Object.keys(claves)
const lugares={hoja:'Florería de barrio con patio de luz.',placita:'Pedidos de varias unidades y huertas de la feria.',pasaje:'Plantas de balcón, macetas pequeñas y regalos.'}
const modos={cerrar:'Cerrado',cuidar:'Solo riego',vender:'Riego y ventas'}

// Las acciones se tramitan desde la pantalla del notebook. Ningún gráfico
// del balance modifica los precios, firmas, reservas ni el inventario físico.
export function crearGestion({ctx,caja,texto,boton,avisar,refrescar}){
 let detalle=0,pagina=0,barrio='hoja',planta=null,confirmacion=null
 let descuento=0,reserva=0,modo='cerrar',operacion=0
 const leer=()=>ctx.juego.leer()
 function iniciar(){
  const estado=leer()
  if(estado.mercado)ctx.ventas?.registrar()
  const e=leer(),s=e.balance.sedes[e.sede]
  detalle=pagina=0;barrio=e.sede;planta=confirmacion=null
  descuento=s.descuento;reserva=s.reserva;modo=s.modo;operacion=e.balance.operacion
 }
 const elegir=n=>{pagina=n;confirmacion=null;refrescar()}
 const elegirBarrio=k=>{barrio=k;planta=null;elegir(0)}
 function enviar(datos){
  const r=ctx.juego.accion('delegar',datos)
  if(r.ok){ctx.sonido?.('hoja');operacion=leer().balance.operacion}
  avisar(r.mensaje)
 }
 function cambiar(plazo){
  const opciones=[null,...macetas(leer()).map(p=>p.id)]
  planta=opciones[(Math.max(0,opciones.indexOf(planta))+plazo+opciones.length)%opciones.length]
  confirmacion=null;refrescar()
 }
 function macetas(e){
  return Object.values(e.vivero.plantas).filter(p=>!sector(p.lugar)&&!alveolo(p.lugar)&&p.lugar!=='rescate')
 }
 function revisar(){
  const e=leer(),p=macetas(e).find(x=>x.id===planta),lugar=p?.lugar
  if(planta!=null&&!p)return avisar('La maceta cambió de sitio. Revisa el traslado.')
  const d=ctx.destino(barrio,lugar)
  if(d.pendiente)return avisar(d.pendiente)
  const s=e.balance.sedes[e.sede]
  if(modo!==s.modo||modo==='vender'&&(descuento!==s.descuento||reserva!==s.reserva)){
   elegir(1);avisar('Guarda las instrucciones de la vecina antes de viajar.');return
  }
  const firma=[barrio,planta,lugar,d.precio,e.sede,s.modo].join('/')
  if(confirmacion!==firma){
   confirmacion=firma
   ctx.sonido?.('hoja')
   avisar(d.vecina?'Tu vecina · «'+d.vecina+'»':'Confirma el viaje. Los retiros pendientes esperan tu regreso.')
   return
  }
  confirmacion=null
  const r=ctx.viajar(barrio,lugar)
  if(!r.ok)avisar(r.mensaje)
 }
 function botonOpcion(id,label,x,y,w,h,fn,elegido){
  boton(id,label,x,y,w,h,fn,elegido?tinta:savia,elegido?papel:tinta,21)
 }
 function titulo(t,x,y,w,c=tinta){texto(t,x,y,31,c,'bold serif',w)}
 function cifra(t,v,x,y,w=390,enfasis=false){
  texto(t,x,y,21,enfasis?tinta:oliva,enfasis?'bold':'',w*.64)
  texto(v,x+w,y,22,enfasis?teja:tinta,'bold',w*.36,'right')
 }
 function resumen(p,x,y){
  if(!p)return
  cifra('Listas para trasplantar',p.semillero+p.macetas,x,y,354)
  cifra('Flores nuevas',p.nuevas,x,y+32,354)
  cifra('Listas para cosechar',p.cosechas,x,y+64,354)
  cifra('Revisar salud',p.revision,x,y+96,354)
  cifra('Agua de goteo',litros(p.ml),x,y+128,354)
  cifra('Riego de la vecina',litros(p.mlManual||0),x,y+160,354)
 }
 function viaje(e){
  const todas=macetas(e),p=todas.find(x=>x.id===planta),d=ctx.destino(barrio,p?.lugar)
  const s=e.balance.sedes[barrio],actual=e.balance.sedes[e.sede]
  titulo(d.nombre,385,243,478)
  texto(lugares[barrio],385,280,22,oliva,'',802)
  const t=d.actual?'Estás aquí':d.fueraDeDemo?'Campaña completa':barrio==='hoja'?'Local propio':d.alquilada?'En arriendo':'Disponible'
  texto(t,1198,243,20,teja,'bold',245,'right')
  caja(385,305,812,2,linea)
  if(d.fueraDeDemo){
   titulo('Otro barrio te espera',385,385,800)
   texto(d.pendiente,385,447,25,tinta,'',808)
   texto('En la demo puedes seguir cultivando y atendiendo en tu primera tienda.',385,496,22,oliva,'',808)
   boton('gestion-regresar','Ver mi florería',385,587,357,53,()=>elegirBarrio(e.sede))
   return
  }
  if(d.actual||s){
   const inf=d.informe||d.estado
   texto(d.informe?'Último regreso':'Estado del cultivo',385,334,23,tinta,'bold')
   texto(d.informe?'Durante tu viaje':'Mostrador',805,334,23,tinta,'bold')
   resumen(inf,385,369)
   cifra('Retiros pendientes',d.estado.encargos,805,369,390)
   cifra('Ventas delegadas',inf.delegadas,805,401,390)
   cifra('Ingresos',peso(inf.recaudado),805,433,390)
   cifra('Comisión',peso(inf.comision),805,465,390)
   cifra('Cobro neto',peso(inf.recaudado-inf.comision),805,497,390,true)
   texto(inf.ultima||inf.aviso||'Los encargos esperan en esta tienda.',805,529,19,oliva,'',390)
  }else{
   const razones=d.faltas||[]
   texto('Depósito único de '+peso(d.precio),385,340,25,tinta,'bold')
   texto('Después del arriendo',808,340,21,oliva)
   texto(peso(e.saldo-d.precio),1195,340,23,e.saldo<d.precio?teja:tinta,'bold',165,'right')
   caja(385,365,810,51,savia,10)
   texto(d.jornadas+' / 3 cierres positivos     ·     '+(d.riego?'Goteo instalado':actual.modo!=='cerrar'?'Cuidado encargado':'Falta goteo o cuidado'),406,391,21,tinta,'bold',765)
   if(!razones.length){
    texto('Puedes firmar el arriendo.',385,450,24,tinta,'bold')
    texto('El depósito se descuenta una vez. Conservas tu primera tienda.',385,492,21,oliva,'',807)
   }else{
    razones.slice(0,3).forEach((q,i)=>texto('•   '+q,386,442+i*35,21,teja,'',810))
   }
  }
  caja(385,555,812,2,linea)
  if(d.actual){
   texto('Consulta las otras sucursales a la izquierda.',385,588,22,oliva,'',808)
   boton('gestion-local','Preparar mi ausencia',385,615,357,51,()=>elegir(1),tinta,papel,22)
   texto('Al salir   ·   '+modos[actual.modo],765,640,21,tinta,'bold',430)
   return
  }
  const etiqueta=p?nombrePareja(p)+' · '+p.lugar.replaceAll('-',' '):'Viajar sin maceta'
  boton('gestion-menos','‹',385,576,47,49,()=>cambiar(-1),savia,tinta,29)
  texto(etiqueta,627,601,21,tinta,'bold',366,'center')
  boton('gestion-mas','›',823,576,47,49,()=>cambiar(1),savia,tinta,29)
  const accion=confirmacion?(d.alquilada?'Confirmar viaje':'Firmar y viajar'):d.alquilada?'Revisar viaje':'Revisar arriendo'
  boton('gestion-viaje',accion,892,574,305,54,revisar,d.pendiente?linea:confirmacion?teja:tinta,d.pendiente?oliva:papel,22)
  texto(d.pendiente||(confirmacion?(d.precio?'Depósito '+peso(d.precio):'Viaje sin costo')+' · Al salir, '+modos[actual.modo].toLowerCase():'Al salir   ·   '+modos[actual.modo]+'     ·     '+todas.length+' macetas en el local'),385,653,20,d.pendiente?teja:oliva,'',808)
 }
 function guardarReglas(){
  ctx.ventas?.registrar()
  enviar({modo,descuento,reserva})
 }
 function encargo(e){
  const s=e.balance.sedes[e.sede]
  titulo('Mientras estás fuera',385,243,625)
  texto('En '+nombres[e.sede]+'  ·  Guardado para la salida  ·  '+modos[s.modo],385,281,21,oliva,'',808)
  const nombresOpcion=['Cerrar','Pedir riego','Delegar ventas']
  Object.keys(modos).forEach((k,i)=>botonOpcion('gestion-'+k,nombresOpcion[i],385+i*274,307,261,53,()=>{modo=k;refrescar()},modo===k))
  if(modo==='vender'){
   texto('Tu vecina atiende de 8 a 20 h, con una visita cada '+intervalo+' s. Cobra '+tarifa+' % por venta.',385,392,21,tinta,'',806)
   texto('Solo ofrece macetas sanas con precio y margen. Separa los pedidos antes de vender.',385,426,21,oliva,'',806)
   texto('Descuento máximo',385,477,21,tinta,'bold',270)
   texto('Macetas que deben quedar',385,541,21,tinta,'bold',331)
   for(let i=0;i<3;i++){
    botonOpcion('gestion-descuento-'+i,i*5+' %',743+i*153,453,140,47,()=>{descuento=i*5;refrescar()},descuento===i*5)
    botonOpcion('gestion-reserva-'+i,String(i),743+i*153,517,140,47,()=>{reserva=i;refrescar()},reserva===i)
   }
  }else{
   caja(385,389,810,174,savia,15)
   titulo(modo==='cerrar'?'La tienda queda en reposo':'Tu vecina se ocupa del riego',413,431,754)
   texto(modo==='cerrar'?'El riego conserva su configuración. Las citas esperan.':'Pausa la máquina, riega a mano y respeta los aislamientos.',413,483,21,tinta,'',754)
   texto(modo==='cerrar'?'Revisa la llave y las conexiones antes de salir.':'Puedes arrendar otro local aunque no tengas goteo. No hay cobro.',413,525,21,tinta,'',754)
  }
  texto(s.stock+' macetas libres en la vitrina',385,611,23,tinta,'bold',434)
  texto('La autorización termina cuando vuelves.',385,648,20,oliva,'',443)
  boton('gestion-guardar','Guardar instrucciones',848,597,349,61,guardarReglas)
 }
 function comparar(e){
  const b=e.balance
  const cab=detalle===1?['Planta','Tiempo','Costo','Venta','Margen','Interés']:['Inversión','Pago','Del margen']
  const x=detalle===1?[385,644,778,913,1053,1198]:[385,898,1198]
  const fila=(arr,y,titulo=false)=>{
   for(const [i,v] of arr.entries())texto(v,x[i],y,21,titulo?oliva:tinta,titulo||i===0?'bold':'',
    i?x[i]-x[i-1]-10:(detalle===1?176:365),i?'right':'left')
  }
  fila(cab,309,true)
  const valores=detalle===1?comparador.map(v=>[v.nombre,v.minutos+' min',peso(v.costo),peso(v.precio),peso(v.margen),v.interes+'/100']):
   b.inversiones.map(a=>{
    const [k,n]=a.referencia.split('.')
    const nombre=a.concepto==='deposito'?'Depósito · '+a.referencia.replaceAll('-',' '):
      ({ampliacion:'Ampliación '+n,bancal:'Bancal a medida',techo:'Vidrio de cubierta',mejora:'Sombra'})[k]||a.referencia
    return [nombre,peso(a.precio),peso(a.aporte)]
   })
  for(const [i,v] of valores.entries()){
   const y=359+i*43
   if(i%2===0)caja(376,y-21,832,42,'#f2f7f4',8)
   fila(v,y)
  }
  if(!valores.length)texto('Aquí verás el aporte de tus ventas a las próximas obras.',388,402,23,oliva,'italic serif',775)
  texto(detalle===1?'Maceta básica en condiciones ideales. El interés estima cuántas personas de cien':'Las seis inversiones más recientes. Cada una usa el margen acumulado hasta esa fecha.',385,619,20,oliva,'',818)
  texto(detalle===1?'buscarían cada especie. La etiqueta y el presupuesto influyen al decidir.':
   'Aporte total del negocio  ·  '+peso(b.aportado)+'     /     Fondo de obras utilizado  ·  '+peso(b.obras-b.aportado),385,649,20,oliva,'',818)
 }
 function fondos(e){
  const b=e.balance
  operacion=Math.min(b.disponible,operacion)
  titulo(['Caja · Día '+e.dia,'Comparar cultivos','Financiar obras'][detalle],385,248,365)
  const opciones=['Caja','Cultivos','Obras']
  opciones.forEach((v,i)=>botonOpcion('gestion-detalle-'+i,v,782+i*141,227,133,42,()=>{detalle=i;refrescar()},detalle===i))
  if(detalle)return comparar(e)
  cifra('Ventas · '+b.ventas,peso(b.ingresos),385,296)
  cifra('Costo estimado',peso(b.costos),385,330)
  cifra('Comisiones',peso(b.comision),385,364)
  cifra('Margen de ventas',peso(b.margen),385,398,390,true)
  cifra('Egresos netos',peso(b.egresos),810,296)
  cifra('Anticipos retenidos',peso(b.anticipos),810,330)
  cifra('Obras y depósitos',peso(b.obras),810,364)
  cifra('Aporte del margen',peso(b.aportado),810,398,390,true)
  texto('El margen estima el costo de reponer tus ventas. El saldo ya descuenta lo pagado.',385,438,19,oliva,'',815)
  caja(385,464,811,2,linea)
  texto('Operación   '+peso(operacion),385,503,22,tinta,'bold',406)
  texto('Obras   '+peso(b.disponible-operacion),1197,503,22,tinta,'bold',398,'right')
  caja(385,531,811,12,miel,6)
  if(operacion)caja(385,531,811*operacion/b.disponible,12,tinta,6)
  texto('Distribución sugerida · Ambos fondos se pueden usar sin comisión.',385,571,20,oliva,'',809)
  boton('gestion-ahorrar','− $100.000',385,604,203,54,()=>{operacion=Math.max(0,operacion-100000);refrescar()},savia,tinta,21)
  boton('gestion-operar','+ $100.000',603,604,203,54,()=>{operacion=Math.min(b.disponible,operacion+100000);refrescar()},savia,tinta,21)
  boton('gestion-fondos','Guardar distribución',832,604,365,54,()=>enviar({operacion}))
 }
 function dibujar(){
  const e=leer()
  caja(25,117,312,565,linea,15)
  caja(26,118,310,563,hoja,14)
  titulo('Mis locales',49,168,252)
  texto('Elige una sucursal',49,206,20,oliva)
  destinos.forEach((k,i)=>{
   const y=241+107*i,s=e.balance.sedes[k],d=ctx.destino(k)
   botonOpcion('gestion-'+k,nombres[k]+(e.sede===k?'  ·  aquí':''),45,y,272,48,()=>elegirBarrio(k),pagina===0&&barrio===k)
   texto(d.fueraDeDemo?'Campaña completa':s?s.ventas+' ventas  ·  '+peso(s.ingresos):'Depósito '+peso(d.precio),48,y+74,19,oliva,'',265)
  })
  caja(45,562,273,2,linea)
  texto('Disponible en caja',49,598,21,oliva)
  titulo(peso(e.saldo),49,643,260)
  caja(354,117,879,565,linea,15)
  caja(355,118,877,563,hoja,14)
  const tabs=['Viajes e informe','Mi ausencia','Balance']
  tabs.forEach((v,i)=>botonOpcion('gestion-tab'+i,v,382+274*i,137,261,64,()=>elegir(i),pagina===i))
  ;[viaje,encargo,fondos][pagina](e)
 }
 function tecla(e){
  const k=e.code
  if(e.repeat)return false
  if(k==='ArrowLeft'||k==='ArrowRight'){
   elegir((pagina+(k==='ArrowLeft'?2:1))%3);return true
  }
  if(k==='ArrowUp'||k==='ArrowDown'){
   elegirBarrio(destinos[(destinos.indexOf(barrio)+(k==='ArrowUp'?2:1))%3]);return true
  }
  if(k==='Enter'){
   if(pagina===0&&barrio!==leer().sede)revisar()
   else if(pagina===1)guardarReglas()
   else if(pagina===2&&!detalle)enviar({operacion})
   return true
  }
  return false
 }
 return {iniciar,dibujar,tecla}
}
