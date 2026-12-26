import {T} from '../art.js'
import {walls,footprint,connected,touches,alturaDePie} from '../physics.js'
import {litros,depositos} from '../huerto/medio.js'
import {medidas,nuevoTecho,validar,posicion,vidrio,cara,paso as peldaño} from './motor.js'
import {crearSellado} from './sellado.js'
import {avance,tramos} from './fisura.js'
import {tijera,silicona} from './modelos.js'

export function crearTecho(ctx){
 const {lluvia,scene,ctrl,objects,avisar,sonido,camera}=ctx
 const p=ctrl.player,balde=objects.get('balde'),lavadero=objects.get('agua')
 const escalera=tijera(scene),pistola=silicona(),sellado=crearSellado(ctx,pistola)
 let apertura=1,t,libre=false,ml=0,l=null,subida=null,previa=null,error='',angulo=null,ajuste=0
 const colocando=()=>ctx.util==='escalera'
 const armada=()=>ctx.util==='silicona'
 const nivel=()=>libre?ml:ctx.juego.leer().vivero.medio?.agua.balde||0
 function llenar(cantidad){
  if(libre){ml+=cantidad;return true}
  return ctx.viveroAccion({manual:true,tipo:'llenarAgua',herramienta:'balde',ml:cantidad}).ok
 }
 function iniciar(practica){
  libre=practica;ml=0
  t=libre?nuevoTecho():(ctx.datos.techo??=nuevoTecho())
  lluvia.conectar(t,{ctrl,nivel,llenar,buscando:()=>colocando()||!!subida})
  ctrl.ajustes.centrarBalde=q=>{
   if(t.punto&&t.lloviendo&&!t.sello&&Math.hypot(q.x-t.punto.x,q.z-t.punto.z)<.37)return t.punto
   return q
  }
 }
 function retirar(){
  const i=walls.indexOf(l?.huella)
  if(i>=0)walls.splice(i,1)
  l=previa=null;escalera.g.visible=false;angulo=null;ajuste=0
 }
 const soltar=sellado.salir
 function bajar(){
  if(!subida)return
  Object.assign(p,subida.inicio)
  ctrl.ajustes.escalando=false;ctrl.ajustes.elevacion=0;subida=null
  ctrl.look();soltar()
 }
 function salir(){
  bajar();retirar();soltar()
  if(armada()||colocando())ctx.equipar(null)
  ctrl.ajustes.centrarBalde=null
 }
 function elegir(){
  retirar();ctx.equipar('escalera')
  avisar('Apunta al piso bajo la grieta · E desplegar · R girar')
 }
 const implementos=()=>[
  ['escalera','Escalera telescópica','escalera',elegir],
  ['silicona','Pistola de silicona','silicona',()=>ctx.equipar('silicona',pistola.g)]]
 function colocar(){
  const r=ctx.ray
  r.setFromCamera({x:0,y:0},camera)
  const d=-camera.position.y/r.ray.direction.y
  previa=null;escalera.g.visible=false
  if(d<0||d>3.48||p.x<8.5)return
  let {x,z}=r.ray.at(d,new T.Vector3())
  const punto=t.punto,cerca=punto&&Math.hypot(x-punto.x,z-punto.z)<.62
  if(cerca){x=punto.x;z=punto.z}
  const a=angulo??(cerca?punto.a:Math.abs(Math.sin(p.yaw))>.71?Math.PI/2:0)
  previa=medidas(x,z,a,ajuste)
  const bultos=lluvia.bultos()
  if(!balde.parent&&balde.node.visible)bultos.push(footprint(balde))
  error=validar(previa,bultos,footprint(lavadero),p)
  if(cerca&&lluvia.recoge())error='Mueve el balde antes de desplegar'
  escalera.poner(previa,true,!!error)
 }
 function desplegar(){
  colocar()
  if(!previa||error)return avisar(error||'Mira el piso del invernadero')
  if(!connected([...lluvia.bultos(),previa.huella],p,footprint(lavadero)))return avisar('Deja un camino al lavadero y la puerta')
  l=previa;walls.push(l.huella)
  apertura=ctx.prefs.quieto?1:0
  escalera.poner(l,false,false,apertura);ctx.equipar(null);sonido('riel')
  avisar('Párate frente a los peldaños de cualquiera de los dos lados · E subir')
 }
 const cerca=()=>l&&Math.hypot(p.x-l.x,p.z-l.z)<l.base+1.1&&p.x>8.5
 function subir(lado){
  if(apertura<1)return
  const bultos=lluvia.bultos()
  if(!balde.parent&&balde.node.visible)bultos.push(footprint(balde))
  // Alguien pudo dejar una carga después de desplegar la escalera.
  for(let i=0;i<=10;i++){
   const q=posicion(l,p,lado,i/10)
   if(bultos.some(o=>touches(o,q.x,q.z,.25)))return avisar('Despeja los peldaños antes de subir')
  }
  avisar('')
  const {x,z,yaw,pitch,flexion}=p
  subida={inicio:{x,z,yaw,pitch,flexion},lado,f:0,direccion:1}
  p.bob=p.side=p.gait=0
  ctrl.ajustes.escalando=true;ctrl.consumirE();sonido('riel')
 }
 const distancia=()=>t.punto?Math.hypot(p.x-t.punto.x,p.z-t.punto.z,camera.position.y-vidrio(t.punto.z)):Infinity
 function apuntando(){
  if(!subida||subida.f<1||!t.punto||t.sello||distancia()>.92)return false
  const {x,z}=t.punto
  const objetivo=new T.Vector3(x,vidrio(z)-.023,z).sub(camera.position).normalize()
  return camera.getWorldDirection(new T.Vector3()).dot(objetivo)>.969
 }
 function avanzar(dt){
  const s=subida
  s.f=Math.max(0,Math.min(1,s.f+s.direccion*dt/(.64+l.n*.12)))
  if(!s.f&&s.direccion<0){bajar();return}
  const {x,z,y}=posicion(l,s.inicio,s.lado,s.f)
  // Incorporarse al subir y recuperar la postura elegida al volver al suelo.
  p.flexion=s.inicio.flexion*(1-s.f)
  p.x=x;p.z=z;ctrl.ajustes.elevacion=y-alturaDePie
  if(s.f===1&&s.direccion>0){
   s.direccion=0
   if(t.punto&&Math.hypot(x-t.punto.x,z-t.punto.z)<.93){
    p.yaw=Math.atan2(x-t.punto.x,z-t.punto.z)
    p.pitch=Math.min(1.51,Math.atan2(vidrio(t.punto.z)-.023-y,Math.hypot(x-t.punto.x,z-t.punto.z)))
   }
  }
  ctrl.look()
  sellado.actualizar(!s.direccion&&armada()&&apuntando()?t:null)
 }
 function paso(dt){
  if(!t)return
  if(l&&apertura<1){
   apertura=Math.min(1,apertura+dt*2.75)
   escalera.poner(l,false,false,apertura*apertura*(3-2*apertura))
  }
  if(subida)avanzar(dt)
  if(colocando())colocar()
  else if(!l)escalera.g.visible=false
  const clima=ctx.clock.clima
  if(clima&&p.x>=8.4&&(t.lloviendo||t.humedad>.05||t.sello)){
   const estado=t.sello?'Sello · '+t.sello+'/6':lluvia.recoge()?(nivel()>=depositos.balde?'Balde rebalsando':'Balde '+litros(nivel())):t.lloviendo?'Gotera':'Secando'
   clima.techo=estado+' · Humedad extra +'+Math.round(t.humedad)+' %'
  }
 }
 function pista(){
  if(!t||ctrl.turning)return
  if(colocando()){
   if(!previa)return {texto:'Mira el suelo bajo la gotera · Q guardar'}
   const {n,ideal}=previa
   return {texto:'E desplegar · R girar · ↑ ↓ abrir o cerrar · Q guardar',plano:{
    nombre:'Escalera telescópica',medidas:'Peldaño '+n+' · '+(n*peldaño).toFixed(2)+' m',
    capacidad:'Altura ideal · peldaño '+ideal,detalle:error||(n===ideal?'Ajuste recomendado':'↑ para ganar altura'),error:!!error}}
  }
  if(subida){
   if(subida.direccion)return {texto:subida.direccion>0?'Subiendo… · E bajar':'Bajando…'}
   if(sellado.activo){
    const progreso=avance(t)/tramos
    const guia=sellado.boquilla.aprieta&&!sellado.boquilla.cerca?'Vuelve a la línea oscura':'Arrastra por la fisura'
    return {movimiento:'trazo',texto:guia+' · '+Math.round(progreso*100)+' % · E bajar',progreso,boquilla:sellado.boquilla}
   }
   const texto=t.sello?'Sello · '+t.sello+' lluvias restantes':distancia()>.92?
    (l.n<l.ideal?'Vuelve a desplegar en el peldaño '+l.ideal:'Acerca la escalera a la grieta'):
    !armada()?(navigator.maxTouchPoints?'T':'G')+' · Tomar pistola de silicona':'Apunta a la grieta del vidrio'
   return {texto:texto+' · E bajar'}
  }
  if(!ctrl.moving&&(!ctx.util||armada())&&cerca()){
   if(apertura<1)return {texto:'Desplegando los dos tramos…'}
   return {texto:(cara(l,p)?'E subir':'Ponte frente a los peldaños')+' · R mover y ajustar · X plegar'}
  }
  if(ctrl.moving===balde){
   if(ctrl.pick().o===lavadero&&nivel()>0)return {movimiento:!libre&&nivel()<depositos.balde?'mantener':null,texto:'X vaciar en el lavadero · '+litros(nivel())+(!libre&&nivel()<depositos.balde?' · Mantén clic para recargar':'')}
   if(t.lloviendo&&!t.sello&&t.punto){
    const q=ctrl.destination(balde)
    if(q&&!q.parent&&Math.hypot(q.point.x-t.punto.x,q.point.z-t.punto.z)<.13)return {texto:'E · Recoger la gotera · '+litros(nivel())+' / 10 L'}
   }
  }
  if(!ctrl.moving&&!ctx.util&&ctrl.hover==='balde')return {texto:'E tomar · Balde '+litros(nivel())+' / 10 L'+(lluvia.recoge()&&lluvia.fuga.visible?' · Bajo la gotera':'')}
  if(armada())return {texto:'Sube por la escalera para sellar · Q guardar'}
  if(t.punto&&Math.hypot(p.x-t.punto.x,p.z-t.punto.z)<2.4&&p.pitch>.55&&!ctx.util&&!ctrl.moving)
   return {texto:t.sello?'Sello de silicona · '+t.sello+' lluvias restantes':'Rueda · Escalera telescópica y pistola de silicona'}
 }
 function tecla(k,e){
  const repetir=e.repeat
  if(subida){
   if(k==='KeyP'||k==='Escape')return false
   if(!repetir){
    if(k==='KeyE'||k==='KeyQ'){soltar();subida.direccion=-1}
    if((k==='KeyG'||k==='KeyT')&&!subida.direccion)ctx.equipar('silicona',pistola.g)
   }
   return true
  }
  if(colocando()){
   if(k==='KeyQ'||k==='Escape'){ctx.equipar(null);retirar();return true}
   if(k==='KeyE'&&!repetir)desplegar()
   if(k==='KeyR'&&!repetir)angulo=previa?.a?0:Math.PI/2
   if(k==='ArrowUp'||k==='ArrowDown')ajuste=Math.max(-2,Math.min(0,ajuste+(k==='ArrowUp'?1:-1)))
   return ['KeyE','KeyR','ArrowUp','ArrowDown'].includes(k)
  }
  if(!ctrl.moving&&(!ctx.util||armada())&&cerca()){
   if(k==='KeyR'||k==='KeyX'){
    if(!repetir){if(k==='KeyR')elegir();else retirar()}
    return true
   }
   if(k==='KeyE'&&cara(l,p)){
    if(!repetir)subir(cara(l,p))
    return true
   }
  }
  if(k==='KeyX'&&ctrl.moving===balde&&!ctrl.turning&&ctrl.pick().o===lavadero&&nivel()){
   if(!repetir){
    if(libre)ml=0
    else if(!ctx.viveroAccion({tipo:'vaciarBalde',manual:true}).ok)return true
    sonido('agua');avisar('Balde vacío')
   }
   return true
  }
  if(libre&&armada()&&['Escape','KeyQ'].includes(k)){ctx.equipar(null);return true}
  return false
 }
 return {iniciar,salir,implementos,pista,paso,tecla,soltar,
  get subida(){return subida},get l(){return l},get previa(){return previa},
  get aguaLibre(){return ml},get visita(){return subida?.inicio||p}}
}
