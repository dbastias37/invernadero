import * as T from 'three'
import {crearEtiqueta} from './etiqueta.js'
import {especies,porCodigo,precioValido,estadoInicial} from './mercado.js'
import {porClave,venta} from '../vivero/catalogo.js'
import {aptaVenta,prepararVentas} from '../vivero/motor.js'

export function raiz(o){while(o?.parent)o=o.parent;return o}
export function giro(o){let a=0;for(;o;o=o.parent)a+=o.node.rotation.y;return a}
export function meta(o,extra=0){
 const {x,y,z}=o.node.getWorldPosition(new T.Vector3())
 return {x,y:y+o.h*.55,z,frente:giro(o)+extra}
}
const tipo={exhibidor:'Isla',vitrina:'Vitrina',repisa:'Repisa',caja:'Mostrador',mesa:'Mesón',notebook:'Escritorio'}
export function ubicacion(o){return tipo[raiz(o).type]||'Fuera de exhibición'}
export function enSalon(o){
 return !o.retirado&&['exhibidor','vitrina','repisa','caja'].includes(raiz(o).type)&&meta(o).x<8.4
}
const materiales={greda:'Greda',pliegue:'Pliegue',surco:'Surco',cacao:'Cacao',basalto:'Basalto',patio:'Patio'}
export const nombreMaceta=o=>materiales[o.pot]
const radio=o=>(o.w-(o.pot==='patio'?.022:0))/2

// Proyección visual de los ejemplares del vivero. La etiqueta pertenece a la
// planta y a su recipiente actual. No se lleva una segunda cartera ni inventario.
export function preparar(objects,vivero){
 const estado=estadoInicial(),macetas=[...objects.values()].filter(nombreMaceta)
 const vistas=new Map()
 let ultima,segundos,revision,comentarios
 function guardar(){
  const notas=estado.notas.map(n=>({...n,clave:especies[n.i].clave}))
  vivero.recordar({notas,visitas:estado.visitas})
  comentarios=vivero.estado.comentarios
 }
 function sincronizar(forzar=false){
  const s=vivero.estado
  if(!forzar&&s===ultima&&segundos===s.segundos&&revision===s.revision)return
  ultima=s;segundos=s.segundos;revision=s.revision
  prepararVentas(s)
  if(s.comentarios&&s.comentarios!==comentarios){
   comentarios=s.comentarios
   estado.visitas=Number.isSafeInteger(comentarios.visitas)?comentarios.visitas:0
   estado.notas=(Array.isArray(comentarios.notas)?comentarios.notas:[])
    .filter(n=>n&&porCodigo.has(n.clave)&&typeof n.nombre==='string'&&typeof n.texto==='string'&&precioValido(n.precio))
    .slice(0,24).map(n=>({...n,i:porCodigo.get(n.clave).i}))
  }
  estado.ingresos=s.ingresosPlantas
  estado.unidades=especies.map(e=>s.vendidas[e.clave]||0)
  for(const o of macetas){
   if(o.reservado)continue
   const p=s.plantas[o.id],anterior=vistas.get(o.id)
   const precio=precioValido(p?.precio)?p.precio:null
   const angulo=Number.isFinite(p?.angulo)?p.angulo:0
   const firma=precio?[p.id,precio,angulo].join('/'):''
   if(anterior&&firma!==anterior.firma){anterior.tag.destruir();vistas.delete(o.id)}
   if(!p){delete estado.puestos[o.id];continue}
   const e=porClave.get(p.clave)
   estado.puestos[o.id]={id:p.id,i:porCodigo.get(p.clave).i,precio,angulo,apta:aptaVenta(p),
    referencia:venta(e,p.variante),variedad:e.formas[p.variante],edad:p.edad,plaga:p.plaga}
   if(precio&&!vistas.has(o.id)){
    const tag=crearEtiqueta({radio:radio(o),altura:o.bodyH,precio,angulo,tipo:o.pot})
    o.node.add(tag.raiz)
    vistas.set(o.id,{tag,firma})
   }
  }
 }
 function aplicar(orden){
  const r=vivero.aplicarLocal(orden)
  sincronizar(true)
  return r
 }
 function etiquetar(o,precio){
  const base=raiz(o)
  const frente=base.type==='vitrina'?Math.PI/2:base.type==='caja'?-Math.PI/2:0
  const angulo=base===o?0:frente+giro(base)-giro(o)
  const registro=estado.puestos[o.id]
  if(o.reservado||!registro)return {ok:false,mensaje:'Este macetero ya no está disponible.'}
  return aplicar({tipo:'etiquetar',lugar:o.id,id:registro.id,precio,angulo})
 }
 function pagar(o,d,cliente){
  if(!d.compra||!precioValido(d.precio))return false
  return aplicar({tipo:'cobrarLocal',lugar:o.id,id:d.id,precio:d.precio,cliente}).ok
 }
 function liberar(o){
  o.retirado=false
  o.parent.node.add(o.node)
  o.node.updateWorldMatrix(true,true)
  vivero.mundo.sincronizar(vivero.estado)
  sincronizar(true)
 }
 sincronizar()
 return {estado,macetas,guardar,etiquetar,pagar,liberar,sincronizar,aplicar,get persistente(){return vivero.persistente}}
}
