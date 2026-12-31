import {contact,T} from '../art.js'
import {maquina} from './modelos.js'
import {primeraPersona,duracion} from './animacion.js'
import {selector} from './selector.js'
import {disenos} from './loza.js'
import {nuevaCafetera,mesaValida,segundos,preparando,preparar,avanzar,servir,beber,nivelJarra,precioTazon,capacidad} from './motor.js'

const peligro='Es peligroso preparar café en el piso. Pon la cafetera sobre un mesón.'
const regalo='¡Café listo! Tu cafetera viene con un tazón de regalo.'
export function crearCafetera(ctx){
 const {ctrl,datos,avisar}=ctx,o=ctx.objects.get('cafetera')
 const selectorTaza=selector(ctx)
 let equipo,manos,accion,cabeza,tiempo=0,reloj=0,notificar=false
 const tiene=()=>!!datos.compras.cafetera
 const estado=()=>datos.cafe??=nuevaCafetera()
 const segura=()=>mesaValida(o.parent)&&o.parent.node.visible&&ctrl.moving!==o.parent
 function mostrar(){
  if(!equipo){
   equipo=maquina(o.node)
   o.shade=contact(o.node,0,0,0,.37,.4,.6)
  }
  o.node.visible=true
 }
 function mover(){
  if(!tiene()||ctrl.moving||accion)return
  mostrar();ctrl.begin(o)
 }
 o.colocado=()=>{
  estado().colocada=true
  avisar(!segura()?peligro:preparando(estado())?'Preparando café…':'Cafetera · E para usar')
  ctx.guardar()
 }
 function iniciar(){
  reloj=tiempo=0;accion=cabeza=null;notificar=false
  o.node.visible=false
  if(tiene()&&estado().colocada)mostrar()
 }
 function salir(){
  selectorTaza.cerrar()
  if(ctrl.moving===o)ctrl.cancel()
  o.node.visible=false;accion=null
 }
 function elegir(servirAhora=false){
  const c=estado()
  if(!tiene()||accion)return
  if(c.tazon<0&&!c.jarra)return avisar('Prepara tu primer café para elegir el tazón de regalo.')
  selectorTaza.abrir(c.tazon,i=>{
   const anterior=c.tazon
   // El saldo y el diseño se guardan juntos en la misma revisión.
   c.tazon=i
   const r=anterior<0?{ok:ctx.guardar()}:ctx.comprar('tazon',precioTazon)
   if(!r.ok){
    c.tazon=anterior
    return r.mensaje||'No se pudo guardar en el navegador. Conservamos el último estado.'
   }
   return ()=>{
    if(servirAhora&&segura()&&c.jarra&&!c.quedan)tomar('servir')
    else avisar('Tazón · '+disenos[i][0])
   }
  })
 }
 function tomar(tipo){
  if(accion||ctrl.moving||ctx.enModal)return
  manos??=primeraPersona()
  if(!ctx.equipar('cafe',manos.g))return
  accion=tipo;tiempo=0
  if(tipo&&!ctx.prefs.quieto){
   const inicio=ctrl.player.pitch
   const meta=tipo==='servir'?-.49:.16-.064*estado().quedan
   cabeza={inicio,actual:inicio,meta}
  }
 }
 // Una pequeña corrección al alzar el tazón evita dar el último sorbo
 // mirando al piso. Cualquier movimiento manual devuelve el control.
 function inclinarCabeza(t){
  if(!cabeza)return
  if(ctrl.player.pitch!==cabeza.actual||ctx.enModal){cabeza=null;return}
  const s=T.MathUtils.smoothstep
  const f=s(t,0,.38)*(1-s(t,.67,1))
  ctrl.player.pitch=cabeza.actual=T.MathUtils.lerp(cabeza.inicio,cabeza.meta,f)
  ctrl.look()
  ctx.ray.setFromCamera({x:0,y:0},ctx.camera)
  if(t>=1)cabeza=null
 }
 function herramientas(){
  if(!tiene())return []
  const c=estado()
  const opciones=[
   ['cafetera','Cafetera · '+(c.colocada?'Mover':'Colocar'),'cafetera',mover],
   ['tazon','Tazón','tazon',()=>elegir(),c.tazon<0&&!c.jarra?'Prepara tu primer café para elegir el tazón de regalo.':'']
  ]
  if(c.quedan)opciones.push(['cafe','Beber café · '+disenos[c.tazon][0],'tazon',()=>tomar(null)])
  return opciones
 }
 function usar(){
  const c=estado()
  if(accion||!tiene()||ctrl.moving)return
  if(!segura()){avisar(peligro);return}
  if(preparando(c))return
  if(c.quedan)return tomar(null)
  if(c.jarra){
   if(c.tazon<0)return elegir(true)
   return tomar('servir')
  }
  if(preparar(c,true)){ctx.sonido('elegir');ctx.guardar()}
 }
 function foco(h){
  if(!tiene()||ctx.enModal||ctrl.turning)return
  const c=estado()
  if(ctrl.moving===o)return {id:'colocar-cafetera',prioridad:151,texto:'E · Apoyar en un mesón · R · Girar'}
  if(ctrl.moving)return
  const base={prioridad:155,directa:true}
  if(ctx.util==='cafe')return {...base,id:'sorbo',texto:accion==='servir'?'Sirviendo café…':accion?'Tomando café…':
    'E · Tomar un sorbo · '+c.quedan+'/5 · Q · Guardar tazón',usar:()=>{if(c.quedan)tomar('beber')}}
  if(ctx.util||(h||ctx.hit()).o!==o)return
  if(!segura())return {...base,id:'piso-cafetera',texto:peligro+' · E · Mover',usar:mover}
  const texto=preparando(c)?'Preparando café… · '+Math.ceil(segundos-c.tiempo)+' s':
   c.quedan?'E · Beber café':!c.jarra?'E · Preparar café · 30 s':
   c.tazon<0?'E · Elegir tazón de regalo':'E · Servir café · '+c.jarra+'/'+capacidad
  return {...base,id:'cafetera',texto,usar,progreso:preparando(c)?nivelJarra(c):undefined}
 }
 function paso(dt){
  if(!tiene())return
  const c=estado(),enMano=ctrl.moving===o
  if(!c.colocada&&!enMano){o.node.visible=false;return}
  if(!o.node.visible)mostrar()
  reloj+=dt
  const apoyo=segura()
  if(avanzar(c,dt,apoyo)){
   notificar=true;ctx.guardar()
  }
  if(notificar&&!ctx.enModal&&!ctx.rueda.abierta){
   notificar=false;ctx.sonido('elegir')
   avisar(c.tazon<0?regalo+' · E · Elegir en la cafetera':'¡Café listo!')
  }
  // Interrumpir con Q nunca consume una porción a medias ni duplica café.
  if(ctx.util!=='cafe'){inclinarCabeza(1);accion=null}
  else{
   tiempo+=dt
   if(accion)inclinarCabeza(tiempo/duracion[accion])
   if(accion&&tiempo>=duracion[accion]){
    if(accion==='servir')servir(c,apoyo)
    else beber(c)
    accion=null;ctx.guardar()
    if(!c.quedan)ctx.equipar(null)
   }
   if(ctx.util==='cafe')manos.mostrar(c,accion,accion?tiempo/duracion[accion]:0,ctx.camera.rotation.x,ctx.camera.aspect,ctrl.player.bob,reloj,dt)
  }
  equipo.actualizar(nivelJarra(c),apoyo&&preparando(c)?segundos-c.tiempo:0,reloj,accion==='servir',apoyo)
 }
 return {iniciar,salir,herramientas,foco,paso,get ocupada(){return !!accion}}
}
