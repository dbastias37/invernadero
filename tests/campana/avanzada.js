// Creación de partida reproducible. Las ventas usan el mismo circuito de
// cliente y boleta que la escena. Solo se adelanta la crianza inicial.
import assert from 'node:assert/strict'
import {crearCampana} from '../../src/campana/index.js'
export const memoria=()=>({dato:null,getItem(){return this.dato},setItem(_,v){this.dato=v}})
export function semillero(almacen=memoria(),especies=[]){
 const juego=crearCampana({almacen})
 function accion(tipo,d={}){
  const r=juego.accion(tipo,d)
  assert.ok(r.ok,tipo+' '+r.mensaje)
  return juego.leer()
 }
 const leer=juego.leer
 const local=(tipo,d={})=>accion('local',{tipo,cliente:leer().cliente?.id,...d})
 const orden=(tipo,d={})=>accion('vivero',{orden:{tipo,...d}})
 const nueva=accion('nueva',{nombre:'Jacarandá',fuente:'jardin',fisica:true})
 const mundo={perfil:{nombre:'Sara'},compras:{meson:1,bandeja:1,tierra:1,kit:1},obras:{},huerto:{},prologo:{instalado:true},ventas:{}}
 accion('bitacora',{id:nueva.id,mundo})
 local('preparar');orden('regalo');accion('restaurar',{fisica:true})
 const datos=JSON.parse(almacen.dato),s=datos.vivero
 for(let n=0;n<5;n++){
  const lugar='vivero-'+n
  s.plantas[lugar]={lugar,id:++s.serie,edad:5,agua:68,revisada:true,plaga:false,manual:true,
   clave:especies[n]||'F001',semillaVisual:35+n,variante:0,precio:2190,angulo:0,pos:{x:11.6,y:.27,z:3.6}}
 }
 almacen.dato=JSON.stringify(datos)
 const j=crearCampana({almacen})
 function cerrar(n,total=2190){
  const id=n+1
  function hacer(tipo,d){
   const r=j.accion(tipo,d)
   assert.ok(r.ok,tipo+' '+r.mensaje)
  }
  hacer('local',{tipo:'exponer',expuestas:[id]})
  hacer('abrir')
  const cliente=j.leer().cliente.id
  hacer('local',{tipo:'acordar',cliente,lote:[id],total})
  hacer('local',{tipo:'cobrar',cliente,mostrador:[id]})
  hacer('cerrar')
 }
 return {j,cerrar,almacen}
}
export function ampliada(){
 const {j,cerrar,almacen}=semillero()
 for(let i=0;i<3;i++){
  cerrar(i)
  if(i<2)assert.ok(j.accion('amanecer').ok) // Avanzar la fecha comercial sin simular el cultivo.
 }
 assert.equal(j.leer().hitos.jornadas,3)
 assert.match(j.destino('placita').pendiente,/goteo/)
 assert.ok(j.accion('vivero',{orden:{tipo:'cuidar',accion:'riego'}}).ok)
 return {j,almacen}
}
