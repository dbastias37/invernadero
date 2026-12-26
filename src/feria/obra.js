import {T,group,box,pi,v,ivory} from '../art.js'
import {touches,overlap,footprint} from '../physics.js'
import {huella,lugarValido} from './espacio.js'
import {tipos,etapas,idPuesto} from './catalogo.js'

const clave='trazar-feria'
export function obra(ctx,accion){
 const {ctrl,scene,ray,camera,objects}=ctx
 let elegida=null,giro=0,progreso=0,terminado=false,actual
 const marco=group(scene)
 marco.visible=false
 const linea=new T.LineBasicMaterial({color:0x7de4ff,transparent:true,opacity:.92})
 const relleno=new T.MeshBasicMaterial({color:0x238bdb,transparent:true,opacity:.32,depthWrite:false})
 const cubo=box(marco,relleno,0,.018,0,1,.025,1)
 const borde=new T.LineSegments(new T.EdgesGeometry(cubo.geometry),linea);cubo.add(borde)
 const altura=box(marco,relleno,0,.732,-.465,1,1.45,.035)
 altura.add(new T.LineSegments(new T.EdgesGeometry(altura.geometry),linea))
 for(const x of [-1,1])box(marco,relleno,x*.417,.586,0,.042,1.455,.045).rotation.x=-.66
 for(const y of [.425,.964])box(marco,relleno,0,y,y>.5?-.2:.19,.953,.035,.53).rotation.x=.22
 for(const s of [-1,1])box(marco,ivory,s*.103,.039,.31,.035,.016,.31).rotation.y=-.82*s
 function iniciar(p){
  elegida=p.tipo;giro=p.a
  ctx.equipar(clave)
  objects.get(idPuesto(elegida)).node.visible=false
  actualizar()
 }
 function limpiar(){
  if(elegida)objects.get(idPuesto(elegida)).node.visible=true
  elegida=actual=null;marco.visible=false
  if(ctx.util===clave)ctx.equipar(null)
 }
 function actualizar(){
  if(!elegida)return
  if(ctx.util!==clave){limpiar();return}
  objects.get(idPuesto(elegida)).node.visible=false
  const tipo=elegida,{w,d}=tipos[tipo]
  const q=ray.ray.at(Math.min(3.26,camera.position.y/Math.max(.15,-ray.ray.direction.y)),v())
  const p={x:Math.round(q.x*20)/20,z:Math.round(q.z*20)/20,a:giro,tipo}
  const b=huella(p)
  const valido=ctrl.player.x<0&&lugarValido(p,Object.values(ctx.juego.leer().vivero.feria.puestos))&&
   !ctrl.ajustes.reparto?.().some(r=>overlap(b,r,.22))&&
   !touches(b,ctrl.player.x,ctrl.player.z,.28)&&
   ![...objects.values()].some(o=>(o.type==='cosechera'||o.type==='jardinera')&&o.node.visible&&!o.parent&&overlap(b,footprint(o),.04))
  actual=valido?p:null
  marco.visible=true;marco.scale.set(w,1,d)
  marco.rotation.y=giro;marco.position.set(p.x,0,p.z)
  linea.color.set(valido?0x9bedff:0xff9a70);relleno.color.set(valido?0x168ccf:0xf64b2f)
 }
 function foco(p,h){
  if(elegida){
   actualizar()
   if(!elegida)return
   return {id:clave,prioridad:150,texto:(actual?'E · Confirmar sitio':'Busca un espacio en la vereda sin tapar la entrada')+' · R Girar · Q Cancelar',
    usar(){
     if(!actual){ctx.avisar('Despeja el lugar, aléjate un paso y deja acceso libre al frente.');return}
     if(accion('ubicar',{puesto:elegida,...actual}).ok)limpiar()
    }}
  }
  if(!p||ctx.util)return
  const base={id:'armar-'+p.tipo+'-'+p.paso,prioridad:116}
  if(!ctrl.moving&&p.paso<=0)return {...base,texto:tipos[p.tipo].nombre+' · E para elegir sitio'+(p.paso===0?' · Martillo para armar':''),usar:()=>iniciar(p)}
  if(p.paso<0||ctrl.moving?.id!=='martillo'){
   const texto=p.paso<0?'Q · Libera las manos y elige el sitio con E':'Usa el martillo del escritorio o de la rueda.'
   return {...base,texto,usar(){ctx.avisar(texto)}}
  }
  return {...base,texto:(p.paso+1)+'/4 · '+etapas[p.paso]+' · Arrastra el martillo hacia abajo',progreso,fijar:true,movimiento:terminado?'soltar':'abajo',
   usar(){ctx.avisar('Mantén el clic y baja el martillo.')},
   gesto({dy=0}){
    if(terminado)return
    progreso=Math.min(1,progreso+Math.max(0,dy)/74)
    ctx.huerto.efecto?.animar('armar',h.hit.point,progreso)
    if(progreso>=1){
     terminado=true;accion('clavar',{puesto:p.tipo,paso:p.paso})
    }
   },soltar(){progreso=0;terminado=false}}
 }
 return {foco,actualizar,limpiar,get editando(){return ctx.util===clave},tecla(k){
  if(ctx.util===clave&&k==='KeyR'){giro=(giro+pi/2)%(2*pi);actualizar();return true}
  return false
 }}
}
