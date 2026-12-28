import {T,group,box} from '../art.js'
import {peso} from '../vivero/catalogo.js'
import {rect} from '../physics.js'
import {obstaculos} from '../feria/visita.js'
import {cajas,distancia,medidas} from './vereda.js'
import {pendientes,proximo,enCurso} from './reparto.js'
import {crearViaje} from './viaje.js'
import {paquete} from './paquete.js'

export function crearReparto(ctx){
 const {ctrl,juego,ray}=ctx,leer=juego.leer
 const g=group(ctx.scene),paquetes=new Map(),suelo=new Map(),reposando=new Set()
 g.name='Q-Express · Reparto en la vereda'
 const bases=()=>[...obstaculos(ctx.objects),...bultos]
 const indicador=group(g),marcas=[]
 const relleno=new T.MeshBasicMaterial({transparent:true,opacity:.38,depthWrite:false})
 const borde=new T.LineBasicMaterial()
 const punto=new T.Vector3(),centro=new T.Vector3()
 let viaje,visible=false,revision=-1,bultos=[],actual,listo=false
 let avance=0,retorno=0,devolucion=false,dialogo='',clave='',sitios,demora=0
 const leyendas=['Tira de la cinta hacia abajo','Abre la solapa hacia la izquierda','Abre la solapa hacia la derecha','Levanta el contenido hacia arriba']
 function refrescar(){
  const e=leer()
  if(e.revision===revision)return
  revision=e.revision
  suelo.clear();bultos=cajas(e)
  for(const q of e.envios){
   if(q.recibido||!q.suelo&&!q.ubicacion&&!e.reparto?.carga.includes(q.numero))continue
   if(!paquetes.has(q.numero))paquetes.set(q.numero,paquete(g,q,e.nombre))
   if(q.ubicacion){
    ctx.prologo.mostrarPaquete(paquetes.get(q.numero),q.ubicacion)
    continue
   }
   if(!q.suelo)continue
   const b=paquetes.get(q.numero)
   b.raiz.position.set(q.suelo.x,0,q.suelo.z);b.raiz.rotation.y=q.suelo.a
   b.raiz.visible=true;b.sombra.visible=true;b.abrir(q.paso)
   b.raiz.updateWorldMatrix(true,true)
   suelo.set(q.numero,q)
  }
  for(const [id,b] of paquetes)if(!suelo.has(id)&&!e.reparto?.carga.includes(id)&&!e.envios.some(q=>q.numero===id&&!q.recibido&&q.ubicacion)){
   reposando.delete(b);b.quitar();paquetes.delete(id)
  }
  actual=suelo.get(actual?.numero)
  animar()
 }
 function animar(){
  if(!actual)return
  const b=paquetes.get(actual.numero)
  b.abrir(actual.paso,avance,devolucion)
  b.raiz.position.y=devolucion?.09:retorno*.09
 }
 function responder(mensaje){
  dialogo=clave='';indicador.visible=false;viaje?.hablar(false)
  if(mensaje)ctx.avisar(mensaje)
 }
 function marcar(){
  const lugar=ray.ray
  const d=-lugar.origin.y/lugar.direction.y
  indicador.visible=ctrl.player.x<0&&d>0&&d<4.35
  if(!indicador.visible){sitios=null;clave='';return}
  lugar.at(d,punto)
  const x=Math.round(punto.x*10)/10,z=Math.round(punto.z*10)/10
  const k=[x,z,revision,ctrl.player.x,ctrl.player.z].join('/')
  if(k===clave)return
  clave=k
  sitios=viaje.elegir({x,z})
  relleno.color.set(sitios?0x51daaf:0xf45333);borde.color.set(sitios?0xe7ffe9:0xffae76)
  for(const marca of marcas)marca.visible=false
  const q=leer().envios.find(q=>q.numero===leer().reparto.carga[0])
  for(const [i,{b}] of (sitios||[{b:{x,z,a:0,...medidas(q)}}]).entries()){
   if(!marcas[i]){
    const m=box(indicador,relleno,0,0,0,1,.053,1)
    m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry),borde));marcas.push(m)
   }
   const m=marcas[i]
   m.visible=true;m.scale.set(b.w,1,b.d)
   m.position.set(b.x,.038,b.z);m.rotation.y=b.a
  }
 }
 function conversar(){
  if(dialogo==='hablar')return {id:'respuesta-qx',prioridad:210,
   texto:'¿Quieres que deje las cajas en algún lugar específico?   E · Elegir lugar    Q · No, gracias',
   usar(){dialogo='sitio';marcar()}}
  if(dialogo==='sitio'){
   marcar()
   return {id:'sitio-qx',prioridad:210,
    texto:(sitios?'E · Dejar aquí':'Apunta a un lugar libre de la vereda, sin bloquear la entrada')+'    Q · No, gracias',
    usar(){
     clave='';marcar()
     if(!sitios){ctx.avisar('Necesito sitio para las cajas y espacio para caminar.');return}
     if(viaje.indicar(sitios.map(s=>s.p)))responder('¡Perfecto! Dejaré las cajas aquí.')
    }}
  }
  if(!viaje?.puedeHablar())return
  centro.copy(viaje.nodo.position);centro.y+=1
  ray.ray.closestPointToPoint(centro,punto)
  if(Math.hypot(punto.x-centro.x,punto.z-centro.z)>.59||Math.abs(punto.y-centro.y)>.99)return
  return {id:'repartidor-qx',prioridad:132,texto:'E · Hablar con el repartidor de Q-Express',
   usar(){viaje.hablar(true);dialogo='hablar'}}
 }
 function soltar(){listo=false;avance=retorno=0;animar()}
 function confirmar(){
  ctx.guardar()
  const {numero,paso}=actual
  const primeraSolapa=paquetes.get(numero).primera
  const r=ctx.juego.accion('recibirEnvio',{numero,paso,primeraSolapa,lugares:actual.regalo?ctx.vivero.lugares.libres():undefined})
  if(r.ok&&paso===3){
   const m=ctx.juego.leer().mundo
   Object.assign(ctx.datos.compras,m.compras)
   if(m.expansion)ctx.datos.expansion=structuredClone(m.expansion)
   for(const k of ['trazado','planoCajon'])if(m[k])ctx.datos[k]=structuredClone(m[k])
   ctx.recibirEquipo()
   ctx.bancales.recibir()
   ctx.expansion.recibir?.()
   ctx.cuidados.recibir?.()
   ctx.guardar()
  }
  ctx.sonido(!r.ok?'error':paso===0?'cinta':paso===3?'elegir':'hoja')
  ctx.avisar(r.ok&&paso===3&&ctx.prologo.ubicando?'Mesón recibido · Entra al invernadero para colocar el plano.':r.mensaje)
  avance=0;refrescar();animar()
 }
 function cambiarCaja(elegida){
  if(actual===elegida)return
  devolucion=false;soltar()
  if(actual)reposando.add(paquetes.get(actual.numero))
  actual=elegida
  if(actual)reposando.delete(paquetes.get(actual.numero))
 }
 function foco(soloCata=false){
  if(!visible||ctx.enModal||ctrl.moving||ctx.util)return cambiarCaja()
  const charla=!soloCata&&conversar()
  if(charla||ctrl.player.x>=0){cambiarCaja();return charla}
  let cerca=2.85,elegida
  for(const [id,q] of suelo){
   if(distancia(ctrl.player,q.suelo)>2.7)continue
   const raiz=paquetes.get(id).raiz
   for(const h of ray.intersectObject(raiz,true)){
    if(h.distance>=cerca)continue
    let o=h.object
    while(o&&o.visible&&o!==raiz)o=o.parent
    if(o===raiz){cerca=h.distance;elegida=q;break}
   }
  }
  if(!elegida&&actual&&distancia(ctrl.player,actual.suelo)<=2.7&&paquetes.get(actual.numero).bajoMira(ray.ray,cerca))elegida=actual
  cambiarCaja(elegida)
  if(!actual)return
  const {numero,paso,items}=actual
  if(actual.cata)return ctx.prologo.recoger(numero)
  if(soloCata)return
  const total=items.reduce((s,p)=>s+p.precio,0)
  const instruccion=devolucion?'Devolver caja por '+peso(total)+' · Izquierda confirma · Abajo cancela':
   (paso+1)+'/4  ·  '+leyendas[paso]+(paso===0&&!actual.regalo?' · Arriba para devolver':'')
  return {id:'despacho-'+numero,prioridad:105,fijar:true,progreso:Math.max(avance,retorno),
   texto:items[0].nombre+'  ·  '+instruccion,soltar,
   movimiento:listo?'soltar':devolucion?'izquierda':['abajo','izquierda','derecha','arriba'][paso],
   usar(){ctx.avisar(items.map(p=>p.nombre).join(' · '))},
   gesto({dx,dy}){
    if(listo||actual?.numero!==numero||actual.paso!==paso)return
    if(devolucion){
     retorno=Math.max(0,retorno+dy/75)
     avance=Math.min(1,Math.max(0,avance-dx/105))
     if(retorno>=1||avance>=1){
      listo=true;devolucion=false
      if(retorno<1){
       ctx.guardar()
       const r=ctx.juego.accion('devolverEnvio',{numero})
       ctx.sonido(r.ok?'monedas':'error');ctx.avisar(r.mensaje);refrescar()
      }else ctx.avisar('Conservaste la caja.')
      avance=retorno=0
     }
     animar();return
    }
    if(paso===0&&!actual.regalo){
     retorno=Math.max(0,retorno-dy/90)
     if(retorno>=1){
      listo=devolucion=true;avance=retorno=0
      ctx.avisar('Suelta y arrastra a la izquierda para devolver el paquete completo por '+peso(total)+'.')
      animar();return
     }
    }
    const recorrido=[dy,-dx,dx,-dy][paso]
    if(paso<3&&!avance&&recorrido>0)paquetes.get(numero).orientar(ctrl.player.yaw,paso)
    avance=Math.min(1,Math.max(0,avance+recorrido/85))
    animar()
    if(avance>=1){listo=true;confirmar()}
   }}
 }
 function paso(dt){
  if(!visible)return
  refrescar()
  for(const b of reposando)if(b.reposar(ctx.prefs.quieto?Infinity:dt))reposando.delete(b)
  if(ctx.enModal)return
  if(dialogo&&(ctx.util||ctrl.moving||ctrl.player.x>0))responder()
  if(!viaje?.fase){
   const e=leer(),reanudar=enCurso(e)
   demora=Math.max(0,demora-dt)
   if(!reanudar&&(demora||e.reparto?.dia===e.dia||!pendientes(e).length||proximo(e)>e.tiempo))return
   if(!reanudar){
    const r=juego.accion('reparto',{accion:'salir'})
    if(!r.ok){demora=3;ctx.avisar(r.mensaje);return}
    refrescar()
   }
   viaje??=crearViaje(ctx,g,paquetes,bases)
   viaje.iniciar(reanudar)
  }
  viaje.paso(dt)
  refrescar()
 }
 function obstaculosReparto(){
  if(!visible)return []
  const p=viaje?.nodo.position
  if(!viaje?.nodo.visible||p.x< -5.38)return bultos
  const b=[...bultos,{...rect(p.x,p.z,.78,.78),empleado:true}]
  if(viaje.mano){
   const q=viaje.mano.raiz.position
   b.push({...rect(q.x,q.z,viaje.mano.w,viaje.mano.d,viaje.mano.raiz.rotation.y),empleado:true})
  }
  return b
 }
 return {foco,paso,actualizar:refrescar,get dialogo(){return dialogo},get viaje(){return viaje},
  tecla(k){
   if(!dialogo||!['KeyQ','Escape'].includes(k))return false
   responder('Está bien. Sigo con el reparto.');return true
  },
  iniciar(){
   visible=g.visible=true;revision=-1;demora=0
   ctx.ctrl.ajustes.reparto=obstaculosReparto
   indicador.visible=false;refrescar()
  },
  salir(){
   responder();viaje?.ocultar()
   visible=g.visible=false;actual=null;devolucion=false;soltar()
   for(const b of paquetes.values())b.quitar()
   paquetes.clear();suelo.clear();reposando.clear();bultos=[]
   delete ctx.ctrl.ajustes.reparto
  },
  objetivo(){
   if(ctx.util||ctrl.moving)return
   if(devolucion)return 'Devolver paquete · Arrastra a la izquierda para confirmar o abajo para conservarlo.'
   if(viaje?.aviso)return 'Q-Express · '+viaje.aviso
   if(dialogo)return 'El repartidor espera tu respuesta.'
   if(viaje?.fase&&leer().reparto?.carga.length)return 'Q-Express · El camión está afuera. Acércate al repartidor y pulsa E para hablar.'
   const pedidos=suelo.size-Number([...suelo.values()].some(q=>q.cata))
   if(pedidos)return 'Q-Express · '+(pedidos===1?'Abre tu caja':'Abre tus '+pedidos+' cajas')+' en la vereda. Mira una caja y arrastra la cinta hacia abajo.'
   if(suelo.size)return 'Q-Express · Recoge la caja de Cata en la vereda y llévala al mesón negro.'
   const e=leer()
   if(e.mundo?.trazado?.entregado||e.mundo?.planoCajon?.entregado)return 'Kit recibido. Mira el plano azul en el suelo y arrastra de lado para instalarlo. Con E puedes moverlo.'
   if(pendientes(e).length&&!e.vivero.regalo)return e.reparto?.dia===e.dia?'Q-Express · El próximo reparto llega mañana.':'Q-Express · Preparando el pedido. Espera el camión en la vereda.'
  }}
}
