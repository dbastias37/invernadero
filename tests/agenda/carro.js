import assert from 'node:assert/strict'
import {repartir,abrirCaja} from '../proveedor/repartir.js'

export function pedirCarro(j){
 const pedido=j.accion('encargarInsumos',{revision:j.leer().revision,lineas:[{id:'salud.carro',precio:64990}]})
 assert.ok(pedido.ok,pedido.mensaje)
}
export function recibirCarro(j){
 assert.ok(j.accion('vivero',{orden:{tipo:'tiempo',segundos:180}}).ok)
 repartir(j)
 abrirCaja(j,j.leer().envios.find(q=>q.items.some(p=>p.id==='salud.carro')))
 assert.equal(j.leer().mundo.compras['salud.carro'],1)
}
export function conCarro(f){
 const partida=f()
 pedirCarro(partida.j)
 recibirCarro(partida.j)
 return partida
}
