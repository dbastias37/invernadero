import {contact,group,v} from '../art.js'
import {rect,overlap,touches,huellaMueble,validGround,footprint} from '../physics.js'
import {ancho,alto,fondo,piso,tipos,idBandeja,idPuesto,maxCajas,repisas,inclinacion,etapas} from './catalogo.js'
import {canastilla,carga,exhibidor} from './modelos.js'
import {hueco,vereda} from './espacio.js'
import {bandeja,listaPuesto} from './motor.js'
import {esCaja,basePila,tramo,cercana,comprobarEncaje} from './pilas.js'
export {esCaja}

// Los soportes opcionales se registran junto a las demás macetas. No se
// construye geometría hasta la primera entrega en la sucursal.
export function registrarSoportes(objects,scene){
 const crear=(id,type,w,h,d,shelves,extra)=>{
  const node=group(scene,12,0,4)
  node.visible=false;node.name=id
  objects.set(id,{id,type,w,h,d,node,ampliable:true,parent:null,level:0,shelves,...extra})
 }
 for(let i=0;i<maxCajas;i++)crear(idBandeja(i),'cosechera',ancho,alto,fondo,[
  {y:piso,w:ancho-.04,d:fondo-.04,clear:6},
  {y:alto,w:ancho,d:fondo,clear:6,borde:true}
 ],{kind:'small'})
 for(const [tipo,p] of Object.entries(tipos))crear(idPuesto(tipo),'fruteria',p.w,1.58,p.d,
  tipo==='inclinado'?repisas.map(({y})=>({y,w:ancho,d:fondo,clear:.34})):[],{kind:'large',fixed:true,puesto:tipo})
}
export const esPuesto=o=>o?.type==='fruteria'
export function nivel(h,o){
 if(h.o?.parent===o)return h.o.level
 for(let n=h.hit?.object;n&&n!==o.node;n=n.parent)if(n.userData.nivel!=null)return n.userData.nivel
 const p=o.node.worldToLocal(h.hit.point.clone())
 return o.puesto==='baldes'?(p.y>.887?2:0)+(p.x>0?1:0):p.y>.70?1:0
}
export function soportes(ctx,accion){
 const {objects,ctrl,scene}=ctx
 const feria=()=>ctx.juego.leer().vivero.feria
 const todos=[...objects.values()],cajas=todos.filter(esCaja)
 const grupo=o=>tramo(o,cajas)
 const ficha=o=>bandeja(feria(),o.id)
 const apilada=o=>esCaja(o.parent)||cajas.some(c=>c.parent===o&&c.node.visible)
 const conFruta=o=>grupo(o).some(c=>ficha(c).unidades.length)
 function encaje(o,h){
  const caja=esCaja(h.o)?h.o:esCaja(h.o?.parent)?h.o.parent:cercana(o,h,cajas)
  if(!caja)return
  const base=grupo(basePila(caja)),carga=grupo(o)
  const motivo=comprobarEncaje(base,carga,ficha)
  if(motivo)return {motivo}
  return {point:v(0,alto,0),angle:0,level:1,parent:base.at(-1),exterior:!ficha(base[0]).dentro,apiladas:base.length+carga.length}
 }
 const hijos=o=>todos.filter(a=>a.parent===o&&a.node.visible&&a!==ctrl.moving)
 const libres=o=>todos.filter(a=>a!==o&&!a.parent&&a.node.visible&&!a.prologoInactivo&&a!==ctrl.moving).map(huellaMueble)
 function entregar(o){
  if(ctx.juego.ensayo&&o.id==='cosechera-2'){o.node.position.set(-3.13,0,2.39);o.node.rotation.set(0,0,0);return}
  const resto=libres(o),agua=footprint(objects.get('agua'))
  for(let i=0;i<12;i++)for(let j=0;j<10;j++){
   const x=5.75+((j+1)%2?1:-1)*Math.ceil(j/2)*.82,z=7.9-i*.652,b=rect(x,z,ancho,fondo)
   if(touches(b,ctrl.player.x,ctrl.player.z)||!validGround(b,resto,null,agua))continue
   o.node.position.set(x,0,z);o.node.rotation.set(0,0,0);return
  }
  o.node.position.set(4.6,0,8.78)
 }
 function preparar(b){
  const o=objects.get(b.id)
  if(!o.shade)o.shade=contact(o.node,0,0,0,ancho*1.5,fondo*1.44)
  if(o.color!==b.color){
   o.caja?.removeFromParent()
   o.caja=canastilla(b.color);o.node.add(o.caja)
   o.llenar=carga(o.caja);o.color=b.color
  }
  if(!o.node.visible){
   if(b.puesto){
    const padre=objects.get(idPuesto(b.puesto)),r=repisas[b.nivel]
    o.parent=padre;o.level=b.nivel;padre.node.add(o.node)
    o.node.position.set(0,r.y,r.z);o.node.rotation.set(inclinacion,0,0)
   }else if(esPuesto(o.parent)||!o.parent&&o.node.position.x===12&&o.node.position.z===4){
    scene.add(o.node);o.parent=null;o.level=0;entregar(o)
   }
   o.node.visible=true
   o.node.updateWorldMatrix(true,true)
  }
  o.alturaCarga=o.llenar(b.unidades)
 }
 function sincronizar(){
  const f=feria()
  if(!f)return
  let guardar=false
  for(const p of Object.values(f.puestos)){
   const o=objects.get(idPuesto(p.tipo))
   if(!o.vista){
    o.vista=exhibidor(p.tipo)
    o.node.add(o.vista.g)
    o.shade=contact(o.node,0,0,0,o.w*1.49,o.d*1.45)
   }
   if(!o.node.visible||p.x!==o.node.position.x||p.z!==o.node.position.z||p.a!==o.node.rotation.y){
    o.node.position.set(p.x,0,p.z);o.node.rotation.set(0,p.a,0)
    o.node.visible=true;guardar=true
   }
   o.vista.mostrar(p.paso,Array.from({length:p.cubos?4:2},(_,i)=>listaPuesto(f,p.tipo,i)))
   o.node.updateWorldMatrix(true,true)
  }
  for(const b of f.bandejas){
   if(!objects.get(b.id).node.visible)guardar=true
   preparar(b)
  }
  if(guardar&&!ctrl.moving)ctrl.guardarDistribucion()
 }
 function libreEnVereda(o,b){
  return vereda(b)&&!touches(b,ctrl.player.x,ctrl.player.z)&&
   !ctx.barrio?.transeuntes?.some(p=>touches(b,p.x,p.z,.25))&&
   !ctrl.ajustes.reparto?.().some(r=>overlap(b,r,.22))&&!libres(o).some(r=>overlap(r,b,.025))
 }
 function especial(o,h,rayo){
  if(esCaja(o)){
   const a=encaje(o,h)
   if(a)return a.motivo?null:a
  }
  const caja=esCaja(h.o)?h.o:esCaja(h.o?.parent)?h.o.parent:null
  if(caja){
   const b=bandeja(feria(),caja.id)
   if(!b||b.unidades.length||b.puesto||apilada(caja))return null
   const otros=hijos(caja).map(t=>({x:t.node.position.x,z:t.node.position.z,r:Math.max(t.w,t.d)/2}))
   const q=hueco(o,otros,caja.node.worldToLocal(h.hit.point.clone()))
   if(!q)return null
   const base=caja.parent?.shelves[caja.level]
   if(base&&q.y+Math.max(o.h,o.alturaCultivo||0)>base.clear)return null
   return {point:v(q.x,q.y,q.z),angle:0,level:0,parent:caja}
  }
  if(esPuesto(h.o)){
   const p=feria()?.puestos[h.o.puesto]
   if(!esCaja(o)||!p||p.tipo!=='inclinado'||p.paso!==etapas.length||hijos(o).length)return null
   const i=nivel(h,h.o),r=repisas[i]
   if(hijos(h.o).some(t=>t.level===i))return null
   return {point:v(0,r.y,r.z),angle:0,pitch:inclinacion,level:i,parent:h.o}
  }
  if(!esCaja(o))return
  if(ctrl.player.x<0&&rayo.direction.y<-.2){
   const q=rayo.at(-ctx.camera.position.y/rayo.direction.y,v())
   const b=rect(q.x,q.z,o.w,o.d,ctrl.angle)
   if(q.x<0){
    if(q.distanceTo(ctx.camera.position)>3.4||!libreEnVereda(o,b))return null
    return {point:v(q.x,0,q.z),angle:b.a,level:0,parent:null,exterior:true}
   }
  }
  if(conFruta(o))return null
 }
 function confirmar(o,previo,destino){
  if(esCaja(o)){
   const puesto=destino.parent?.puesto
   return accion('apoyar',{id:o.id,puesto,nivel:destino.level,dentro:!destino.exterior&&!puesto,
    grupo:grupo(o).map(c=>c.id),apiladas:destino.apiladas}).ok
  }
  const antes=previo.parent,despues=destino.parent
  if(antes===despues)return true
  // El objeto maceta y su planta viajan juntos en el plano normal del juego.
  if(esCaja(despues)&&!accion('macetas',{id:despues.id,n:hijos(despues).length+1}).ok)return false
  if(esCaja(antes)&&!accion('macetas',{id:antes.id,n:hijos(antes).length}).ok)return false
  return true
 }
 return {sincronizar,hijos,especial,confirmar,libreEnVereda,encaje,grupo,apilada,conFruta,salir(){
  for(const o of todos)if(esPuesto(o)||esCaja(o))o.node.visible=false
 }}
}
