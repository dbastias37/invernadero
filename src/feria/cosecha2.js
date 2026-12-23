import * as T from 'three'
import {fase} from './producto.js'
import {Talla} from './talla.js'
import {tuberculo,raiz} from './raices.js'
import {fruto} from './frutales.js'
import {roseta,ramito,vaina,racimo} from './verduras.js'

function tallador(n){
 if([1,4,11,12,64,102].includes(n))return roseta
 if([2,6,7,8,9,10,18,38,55,56,57,58,59,60,63,65,101].includes(n))return ramito
 if([3,5,13,14,15,16,17,26].includes(n))return raiz
 if(n>=19&&n<=29)return tuberculo
 if([31,32,34,37,39,42,45,49,50,51,52,53,54].includes(n))return vaina
 if([40,41,66,67,68,69,95,98].includes(n))return racimo
 return fruto
}
const tipo=k=>k?.[0]==='X'?100+Number(k.slice(1)):Number(k?.slice(1))||19
const semilla=u=>(u.gramos||0)%3
export const firmaFruta=u=>[u.clave,+!!u.variante,semilla(u),fase(u)].join(':')
export function esculpir(u,detalle=false){
 const n=tipo(u.clave),g=new Talla(n,!!u.variante,semilla(u),fase(u),detalle)
 tallador(n)(g)
 const m=g.terminar()
 m.name='Cosecha 2.0 · '+u.clave
 return m
}

// Una malla por pieza. Las rotaciones y la selección pertenecen al contenedor,
// la piel y la geometría se comparten sin mezclar variantes ni frescura.
const cache=new Map()
export function fruta(u){
 const clave=firmaFruta(u)
 let m=cache.get(clave)
 if(m)cache.delete(clave)
 else{
  m=esculpir(u)
  m.userData.compartido=true
  if(cache.size>=96){
   const primera=cache.keys().next().value
   cache.get(primera).geometry.dispose()
   cache.delete(primera)
  }
 }
 cache.set(clave,m)
 const pieza=new T.Group()
 pieza.add(m.clone())
 return pieza
}

// Mismo lote y mismo número de unidades en el canasto y al preparar la venta.
export function presentarLote(g,lote){
 const lista=lote?.alimento&&!lote.cerrado&&lote.unidades?.filter(u=>u.clave)
 let piezas=g.getObjectByName('unidades-cosecha')
 if(!lista?.length){
  if(piezas)piezas.visible=false
  return false
 }
 if(!piezas){
  piezas=new T.Group()
  piezas.name='unidades-cosecha'
  g.add(piezas)
 }
 piezas.visible=true
 const clave=lista.map(firmaFruta).join('/')
 if(clave!==piezas.userData.firma){
  piezas.userData.firma=clave;piezas.clear()
  lista.forEach((u,i)=>{
   const p=fruta(u),n=lista.length
   p.position.set(n===1?0:((i%3)-(Math.min(3,n)-1)/2)*.105,.094,n===1?0:(i%2?-.052:.039))
   p.rotation.y=2.15*i
   piezas.add(p)
  })
  piezas.updateWorldMatrix(true,true)
 }
 return true
}
