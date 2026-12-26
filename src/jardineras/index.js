import * as T from 'three'
import {macetas as recambios} from '../aereas/catalogo.js'
import {limpiar,v} from '../estudio/malla.js'
import {caja} from '../estudio/taller.js'
import {porClave} from '../vivero/catalogo.js'
import {touches} from '../physics.js'
import {anclaje,sitio} from './trama.js'
import {crearLecho} from './lecho.js'
import {contenido} from './sustrato.js'
import {modelo} from './modelos.js'
import {reservada} from './motor.js'
import {huella,valido} from './espacio.js'
import {impedimento} from '../poda/estado.js'
import {factorRaiz,lugar,macetas,paneles,plazas,producto} from './catalogo.js'

const paquete='bolsa-jardinera'
const quitar=g=>{if(g){g.removeFromParent();limpiar(g)}}
const colocar=(g,p)=>{g.position.set(p.x,0,p.z);g.rotation.y=p.a;g.updateMatrixWorld(true)}
const accion=(texto,usar,prioridad=132)=>({id:'jardinera',texto,usar,prioridad})
export function crearJardineras(ctx){
 const {objects,scene,ctrl,vivero,renderer}=ctx,espacios=vivero.lugares.espacios
 const s=()=>ctx.juego.leer().vivero,lista=()=>s().jardineras||[]
 const leer=id=>lista().find(f=>f.id===id)
 const acuerdo=()=>ctx.juego.leer().mercado?.acuerdo?.lote||[]
 const activos=new Map(),entregas=new Map()
 let ultima,vista,traslado,marca
 function borrar(a){
  for(const k of a.claves){
   objects.get(k)?.node.removeFromParent()
   objects.delete(k);espacios.delete(k)
  }
  objects.delete(a.o.id);a.retirar()
  quitar(a.g);activos.delete(a.id)
 }
 function instalar(f,firma,previos){
  const a=modelo(f),m=macetas[f.maceta],p=paneles[f.panel]
  const o={id:'jardinera-'+f.id,jardin:f.id,node:a.g,w:1,d:.56,h:(m?.h||0)+(p?p.alto+.15:0),
   kind:'large',type:'jardinera',fixed:true,shelves:[]}
  scene.add(a.g);objects.set(o.id,o)
  const retirar=ctrl.registrarAccesorio(o)
  Object.assign(a,{id:f.id,o,firma,retirar,claves:plazas(f)})
  activos.set(f.id,a)
  a.panel.userData.panel=true
  a.slots.forEach((slot,j)=>{
   const k=lugar(f,j),t=sitio(f,j),node=previos.get(k)||new T.Group()
   const vaso={node,id:k,jardin:f.id,plaza:j,pot:'jardinera',parent:o,level:0,kind:'small',type:'jardinera',
    fixed:true,w:t.r*2,d:t.r*2,h:t.h+.013,bodyH:t.h+.013,shelves:[],aerea:j>=3}
   slot.userData.part=k;node.userData.part=k
   slot.add(node);objects.set(k,vaso)
   espacios.set(k,{o:vaso,x:0,y:t.h,z:0,r:t.r,n:j+1,radio:t.radio,base:t.base,ancla:anclaje(f,j)})
  })
  if(m){
   // La malla continua conserva el destino individual del riego y la siembra.
   o.parteEn=hit=>{
    if(hit.object!==a.fondo&&hit.object!==a.lecho?.suelo)return
    const {x}=a.g.worldToLocal(hit.point.clone())
    return objects.get(a.claves[x<-.149?0:x>.149?2:1])
   }
  }
  colocar(a.g,f.pos)
 }
 function actualizarTierra(gesto){
  const estado=s()
  for(const a of activos.values()){
   if(!a.fondo)continue
   const plano=gesto?.id.startsWith('alisar-jardin-'+a.id+'-')?gesto.fraccion:0
   if(estado===a.ultimoSuelo&&plano===a.plano)continue
   a.ultimoSuelo=estado;a.plano=plano
   const f=leer(a.id)
   if(!f)continue
   const {ml,origen,llano}=contenido(estado,f)
   if(!ml&&!a.lecho)continue
   a.lecho??=crearLecho(a.g,f)
   const agua=a.claves.slice(0,3).map(k=>estado.plantas[k]?.agua??estado.medio?.suelos[k]?.agua??0)
   a.lecho.pintar(ml,origen,llano?1:plano,agua)
  }
 }
 function sincronizar(){
  if(ultima===s())return
  ultima=s()
  const previos=new Map(),altas=[]
  for(const f of lista()){
   if(!f.pos)continue
   const a=activos.get(f.id),firma=[f.maceta,f.panel,f.soporte,...f.vasos].join('/')
   if(a?.firma===firma){
    if(a.g.position.x!==f.pos.x||a.g.position.z!==f.pos.z||a.g.rotation.y!==f.pos.a){
     colocar(a.g,f.pos);renderer.shadowMap.needsUpdate=true
    }
   }else altas.push({f,firma})
  }
  // Mantener los nodos de suelo, etiqueta y planta al añadir o quitar el respaldo.
  for(const a of activos.values())if(!leer(a.id)?.pos||altas.some(b=>b.f.id===a.id)){
   for(const k of a.claves)previos.set(k,objects.get(k).node)
   borrar(a)
  }
  for(const {f,firma} of altas)instalar(f,firma,previos)
  if(altas.length||previos.size){vivero.mundo.sincronizar(s());renderer.shadowMap.needsUpdate=true}
 }
 function soltar(){
  if(vista&&ctx.util!==vista.util){
   quitar(vista.g);vista=null
  }
  if(traslado&&ctx.util!==paquete){quitar(traslado.bulto);traslado=null}
  for(const [k,g]of entregas)if(!acuerdo().some(p=>p.lugar===k)){quitar(g);entregas.delete(k)}
  for(const a of activos.values())a.g.visible=vista?.id!==a.id&&traslado?.id!==a.id&&!a.claves.some(k=>entregas.has(k))
 }
 function ejecutar(f,orden,conservar=false){
  const r=ctx.viveroAccion({tipo:'jardin',unidad:f.id,...orden})
  ctx.avisar(r.mensaje);ctx.sonido(r.ok?'hoja':'error')
  if(r.ok){
   if(!conservar)ctx.equipar(null)
   sincronizar();soltar();ctx.guardar()
  }
 }
 function empezar(f){
  const util='instalar-jardin-'+f.id
  if(!ctx.equipar(util))return
  soltar()
  const {g}=modelo(f)
  if(f.maceta!=null){
   const {ml,origen,llano}=contenido(s(),f)
   if(ml)crearLecho(g,f).pintar(ml,origen,+llano)
  }
  g.traverse(o=>{if(o.isMesh){
   o.material.transparent=true;o.material.opacity=.52;o.material.depthWrite=false;o.castShadow=false
  }})
  const pie=caja(g,0xacffbb,0,.009,0,1,.016,.56)
  caja(g,0xffefc9,0,.014,.296,.16,.01,.024)
  scene.add(g)
  vista={g,pie,id:f.id,util,a:f.pos?.a??Math.round(ctrl.player.yaw*2/Math.PI)*Math.PI/2}
  soltar()
 }
 function ubicar(h){
  const f=leer(vista.id),d=leer(h?.o?.jardin)
  if(d&&d!==f&&(d.panel==null&&f.maceta==null||d.maceta==null&&f.panel==null)){
   colocar(vista.g,d.pos);vista.pie.material.color.set(0x95f9cc)
   return accion('E · Acoplar al conjunto · Q Cancelar',()=>ejecutar(f,{accion:'unir',otra:d.id}))
  }
  const rayo=ctx.ray.ray
  const q=rayo.at(Math.min(3.25,rayo.origin.y/Math.max(.2,-rayo.direction.y)),v())
  const pos={x:Math.round(q.x*20)/20,z:Math.round(q.z*20)/20,a:vista.a}
  const b=huella(pos),mismoLado=x=>x<0?0:x<8.4?1:2
  const libre=mismoLado(ctrl.player.x)===mismoLado(pos.x)&&!touches(b,ctrl.player.x,ctrl.player.z,.32)&&
   !ctx.barrio?.transeuntes?.some(t=>touches(b,t.x,t.z,.27))&&
   valido(s(),f,pos,[...ctrl.obstaculos(),...(ctrl.ajustes.reparto?.()||[])])
  colocar(vista.g,pos);vista.pie.material.color.set(libre?0x77f597:0xff6454)
  return accion((libre?'E · Instalar aquí':'Busca un lugar libre en el piso')+' · R Girar · Q Cancelar',
   ()=>{if(libre)ejecutar(f,{accion:'colocar',sitio:pos})})
 }
 function herramientas(){
  const items=[]
  for(const f of lista())if(!f.pos){
   const nombre=producto(f.maceta,f.panel).nombre
   items.push(['instalar-jardin-'+f.id,nombre,'jardinera',()=>empezar(f)])
  }
  for(const [i,n] of Object.entries(s().recambios||{}))if(n>0){
   const id='recambio-'+i
   items.push([id,recambios[i].nombre+' × '+n+' · Colgar','colgante',()=>ctx.equipar(id)])
  }
  return items
 }
 // La reserva usa un bulto de transporte. El conjunto completo permanece
 // vinculado a su posición hasta cobrar y reaparece si se cancela el trato.
 function bulto(){
  const g=new T.Group()
  caja(g,0xba8959,0,.09,0,.39,.18,.19,.007)
  for(const x of [-.12,.12])caja(g,0x375f4a,x,.09,0,.019,.184,.194,.002)
  caja(g,0xffefd0,0,.183,0,.134,.004,.085)
  for(let j=0;j<4;j++)caja(g,0x493f37,0,.186,-.025+j*.015,.088,.001,.003)
  return g
 }
 function empacar(f,k){
  const g=bulto()
  g.position.set(.07,-.31,-.61);g.rotation.x=.21
  if(ctx.equipar(paquete,g)){traslado={id:f.id,k,bulto:g};soltar()}
 }
 function depositar(){
  const g=bulto()
  objects.get('mostrador').node.add(g)
  g.position.set(.08,1.046,-.32+entregas.size*.26)
  g.rotation.y=Math.PI/2
  entregas.set(traslado.k,g);ctx.equipar(null);soltar();ctx.sonido('hoja')
 }
 function foco(){
  if(marca)marca.visible=false
  if(ctrl.moving||ctx.enModal)return
  const h=ctx.hit(),o=h?.o,k=o?.id
  if(vista&&ctx.util===vista.util)return ubicar(h)
  if(traslado&&ctx.util===paquete){
   const caja=k==='mostrador'||k==='caja'
   return accion(caja?'E · Dejar conjunto en el mostrador':'Lleva la jardinera al mostrador · Q Devolver',()=>{if(caja)depositar()})
  }
  const f=leer(o?.jardin)
  if(ctx.util?.startsWith('recambio-')){
   const i=Number(ctx.util.slice(9))
   if(!f||f.panel==null)return accion('Apunta al panel para colgar la maceta · Q Cancelar')
   const local=activos.get(f.id).g.worldToLocal(h.hit.point.clone())
   let gancho=local.x<0?0:1
   if(f.vasos[gancho]!=null)gancho=1-gancho
   if(f.vasos[gancho]!=null)return accion('Ambos ganchos están ocupados.')
   return accion('E · Colgar '+recambios[i].nombre+(gancho?' a la derecha':' a la izquierda'),()=>ejecutar(f,{accion:'colgar',gancho,i}))
  }
  if(!f||!h.hit||h.hit.distance>2.86)return
  const p=s().plantas[k],a=activos.get(f.id)
  if(reservada(f,acuerdo())){
   const venta=acuerdo().find(q=>a.claves.includes(q.lugar))
   return accion('E · Preparar jardinera completa para el mostrador',()=>empacar(f,venta.lugar))
  }
  if(ctx.util==='tijeras'&&p){
   const guia=vivero.mundo.vistos.get(k)?.guia
   if(!guia)return
   const bloqueo=impedimento(p)
   if(bloqueo||p.cuarentena)return accion(bloqueo||'Completa el aislamiento antes de podar.',()=>{},146)
   const corte=guia.corte(h.hit)
   if(!corte)return accion('Apunta a un tramo de la enredadera.',()=>{},146)
   if(!marca){
    marca=new T.Mesh(new T.SphereGeometry(.012,12,8),new T.MeshBasicMaterial({color:0xffd272}))
    scene.add(marca)
   }
   marca.position.copy(h.hit.point);marca.visible=true
   return accion('E · Cortar guía '+(corte.rama+1)+' de '+porClave.get(p.clave).nombre+' · Q Salir',()=>ejecutar(f,{accion:'podar',lugar:k,id:p.id,...corte},true),146)
  }
  if(ctx.util)return
  if(o===a.o){
   const nombre=producto(f.maceta,f.panel).nombre
   return accion(nombre+' · E Mover'+(f.maceta!=null&&f.panel!=null?' · R Separar panel':f.panel!=null?' · Recambios en Aéreas':' · 3 espacios'),()=>empezar(f),57)
  }
  if(o.plaza>=3&&!p&&!s().medio?.suelos[k])return accion('Usa el saco para llenar · R Descolgar · E Mover panel',()=>empezar(f),46)
  if(p){
   const espacio=factorRaiz(s(),k)
   const raiz=espacio<1?' · Raíces compartidas · Ritmo '+Math.round(espacio*100)+' %':''
   return accion(porClave.get(p.clave).nombre+' · '+Math.round(p.agua)+' %'+raiz+' · E Mover'+(p.edad>=5?' · T Precio del conjunto':''),()=>empezar(f),p.precio?47:52)
  }
  const t=s().medio?.suelos[k]
  const pista=t?.llano?'Listo para plantar':o.plaza<3?'Llena la jardinera con el saco':'Llena con sustrato'
  return accion('Espacio '+(o.plaza+1)+' · '+pista+' · E Mover',()=>empezar(f),37)
 }
 function tecla(k){
  if(k!=='KeyR'||ctrl.moving||ctx.enModal)return false
  if(vista){vista.a+=Math.PI/4;return true}
  if(ctx.util)return false
  const o=ctx.hit()?.o,f=leer(o?.jardin)
  if(!f||reservada(f,acuerdo()))return false
  if(o.plaza>=3&&!s().plantas[o.id]&&!s().medio?.suelos[o.id]){
   ejecutar(f,{accion:'descolgar',gancho:o.plaza-3});return true
  }
  if(o===activos.get(f.id)?.o&&f.panel!=null&&f.maceta!=null){
   ejecutar(f,{accion:'separar'});return true
  }
  return false
 }
 return {herramientas,tecla,foco,actualizarTierra,
  alturaTierra:o=>activos.get(o.jardin)?.lecho?.altura(o.plaza),
  depositada:k=>entregas.has(k),
  iniciar(){ultima=null;sincronizar()},
  paso(){
   sincronizar()
   if(traslado&&!acuerdo().some(p=>p.lugar===traslado.k))ctx.equipar(null)
   soltar()
  },
  salir(){
   soltar();quitar(marca);marca=null
   for(const g of entregas.values())quitar(g)
   entregas.clear()
   for(const a of activos.values())borrar(a)
   ultima=null
  }}
}
