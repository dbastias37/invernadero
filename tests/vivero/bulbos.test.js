import test from 'node:test'
import assert from 'node:assert/strict'
import {porClave} from '../../src/vivero/catalogo.js'
import {tejido} from '../../src/vivero/tejido.js'
import {limpiar} from '../../src/estudio/malla.js'
import {plantarVenta} from '../../src/vitrina/index.js'

function comprobarUnion(madre,vara){
 const bandas=madre.geometry.userData.bandas
 const ancho=vara.geometry.userData.bandas[1]/15
 const anillo=(m,atributo,i)=>Array.from(m.geometry.attributes[atributo].array.slice(i*3,(i+ancho)*3))
 const union=anillo(vara,'position',0)
 let inicio
 for(let i=0;i<bandas.length;i+=2){
  if(bandas[i+1]<ancho)continue
  const ultimo=bandas[i]+bandas[i+1]-ancho
  if(anillo(madre,'position',ultimo).every((v,j)=>v===union[j])){
   inicio=bandas[i]
   assert.deepEqual(anillo(madre,'color',ultimo),anillo(vara,'color',0))
   break
  }
 }
 assert.notEqual(inicio,undefined,'Los dos extremos deben compartir todo el perímetro')
 const base=anillo(madre,'position',inicio)
 const altura=base.filter((_,i)=>i%3===1).reduce((a,b)=>a+b,0)/ancho
 assert.ok(Math.abs(altura)<1e-6,'El brote debe nacer en la superficie de la tierra')
}

test('La vara del tulipán y del gladiolo conserva la misma sección desde el bulbo hasta la flor',()=>{
 for(const clave of ['O044','O048'])for(const lod of [0,1,2])for(const pose of [3,4.5,6.9]){
  const e=porClave.get(clave)
  const planta=tejido(e,{pose,lod,variante:1,estres:.63,semillaVisual:412},true)
  comprobarUnion(planta.getObjectByName(e.nombre),planta.getObjectByName(e.producto))
  limpiar(planta)
 }
})

test('La maceta entregada al cliente conserva la inserción del tulipán cultivado',()=>{
 const e=porClave.get('O044')
 const maceta=plantarVenta(e.id,{id:2,semillaVisual:412,variante:1})
 const tejidos=maceta.getObjectsByProperty('isMesh',true)
 comprobarUnion(tejidos.find(m=>m.name===e.nombre),tejidos.find(m=>m.name===e.producto))
 limpiar(maceta)
})
