import {estadoEnvio} from '../proveedor/reparto.js'
import {doors,house} from '../level.js'
import {alturaOjos} from '../physics.js'
import {enSala,inicioSala} from '../obras/recinto.js'
import {camino} from '../barrio/ruta.js'
import {alveolo,sector} from '../huerto/medio.js'

const nombres={pc:'Notebook',meson:'Mesón negro',almaciguero:'Almácigo',saco:'Saco de sustrato',
 'repisa-fondo':'Repisa del fondo',spray:'Pulverizador',agua:'Lavadero',pala:'Pala',
 'vitrina-1':'Vitrina 1','vitrina-2':'Vitrina 2','cajon-01':'Cajón',martillo:'Martillo',caja:'Caja registradora',mostrador:'Mostrador','isla-1':'Isla central'}
const distancia=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

// Las puertas son hitos intermedios. Una vez abiertas apuntamos al otro
// lado del umbral para que la flecha no se invierta a mitad del cruce.
export function umbral(p,q,actuadores){
 if(enSala(p.x,p.z))return {x:7.3,z:inicioSala+.08,y:1.38,nombre:'Salida al salón'}
 const sentido=q.x>p.x?1:-1
 const d=doors.find(d=>(p.x<d.x)!==(q.x<d.x)&&
  (sentido>0?p.x>=0||d.id==='calle':p.x<house.x||d.id==='servicio'))
 if(!d)return
 const abierta=actuadores[d.id].target
 const z=(d.zInicio+d.zFin)/2
 const nombre=d.id==='calle'?(sentido>0?'Entrada':'Salida a la vereda'):(sentido>0?'Puerta del invernadero':'Puerta del salón')
 const cruzar=abierta&&Math.abs(p.z-z)<(d.zFin-d.zInicio)/2-.23
 return {nombre,x:d.x+(cruzar?sentido*.8:0),z,y:1.42,puerta:d.id,abierta}
}

export function orientacion(p,q){
 const distanciaHorizontal=distancia(p,q)
 const giro=p.yaw-Math.atan2(p.x-q.x,p.z-q.z)
 const grados=Math.round(Math.atan2(Math.sin(giro),Math.cos(giro))*180/Math.PI)
 const alzar=Math.atan2((q.y??.25)-alturaOjos(p),distanciaHorizontal)-p.pitch
 const pista=Math.abs(grados)>152?'Da la vuelta':Math.abs(grados)>19?(grados>0?'Gira a la derecha':'Gira a la izquierda'):
  distanciaHorizontal>2.35||q.abierta?'Avanza':Math.abs(alzar)>.19?(alzar>0?'Sube la mirada':'Baja la mirada'):q.puerta?'Abre la puerta':'Centra la mira'
 return {grados,pista,metros:distanciaHorizontal.toFixed(1).replace('.',',')}
}

function objetivo(e,k,ctrl,objects,vivero){
 if(!k)return
 if(typeof k==='object')return Number.isFinite(k.x)&&Number.isFinite(k.z)?k:null
 const {x}=ctrl.player
 if(k==='reparto'){
  if(!e.envios.some(q=>!q.recibido&&estadoEnvio(e,q)!=='Mañana'))return
  const q=e.envios.find(q=>!q.recibido&&q.suelo)
  return q?{...q.suelo,nombre:'Caja de Q-Express'}:{x:-2.42,z:6.81,nombre:'Espera en la vereda'}
 }
 if(k==='invernadero')return x<house.x?{x:house.x+1,z:8.6}:null
 if(k==='salon')return x<0||x>=house.x?{x:6.5,z:7.5}:null
 if(k==='letrero')return {x:x<0?-.04:.04,z:e.sede==='pasaje'?7.066:7.66,y:1.4,nombre:'Letrero de la entrada'}
 const semillero=k==='semillero'
 if(semillero){
  const t=e.mundo?.huerto?.mural
  if(t)return {x:t.x,y:t.y,z:t.lado===1?.198:9.402,nombre:'Semillero'}
  k='repisa-fondo'
 }
 const o=objects.get(k)
 if(o){
  for(let a=o;a;a=a.parent)if(!a.node.visible||a===ctrl.moving||a.prologoInactivo)return
  const pos=o.node.getWorldPosition(o.node.position.clone())
  const altura=k==='repisa-fondo'?o.shelves[semillero?1:2].y+.12:o.h*.55
  return {x:pos.x,y:pos.y+altura,z:pos.z,nombre:semillero?'Semillero':nombres[k]||(o.pot?'Maceta':o.type)}
 }
 const pos=vivero.posicion(k)
 if(pos)return {...pos,nombre:alveolo(k)?'Celda '+(+k.slice(6)+1):sector(k)?'Tierra del bancal':'Maceta'}
}

export function crearRumbo(ctrl,objects,vivero){
 let anterior,proximo=0,tramo
 return function actualizar(e,grupo,pista){
  const p=ctrl.player,mano=ctrl.moving?.id
  if(ctrl.turning||ctrl.examinando||pista.plano||pista.boquilla||pista.movimiento)return
  let k=grupo?.pasos[grupo.actual]?.destino
  if(pista.ubicando&&!(p.x<0&&k?.cata))k='invernadero'
  if(e&&['spray','regadera'].includes(mano)&&(e.vivero.medio?.agua[mano]??(mano==='spray'?1000:0))===0)k='agua'
  if(mano&&mano!==k&&['martillo','pala','spray','saco'].includes(k))return
  const q=objetivo(e,k,ctrl,objects,vivero)
  if(!q)return
  const puerta=umbral(p,q,ctrl.actuators)
  const destino=puerta||q
  if(!puerta&&ctrl.hover===k&&!mano&&!pista.util)return
  // Reutilizar la ruta del público para rodear la isla del salón. No
  // ejecutar la búsqueda por fotograma ni al mover un mueble grande.
  let mirar=destino
  if(puerta&&p.x>.33&&p.x<house.x-.33&&distancia(p,puerta)>1.2&&ctrl.moving?.kind!=='large'){
   const ahora=performance.now()
   if(ahora>=proximo||anterior!==puerta.nombre||tramo&&distancia(p,tramo)<.32){
    const extremo={x:puerta.puerta==='calle'?.44:house.x-.44,z:puerta.z}
    const ruta=camino(objects,p,extremo)
    tramo=ruta.length>1? ruta.slice(0,-1).find(a=>distancia(a,p)>.32):null
    anterior=puerta.nombre;proximo=ahora+650
   }
   if(tramo)mirar=tramo
  }else tramo=null
  const guia=orientacion(p,mirar)
  if(tramo&&Math.abs(guia.grados)<=19)guia.pista='Rodea los muebles'
  return {...guia,nombre:destino.nombre,metros:distancia(p,destino).toFixed(1).replace('.',',')}
 }
}
