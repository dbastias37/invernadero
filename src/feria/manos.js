import {T,group} from '../art.js'
import {mano20} from '../qx/manos.js'
import {under,cradle} from '../grip.js'
import {fruta,bolsaPapel} from './modelos.js'
import {firmaFruta} from './cosecha2.js'
import {limpiar} from '../estudio/malla.js'

export const bolsa='bolsa-feria',pieza='pieza-feria'
export function manosFeria(ctx){
 const enMano=new T.Group(),carga=group(enMano)
 let vista='',manos,paquete,firma='',seleccion=null,oculta=null
 function liberar(){
  if(oculta){oculta.visible=true;oculta.parent?.actualizarApoyo?.()}
  oculta=null;seleccion=null;vista=''
 }
 function ocultar(){
  const origen=ctx.objects.get(seleccion.id||'feria-'+seleccion.puesto)
  origen?.node.traverse(o=>{if(o.userData.unidad===seleccion.unidad){o.visible=false;oculta=o;o.parent?.actualizarApoyo?.()}})
 }
 function postura(esBolsa){
  manos??=[-1,1].map(lado=>{
   const mano=mano20({mirror:lado===-1,largo:.32})
   enMano.add(mano.root)
   return mano
  })
  for(const [i,h] of manos.entries()){
   const lado=i*2-1
   h.root.visible=esBolsa||i===1
   if(esBolsa){
    h.root.position.set(lado*.105,.004,.018)
    h.update({...under(.018),arm:[.28,-.22,1]})
   }else{
    const {x,p}=cradle({w:.124,type:'cacao'})
    h.root.position.set(x,.047,0)
    h.update(p)
   }
  }
 }
 function retirar(){
  if(paquete){paquete.removeFromParent();limpiar(paquete);paquete=null}
  firma=''
 }
 function mostrarUnidad(u){
  const clave=firmaFruta(u)
  if(vista===clave)return
  vista=clave
  carga.clear().add(fruta(u))
 }
 function tomar(u,desde){
  liberar();seleccion={...desde,unidad:u.id};ocultar()
  mostrarUnidad(u);postura(false)
  ctx.equipar(pieza,enMano)
  ctx.avisar('E · Dejar en una bandeja o balde · Q para devolver')
 }
 function llevar(){
  postura(true)
  ctx.equipar(bolsa,enMano)
  actualizar()
 }
 function actualizar(){
  if(ctx.util!==pieza&&seleccion)liberar()
  if(seleccion&&!oculta?.parent)ocultar()
  const feria=ctx.juego.leer().vivero.feria,a=feria?.bolsa
  if(seleccion){
   const {id,puesto,nivel,unidad}=seleccion
   const lista=id?feria?.bandejas.find(b=>b.id===id)?.unidades:feria?.puestos[puesto]?.cubos?.[nivel]
   const actual=lista?.find(u=>u.id===unidad)
   if(actual)mostrarUnidad(actual)
  }
  const esBolsa=ctx.util===bolsa
  ctx.ctrl.ajustes.llevaBolsa=esBolsa
  const mesa=ctx.cosechas.mesa
  mesa.lecturaBolsa=!esBolsa&&a?.peso?a.peso:0
  if(!a){
   retirar()
   if(esBolsa)ctx.equipar(null)
  }else{
   const clave=a.unidades.map(u=>u.id+':'+firmaFruta(u)).join('/')+'-'+a.total
   if(clave!==firma){
    retirar();firma=clave;paquete=bolsaPapel(a.unidades,a.peso,a.total)
    paquete.name='Bolsa de papel'
   }
   if(esBolsa){
    if(paquete.parent!==carga)carga.clear().add(paquete)
    paquete.position.set(0,0,0);paquete.rotation.set(0,0,0)
   }else if(a.peso){
    if(paquete.parent!==mesa.g)mesa.g.add(paquete)
    paquete.position.set(0,.106,.174);paquete.rotation.set(0,0,0)
   }else{
    const puesto=ctx.objects.get('feria-'+a.puesto)
    if(paquete.parent!==puesto.node)puesto.node.add(paquete)
    paquete.position.set(-puesto.w/2+.08,0,puesto.d/2+.098)
    paquete.rotation.y=.14
   }
   paquete.updateWorldMatrix(true,true)
  }
  if(ctx.util===pieza||esBolsa){
   const m=Math.min(1,ctx.camera.aspect/.94)
   enMano.position.set((esBolsa?.26:.18)*m,-(esBolsa?.392:.231),-(esBolsa?.715:.44)/m)
   enMano.rotation.set(.04,-.35,.02)
  }
 }
 return {actualizar,tomar,llevar,get seleccion(){return seleccion},salir(){
  retirar();liberar();ctx.ctrl.ajustes.llevaBolsa=false;ctx.cosechas.mesa.lecturaBolsa=0
 }}
}
