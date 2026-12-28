import assert from 'node:assert/strict'
import {cajas,planificar} from '../../src/proveedor/vereda.js'
import {pendientes} from '../../src/proveedor/reparto.js'
export function repartir(j){
 const e=j.leer(),lote=pendientes(e)
 if(!lote.length)return
 const enviar=(accion,datos={})=>{
  const r=j.accion('reparto',{accion,...datos})
  assert.ok(r.ok,accion+' · '+r.mensaje)
 }
 enviar('salir')
 const carga=pendientes(j.leer()),plan=planificar(carga,cajas(e))
 assert.equal(plan.length,carga.length)
 carga.forEach(({numero},i)=>enviar('dejar',{numero,punto:plan[i].p}))
 enviar('cerrar')
}
export function abrirCaja(j,{numero}){
 for(let paso=0;paso<4;paso++){
  const r=j.accion('recibirEnvio',{numero,paso})
  assert.ok(r.ok,r.mensaje)
 }
}
