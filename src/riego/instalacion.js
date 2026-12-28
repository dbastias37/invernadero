import {Box3,Ray,Vector3,BufferGeometry,LineBasicMaterial,Line} from 'three'
import {maquina,dimensiones} from './modelos.js'
import {kitDe,redDe,impedimento,elegida,base} from './motor.js'
import {panelRiego} from './panel.js'
import {anclar} from '../expansion/huella.js'
import {rodar} from '../cuidados/carro.js'
import {redDeAgua} from '../cuidados/conduccion.js'
import {porClave} from '../vivero/catalogo.js'

export function instalacion(ctx,mesa){
 const red=redDeAgua(ctx.scene),modelos=new Map(),leer=()=>ctx.juego.leer().vivero
 const panel=panelRiego(ctx,red,()=>{
  if(leer().cuidados?.abierto)ctx.viveroAccion({tipo:'cuidar',accion:'riego'})
  movimiento.tomar();ctx.avisar('Llave cerrada durante el traslado. Ábrela al estacionar.')
 })
 const pos=new Vector3(),ray=new Ray(),caja=new Box3(),eje=new Vector3(0,1,0)
 let bomba,mostrar,movimiento,revision=-1,anterior,recorrido=0
 const guia=new Line(new BufferGeometry().setFromPoints([pos,pos,pos,pos]),new LineBasicMaterial({color:0x63e0be,transparent:true,opacity:.9}))
 guia.frustumCulled=false;guia.visible=false;guia.raycast=()=>{};ctx.scene.add(guia)
 function salir(){
  panel.cerrar();movimiento?.cancelar();mostrar?.(false);red.limpiar()
  bomba=null;guia.visible=false;revision=-1
 }
 function montar(n){
  salir()
  if(!modelos.has(n))modelos.set(n,maquina(ctx.scene,n))
  bomba=modelos.get(n)
  const [w,d]=dimensiones[n-1]
  mostrar=anclar(ctx,bomba.raiz,base.x,base.z,w,d)
  mostrar(true)
  movimiento=rodar(ctx,bomba,mostrar.huella,'bomba')
  movimiento.restaurar()
  const g=bomba.raiz
  ctx.datos.cuidados.bomba={x:g.position.x,z:g.position.z,a:g.rotation.y}
  caja.min.set(-w*.5,.05,-d*.5);caja.max.set(w*.5,n===2?.86:1.09,d*.5)
 }
 function apuntada(){
  if(!bomba)return false
  const g=bomba.raiz
  ray.copy(ctx.ray.ray)
  ray.origin.sub(g.position).applyAxisAngle(eje,-g.rotation.y)
  ray.direction.applyAxisAngle(eje,-g.rotation.y)
  return !!ray.intersectBox(caja,pos)&&ray.origin.distanceTo(pos)<Math.min(2.75,(ctx.hit()?.hit?.distance??Infinity)+.08)
 }
 function puntos(v){
  const lista=[]
  for(const [k,p] of Object.entries(v.plantas)){
   const a=ctx.vivero.lugares.espacios.get(k)
   if(!a||mesa.enTraslado(p)||!a.o.node.visible)continue
   const q=ctx.vivero.posicion(k)
   if(!q)continue
   const alto=Math.min(.95,Math.max(.27,(porClave.get(p.clave)?.porte||.41)*1.18))
   lista.push({...q,k,r:a.r||.1,alto})
  }
  return lista
 }
 function foco(v,k){
  const r=redDe(v),p=v.plantas[k],q=p&&ctx.vivero.posicion(k)
  const error=p&&(mesa.enTraslado(p)?'En observación':impedimento(r,p,q,bomba.raiz.position,ctx.datos.expansion?.modulos))
  const accion=p&&elegida(r,p)?'Retirar salida':'Conectar'
  const texto=!p?'Apunta a una planta':error||('E · '+accion+' · '+porClave.get(p.clave).nombre)
  guia.material.color.set(error?0xf8754c:0x63e0be)
  return {texto:texto+' · Q para terminar',prioridad:151,usar(){
   if(!p||error){ctx.avisar(texto);return}
   const res=ctx.viveroAccion({tipo:'cuidar',accion:'conexion',lugar:k,id:p.id})
   ctx.avisar(res.mensaje);ctx.sonido(res.ok?'elegir':'error')
  }}
 }
 function paso(v,dt,progreso){
  if(!v.riego){if(bomba)salir();return}
  const nivel=kitDe(v).nivel
  if(bomba?.nivel!==nivel)montar(nivel)
  mostrar(true);movimiento.paso(dt)
  const llevando=ctx.util==='cuidados-bomba'
  const cambio=anterior!==ctx.ctrl.moving
  anterior=ctx.ctrl.moving
  if(llevando){
   if(revision!==-1){red.limpiar();revision=-1}
  }else if(v.revision!==revision||cambio||recorrido>.65){
   revision=v.revision;recorrido=0
   red.trazar(v,bomba,puntos(v),ctx.datos.expansion?.modulos)
  }
  recorrido+=dt
  red.paso(v,bomba,dt,ctx.clock?.natural??8);panel.actualizar()
  const abierta=v.cuidados?.abierto
  bomba.llave.rotation.z=((abierta?1:0)+(progreso&&apuntada()?progreso*(abierta?-1:1):0))*Math.PI/2
  guia.visible=ctx.util==='cuidados-manguera'
  if(guia.visible){
   const a=bomba.raiz.localToWorld(bomba.salida.clone()),b=ctx.hit()?.hit?.point||ctx.ray.ray.at(1.9,pos)
   const y=nivel===3?2.754:.026,arr=guia.geometry.attributes.position
   arr.setXYZ(0,a.x,a.y,a.z);arr.setXYZ(1,a.x,y,a.z);arr.setXYZ(2,b.x,y,b.z);arr.setXYZ(3,b.x,b.y,b.z);arr.needsUpdate=true
  }
 }
 return {paso,salir,apuntada,abrir:panel.abrir,foco,soltar:()=>movimiento?.soltar(),girar:d=>movimiento?.girar(d)}
}
