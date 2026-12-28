import {entregaVecinal} from './entrega.js'
import {malezaDe} from './malezas.js'
import {estadoLlamado,pasoVecinal} from '../agenda/vecinos.js'
import {rodar} from './carro.js'
import {Vector3,Box3,Ray} from 'three'
import {maniobras} from './maniobras.js'
import {observacion} from './observacion.js'
import {anclar} from '../expansion/huella.js'
import {instalacion} from '../riego/instalacion.js'
import {porClave} from '../vivero/catalogo.js'
import {problemas} from '../cultivo/sanidad.js'
import {sintomaVecinal,montar,enMano,herramientas,centro,accesorio,frasco,rociador} from './puesto.js'
import {rescate,opciones} from './motor.js'

const marca='cuidados-'
const nombres=Object.fromEntries(herramientas.map(([k,n])=>[k,n]))
const pista=texto=>({texto,prioridad:86})
const clave=p=>p.lugar==='rescate'?'Tagete · Rescate':porClave.get(p.clave).nombre
const arrastre={bajar:'Arrastra ↓',subir:'Arrastra ↑',barrer:'Arrastra ↔',girar:'Gira en horizontal',rociar:'Barre las hojas ↔'}
const seleccion=['Una','Par','Cajón']

export function crearCuidados(ctx){
 const s=()=>ctx.juego.leer().vivero,actual=()=>ctx.util?.startsWith(marca)?ctx.util.slice(marca.length):null
 let puesto,activo=false,mano,progreso=0,hecho=false,alcance=0,revision=-1,modelo,delta=0
 let movimiento,riego,mesa,mostrarCarro
 const propio=()=>!!ctx.datos.compras?.['salud.carro']
 const paciente=()=>s()?.vecinal?.paciente
 const central=()=>!!paciente()&&ctx.datos.cuidados?.rescateCentral===paciente().id
 const entrega=entregaVecinal(ctx,central,()=>mesa.enMesa())
 const enBandeja=()=>paciente()||(s().vecinal?.visita?null:rescate(s()))
 const muestra=o=>o.lugar==='vecinal'?paciente():o.lugar==='rescate'?rescate(s()):s().plantas[o.lugar]
 const sucio=()=>paciente()?.sucio?paciente():s().cuidados?.sucio?s().cuidados:null
 const usado=()=>sucio()?.rociadorSucio||sucio()?.caso
 let animacion,lectura,pagina=0,anilloEnUso=false
 const dosis=k=>{
  const p=paciente()
  return p&&(frasco(k)||rociador(k))&&pasoVecinal(p).util===k
 }
 const usos=k=>dosis(k)?1:s().cuidados?.stock[k]??12
 const modelos=new Map(),piezas=new Map(),accesorios=new Map()
 function iniciar(){
  activo=true
  // El goteo antiguo se pagaba al abrir la válvula. El carro es una compra independiente.
  if(s().riego)ctx.datos.compras['salud.goteo']??=1
  puesto??=montar(ctx.scene)
  mesa??=observacion(ctx,puesto)
  riego??=instalacion(ctx,mesa)
  animacion??=maniobras(ctx,puesto)
  mostrarCarro??=anclar(ctx,puesto.raiz,centro,7.6,1.2,.8)
  ctx.datos.cuidados??={alcance:0}
  movimiento??=rodar(ctx,puesto,mostrarCarro.huella)
  alcance=ctx.datos.cuidados.alcance||0
  revision=-1;paso(0)
 }
 function soltar(){progreso=0;hecho=false;animacion?.soltar()}
 function salir(){
  activo=false;soltar();animacion?.cerrar();lectura=null;pagina=0;movimiento?.cancelar()
  mesa?.limpiar();mostrarCarro?.(false);riego?.salir()
  for(const o of piezas.values())o.removeFromParent()
  piezas.clear()
 }
 function tomar(k){
  if(k==='aro'&&anilloEnUso)return
  if(!modelos.has(k))modelos.set(k,enMano(k))
  mano=modelos.get(k)
  if(k==='rescate')mano.actualizarRescate(rescate(s()))
  if(k==='sonda'){lectura=null;pagina=0;mano.objeto.leer(0,null)}
  if(ctx.equipar(marca+k,mano))ctx.sonido('elegir')
 }
 function resultado(orden,retirar){
  const r=ctx.viveroAccion({tipo:'cuidar',...orden})
  ctx.avisar(r.mensaje)
  ctx.sonido(r.ok?['lavar','tratar','riego','nutrir'].includes(orden.accion)?'agua':'hoja':'error')
  if(!r.ok)return
  const p=muestra(orden)
  if(orden.accion==='sonda'){
   lectura=structuredClone(p);pagina=0
   if(p.alta||p.cuidados.barrera&&p.cuidados.revisiones>=2)ctx.equipar(null)
   else if(!p?.cuarentena&&p?.lugar!=='vecinal')ctx.avisar(resumen(p))
  }
  if(orden.accion==='aro'){
   ctx.equipar(null)
   if(retirar)mesa.alta(orden.id)
   else if(!['rescate','vecinal'].includes(p.lugar)&&!mesa.enMesa()&&!central()&&!p.acompanante)
    ctx.avisar('Planta aislada · Arrastra ↑ para llevarla a Observación o trátala aquí.')
  }
  if(['adoptar','lavar'].includes(orden.accion))ctx.equipar(null)
  revision=-2
 }
 function resumen(p){
  const c=p.cuidados,r=Math.round
  return [clave(p)+' · Agua '+r(p.agua)+' % · Salud '+r(p.salud??100)+' %',
   'Nitrógeno '+r(c.N)+' · Fósforo '+r(c.P)+' · Potasio '+r(c.K)+' · Micro '+r(c.micro),
   'Aire '+r(c.aire)+' % · pH '+c.ph.toFixed(1)+' · Sales '+r(c.sales)][pagina]
 }
 function iniciarGesto(orden,retirar){
  const {raiz}=puesto,base=new Vector3()
  const rescateLocal=['rescate','vecinal'].includes(orden.lugar),enMesa=mesa.enMesa()?.id===orden.id
  let yaw=raiz.rotation.y,radio=.09,anillo
  if(orden.accion==='lavar')base.set(.356,.802,.232)
  else if(rescateLocal){
   base.copy(puesto.planta.position);base.y+=.119;radio=.126
   if(retirar)anillo=puesto.barrera
  }else if(enMesa){
   base.set(0,.84,.241);radio=.1
   if(retirar)anillo=mesa.capucha
  }else{
   const lugar=ctx.vivero.lugares.espacios.get(orden.lugar)
   if(lugar){
    base.set(lugar.x,lugar.y,lugar.z)
    lugar.o.node.localToWorld(base)
    radio=Math.min(.165,lugar.r||.09)
   }else ctx.ray.ray.at(1,base)
   yaw=ctx.ctrl.player?.yaw??0
   if(retirar)anillo=piezas.get(orden.lugar+':aro')
  }
  if(rescateLocal||enMesa||orden.accion==='lavar')raiz.localToWorld(base)
  const fin=()=>resultado(orden,retirar)
  if(retirar&&ctx.util)ctx.equipar(null)
  if(retirar&&!anillo){fin();return}
  animacion.empezar(orden,retirar?null:mano,base,yaw,radio,anillo,fin)
 }
 function interactuar(id,texto,direccion,orden,largo=58){
  const retirar=orden.accion==='aro'&&direccion==='subir'
  const instantanea=['riego','adoptar'].includes(orden.accion)
  const f={id:marca+id+'-'+orden.accion,prioridad:88,texto:arrastre[direccion]+' · '+texto,fijar:true,progreso,soltar,
   movimiento:direccion==='subir'?'arriba':direccion==='bajar'?'abajo':'lateral',
   gesto({dx,dy}){
    if(hecho||animacion.actual?.hasta===1)return
    const recorrido=direccion==='subir'?-dy:direccion==='bajar'?dy:Math.abs(dx)
    progreso=Math.min(1,progreso+Math.max(0,recorrido)/largo)
    if(!progreso)return
    if(!instantanea){
     if(!animacion.actual)iniciarGesto(orden,retirar)
     animacion.mover(progreso)
    }
    if(progreso<1)return
    hecho=true
    if(instantanea)resultado(orden,false)
   }}
  return f
 }
 function rueda(d){
  if(activo&&actual()==='bomba'){riego.girar(d);return true}
  if(activo&&actual()==='carro'){movimiento.girar(d);return true}
  if(!activo||!d)return false
  if(animacion.actual)return true
  if(actual()==='sonda'&&lectura){
   pagina=(pagina+(d>0?1:2))%3
   mano.objeto.leer(pagina,lectura)
   ctx.avisar(resumen(lectura))
   return true
  }
  if(!rociador(actual()))return false
  alcance=(alcance+(d>0?1:2))%3
  ctx.datos.cuidados.alcance=alcance
  ctx.avisar('Alcance · '+seleccion[alcance]+' · Solo plantas compatibles y aisladas.')
  return true
 }
 const local=new Ray(),contacto=new Vector3()
 const cuerpo=new Box3(new Vector3(-.6,.14,-.4),new Vector3(.6,.725,.41))
 const respaldo=new Box3(new Vector3(-.56,.72,-.4),new Vector3(.56,1.68,-.34))
 const asas=[-1,1].map(x=>new Box3(new Vector3(.54*x-.084,.72,-.25),new Vector3(.54*x+.084,1.08,.32)))
 const eje=new Vector3(0,1,0),centroLocal=new Vector3()
 function puntero(){
  let {origin:o,direction:d}=ctx.ray.ray
  const superficie=(base,z)=>{
   if(d.z>=-.025)return
   const t=(z+base.z-o.z)/d.z
   if(t<0||t>2.75||ctx.hit()?.hit?.distance<t-.22)return
   return {x:o.x+d.x*t-base.x,y:o.y+d.y*t}
  }
  if(riego.apuntada())return 'riego'
  if(!puesto.raiz.visible)return
  local.copy(ctx.ray.ray)
  o=local.origin.sub(puesto.raiz.position).applyAxisAngle(eje,-puesto.raiz.rotation.y)
  d=local.direction.applyAxisAngle(eje,-puesto.raiz.rotation.y)
  const toca=caja=>local.intersectBox(caja,contacto)&&o.distanceTo(contacto)<Math.min(2.35,(ctx.hit()?.hit?.distance??Infinity)+.06)
  if(asas.some(toca)&&Math.abs(contacto.x)>.525)return 'carro'
  // El cartel y su objeto se pueden señalar por separado. Interceptar
  // primero la superficie de la maceta para no coger el frasco de atrás.
  const frente=superficie(centroLocal,.41)
  if(frente&&Math.abs(frente.y-.707)<.038)
   for(const z of puesto.zonas.slice(-3))if(Math.abs(frente.x-z.x)<.16)return z.k
  // Una hoja alta puede cruzar la visual a la repisa. Reservar el
  // centro de cada útil para que siempre se pueda tomar.
  const repisa=superficie(centroLocal,-.04)
  if(repisa&&Math.abs(repisa.y-1.016)<.049){
   for(let i=5;i<10;i++)if(Math.abs(repisa.x-puesto.zonas[i].x)<.056)return puesto.zonas[i].k
  }
  const mesaP=superficie(centroLocal,.24)
  if(mesaP&&mesaP.y>.725&&mesaP.y<1.15){
   const x=mesaP.x
   if(Math.abs(x-puesto.planta.position.x)<.12&&puesto.planta.visible&&mesaP.y<Math.min(1.07,puesto.altura()))return central()?'aislado':'rescate'
   if(Math.abs(x)<.116&&mesa.enMesa()&&mesaP.y<1.055)return 'aislado'
  }
  for(let i=0;i<10;i++){
   const zona=puesto.zonas[i]
   const p=superficie(centroLocal,zona.z+.076)
   if(p&&Math.abs(p.x-zona.x)<.103&&Math.abs(p.y-zona.y+.092)<.033)return zona.k
  }
  let elegida,puntaje=1.52
  for(const zona of puesto.zonas){
   const p=superficie(centroLocal,zona.z)
   if(!p)continue
   const distancia=Math.hypot((zona.x-p.x)/zona.w,(zona.y-p.y)/zona.h)
   if(distancia<puntaje){elegida=zona.k;puntaje=distancia}
  }
  return elegida||((toca(cuerpo)||toca(respaldo))?'carro':undefined)
 }
 function utilidad(k,t){
  const h=actual()
  if(k==='pileta'){
   const pendiente=sucio()
   if(!pendiente)return pista('Enjuague · Los rociadores están limpios.')
   const producto=usado()||(rociador(h)?h:'oidio')
   if(h!==producto)return {...pista('E · Recuperar el rociador de '+nombres[producto]+' para enjuagarlo'),usar:()=>tomar(producto)}
   const orden={accion:'lavar',producto}
   if(pendiente===paciente())Object.assign(orden,{lugar:'vecinal',id:pendiente.id})
   return interactuar(k,'Pasa la boquilla bajo la llave, de lado a lado','barrer',orden,79)
  }
  if(k==='aro'&&anilloEnUso)return pista('Anillo en uso · Retíralo desde la planta tras dos controles limpios.')
  if(k===usado())return {...pista('E · Rociador de '+nombres[k]+' · Llévalo a Enjuague'),usar:()=>tomar(k)}
  if(k==='riego'){
   const orden=interactuar(k,t?.abierto?'Cerrar llave':'Abrir llave','girar',{accion:'riego'},86)
   return {...orden,texto:orden.texto+' · E para ver la red',usar:riego.abrir}
  }
  if(dosis(k))return {...pista('E · '+nombres[k]+' · Dosis vecinal incluida'),usar:()=>tomar(k)}
  const quedan=t?.stock[k]??12
  if(!quedan)return pista(nombres[k]+' agotado · Pide una recarga en Casa&Jardín.')
  const txt=k==='aro'?'Colocar el anillo en una planta diagnosticada':k==='sonda'?'Medir y diagnosticar':k==='horquilla'?'Airear y quitar malezas':
   frasco(k)?'Nutrición · '+quedan+' usos':'Rociador de '+nombres[k]+' · '+quedan+' usos'
  return {...pista('E · '+nombres[k]+' · '+txt),usar:()=>tomar(k)}
 }
 function sobrePlanta(p,h,t){
  const c=p.cuidados,id=p.id,lugar=p.lugar
  const quien=clave(p),orden={id,lugar,producto:h}
  if(lugar==='rescate'&&!p.cuarentena)return {...pista('E · Llevar el tagete recuperado a una maceta preparada'),usar:()=>tomar('rescate')}
  if(p.cuarentena){
   if(c?.barrera&&!c.foco&&c.revisiones>=2)return retirarAnillo(p)
   if(c?.foco&&c.confirmado&&!c.barrera&&h!=='aro')return pista(problemas[c.foco].nombre+' · Toma el anillo de Aislamiento')
   if(c?.foco&&c.barrera&&h!==c.foco)return pista('Usa el rociador de '+problemas[c.foco].nombre+' sobre las hojas')
   if(p.tratada&&t?.sucio)return pista('Enjuague · Mueve el rociador de lado a lado bajo la llave')
   if(p.tratada&&c.revisiones<2&&h!=='sonda')return pista('Usa la sonda para revisar las hojas · '+c.revisiones+'/2')
   if(!c?.confirmado&&h!=='sonda')return pista(quien+' · Toma la sonda para identificar el problema')
  }
  if(h==='sonda')return interactuar(id,c?.foco?'Revisar hojas · '+problemas[c.foco].senal:p.cuarentena?
   'Control '+(c.revisiones+1)+'/2 · '+quien:
   'Medir el sustrato de '+quien,'bajar',{...orden,accion:'sonda'})
  if(h==='aro')return c?.confirmado?interactuar(id,'Colocar anillo · '+quien,'bajar',{...orden,accion:'aro'}):pista('Confirma primero el problema con la sonda.')
  if(rociador(h)){
   if(t?.sucio)return pista('Lleva el rociador usado a Enjuague antes de tratar otra planta.')
   if(!c?.barrera)return pista('Primero diagnostica con la sonda y coloca el anillo.')
   const {compatibles,excluidas}=opciones(s(),p,h,alcance)
   return interactuar(id,nombres[h]+' · Rueda '+seleccion[alcance]+' · '+compatibles.length+(compatibles.length===1?' uso':' usos')+' · '+excluidas+' fuera','rociar',{...orden,accion:'tratar',alcance},92)
  }
  if((frasco(h)||h==='horquilla')&&porClave.get(p.clave).aerea)return pista('Esta planta no lleva tierra.')
  if(frasco(h)&&!t?.stock?.[h]&&t)return pista('Frasco vacío · Pide una recarga en Casa&Jardín.')
  if(frasco(h))return interactuar(id,nombres[h]+' · Reserva '+Math.round(c?.[h]??50)+' · Una medida','bajar',{...orden,accion:'nutrir'},76)
  if(h==='horquilla')return interactuar(id,'Hunde los dientes y suelta la tierra','barrer',{...orden,accion:'horquilla'},87)
  if(p.avisoCuidados&&!h)return pista(quien+' · '+p.avisoCuidados)
 }
 function retirarAnillo(p){
  const orden={lugar:p.lugar,id:p.id,accion:'aro'}
  const f=interactuar(p.id,'Retirar el anillo de la planta','subir',orden)
  return {...f,texto:'E o arrastra ↑ · Retirar el anillo de la planta',usar(){
   if(animacion.actual)return
   iniciarGesto(orden,true)
   animacion.mover(1)
  }}
 }
 function atenderVecino(p,h){
  const {accion,util,guia}=pasoVecinal(p)
  const orden={lugar:p.lugar,id:p.id,accion,producto:h}
  if(accion==='aro'&&p.cuidados.barrera)return retirarAnillo(p)
  if(!h&&accion==='horquilla'&&p.caso==='maleza')return tirar(p)
  if(h!==util||accion==='lavar')return pista(p.nombre+' · '+guia)
  const gesto=accion==='tratar'?'rociar':accion==='horquilla'?'barrer':'bajar'
  const texto=!p.revisada?problemas[p.caso].senal:guia
  return interactuar(p.id,clave(p)+' · '+texto,gesto,orden,gesto==='barrer'||gesto==='rociar'?82:46)
 }
 // El tirón es independiente del carro. Soltar antes del umbral deja
 // la raíz donde estaba y un clic breve conserva la inspección normal.
 function tirar(p){
  const {id,lugar}=p
  const planta=()=>lugar==='vecinal'?puesto.planta.getObjectByName('Maleza · '+malezaDe(p).nombre):
   ctx.vivero.mundo?.vistos.get(lugar)?.hierba
  const alzar=t=>{
   const o=planta()
   if(!o)return
   o.position.y=o.userData.altura+t*o.scale.x*.18
   o.rotation.z=-t*.14
  }
  const completar=()=>{
   if(hecho)return
   hecho=true
   const r=ctx.viveroAccion({tipo:'cuidar',accion:'desmalezar',id,lugar})
   if(!r.ok)alzar(0)
   ctx.avisar(r.mensaje);ctx.sonido(r.ok?'hoja':'error')
  }
  return {id:'arrancar-'+id,prioridad:92,texto:'Arrastra ↑ · Arrancar '+malezaDe(p).nombre.toLowerCase(),
   movimiento:'arriba',fijar:true,progreso,
   gesto({dy}){
    if(hecho)return
    progreso=Math.min(1,Math.max(0,progreso-dy/31))
    alzar(progreso)
    if(progreso===1)completar()
   },
   soltar(){alzar(0);soltar()}}
 }
 function foco(){
  if(!activo||ctx.enModal||ctx.ctrl.moving)return
  const h=actual()
  if(animacion.actual?.hasta===1)return {id:'cuidados-en-curso',texto:animacion.actual.nombre+'…',progreso:animacion.actual.u,prioridad:155,fijar:true,gesto(){},usar(){}}
  if(ctx.util&&!h)return
  if(h==='carro')return {movimiento:'rueda',texto:'WASD · Mover carro   Rueda · Girar   E / Q · Soltar',prioridad:150,usar:movimiento.soltar}
  if(h==='bomba')return {movimiento:'rueda',texto:'WASD · Mover equipo   Rueda · Girar   E / Q · Soltar',prioridad:150,usar:riego.soltar}
  if(h==='manguera')return riego.foco(s(),ctx.huerto.zona(ctx.hit(),ctx.ray))
  const a=puntero(),t=s().cuidados
  const k=ctx.huerto.zona(ctx.hit())
  if(propio()){
   const intercambio=entrega.foco(s().vecinal,a)
   if(intercambio||entrega.lleva())return intercambio
   if(central()){
    if(a==='aislado')return atenderVecino(paciente(),h)
    if(a==='rescate')return pista('La maceta de '+paciente().nombre+' está en Observación.')
   }
   const f=mesa.foco(a,k,h,p=>sobrePlanta(p,h,t),central())
   if(f)return f
  }
  if(a==='carro')return h?pista('Q · Devolver herramienta para mover el carro'):{...pista('E · Tomar carro de cuidados'),usar:movimiento.tomar}
  if(a&&a!=='rescate')return utilidad(a,t)
  if(a==='rescate'){
   if(paciente())return atenderVecino(paciente(),h)
   if(s().vecinal?.visita)return pista('Bandeja reservada · Recibe la planta en el mesón.')
   const p=rescate(s())
   if(!p)return pista('Puesto de rescate · Tagete recuperado.')
   return sobrePlanta(p,h,t)
  }
  if(!k)return
  const p=s().plantas[k]
  if(!h&&p?.cuidados?.maleza&&!p.cuarentena&&!p.muerta)return tirar(p)
  if(h==='rescate'&&!p)return interactuar(k,'Plantar el tagete en tierra nivelada','bajar',{accion:'adoptar',lugar:k},78)
  if(!propio()){
   if(p&&(p.cuarentena||p.avisoCuidados))return pista((p.cuarentena?'Revisa las hojas':p.avisoCuidados.split(' · ')[0])+' · Encarga el carro de cuidados en Casa&Jardín.')
   return
  }
  if(p&&(!h&&p.cuarentena||h||p.avisoCuidados))return sobrePlanta(p,h,t)
 }
 function sincronizar(){
  const v=s(),t=v.cuidados,p=paciente(),r=enBandeja(),zona=central()?'aislado':'rescate'
  puesto.planta.position.x=puesto.barrera.position.x=central()?0:-.343
  puesto.planta.visible=!!r&&!entrega.lleva()&&(!!p||actual()!=='rescate')
  if(r)puesto.sintomas(p?sintomaVecinal(p):r.cuidados.foco,r.clave,r.semillaVisual,r)
  puesto.barrera.visible=puesto.planta.visible&&!!r?.cuidados.barrera
  if(p){
   const {completados,total,nombre}=estadoLlamado(v),{util}=pasoVecinal(p)
   puesto.orientar('Rescate '+(completados+1)+'/'+total+' · '+nombre,util&&util!==actual()?util:zona)
  }else if(v.vecinal?.visita)puesto.orientar('Rescate · '+v.vecinal.visita.nombre,entrega.lleva()?'rescate':null)
  else{
   const observado=mesa.enMesa(),p=observado||r,c=p?.cuidados
   const util=t?.sucio?'pileta':!p?.cuarentena?null:!c.confirmado?'sonda':!c.barrera?'aro':c.foco|| (c.revisiones<2?'sonda':null)
   puesto.orientar('',util&&util!==actual()?util:p?.cuarentena?(observado?'aislado':'rescate'):null)
  }
  const activos=new Set()
  let instalado=!!r?.cuidados.barrera,necesario=r?.cuidados.confirmado&&!r.cuidados.barrera
  for(const [k,p] of Object.entries(v.plantas)){
   if(p.cuidados?.barrera)instalado=true
   else if(p.cuidados?.confirmado)necesario=true
   const a=ctx.vivero.lugares.espacios.get(k)
   if(!a)continue
   const poner=tipo=>{
    const id=k+':'+tipo
    let g=piezas.get(id)
    if(!g){
     if(!accesorios.has(tipo))accesorios.set(tipo,accesorio(tipo))
     g=accesorios.get(tipo).clone()
     g.traverse(o=>{o.raycast=()=>{}})
     piezas.set(id,g)
    }
    if(g.parent!==a.o.node)a.o.node.add(g)
    const esc=Math.min(1.65,(a.r||.1)*10)
    g.position.set(a.x,a.y+(tipo==='aro'?.078*esc:0),a.z)
    g.scale.setScalar(esc)
    activos.add(id)
   }
   const trasladada=mesa.enTraslado(p)
   if(!trasladada&&p.cuidados?.barrera)poner('aro')
  }
  // Dejar libre el soporte del anillo. Solo ofrecer otro si se ha
  // diagnosticado un foco distinto que aún requiere aislamiento.
  anilloEnUso=instalado&&!necesario
  for(const [k,g] of piezas)if(!activos.has(k)){g.removeFromParent();piezas.delete(k)}
 }
 function paso(dt){
  if(!activo)return
  const v=s()
  entrega.actualizar(v.vecinal)
  const h=actual()
  const antes=puesto.raiz.visible
  mostrarCarro(propio())
  if(propio()&&(!antes||revision===-1))movimiento.restaurar()
  movimiento.paso(dt);mesa.actualizar()
  if(v.revision!==revision||modelo!==ctx.util||delta>1){
   revision=v.revision;modelo=ctx.util;delta=0
   sincronizar()
   for(const [k,obj] of Object.entries(puesto.objetos)){
    obj.visible=h!==k&&!(k==='aro'&&anilloEnUso)
    obj.contenido?.actualizar(usos(k)/12)
   }
  }
  delta+=dt
  riego.paso(v,dt,progreso)
  animacion.paso(dt)
  if(animacion.actual?.mano?.contenido){
   const {u,tipo,mano:envase}=animacion.actual
   const gasto=tipo==='nutrir'?Math.min(1,Math.max(0,(u-.37)/.34)):0
   envase.contenido.actualizar((usos(h)-gasto)/12,dt)
  }
  if(h&&!animacion.actual&&!entrega.lleva()&&!['traslado','carro','bomba','manguera'].includes(h)&&mano){
   const fase=h==='rescate'?Math.sin(progreso*Math.PI):0
   mano.rotation.x=-.18-fase*.36
   mano.position.set(.18-.04*fase,-.15-.04*fase,-.45-.1*fase)
   mano.contenido?.actualizar(usos(h)/12,dt)
   if(h==='sonda'){
    mano.objeto.leer(pagina,lectura)
    mano.position.set(.166,-.163,-.39)
    mano.rotation.set(-.11,-.23,-.045,'YXZ')
   }
  }
 }
 function objetivo(){
  if(!activo)return
  const h=actual()
  if(ctx.util==='tijeras')return 'Apunta a una planta y pulsa E para podar. Q para guardar las tijeras.'
  if(h==='manguera')return 'E en cada planta para conectar o retirar la salida. Q para terminar.'
  if(h==='carro'||h==='bomba')return 'Rueda para girar · E o Q para estacionar.'
  if(h==='sonda'&&lectura)return resumen(lectura)+' · Rueda para cambiar la lectura'
  if(h==='traslado')return ctx.datos.cuidados.observacion?'Regresa a su celda de origen.':'Bandeja de observación en el centro del carro.'
  if(entrega.lleva())return paciente()?'Devuelve la maceta en el mesón.':'E · Deja la maceta en Rescate u Observación si está libre.'
  if(h==='rescate')return 'Busca una maceta con tierra aplanada. Arrastra hacia abajo para plantar.'
  if(paciente()&&(h||puesto.raiz.position.distanceTo(ctx.ray.ray.origin)<3)){
   const {completados,total,guia}=estadoLlamado(s())
   return 'Rescate '+(completados+1)+'/'+total+' · '+guia
  }
  if(s().cuidados?.sucio)return 'Enjuague · Mueve el rociador bajo la llave, de lado a lado.'
  if(h)return nombres[h]+' · Apunta a una planta y arrastra con clic. Q para devolver.'
 }
 function implementos(){
  if(!activo||!propio())return []
  return herramientas.map(([k,n])=>{
   const cantidad=frasco(k)||rociador(k)?usos(k):null
   return [marca+k,n+(dosis(k)?' · Vecinal':cantidad!=null?' × '+cantidad:''),frasco(k)?'frasco':rociador(k)?'spray':k,()=>tomar(k),k==='aro'&&anilloEnUso?'El anillo ya está en la planta.':cantidad===0&&usado()!==k?'Repón este tratamiento desde el notebook.':'']
  })
 }
 function ejemplar(){
  if(!activo||!propio())return
  const zona=puntero()
  if(zona===(central()?'aislado':'rescate'))return !entrega.lleva()&&actual()!=='rescate'&&enBandeja()
  if(zona==='aislado'){
   const ref=ctx.datos.cuidados.observacion
   const p=ref&&s().plantas[ref.lugar]
   if(p&&p.id===ref.id)return p
  }
 }
 function destinoCarro(){
  if(!puesto?.raiz.visible)return
  const {x,z}=puesto.raiz.position
  return {x,z,y:1,nombre:'Carro de cuidados'}
 }
 return {destino:destinoCarro,implementos,iniciar,foco,paso,ejemplar,recibir:()=>paso(0),salir,objetivo,rueda}
}
