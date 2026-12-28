import * as T from 'three'
import {limpiar} from '../estudio/malla.js'
import {pots} from './pots.js'
import {arbol} from './modelos.js'
import {species,wired,due} from './model.js'
import {crearTaller} from './taller.js'

// Accesorios pequeños del controlador de juego. La copa no ocupa un sitio de siembra.
export function crearBonsais(ctx){
 const {ctrl,objects,scene}=ctx,activos=new Map()
 const estado=()=>ctx.juego.leer()?.vivero?.bonsai
 const buscar=id=>estado()?.arboles.find(f=>f.id===id)
 const taller=crearTaller(ctx,buscar,ejecutar,tomar)
 function ejecutar(id,orden){
  const r=ctx.viveroAccion({tipo:'bonsai',unidad:id,...orden})
  if(r.ok)ctx.guardar()
  return r
 }
 function instalar(f){
  const node=new T.Group(),id=f.id
  const o={node,id:'bonsai-'+id,bonsai:id,kind:'small',type:'bonsai',level:0,parent:null,shelves:[],
   colocado(){
    const posicion={padre:o.parent?.id??null,nivel:o.level,p:node.position.toArray(),a:node.rotation.y}
    const r=ejecutar(id,{accion:'colocar',posicion})
    ctx.avisar(r.mensaje)
    if(!r.ok)reponer(o,buscar(id))
   }}
  o.retirar=ctrl.registrarAccesorio(o)
  activos.set(id,o)
  reponer(o,f)
  return o
 }
 function reponer(o,f){
  const p=f.pos,padre=objects.get(p?.padre)
  o.parent=padre||null;o.level=padre?p.nivel:0
  ;(o.parent?.node||scene).add(o.node)
  o.node.visible=!!p&&(!p.padre||!!padre)
  if(!o.node.visible)return
  o.node.position.fromArray(p.p);o.node.rotation.y=p.a
  actualizar(o,f)
 }
 function actualizar(o,f){
  if(o.version===f.version)return
  limpiar(o.node)
  const g=arbol(f.S)
  const b=new T.Box3().setFromObject(g),h=b.max.y
  o.suelo=pots[f.S.pot].h*.1;o.h=h;o.w=.348;o.d=.245
  // Un volumen sencillo para apuntar evita comprobar cada hoja en cada cuadro.
  g.traverse(m=>{if(m.isMesh)m.raycast=()=>{}})
  const zona=new T.Mesh(new T.BoxGeometry(o.w,h,o.d),new T.MeshBasicMaterial({visible:false}))
  zona.position.y=h/2
  o.node.add(g,zona)
  o.node.updateWorldMatrix(true,true);o.version=f.version
 }
 function tomar(id){
  const f=buscar(id)
  if(!f||ctrl.moving)return
  const o=activos.get(id)||instalar(f)
  ctx.equipar(null);actualizar(o,f);o.node.visible=true;ctrl.begin(o)
 }
 function herramientas(){
  return (estado()?.arboles||[]).map(f=>['bonsai-'+f.id,species[f.S.sp][0]+' · '+f.id+(f.pos?' · Mover':' · Colocar'),'bonsai',()=>tomar(f.id)])
 }
 function sincronizar(){
  const b=estado()
  if(!b)return
  for(const f of b.arboles){
   const o=activos.get(f.id)
   if(!o){if(f.pos)instalar(f);continue}
   if(ctrl.moving===o)continue
   if(!f.pos){o.node.visible=false;continue}
   actualizar(o,f)
  }
 }
 function foco(){
  if(!activos.size||ctrl.moving||ctx.enModal||ctx.util&&ctx.util!=='tijeras')return
  const h=ctx.hit(),id=h?.o?.bonsai
  if(!id||h.hit?.distance>3.1)return
  const f=buscar(id)
  if(!f?.pos)return
  const {S}=f,alerta=wired(S).some(i=>due(S,i)>=0)?' · Retira el alambre':S.water<22?' · Necesita riego':''
  return {id:'bonsai-'+id,prioridad:152,texto:'E · Poda de bonsái · '+species[S.sp][0]+alerta,usar:()=>taller.abrir(id)}
 }
 function salir(){
  taller.cerrar()
  for(const o of activos.values()){
   if(ctrl.moving===o)ctrl.cancel()
   o.retirar();o.node.removeFromParent();limpiar(o.node)
  }
  activos.clear()
 }
 return {iniciar:sincronizar,paso:sincronizar,foco,herramientas,salir,get abierto(){return taller.abierto}}
}
