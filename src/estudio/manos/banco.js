import {Group} from 'three'
import {limpiar} from '../malla.js'
import {montaje} from './acciones.js'
import {clips} from './motor.js'

// Las fases del catálogo son relativas. El mesón mide en milisegundos.
// Conservar el punto de espera de secuencia() antes de actuar sobre el objeto.
const marcas={regar:[410,970],pulverizar:[240,374],tratar:[240,374],cinta:[935,1320],saco:[160,870],abrazar:[180,730],enmacetar:[180,890]}
export async function montarEnBanco(raiz,mano,clip,tamano,opciones){
 const accion=clips.find(c=>c.id===clip.id)
 const modelo=await montaje(accion,opciones)
 const objetivo=new Group()
 raiz.add(modelo.g,objetivo)
 const [inicio,fin]=marcas[clip.id]
 function mostrar(t,flujo=true,retirada=0){
  if(t<=clip.contacto)t*=1-retirada
  const ms=t<=clip.contacto?inicio*t/clip.contacto:
   t<=.8?inicio+(fin-inicio)*(t-clip.contacto)/(.8-clip.contacto):
   fin+(accion.ms-fin)*(t-.8)/.2
  const poses=modelo.pose(ms,tamano,flujo)
  for(const [j,h] of mano.entries()){
   h.root.visible=!!poses[j]
   if(!poses[j])continue
   const {p,v,q}=poses[j]
   h.root.position.copy(v)
   h.root.quaternion.copy(q)
   if(t>clip.contacto){
    h.root.position.x+=(j?1:-1)*.104*retirada
    h.root.position.y+=.068*retirada
   }
   h.update(p)
  }
  objetivo.position.copy(poses[1].v)
 }
 mostrar(0)
 return {raiz,mostrar,objetivo,mano,destruir(){modelo.destruir();limpiar(raiz);raiz.removeFromParent()}}
}
