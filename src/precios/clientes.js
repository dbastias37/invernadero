import {crearPersona} from './persona.js'
import {trazar} from './ruta.js'
import {meta,enSalon} from './exhibicion.js'
import {especies,perfil,evaluar,pensamiento,anotar,pesos} from './mercado.js'

const salida={x:-1.85,z:4.8,exacto:true}
const distancia=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function atencion({scene,ctrl,objects,tienda,avisar}){
 const {estado,guardar,macetas}=tienda
 const puesto=o=>estado.puestos[o.id]
 const disponible=o=>puesto(o)?.precio&&puesto(o).apta&&enSalon(o)&&!o.reservado
 const puerta=ctrl.actuators.calle
 let abierto=false,espera=0,v=null,preferida=null,revision=0,alerta=''
 const caja=objects.get('caja')
 const destinoCaja=()=>({...meta(caja,-Math.PI/2),caja:true})
 function abrir(valor){
  abierto=valor
  espera=.55
  alerta=''
  if(valor)puerta.target=1
  if(!valor&&v&&!v.carga)salir()
 }
 function interes(o){preferida=o;espera=.5;alerta=''}
 function elegir(persona,pos,vistos){
  const candidatos=macetas.filter(o=>disponible(o)&&!vistos.has(o.id))
  const nota=o=>{
   const i=puesto(o).i
   return (preferida===o?500:0)+(persona.favorita===i?110:0)+especies[i].demanda+
    ((persona.indice*17+23)*(i+7)%59)
  }
  candidatos.sort((a,b)=>nota(b)-nota(a)||a.id.localeCompare(b.id))
  for(const o of candidatos){
   const objetivo=meta(o,puesto(o).angulo),ruta=trazar(objects,pos,objetivo)
   if(ruta)return {o,objetivo,ruta}
  }
 }
 function entrar(){
  espera=3
  const persona=perfil(estado.visitas)
  const elegido=elegir(persona,salida,new Set())
  const fallo=!elegido?(macetas.some(disponible)?'No se ven las etiquetas. Gira los maceteros hacia el pasillo.':'Pon precio a una planta del salón para recibir visitas.'):
   !caja.parent||!trazar(objects,elegido.ruta.at(-1)||salida,destinoCaja())?'Deja la caja sobre el mostrador y despeja el camino.':''
  if(fallo){if(alerta!==fallo)avisar(fallo);alerta=fallo;return}
  alerta=''
  const actor=crearPersona(persona.indice),pos=actor.raiz.position
  pos.set(salida.x,0,salida.z)
  actor.raiz.rotation.y=Math.PI/2
  scene.add(actor.raiz)
  v={persona,actor,pos,vistos:new Set(),tiempo:0,fase:'acercarse',texto:'',emocion:'neutral',reloj:0,...elegido}
  estado.visitas++;guardar()
  revision=ctrl.distribucion
  preferida=null
 }
 function decir(texto,emocion,tipo){
  v.texto=texto;v.emocion=emocion
  const {i,precio}=v.decision
  anotar(estado,v.persona,i,precio,texto,tipo)
  guardar()
 }
 function ruta(fase,objetivo){
  const r=trazar(objects,v.pos,objetivo)
  if(!r)return false
  Object.assign(v,{fase,objetivo,ruta:r,reloj:0})
  return true
 }
 function restituir(){
  if(!v.carga)return
  v.tomar=0
  const o=v.o
  o.node.removeFromParent()
  o.node.position.copy(o.reserva.position)
  o.node.rotation.copy(o.reserva.rotation)
  o.shade.visible=true
  delete o.reserva
  o.reservado=false
  tienda.liberar(o)
  v.carga=false
 }
 function terminar(){
  restituir()
  v.actor.destruir()
  v=null;espera=3.5
 }
 function salir(){
  v.texto='';v.emocion='neutral'
  if(!ruta('salir',salida))terminar()
 }
 function comparar(){
  v.vistos.add(v.o.id)
  const otro=abierto&&v.vistos.size<3&&elegir(v.persona,v.pos,v.vistos)
  if(!otro){salir();return}
  Object.assign(v,otro,{fase:'acercarse',reloj:0,texto:'',emocion:'neutral',decision:null})
 }
 function mirar(){
  const p=puesto(v.o),antes=v.decision
  v.decision={...evaluar(v.persona,p.i,p.precio,p.referencia),id:p.id}
  const {estado:tipo,compra}=v.decision
  v.fase='leer';v.reloj=compra?(tipo==='duda'?5.5:3.9):7
  const texto=antes&&p.precio<antes.precio&&compra?`¡Ahora sí! A ${pesos(p.precio)} me la llevo.`:pensamiento(v.persona,v.decision)
  decir(texto,compra?(tipo==='duda'?'duda':'gusto'):'caro',tipo)
 }
 function recoger(){
  const o=v.o
  if(!caja.parent||!ruta('irCaja',destinoCaja())){
   avisar('Despeja el camino hasta la caja. La planta sigue en exhibición.')
   salir();return
  }
  // Viaja la misma pieza. Su apoyo permanece reservado hasta confirmar el pago.
  o.reserva={position:o.node.position.clone(),rotation:o.node.rotation.clone()}
  const origen=o.node.getWorldPosition(o.node.position.clone())
  o.retirado=o.reservado=v.carga=true
  o.shade.visible=false
  v.actor.manos.add(o.node)
  v.actor.manos.worldToLocal(origen)
  o.node.position.copy(origen)
  o.node.rotation.set(0,-puesto(o).angulo,0)
  v.recogida=origen;v.tomar=.56
  v.texto='';v.emocion='gusto'
 }
 function replanificar(){
  revision=ctrl.distribucion
  if(v.fase==='salir'){salir();return}
  if(v.fase==='despedir')return
  if(v.carga){
   if(!caja.parent||!ruta('irCaja',destinoCaja())){restituir();salir()}
   return
  }
  if(!disponible(v.o)){comparar();return}
  const objetivo=meta(v.o,puesto(v.o).angulo)
  if(distancia(v.objetivo,objetivo)>.01||v.fase==='acercarse'||v.objetivo.frente!==objetivo.frente){
   v.texto='';v.decision=null
   if(!ruta('acercarse',objetivo))comparar()
  }
 }
 function paso(dt){
  if(!abierto&&!v)return
  if(!puerta.target){
   abrir(false)
   if(v)puerta.target=1
  }
  // El jugador puede seguir trabajando mientras atiende. Recalcular
  // la ruta una vez que suelta un mueble o la planta que están mirando.
  if(puerta.t<1||ctrl.moving?.kind==='large'||(ctrl.moving&&
     (ctrl.moving===caja||ctrl.moving===v?.o||ctrl.moving===v?.o.parent)))return
  if(!v){
   if(abierto&&(espera-=dt)<=0)entrar()
   return
  }
  if(revision!==ctrl.distribucion)replanificar()
  if(!v)return
  if(!v.carga&&v.fase!=='salir'){
   if(!disponible(v.o)){comparar();return}
   const p=puesto(v.o)
   if(v.decision&&(v.decision.precio!==p.precio||v.decision.id!==p.id))mirar()
  }
  v.tiempo+=dt
  v.reloj-=dt
  const {pos,actor,objetivo}=v
  let rapidez=0,inclinacion=0
  if(v.tomar>0){
   v.tomar=Math.max(0,v.tomar-dt)
   const u=v.tomar/.56
   v.o.node.position.copy(v.recogida).multiplyScalar(u*u*(3-2*u))
   v.o.node.position.y+=Math.sin(Math.PI*u)*.055
  }else if(v.ruta.length){
   const p=v.ruta[0],dist=distancia(pos,p)
   rapidez=v.carga?1.18:1.36
   const t=Math.min(1,rapidez*dt/Math.max(.0001,dist))
   pos.x+=(p.x-pos.x)*t;pos.z+=(p.z-pos.z)*t
   if(dist<=rapidez*dt+.0001)v.ruta.shift()
  }else{
   switch(v.fase){
    case 'acercarse':v.fase='observar';v.reloj=.74;break
    case 'observar':if(v.reloj<=0)mirar();break
    case 'leer':
     if(v.reloj<=0){
      const si=v.decision.compra
      v.fase='decidir';v.reloj=2.35
      decir(si?(v.decision.estado==='duda'?'Ya, me doy el gusto. ¡Me la llevo!':'Esta se viene conmigo.'):
       (v.decision.estado==='presupuesto'?'Hoy no me alcanza. Voy a dejarla.':'Por ese precio, mejor la dejo.'),si?'gusto':'caro',si?'elegida':'rechazo')
     }
     break
    case 'decidir':if(v.reloj<=0){if(v.decision.compra)recoger();else comparar()}break
    case 'irCaja':v.fase='pagar';v.reloj=1.25;break
    case 'pagar':
     if(v.reloj<=0){
      if(tienda.pagar(v.o,v.decision,v.persona.nombre)){
       const p=pesos(v.decision.precio)
       decir('¡Gracias! Ya sé dónde la voy a poner.','gusto','pagada')
       avisar(especies[v.decision.i].nombre+'  ·  Cobraste '+p)
       v.fase='despedir';v.reloj=2.3
      }else{avisar('No se pudo cobrar. Revisa el estado de la planta y su etiqueta.');restituir();salir()}
     }
     break
    case 'despedir':if(v.reloj<=0)salir();break
    case 'salir':terminar();return
   }
  }
  if(!v)return
  const siguiente=v.ruta[0]||objetivo
  const angulo=Math.atan2(siguiente.x-pos.x,siguiente.z-pos.z)
  const dif=angulo-actor.raiz.rotation.y
  actor.raiz.rotation.y+=Math.atan2(Math.sin(dif),Math.cos(dif))*(1-Math.exp(-dt*11))
  if(!v.ruta.length&&objetivo.y!=null)inclinacion=Math.atan2(1.42-objetivo.y,distancia(pos,objetivo))
  actor.animar({tiempo:v.tiempo,velocidad:rapidez,inclinacion,emocion:v.emocion,cargando:!!v.carga})
 }
 return {paso,abrir,interes,disponible,get visita(){return v},get abierto(){return abierto},get alerta(){return alerta}}
}
