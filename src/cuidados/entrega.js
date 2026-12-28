import {Vector3} from 'three'
import {porClave} from '../vivero/catalogo.js'
import {enMano} from './puesto.js'

// Como en Observación, hasta apoyar la maceta su origen conserva la ficha.
// Q, guardar o cambiar de campaña nunca dejan una planta sin dueño.
export function entregaVecinal(ctx,central,ocupada){
 const util='cuidados-vecinal',b=ctx.barrio
 let mano,id
 const lleva=()=>ctx.util===util
 const accion=(texto,usar)=>({id:'entrega-vecinal',prioridad:117,texto,usar})
 const punto=new Vector3()
 function enMeson(p){
  if(!b?.listo||b.clienteId!==p.id||!b.cerca(ctx.ctrl.player,2.85))return false
  const {x,z}=b.posicion,r=ctx.ray.ray
  // Incluye cabeza, torso y maceta, aunque el mostrador tape los pies.
  r.closestPointToPoint(punto.set(x,1.18,z),punto)
  return punto.y>.65&&punto.y<1.98&&Math.hypot(punto.x-x,punto.z-z)<.64
 }
 function tomar(p){
  mano??=enMano('rescate')
  mano.actualizarRescate(p)
  if(!ctx.equipar(util,mano))return
  id=p.id
  if(!p.alta)b.mostrarRescate(id,false)
  ctx.sonido('elegir')
  ctx.avisar(p.alta?'Devuelve la maceta a '+p.nombre+' en el mesón.':'Lleva la maceta al carro y pulsa E sobre una bandeja libre.')
 }
 function entregar(p,orden,zona){
  const r=ctx.viveroAccion({tipo:'cuidar',accion:orden,id:p.id,lugar:'vecinal'})
  if(r.ok){
   if(orden==='devolver')b.devolverRescate(p)
   if(zona==='aislado')ctx.datos.cuidados.rescateCentral=p.id
   else delete ctx.datos.cuidados.rescateCentral
   ctx.guardar?.()
   ctx.equipar(null)
   id=null
  }
  ctx.avisar(r.mensaje)
  ctx.sonido(r.ok?'hoja':'error')
 }
 function actualizar(v){
  if(!id)return
  if(!lleva()||id!==(v?.visita||v?.paciente)?.id){
   if(lleva())ctx.equipar(null)
   if(v?.visita?.id===id)b.mostrarRescate(id,true)
   id=null
  }
 }
 function foco(v,zona){
  const p=v?.visita||v?.paciente
  if(!p)return
  if(lleva()&&id===p.id){
   if(v.visita&&(zona==='rescate'||zona==='aislado')){
    if(zona==='aislado'&&ocupada())return accion('Observación ocupada · Deja la maceta en Rescate, a la izquierda.')
    return accion('E · Dejar la maceta de '+p.nombre+' en '+(zona==='aislado'?'Observación':'Rescate'),()=>entregar(p,'recibir',zona))
   }
   if(p.alta&&enMeson(p))return accion('E · Devolver la planta a '+p.nombre,()=>entregar(p,'devolver'))
   if(ctx.hit()?.door)return
   return accion(p.alta?'Lleva la maceta al mesón · Q para cancelar':'E en una bandeja libre del carro · Q para cancelar')
  }
  if(v.visita&&!ctx.util&&enMeson(p))
   return accion('E · Recibir '+porClave.get(p.clave).nombre+' de '+p.nombre,()=>tomar(p))
  if(zona===(central()?'aislado':'rescate')&&p.alta){
   if(b?.clienteId!==p.id||!b.listo)return accion('Abre al público y espera a '+p.nombre+' en el mesón.')
   return accion('E · Llevar la planta de '+p.nombre+' al mesón',()=>tomar(p))
  }
 }
 return {foco,actualizar,lleva}
}
