import {T,group,cyl,ring,clay,ivory} from '../art.js'
import {enMano,accesorio} from './puesto.js'

// El cultivo conserva el id, la celda y el sustrato. El registro solo cambia
// al apoyar. Cancelar el traslado devuelve el ejemplar al último apoyo.
export function observacion(ctx,puesto){
 const bandeja=group(puesto.raiz,0,.745,.241)
 cyl(bandeja,clay,0,.044,0,.089,.088,.074)
 ring(bandeja,ivory,0,.089,0,.09,.007)
 cyl(bandeja,0x65412b,0,.09,0,.087,.006)
 const capucha=accesorio('aro');capucha.position.y=.175;bandeja.add(capucha)
 const mano=enMano('aro'),aro=mano.children[0]
 cyl(mano,0x66442f,0,-.074,-.105,.078,.052,.057).rotation.z=.07
 const clave='cuidados-traslado'
 let oculto,tejido,lleva=null,t=0,fin=false
 const registro=()=>ctx.datos.cuidados
 const planta=ref=>{
  if(!ref)return
  const p=ctx.juego.leer().vivero.plantas[ref.lugar]
  if(p?.id===ref.id&&(p.cuidados?.barrera||ref.alta))return p
 }
 const enMesa=()=>planta(registro().observacion)
 const enManoAhora=()=>ctx.util===clave&&planta(lleva)
 const enTraslado=p=>p.id===(enManoAhora()||enMesa())?.id
 const origen=p=>{
  const v=ctx.vivero.mundo?.vistos?.get(p.lugar)
  return v?.ejemplares?.get(p.id)||v?.g?.children[1]
 }
 function limpiar(){
  if(oculto)oculto.visible=true
  oculto=null;tejido?.removeFromParent();tejido=null
  bandeja.visible=false
 }
 function actualizar(){
  if(ctx.util!==clave)lleva=null
  const p=enManoAhora()||enMesa()
  if(!p){if(registro().observacion)delete registro().observacion;limpiar();return}
  const a=origen(p)
  if(!a){limpiar();return}
  if(a!==oculto){
   limpiar()
   oculto=a
   tejido=a.clone(true)
   const tam=new T.Box3().setFromObject(tejido).getSize(new T.Vector3())
   tejido.scale.multiplyScalar(Math.min(1,.244/Math.max(.001,tam.x,tam.z),.39/Math.max(.001,tam.y)))
   tejido.traverse(o=>{o.raycast=()=>{}})
  }
  oculto.visible=false
  bandeja.visible=!lleva
  aro.visible=capucha.visible=!!p.cuidados.barrera
  const base=lleva?mano:bandeja
  if(tejido.parent!==base){
   base.add(tejido)
   tejido.position.set(0,lleva?-.062:.095,lleva?-.105:0)
  }
 }
 function alta(id){
  const ref=registro().observacion
  if(ref?.id!==id)return
  ref.alta=true
  ctx.guardar()
  ctx.avisar('Anillo retirado · Levanta la planta y devuélvela a '+ctx.vivero.lugares.nombre(ref.lugar)+'.')
 }
 function mover(p,subir){
  const mesa=!!enMesa(),ref={id:p.id,lugar:p.lugar,alta:!p.cuidados.barrera}
  const texto=subir?mesa?'Levantar para devolver a '+ctx.vivero.lugares.nombre(p.lugar):'Llevar la planta aislada a Observación':
   mesa?'Devolver a su lugar':'Apoyar la planta en Observación'
  return {id:'traslado-aislado-'+p.id+'-'+subir,texto:(subir?'Arrastra ↑ · ':'Arrastra ↓ · ')+texto,
   fijar:true,prioridad:89,movimiento:subir?'arriba':'abajo',progreso:t,soltar(){fin=false;t=0},
   gesto({dy}){
    if(fin)return
    t=Math.min(1,Math.max(0,t+(subir?-dy:dy)/69))
    if(t<1||!planta(ref))return
    fin=true
    if(subir){
     if(!ctx.equipar(clave,mano))return
     lleva=ref
    }else{
     if(mesa){
      delete registro().observacion
      ctx.avisar('La planta volvió a su lugar.')
     }else{
      registro().observacion=ref
      ctx.avisar('En Observación · Haz clic en la planta para verla de cerca.')
     }
     lleva=null;ctx.equipar(null);ctx.guardar()
    }
    actualizar();ctx.sonido('hoja')
   }}
 }
 const pista=texto=>({texto,prioridad:89})
 function foco(zona,k,h,atender,central){
  const mesa=enMesa(),viaje=enManoAhora(),p=ctx.juego.leer().vivero.plantas[k]
  if(viaje){
   if(mesa)return k===mesa.lugar?mover(mesa,false):pista('Vuelve a '+ctx.vivero.lugares.nombre(mesa.lugar)+' · Q para cancelar')
   return zona==='aislado'&&!central?mover(viaje,false):pista('Lleva la planta a la bandeja central del carro · Q para cancelar')
  }
  if(zona==='aislado'){
   if(central)return
   if(!mesa)return pista('Observación libre · Levanta una planta aislada con la mano libre.')
   if(!mesa.cuidados.barrera)return h?pista('Q · Deja la herramienta para devolver la planta'):mover(mesa,true)
   return atender(mesa)
  }
  if(mesa&&k===mesa.lugar)return pista('Lugar reservado · La planta está en Observación.')
  if(!zona&&(!h||h==='aro')&&p?.cuidados?.barrera&&p.cuidados.foco&&!p.acompanante&&origen(p)){
   if(mesa||central)return pista('Observación ocupada · Usa el rociador aquí mismo.')
   return mover(p,true)
  }
 }
 return {actualizar,foco,limpiar,enTraslado,enMesa,alta,capucha}
}
