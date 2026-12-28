import {macetaVecinal} from '../cuidados/puesto.js'
import {prepararEntrega} from '../aereas/entrega.js'
import {obstaculos,senda,parada} from '../feria/visita.js'
import {bolsaPapel} from '../feria/modelos.js'
import {T,contact,group} from '../art.js'
import {leafRect,touches} from '../physics.js'
import {limpiar} from '../estudio/malla.js'
import {plantarVenta} from '../vitrina/index.js'
import {figura,tipo} from './figura.js'
import {frente,camino} from './ruta.js'

const {sin,cos,atan2,abs,min,max,hypot,PI,exp}=Math
const curva=x=>{const t=min(1,max(0,x));return t*t*(3-2*t)}
const girar=(actual,meta,rapidez)=>actual+atan2(sin(meta-actual),cos(meta-actual))*(1-exp(-rapidez))
const entrada={x:1.29,z:4.8},umbral={x:-.86,z:4.8}
const separacion=(a,b)=>hypot(a.x-b.x,a.z-b.z)

// Después de vender o aceptar un encargo, el vecino termina su salida
// aunque el registro de la próxima visita ya esté disponible.
export function crearBarrio(scene,building,objects,ctrl){
 const raiz=group(scene),visitas=[],reserva=new Map()
 raiz.name='Vecinos'
 let calle=[],reparto=[]
 const puerta=ctrl?.actuators?.calle||{t:0,target:0}
 let actual=null,reloj=0,automatico=false,consulta=null
 function vecino(indice,x,z,rumbo){
  const lote=reserva.get(indice)
  const f=lote?.pop()||figura(indice)
  const nodo=group(raiz,x,0,z)
  nodo.add(f.raiz)
  if(!f.sombra)f.sombra=contact(nodo,0,.003,0,.73,.53,.56)
  else nodo.add(f.sombra)
  nodo.rotation.y=rumbo
  return {indice,f,nodo,p:nodo.position}
 }
 function soltar(v){
  v.prestamo?.devolver()
  v.prestamo=null
  v.consulta=false
 }
 function devolver(v){
  soltar(v)
  if(!reserva.has(v.indice))reserva.set(v.indice,[])
  limpiar(v.f.carga)
  v.nodo.removeFromParent()
  reserva.get(v.indice).push(v.f)
  // Los visitantes pueden tener 96 identidades. No retener todos los
  // esqueletos y sus materiales en una partida larga.
  const guardados=[...reserva.values()].filter(r=>r.length)
  if(guardados.reduce((n,a)=>n+a.length,0)>5){
   const viejo=guardados[0].shift()
   viejo.sombra?.geometry.dispose()
   viejo.sombra?.material.dispose()
   viejo.liberar?.()
  }
 }
 function seguir(v,dt,x,z,angulo,vista,espera=-1,lleva=0){
  const d=hypot(x-v.p.x,z-v.p.z)
  v.nodo.rotation.y=girar(v.nodo.rotation.y,angulo,dt*8)
  v.p.set(x,0,z)
  v.f.animar(dt,reloj,d,vista,espera,lleva)
 }
 // A la altura de los árboles y las jardineras sólo se puede caminar por
 // el borde de la vereda. Dos sendas distintas frente a las vitrinas.
 const vereda=(z,carril)=>-4.24+curva((4.57-abs(z-4.8))/2.1)*(carril?2.83:1.62)
 const peatones=[
  {...vecino(12,vereda(7.65,1),7.65,PI),dir:-1,carril:1,velocidad:1.07},
  {...vecino(13,vereda(-4.9,0),-4.9,0),dir:1,carril:0,velocidad:1.31}
 ]
 function pasear(v,dt,portada){
  const {carril,dir,p}=v
  if(p.z>23||p.z< -13){
   p.z=dir>0?-13:23;p.x=vereda(p.z,carril)
   const siguiente=vecino(v.indice>=14?v.indice-2:v.indice+2,p.x,p.z,dir>0?0:PI)
   devolver(v)
   Object.assign(v,siguiente)
   return
  }
  const escaparate=carril?2.06:7.43
  const atencion=curva(1-abs(p.z-escaparate)/1.41)
  const rapidez=v.velocidad*(1-.55*atencion)
  const pendiente=(vereda(p.z+.025,carril)-vereda(p.z-.025,carril))/.05
  const z=p.z+dir*dt*rapidez/hypot(1,pendiente)
  let x=vereda(z,carril)
  if(!portada&&ctrl?.player&&abs(z-4.8)<3.2){
   const {player}=ctrl
   const espacio=curva(1-abs(player.z-z)/1.15)
   const lado=x>=player.x?1:-1
   x+=lado*max(0,.71-abs(x-player.x))*espacio
  }
  for(const otro of visitas)if(otro.p.x<0&&abs(z-4.8)<3.2){
   const espacio=curva(1-abs(otro.p.z-z)/1.06)
   const lado=carril?1:-1
   x+=lado*max(0,.66-abs(x-otro.p.x))*espacio
  }
  if(calle.length){
   for(const b of calle){
    const mitad=(Math.abs(b.cos)*b.w+Math.abs(b.sin)*b.d)/2,alto=(Math.abs(b.sin)*b.w+Math.abs(b.cos)*b.d)/2
    const borde=b.x-mitad-.39,t=curva((alto+1.55-abs(b.z-z))/1.18)
    x+=min(0,borde-x)*t
   }
  }
  // Rodear al repartidor a paso normal. Si no queda un lateral libre,
  // el cruce se hace por turnos. No desplazar al peatón hacia la calzada.
  const trabajador=reparto.find(b=>b.empleado)
  if(trabajador&&abs(z-trabajador.z)<1.85){
   const rutaLibre=u=>u>=-4.44&&u<=-.59&&!calle.some(b=>touches(b,u,z,.34))
   const lado=p.x<trabajador.x?-1:1
   const libre=[lado,-lado].map(d=>trabajador.x+d*1.22).find(rutaLibre)
   if(libre!=null&&abs(x-trabajador.x)<1.22){
    const m=curva((1.85-abs(z-trabajador.z))/1.1)
    x+=(libre-x)*m
   }
   x=p.x+max(-dt*1.6,min(dt*1.6,x-p.x))
   if(reparto.some(b=>b.empleado&&touches(b,x,z,.32)&&!touches(b,p.x,p.z,.3))){
    seguir(v,dt,x,p.z,v.nodo.rotation.y,0);return
   }
  }
  seguir(v,dt,x,z,atan2(dir*pendiente,dir)+dir*.64*atencion,dir*.54*atencion)
 }
 function cargarRescate(v,p){
  limpiar(v.f.carga)
  v.conPlanta=!!p
  if(p)v.f.carga.add(macetaVecinal(p))
  v.f.carga.visible=!!p
 }
 function recibir(cliente,visitaVecinal){
  const indice=cliente.npc??tipo(cliente.nombre)
  const anterior=visitas.find(w=>w.cliente.nombre===cliente.nombre)
  // Si la tienda acaba de reabrir, la misma persona puede darse vuelta.
  // No reaparece junto a su propia figura en la vereda.
  if(anterior?.venta||anterior&&(anterior.cliente.rescate||cliente.rescate))return
  const lado=visitas.at(-1)?.lado??(indice%2?1:-1)
  const v=anterior??vecino(indice,calle.length?-4.21:-1.98,4.8+lado*(calle.length?4.32:2.55),lado>0?PI:0)
  soltar(v)
  const destino=frente(objects),ruta=[]
  const afuera=v.p.x<umbral.x
  const visita=!cliente.feria&&!cliente.rescate&&consulta?.(cliente)
  if(afuera&&calle.length){
   const puesto=parada(objects,cliente)||(visita?.x<0&&!cliente.retira?{x:visita.x,z:visita.z,visita}:null)
   if(puesto)ruta.push(...senda(calle,v.p,puesto))
   ruta.push(...senda(calle,ruta.at(-1)||v.p,umbral))
  }else if(afuera){
   const s=v.p.z<4.8?-1:1
   if(abs(v.p.z-4.8)>4.31)ruta.push({x:-4.23,z:4.8+s*4.31})
   if(abs(v.p.z-4.8)>2.7)ruta.push({x:-2.1,z:4.8+s*2.64})
   if(abs(v.p.z-4.8)>.64)ruta.push({x:-1.74,z:4.8+s*.64})
   ruta.push(umbral)
  }
  if(afuera||(v.p.x<entrada.x&&abs(v.p.z-4.8)<.2))ruta.push(entrada)
  const desde=ruta.at(-1)??v.p
  if(visita&&visita.x>=0&&!cliente.retira){
   const ida=camino(objects,desde,visita),punto=ida.at(-1)
   if(punto&&separacion(punto,visita)<.36){
    ida[ida.length-1]={...punto,visita}
    v.consulta=!!visita.recoger
    ruta.push(...ida)
   }
  }
  ruta.push(...camino(objects,ruta.at(-1)??v.p,destino))
  Object.assign(v,{cliente,destino,lado,espera:-1,venta:false,salida:false,mirando:null,demora:0,ruta})
  if(cliente.rescate)cargarRescate(v,visitaVecinal)
  if(!anterior)visitas.push(v)
  actual=v
 }
 function retirar(v){
  const ida=[]
  if(v.prestamo){
   const estante=v.prestamo.estante()
   const caminoEstante=estante&&camino(objects,v.p,estante)
   if(caminoEstante?.length&&separacion(caminoEstante.at(-1),estante)<.36){
    caminoEstante[caminoEstante.length-1]={...caminoEstante.at(-1),devolucion:estante}
    ida.push(...caminoEstante)
   }else soltar(v)
  }
  v.salida=true;v.mirando=null
  v.demora=v.venta?.78:.32
  v.espera=-1
  const p=ida.at(-1)||v.p,lado=v.lado
  if(calle.length){
   const borde={x:-4.24,z:4.8-lado*4.31}
   v.ruta=[...ida,...(p.x>.33?camino(objects,p,entrada):[]),...(p.x>umbral.x?[umbral]:[]),
    ...senda(calle,p.x>umbral.x?umbral:p,borde),{x:-4.24,z:4.8-lado*15}]
   return
  }
  v.ruta=[...ida,
   ...(p.x>entrada.x||(p.x>.33&&abs(p.z-4.8)>.2)?camino(objects,p,entrada):[]),
   ...(p.x>umbral.x?[umbral]:[]),
   {x:-1.81,z:4.8-lado*.73},{x:-2.1,z:4.8-lado*2.64},
   {x:-4.23,z:4.8-lado*4.31},{x:-4.23,z:4.8-lado*15}
  ]
 }
 function mover(v,dt,portada){
  const {p,ruta,venta}=v
  let x=p.x,z=p.z,rumbo=v.nodo.rotation.y,vista=0
  if(v.demora>0){
   v.demora=max(0,v.demora-dt)
   if(v.mirando){
    rumbo=v.mirando.angulo
    vista=.15*sin(reloj*2)
    if(v.mirando.recoger&&v.consulta&&!v.prestamo&&v.demora<=.48){
     v.prestamo=v.mirando.recoger(v.f.carga,p)
     v.consulta=!!v.prestamo
     if(v.prestamo)v.f.carga.visible=true
    }
    if(!v.demora){
     if(v.mirando.devolver)soltar(v)
     v.mirando=null
    }
   }
  }
  else if(ruta.length){
   const proximo=ruta[0],d=separacion(p,proximo)
   const giro=atan2(proximo.x-x,proximo.z-z)
   rumbo=giro
   const giroSuave=.38+.62*max(0,cos(giro-v.nodo.rotation.y))
   const velocidad=(venta?1.21:1.43)*giroSuave
   const paso=min(d,velocidad*dt)
   // El primer vecino tiene prioridad en el vano. No se cruzan dos cuerpos
   // entre las mismas hojas ni se atraviesa la puerta antes de abrirse.
   const cruce=p.x>-.53&&p.x<1.39&&abs(p.z-4.8)<.88&&puerta.t<.77
   const turno=!v.salida&&x<-.56&&x> -1.78&&visitas.some(w=>w!==v&&w.p.x> -1.23)
   const ceder=reparto.some(b=>b.empleado&&touches(b,x+paso*sin(giro),z+paso*cos(giro),.48))
   if(!cruce&&!turno&&!ceder){
    x+=paso*sin(giro);z+=paso*cos(giro)
    if(d<=paso+.001){
     ruta.shift()
     if(proximo.devolucion){
      v.mirando={angulo:proximo.devolucion.angulo,devolver:true}
      v.demora=.5
     }else if(proximo.visita){
      v.mirando=proximo.visita
      v.demora=2.7
     }
    }
   }
   vista=sin(reloj*1.4)*.18
  }else if(!v.salida){
   v.espera=v.espera<0?0:v.espera+dt
   rumbo=v.destino.angulo
   if(!portada&&ctrl?.player){
    const a=atan2(ctrl.player.x-x,ctrl.player.z-z)-rumbo
    vista=max(-.63,min(.63,atan2(sin(a),cos(a))))
   }
   const destino=frente(objects)
   if(separacion(v.destino,destino)>.18||abs(destino.angulo-rumbo)>.12){
    v.destino=destino
    v.ruta=camino(objects,p,destino)
    v.espera=-1
   }
  }
  v.mirada=girar(v.mirada||0,vista,dt*5)
  const lleva=v.conPlanta||v.prestamo?1:venta?curva(1-(v.demora||0)/.78):
   v.mirando?.recoger&&v.consulta?curva((1-v.demora)/.5):0
  seguir(v,dt,x,z,rumbo,v.mirada,v.espera,lleva)
  v.prestamo?.paso(dt)
  if(venta)v.f.carga.visible=lleva>.62
 }
 function animarPuerta(dt,portada){
  if(ctrl?.ajustes?.esperaAmiga&&!portada){automatico=false;return}
  const libre=visitas.every(v=>v.p.x< -1.11||v.p.x>1.73||abs(v.p.z-4.8)>.88)
  if(!libre&&!puerta.target){
   puerta.target=1
   automatico=true
  }else if(libre&&automatico&&(portada||!ctrl?.player||separacion(ctrl.player,{x:.42,z:4.8})>1.25)){
   puerta.target=0
   automatico=false
  }
  // En portada el controlador del jugador está suspendido. Se usa la
  // misma curva y el mismo actuador al regresar a primera persona.
  if((portada||!ctrl)&&puerta.t!==puerta.target){
   puerta.t+=Math.sign(puerta.target-puerta.t)*min(abs(puerta.target-puerta.t),dt*2.1)
   for(const hoja of building.leaves)if(hoja.door==='calle'){
    hoja.rect=leafRect(hoja,puerta.t)
    hoja.pivot.rotation.y=hoja.rect.a
    hoja.pivot.updateMatrixWorld(true)
   }
  }
 }
 function paso(segundos,{abierta,cliente,vivero,portada=false}={}){
  const dt=max(0,min(.2,segundos))
  reloj+=dt
  reparto=portada?[]:ctrl?.ajustes?.reparto?.()||[]
  calle=portada?[]:[...obstaculos(objects),...reparto.filter(b=>b.baja)]
  for(const p of peatones)pasear(p,dt,portada)
  if(actual&&(!abierta||!cliente||cliente.id!==actual.cliente.id)){
   retirar(actual)
   actual=null
  }
  if(abierta&&cliente&&!actual)recibir(cliente,vivero?.vecinal?.visita)
  animarPuerta(dt,portada)
  for(let i=visitas.length-1;i>=0;i--){
   const v=visitas[i]
   mover(v,dt,portada)
   if(v.salida&&!v.ruta.length){
    devolver(v)
    visitas.splice(i,1)
   }
  }
 }
 function venta(especie,id){
  if(!actual||actual.venta)return
  soltar(actual)
  const compra=id?.aerea?prepararEntrega(id.aerea):id?.feria?bolsaPapel(Array.from({length:Math.min(4,id.cantidad)},()=>({clave:id.clave,vida:1,gramos:id.gramos})),id.gramos,id.total):plantarVenta(especie??actual.cliente.especie??'lavandula_angustifolia',id??actual.cliente.id)
  if(compra)actual.f.carga.add(compra)
  actual.venta=true
  actual.f.carga.visible=false
 }
 return {
  despedir(){
   for(const v of visitas)devolver(v)
   visitas.length=0;actual=null;automatico=false
  },
  paso,venta,mostrar(valor){raiz.visible=valor},
  // La sombra de contacto ya sigue los pies. Excluir del mapa fijo a
  // los peatones y a sus compras para no dejar siluetas en la vereda.
  sombrasFijas(dibujar){
   const moviles=[]
   raiz.traverseVisible(o=>{if(o.castShadow){moviles.push(o);o.castShadow=false}})
   try{dibujar()}finally{for(const o of moviles)o.castShadow=true}
  },
  mirarVitrina(fn){
   consulta=fn
   if(!fn)for(const v of visitas)soltar(v)
  },
  soltarMaceta(){if(actual)soltar(actual)},
  // Q devuelve la maceta a su último apoyo sin reconstruirla en cada paso.
  mostrarRescate(id,visible){
   if(actual?.cliente.id!==id||!actual.cliente.rescate)return
   actual.conPlanta=actual.f.carga.visible=visible
  },
  devolverRescate(p){
   if(actual?.cliente.id===p.id&&actual.cliente.rescate)cargarRescate(actual,p)
  },
  get enConsulta(){return !!actual?.consulta},
  get maceta(){return actual?.prestamo},
  get mirando(){return actual?.mirando},
  get listo(){return !!actual&&actual.espera>=0},
  get transeuntes(){return [...peatones,...visitas].map(v=>v.p)},
  get visitantes(){return visitas.map(v=>v.p)},
  get posicion(){return actual?.p??null},
  get clienteId(){return actual?.cliente.id??null},
  cerca(player,radio=2.65){return !!actual&&actual.espera>=0&&separacion(player,actual.p)<=radio}
 }
}
