import {jiffy} from './jiffy.js'
import {T,group,contact} from '../art.js'
import {limpiar} from '../estudio/malla.js'
import {fits,footprint,rect} from '../physics.js'
import {estadoTurba} from './medio.js'
import {cajaAsanac,medidaTurba} from './asanac.js'

const abrir='abrir-turba',discos='discos-turba'
const pasos=['Tira de la cinta hacia abajo','Abre la solapa izquierda','Abre la solapa derecha']
const movimientos=['abajo','izquierda','derecha']
const {w,d,h}=medidaTurba

export function prepararTurba(ctx,medio){
 const {objects,scene,ctrl}=ctx,repisa=objects.get('repisa-fondo')
 const cajas=new Map(),mano=new T.Group(),detalle=new T.Group()
 const paquetes=()=>ctx.datos.compras.discos||0
 const estado=i=>estadoTurba(medio(),i)
 const lugares=()=>ctx.datos.huerto.turba??={}
 let seleccion,examinada,avance=0,automatico=false,total=-1,usados=-1
 for(let i=0;i<4;i++)jiffy(mano,.008,0,i).disco.position.y=i*.008
 mano.position.set(.143,-.098,-.396);mano.rotation.set(.31,0,-.25)

 function hueco(){
  const vecinos=[...objects.values(),...cajas.values()].filter(o=>o.parent===repisa&&o.level===2&&o.node.visible).map(footprint)
  for(const z of [.133,-.09])for(const x of [0,.18,-.18,.36,-.36,.54,-.54,.72,-.72]){
   if(fits(medidaTurba,repisa.shelves[2],rect(x,z,w,d),vecinos,h))return {padre:repisa.id,nivel:2,x,z,a:0}
  }
 }
 function montar(i,pos){
  const padre=objects.get(pos.padre),nivel=pos.nivel
  const node=group(padre?.node||scene,pos.x,padre?.shelves[nivel].y||0,pos.z)
  node.rotation.y=pos.a;node.name='Asanac'
  const modelo=group(node),caja=cajaAsanac(modelo)
  const o={node,modelo,caja,...medidaTurba,id:'turba-'+i,i,parent:padre||null,level:nivel,
   kind:'small',type:'cajaTurba',shelves:[],admiteApoyo:base=>base.kind==='large'&&!base.puesto,
   shade:contact(node,0,.0003,0,w*1.52,d*1.52,.63),
   colocado(){
    lugares()[i]={padre:o.parent?.id??null,nivel:o.level,x:node.position.x,z:node.position.z,a:node.rotation.y}
    total=-1
    ctx.guardar()
   }}
  o.retirar=ctrl.registrarAccesorio(o)
  cajas.set(i,o);lugares()[i]=pos
  const {paso,quedan}=estado(i)
  caja.mostrar(paso,quedan);node.updateWorldMatrix(true,true)
 }
 function quitar(o){
  if(ctrl.moving===o)ctrl.cancel()
  o.retirar();o.node.removeFromParent()
  o.shade.removeFromParent();o.shade.material.dispose();o.shade.geometry.dispose()
  limpiar(o.node);cajas.delete(o.i)
 }
 // Restaurar primero los apoyos elegidos por el jugador. Los nuevos packs
 // ocupan huecos libres y el excedente espera su turno fuera de la repisa.
 function sincronizar(){
  if(total===paquetes()&&usados===(medio().discosUsados||0))return
  total=paquetes();usados=medio().discosUsados||0
  for(const [i,o] of cajas){
   const {paso,quedan}=estado(i)
   if(i>=total||!quedan){quitar(o);delete lugares()[i]}
   else if(o!==examinada)o.caja.mostrar(paso,quedan)
  }
  const pendientes=[]
  for(let i=0;i<total;i++){
   if(cajas.has(i)||!estado(i).quedan)continue
   const p=lugares()[i]
   if(p&&(p.padre===null||objects.get(p.padre)?.shelves[p.nivel]))montar(i,p)
   else pendientes.push(i)
  }
  for(const i of pendientes){
   const pos=hueco()
   if(!pos){
    // Si ya ocuparon toda la repisa, permitir elegir el pack en Siembra.
    if(!cajas.size){
     montar(i,{padre:repisa.id,nivel:2,x:0,z:0,a:0})
     cajas.get(i).reserva=true;cajas.get(i).node.visible=false
     delete lugares()[i]
    }
    break
   }
   montar(i,pos)
  }
 }
 function devolver(){
  if(!examinada)return
  const o=examinada,{paso,quedan}=estado(o.i)
  o.node.add(o.modelo);o.node.visible=!o.reserva
  o.caja.mostrar(paso,quedan);o.node.updateWorldMatrix(true,true)
  examinada=null;avance=0;automatico=false
 }
 function tomar(o){
  const {paso,quedan}=estado(o.i)
  if(!quedan||ctrl.moving)return
  if(paso===3){
   devolver()
   seleccion=o.i
   mano.children.forEach((m,j)=>m.visible=j<quedan)
   ctx.equipar(discos,mano)
   ctx.avisar('Lleva los discos a la bandeja de almácigos.')
  }else{
   // La misma pieza pasa al primer plano para que las solapas puedan girar
   // sin atravesar la repisa superior ni las cajas de al lado.
   examinada=o;o.node.visible=false;detalle.add(o.modelo)
   ctx.equipar(abrir,detalle);encuadrar()
  }
 }
 function encuadrar(){
  const aspecto=Math.max(.3,ctx.camera.aspect)
  detalle.rotation.x=1.01
  detalle.position.set(0,-.018,-Math.max(.249,.272/aspecto))
 }
 function avanzar(paso,delta){
  const o=examinada
  if(!o||estado(o.i).paso!==paso||paso>=3)return
  avance=T.MathUtils.clamp(avance+delta,0,1)
  if(avance>=1){
   const r=ctx.viveroAccion({tipo:'abrirTurba',manual:true,paquetes:paquetes(),caja:o.i,paso})
   automatico=false;avance=0
   if(r.ok)ctx.sonido(paso?'hoja':'cinta')
   else ctx.avisar(r.mensaje)
  }
  o.caja.mostrar(estado(o.i).paso+avance)
 }
 function paso(dt){
  if(ctx.util!==abrir)devolver()
  sincronizar()
  if(examinada){
   encuadrar()
   if(automatico)avanzar(estado(examinada.i).paso,dt*2.25)
  }
  if(ctx.util===discos){
   const n=estado(seleccion).quedan
   if(!n)ctx.equipar(null)
   else mano.children.forEach((o,i)=>o.visible=i<n)
  }
 }
 function abrirEnDetalle(){
  const o=examinada,{paso,quedan}=estado(o.i)
  const usar=()=>{
   if(examinada!==o||estado(o.i).paso!==paso||automatico)return
   if(paso===3)tomar(o)
   else if(ctx.prefs?.quieto)avanzar(paso,1)
   else automatico=true
  }
  const f={id:'precinto-'+o.i+'-'+paso,prioridad:175,directa:true,usar,tocar:usar,
   texto:(paso<3?pasos[paso]:(ctx.tactil?'Toca':'Clic')+' · Tomar discos de turba · '+quedan)+(ctx.tactil?'':' · Q · Guardar')}
  if(paso===3)return f
  return {...f,movimiento:movimientos[paso],progreso:avance,fijar:true,
   gesto({dx,dy}){if(!automatico)avanzar(paso,[dy,-dx,dx][paso]/85)},
   soltar(){if(o===examinada&&!automatico)avanzar(paso,-1)}}
 }
 function foco(h){
  if(examinada&&ctx.util===abrir)return abrirEnDetalle()
  const o=h?.o
  if(ctrl.moving?.type==='cajaTurba')return {prioridad:100,texto:'E · Dejar caja · R · Girar'}
  if(ctx.util||ctrl.moving||o?.type!=='cajaTurba'||!h.hit||h.hit.distance>2.85)return
  const {paso,quedan}=estado(o.i)
  const accion=paso===3?'Tomar discos de turba · '+quedan:'Abrir caja'
  const clic=()=>tomar(o)
  return {id:o.id,prioridad:101,directa:true,texto:(ctx.tactil?'Toca':'Clic')+' · '+accion+' · E · Mover caja',
   usar:()=>ctrl.begin(o),clic,tocar:clic}
 }
 function preferida(){
  return [...cajas.values()].find(o=>estado(o.i).paso===3)||cajas.values().next().value
 }
 function opciones(){
  const o=preferida()
  if(!o)return []
  const {paso,quedan}=estado(o.i)
  return [[discos,paso===3?'Turba × '+quedan:'Turba · Abrir caja','turba',()=>tomar(o)]]
 }
 function salir(){
  devolver()
  if([abrir,discos].includes(ctx.util))ctx.equipar(null)
  for(const o of cajas.values())quitar(o)
  total=usados=-1;seleccion=undefined
 }
 return {paso,salir,foco,opciones,get seleccion(){return seleccion},
  get quedan(){return estado(seleccion).quedan},
  destino(){
   const o=preferida()
   if(!o||!o.node.visible||ctrl.moving===o)return
   const p=o.node.localToWorld(new T.Vector3(0,h/2,0))
   return {x:p.x,y:p.y,z:p.z,nombre:'Asanac'}
  }}
}

// La malla conserva su diámetro al rehidratarse. La altura corresponde
// al agua realmente aportada, incluso después de guardar a mitad de riego.
export function turbaVacia(x){
 const raiz=group(x.o.node,x.x,.009,x.z)
 const {hidratar}=jiffy(raiz)
 return {raiz,pintar(t){
  hidratar((x.y-.009)*t.ml/100,Math.max((t.ml-10)/90,t.agua/80))
 }}
}
